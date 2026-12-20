const crypto = require('crypto');
const { tx } = require('./db');
const { ApiError } = require('./errors');
const NNPhone = require('../../phone.js');

const r3 = x => Math.round(x * 1000) / 1000;
const ACTIVE = ['Placed', 'Accepted', 'Modified', 'Collected']; // statuses that hold stock
const isNum = x => typeof x === 'number' && Number.isFinite(x);

function createOrders({ db, cfg, now, roles }) {
  const isOrganizer = phone => roles.isStaff(phone); // organizers and admins manage markets and may act for any farmer
  const isFarmer = phone => roles.has(phone, 'farmer');

  /* ---------- markets & stock ---------- */
  function publishMarket(actor, body) {
    if (!isOrganizer(actor)) throw new ApiError(403, 'organizer_only');
    const m = body && body.market, farmers = (body && body.farmers) || [], items = (body && body.items) || [];
    if (!m || !/^[\w-]{4,20}$/.test(String(m.date || ''))) throw new ApiError(400, 'bad_market_date');
    const date = String(m.date), t = now();
    const byName = {};
    return tx(db, () => {
      db.prepare(`INSERT INTO markets(date,name,time,place,published_by,published_at,cutoff_at) VALUES(?,?,?,?,?,?,?)
        ON CONFLICT(date) DO UPDATE SET name=excluded.name,time=excluded.time,place=excluded.place,published_by=excluded.published_by,published_at=excluded.published_at,cutoff_at=excluded.cutoff_at`)
        .run(date, m.name || '', m.time || '', m.place || '', actor, t, isNum(m.cutoffAt) ? m.cutoffAt : null);
      db.prepare('DELETE FROM market_farmers WHERE market_date=?').run(date);
      for (const f of farmers) {
        const phone = NNPhone.norm(f.phone);
        if (!phone) continue; // farmers without a number cannot take app orders
        byName[f.name] = phone;
        roles.grantFarmerInTx(actor, phone);
        db.prepare('INSERT OR REPLACE INTO market_farmers(market_date,phone,name,takes_preorders) VALUES(?,?,?,?)')
          .run(date, phone, f.name || '', f.status === 'Open' || f.takesPreorders === true ? 1 : 0);
      }
      const keep = new Set();
      for (const it of items) {
        const fp = byName[it.farmer];
        if (!fp) continue;
        const id = String(it.id), q = parseFloat(it.qty), total = Number.isFinite(q) ? q : null, price = parseFloat(it.price);
        keep.add(id);
        const cur = db.prepare('SELECT reserved,oos FROM stock WHERE market_date=? AND item_id=?').get(date, id);
        const reserved = cur ? cur.reserved : 0;
        db.prepare(`INSERT INTO stock(market_date,item_id,farmer_phone,name,unit,price,total,reserved,oos,updated_at) VALUES(?,?,?,?,?,?,?,0,0,?)
          ON CONFLICT(market_date,item_id) DO UPDATE SET farmer_phone=excluded.farmer_phone,name=excluded.name,unit=excluded.unit,price=excluded.price,
          total=CASE WHEN excluded.total IS NOT NULL AND excluded.total<stock.reserved THEN stock.reserved ELSE excluded.total END, updated_at=excluded.updated_at`)
          .run(date, id, fp, it.name || '', it.unit || '', Number.isFinite(price) ? price : null, total, t);
        void reserved;
      }
      for (const row of db.prepare('SELECT item_id,reserved FROM stock WHERE market_date=?').all(date)) {
        if (!keep.has(row.item_id) && row.reserved === 0) db.prepare('DELETE FROM stock WHERE market_date=? AND item_id=?').run(date, row.item_id);
      }
      return { date, items: keep.size, farmers: Object.keys(byName).length };
    });
  }

  function stockRow(r) {
    const available = r.total == null ? null : r3(Math.max(0, r.total - r.reserved));
    let status = 'In Stock';
    if (r.oos || (r.total != null && available <= 0)) status = 'Out of Stock';
    else if (r.total != null && available <= Math.max(1, r.total * 0.2)) status = 'Low Stock';
    return { itemId: r.item_id, total: r.total, reserved: r.reserved, available, oos: !!r.oos, status, updatedAt: r.updated_at };
  }
  function getStock(date) {
    const rows = db.prepare('SELECT * FROM stock WHERE market_date=?').all(String(date));
    const m = db.prepare('SELECT date,cutoff_at FROM markets WHERE date=?').get(String(date));
    if (!m) throw new ApiError(404, 'unknown_market');
    return { marketDate: m.date, cutoffAt: m.cutoff_at, stock: Object.fromEntries(rows.map(r => [r.item_id, stockRow(r)])) };
  }
  function setStock(actor, date, { itemId, total, oos }) {
    return tx(db, () => {
      const r = db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(String(date), String(itemId));
      if (!r) throw new ApiError(404, 'unknown_item');
      if (!isOrganizer(actor) && !(r.farmer_phone === actor && isFarmer(actor))) throw new ApiError(403, 'not_your_item');
      let nt = r.total, no = r.oos;
      if (total !== undefined) {
        if (total === null) nt = null;
        else if (!isNum(total) || total < 0) throw new ApiError(400, 'bad_total');
        else if (total < r.reserved) throw new ApiError(409, 'total_below_reserved', { reserved: r.reserved });
        else nt = total;
      }
      if (oos !== undefined) no = oos ? 1 : 0;
      db.prepare('UPDATE stock SET total=?,oos=?,updated_at=? WHERE market_date=? AND item_id=?').run(nt, no, now(), String(date), String(itemId));
      return stockRow(db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(String(date), String(itemId)));
    });
  }

  /* ---------- order helpers ---------- */
  function loadOrder(id) {
    const o = db.prepare('SELECT * FROM orders WHERE id=?').get(id);
    if (!o) return null;
    const items = db.prepare('SELECT * FROM order_items WHERE order_id=? ORDER BY rowid').all(id)
      .map(i => ({ itemId: i.item_id, name: i.name, unit: i.unit, price: i.price, qtyRequested: i.qty_requested, qty: i.qty }));
    return {
      id: o.id, marketDate: o.market_date, customerPhone: o.customer_phone, customerName: o.customer_name,
      farmerPhone: o.farmer_phone, farmerName: o.farmer_name, status: o.status, note: o.note,
      version: o.version, createdAt: o.created_at, updatedAt: o.updated_at, items
    };
  }
  function event(orderId, actor, role, action, detail) {
    db.prepare('INSERT INTO order_events(order_id,at,actor,role,action,detail) VALUES(?,?,?,?,?,?)')
      .run(orderId, now(), actor, role, action, detail ? JSON.stringify(detail) : null);
  }
  function bump(orderId, status) {
    db.prepare('UPDATE orders SET status=?,version=version+1,updated_at=? WHERE id=?').run(status, now(), orderId);
  }
  /** Move reserved stock by delta (positive reserves, negative releases). Throws on shortage. */
  function reserve(date, itemId, delta, shortages) {
    const r = db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(date, itemId);
    if (!r) throw new ApiError(404, 'unknown_item', { itemId });
    if (delta > 0) {
      const available = r.total == null ? Infinity : r.total - r.reserved;
      if (r.oos || delta > available + 1e-9) {
        shortages.push({ itemId, name: r.name, requested: delta, available: r.oos ? 0 : r3(Math.max(0, available)) });
        return;
      }
    }
    db.prepare('UPDATE stock SET reserved=?,updated_at=? WHERE market_date=? AND item_id=?')
      .run(Math.max(0, r3(r.reserved + delta)), now(), date, itemId);
  }
  function stockFor(date, ids) {
    return Object.fromEntries([...new Set(ids)].map(id => [id, stockRow(db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(date, id))]));
  }
  function cleanLines(items, allowZero) {
    if (!Array.isArray(items) || !items.length) throw new ApiError(400, 'no_items');
    const seen = new Set(), out = [];
    for (const l of items) {
      const id = String(l && l.itemId), q = l && l.qty;
      if (!isNum(q) || q < 0 || (!allowZero && q === 0) || q > 10000) throw new ApiError(400, 'bad_quantity', { itemId: id });
      if (seen.has(id)) throw new ApiError(400, 'duplicate_item', { itemId: id });
      seen.add(id); out.push({ itemId: id, qty: r3(q) });
    }
    return out;
  }

  /* ---------- place ---------- */
  function placeOrders(customer, body) {
    const date = String(body && body.marketDate || '');
    const groups = body && body.orders;
    if (!Array.isArray(groups) || !groups.length) throw new ApiError(400, 'no_orders');
    const clientRef = body.clientRef ? String(body.clientRef).slice(0, 64) : null;
    return tx(db, () => {
      const m = db.prepare('SELECT * FROM markets WHERE date=?').get(date);
      if (!m) throw new ApiError(404, 'unknown_market');
      if (m.cutoff_at && now() > m.cutoff_at) throw new ApiError(409, 'ordering_closed');
      if (clientRef) {
        const dup = db.prepare('SELECT id FROM orders WHERE customer_phone=? AND client_ref=? AND market_date=?').all(customer, clientRef, date);
        if (dup.length) {
          const orders = dup.map(d => loadOrder(d.id));
          return { orders, stock: stockFor(date, orders.flatMap(o => o.items.map(i => i.itemId))), idempotent: true };
        }
      }
      const shortages = [], created = [], touched = [], plan = [];
      const seenFarmers = new Set();
      for (const g of groups) {
        const fp = NNPhone.norm(g && g.farmerPhone);
        if (seenFarmers.has(fp)) throw new ApiError(400, 'duplicate_farmer');
        seenFarmers.add(fp);
        const f = db.prepare('SELECT * FROM market_farmers WHERE market_date=? AND phone=?').get(date, fp);
        if (!f) throw new ApiError(404, 'unknown_farmer');
        if (!isFarmer(fp)) throw new ApiError(409, 'farmer_not_enrolled', { farmerName: f.name });
        if (!f.takes_preorders) throw new ApiError(409, 'farmer_not_taking_preorders', { farmerName: f.name });
        if (fp === customer) throw new ApiError(400, 'cannot_order_from_self');
        const lines = cleanLines(g.items, false);
        for (const l of lines) {
          const s = db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(date, l.itemId);
          if (!s || s.farmer_phone !== fp) throw new ApiError(400, 'item_not_from_farmer', { itemId: l.itemId });
          reserve(date, l.itemId, l.qty, shortages);
        }
        plan.push({ f, fp, lines });
      }
      if (shortages.length) throw new ApiError(409, 'insufficient_stock', { items: shortages });
      for (const { f, fp, lines } of plan) {
        const id = 'ORD-' + crypto.randomBytes(4).toString('hex').toUpperCase(), t = now();
        db.prepare('INSERT INTO orders(id,market_date,customer_phone,customer_name,farmer_phone,farmer_name,status,note,client_ref,version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,1,?,?)')
          .run(id, date, customer, String(body.customerName || '').slice(0, 80), fp, f.name, 'Placed', String(body.note || '').slice(0, 300), clientRef, t, t);
        for (const l of lines) {
          const s = db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(date, l.itemId);
          db.prepare('INSERT INTO order_items(order_id,item_id,name,unit,price,qty_requested,qty) VALUES(?,?,?,?,?,?,?)').run(id, l.itemId, s.name, s.unit, s.price, l.qty, l.qty);
          touched.push(l.itemId);
        }
        event(id, customer, 'customer', 'place', { lines });
        created.push(loadOrder(id));
      }
      return { orders: created, stock: stockFor(date, touched) };
    });
  }

  /* ---------- list ---------- */
  /** Default scope is the caller's own orders. `scope=all` (organizers and admins only) returns the whole market day. */
  function listOrders(actor, since, date, scope) {
    const s = Number(since) || 0;
    const staff = isOrganizer(actor);
    const all = scope === 'all' && staff;
    const day = date ? String(date) : null;
    let rows;
    if (all) {
      rows = day
        ? db.prepare('SELECT id FROM orders WHERE market_date=? AND updated_at>=? ORDER BY updated_at,id').all(day, s)
        : db.prepare('SELECT id FROM orders WHERE updated_at>=? ORDER BY updated_at,id').all(s);
    } else {
      rows = db.prepare('SELECT id FROM orders WHERE (customer_phone=? OR farmer_phone=?) AND updated_at>=? ORDER BY updated_at,id').all(actor, actor, s);
    }
    const orders = rows.map(r => loadOrder(r.id));
    return { orders, cursor: orders.reduce((m, o) => Math.max(m, o.updatedAt), s), scope: all ? 'all' : 'mine' };
  }

  /* ---------- actions ---------- */
  const FARMER_FROM = { accept: ['Placed'], reject: ['Placed', 'Accepted', 'Modified'], modify: ['Placed', 'Accepted', 'Modified'], collect: ['Accepted'] };
  const CUSTOMER_FROM = { cancel: ['Placed', 'Accepted', 'Modified'], edit: ['Placed', 'Accepted'], approve: ['Modified'] };

  function applyAction(actor, orderId, body) {
    const action = String(body && body.action || '');
    return tx(db, () => {
      const o = loadOrder(orderId);
      if (!o) throw new ApiError(404, 'unknown_order');
      const asCustomer = actor === o.customerPhone, asFarmer = (actor === o.farmerPhone && isFarmer(actor)) || isOrganizer(actor);
      if (!asCustomer && !asFarmer && actor !== o.farmerPhone) throw new ApiError(404, 'unknown_order'); // do not reveal other people's orders
      const role = FARMER_FROM[action] ? 'farmer' : CUSTOMER_FROM[action] ? 'customer' : null;
      if (!role) throw new ApiError(400, 'unknown_action');
      if (role === 'farmer' && !asFarmer) throw new ApiError(403, 'farmer_only');
      if (role === 'customer' && !asCustomer) throw new ApiError(403, 'customer_only');
      if (body.expectedVersion !== undefined && body.expectedVersion !== o.version) throw new ApiError(409, 'stale_order', { current: o });
      const allowed = (role === 'farmer' ? FARMER_FROM : CUSTOMER_FROM)[action];
      if (!allowed.includes(o.status)) throw new ApiError(409, 'invalid_transition', { status: o.status, action });
      const m = db.prepare('SELECT cutoff_at FROM markets WHERE date=?').get(o.marketDate);
      if (role === 'customer' && action !== 'approve' && m && m.cutoff_at && now() > m.cutoff_at && o.status !== 'Placed') throw new ApiError(409, 'ordering_closed');
      const date = o.marketDate, shortages = [], touched = o.items.map(i => i.itemId);
      const release = () => { for (const i of o.items) if (i.qty > 0) reserve(date, i.itemId, -i.qty, shortages); };
      let next;

      if (action === 'accept') next = 'Accepted';
      else if (action === 'approve') next = 'Accepted';
      else if (action === 'collect') next = 'Collected';
      else if (action === 'reject') { release(); db.prepare('UPDATE order_items SET qty=0 WHERE order_id=?').run(o.id); next = 'Rejected'; }
      else if (action === 'cancel') { release(); db.prepare('UPDATE order_items SET qty=0 WHERE order_id=?').run(o.id); next = 'Cancelled'; }
      else { // modify (farmer) / edit (customer): set new quantities
        const lines = cleanLines(body.items, true);
        const cur = Object.fromEntries(o.items.map(i => [i.itemId, i]));
        const target = { ...Object.fromEntries(o.items.map(i => [i.itemId, i.qty])) };
        for (const l of lines) {
          if (role === 'farmer') {
            if (!cur[l.itemId]) throw new ApiError(400, 'item_not_in_order', { itemId: l.itemId });
            if (l.qty > cur[l.itemId].qtyRequested + 1e-9) throw new ApiError(400, 'farmer_cannot_increase', { itemId: l.itemId });
          } else if (!cur[l.itemId]) {
            const s = db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(date, l.itemId);
            if (!s || s.farmer_phone !== o.farmerPhone) throw new ApiError(400, 'item_not_from_farmer', { itemId: l.itemId });
          }
          target[l.itemId] = l.qty;
        }
        const total = Object.values(target).reduce((a, b) => a + b, 0);
        if (total <= 0) throw new ApiError(400, 'use_reject_or_cancel');
        let changed = false;
        for (const [itemId, q] of Object.entries(target)) {
          const before = cur[itemId] ? cur[itemId].qty : 0, delta = r3(q - before);
          if (delta === 0) continue;
          changed = true;
          reserve(date, itemId, delta, shortages);
          if (!touched.includes(itemId)) touched.push(itemId);
        }
        if (!changed) throw new ApiError(400, 'no_change');
        if (shortages.length) throw new ApiError(409, 'insufficient_stock', { items: shortages });
        for (const [itemId, q] of Object.entries(target)) {
          if (cur[itemId]) db.prepare('UPDATE order_items SET qty=? WHERE order_id=? AND item_id=?').run(q, o.id, itemId);
          else {
            const s = db.prepare('SELECT * FROM stock WHERE market_date=? AND item_id=?').get(date, itemId);
            db.prepare('INSERT INTO order_items(order_id,item_id,name,unit,price,qty_requested,qty) VALUES(?,?,?,?,?,?,?)').run(o.id, itemId, s.name, s.unit, s.price, q, q);
          }
        }
        next = role === 'farmer' ? 'Modified' : 'Placed';
      }
      if (shortages.length) throw new ApiError(409, 'insufficient_stock', { items: shortages });
      bump(o.id, next);
      event(o.id, actor, role, action, body.items ? { items: body.items } : null);
      return { order: loadOrder(o.id), stock: stockFor(date, touched) };
    });
  }

  function me(phone) {
    const farmerOf = db.prepare('SELECT DISTINCT market_date FROM market_farmers WHERE phone=?').all(phone).map(r => r.market_date);
    const rl = roles.rolesOf(phone);
    return { phone, roles: rl, isOrganizer: rl.includes('organizer') || rl.includes('admin'), farmerOf };
  }

  return { publishMarket, getStock, setStock, placeOrders, listOrders, applyAction, loadOrder, me, isOrganizer, ACTIVE };
}

module.exports = { createOrders };
