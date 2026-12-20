const test = require('node:test');
const assert = require('node:assert/strict');
const { makeServer, PHONES } = require('./helpers');

// Random sequences of customer/farmer actions; after every step reserved stock must equal the sum of
// quantities held by live orders, and never exceed the total.
test('invariant: reserved == sum(live order quantities) and 0 <= available <= total', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer), raju = await s.login(PHONES.raju);
  const users = [await s.login(PHONES.asha), await s.login(PHONES.ben)];
  await s.publish(org.token);
  let seed = 12345; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
  const ids = [], items = ['1', '2', '3'];
  for (let step = 0; step < 300; step++) {
    const u = users[rnd(2)], kind = rnd(7);
    if (kind <= 1 || !ids.length) {
      const r = await s.call('POST', '/orders', { token: u.token, body: { marketDate: '2026-12-13', orders: [{ farmerPhone: PHONES.raju, items: [{ itemId: items[rnd(3)], qty: 1 + rnd(6) }] }] } });
      if (r.status === 200) ids.push([r.body.orders[0].id, u]);
    } else {
      const [id, owner] = ids[rnd(ids.length)];
      const a = ['accept', 'reject', 'cancel', 'edit', 'modify', 'approve', 'collect'][rnd(7)];
      const who = ['accept', 'reject', 'modify', 'collect'].includes(a) ? raju : owner;
      await s.call('POST', `/orders/${id}/action`, { token: who.token, body: { action: a, items: [{ itemId: items[rnd(3)], qty: rnd(5) }] } });
    }
    const db = s.app.db;
    for (const row of db.prepare('SELECT * FROM stock WHERE total IS NOT NULL').all()) {
      const held = db.prepare(`SELECT COALESCE(SUM(oi.qty),0) q FROM order_items oi JOIN orders o ON o.id=oi.order_id
        WHERE o.market_date=? AND oi.item_id=? AND o.status IN ('Placed','Accepted','Modified','Collected')`).get(row.market_date, row.item_id).q;
      assert.ok(Math.abs(held - row.reserved) < 1e-6, `step ${step} item ${row.item_id}: held ${held} vs reserved ${row.reserved}`);
      assert.ok(row.reserved >= 0 && row.reserved <= row.total + 1e-9, `step ${step}: reserved ${row.reserved} total ${row.total}`);
    }
  }
  assert.ok(ids.length > 10);
});
