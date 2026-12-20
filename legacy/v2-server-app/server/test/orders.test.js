const test = require('node:test');
const assert = require('node:assert/strict');
const { makeServer, FIXTURE, PHONES } = require('./helpers');

async function setup() {
  const s = await makeServer();
  const org = await s.login(PHONES.organizer), raju = await s.login(PHONES.raju), latha = await s.login(PHONES.latha);
  const asha = await s.login(PHONES.asha), ben = await s.login(PHONES.ben);
  assert.equal((await s.publish(org.token)).status, 200);
  const place = (who, items, extra = {}) => s.call('POST', '/orders', { token: who.token, body: { marketDate: '2026-12-13', customerName: 'Cust', orders: [{ farmerPhone: PHONES.raju, items }], ...extra } });
  const act = (who, id, action, extra = {}) => s.call('POST', `/orders/${id}/action`, { token: who.token, body: { action, ...extra } });
  const avail = async id => (await s.stock())[id].available;
  return { s, org, raju, latha, asha, ben, place, act, avail };
}

test('publish: organizer only; stock is initialised from quantities', async t => {
  const s = await makeServer(); t.after(s.close);
  const raju = await s.login(PHONES.raju);
  assert.equal((await s.publish(raju.token)).status, 403);
  assert.equal((await s.call('POST', '/markets/2026-12-13/publish', { body: FIXTURE })).status, 401);
  const org = await s.login(PHONES.organizer);
  const r = await s.publish(org.token);
  assert.deepEqual(r.body, { date: '2026-12-13', items: 6, farmers: 3 });
  const st = await s.stock();
  assert.equal(st[1].available, 30); assert.equal(st[4].available, 5);
  assert.equal(st[5].available, null); // untracked quantity
  assert.equal(st[5].status, 'In Stock');
});

test('confirming an order reduces stock immediately', async t => {
  const c = await setup(); t.after(c.s.close);
  const r = await c.place(c.asha, [{ itemId: '1', qty: 4 }, { itemId: '2', qty: 2 }]);
  assert.equal(r.status, 200);
  assert.equal(r.body.orders[0].status, 'Placed');
  assert.equal(await c.avail(1), 26); assert.equal(await c.avail(2), 10);
  assert.equal(r.body.stock[1].available, 26); // response carries fresh stock, so no extra call is needed
});

test('cannot order more than available; nothing is reserved on failure (atomic)', async t => {
  const c = await setup(); t.after(c.s.close);
  const r = await c.place(c.asha, [{ itemId: '1', qty: 5 }, { itemId: '2', qty: 13 }]);
  assert.equal(r.status, 409); assert.equal(r.body.error, 'insufficient_stock');
  assert.deepEqual(r.body.detail.items.map(i => [i.itemId, i.available]), [['2', 12]]);
  assert.equal(await c.avail(1), 30); assert.equal(await c.avail(2), 12);
});

test('two customers competing for the last units: second one is refused', async t => {
  const c = await setup(); t.after(c.s.close);
  assert.equal((await c.place(c.asha, [{ itemId: '2', qty: 9 }])).status, 200);
  const r = await c.place(c.ben, [{ itemId: '2', qty: 4 }]);
  assert.equal(r.status, 409); assert.equal(r.body.detail.items[0].available, 3);
  assert.equal((await c.place(c.ben, [{ itemId: '2', qty: 3 }])).status, 200);
  assert.equal(await c.avail(2), 0);
  assert.equal((await c.s.stock())[2].status, 'Out of Stock');
});

test('parallel requests never oversell', async t => {
  const c = await setup(); t.after(c.s.close);
  const rs = await Promise.all(Array.from({ length: 10 }, (_, i) => c.place(i % 2 ? c.asha : c.ben, [{ itemId: '2', qty: 2 }], { clientRef: 'p' + i })));
  assert.equal(rs.filter(r => r.status === 200).length, 6);
  assert.equal(rs.filter(r => r.status === 409).length, 4);
  assert.equal(await c.avail(2), 0);
});

test('farmer rejects: stock is restored', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 10 }])).body.orders[0];
  assert.equal(await c.avail(1), 20);
  const r = await c.act(c.raju, o.id, 'reject');
  assert.equal(r.body.order.status, 'Rejected');
  assert.equal(await c.avail(1), 30);
  assert.equal(r.body.stock[1].available, 30);
});

test('farmer accepts then customer cancels: stock is restored', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 10 }])).body.orders[0];
  assert.equal((await c.act(c.raju, o.id, 'accept')).body.order.status, 'Accepted');
  assert.equal(await c.avail(1), 20);
  assert.equal((await c.act(c.asha, o.id, 'cancel')).body.order.status, 'Cancelled');
  assert.equal(await c.avail(1), 30);
});

test('customer edits quantity: stock moves by the difference and farmer must re-accept', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 10 }])).body.orders[0];
  await c.act(c.raju, o.id, 'accept');
  let r = await c.act(c.asha, o.id, 'edit', { items: [{ itemId: '1', qty: 6 }] });
  assert.equal(r.body.order.status, 'Placed'); assert.equal(await c.avail(1), 24);
  r = await c.act(c.asha, o.id, 'edit', { items: [{ itemId: '1', qty: 31 }] });
  assert.equal(r.status, 409); assert.equal(await c.avail(1), 24); // failed edit leaves stock alone
  r = await c.act(c.asha, o.id, 'edit', { items: [{ itemId: '1', qty: 20 }, { itemId: '3', qty: 2 }] });
  assert.equal(r.status, 200); assert.equal(await c.avail(1), 10); assert.equal(await c.avail(3), 13);
  assert.equal(r.body.order.items.length, 2);
});

test('farmer modifies (reduces): stock returns, customer approves or cancels', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 10 }, { itemId: '2', qty: 4 }])).body.orders[0];
  let r = await c.act(c.raju, o.id, 'modify', { items: [{ itemId: '1', qty: 6 }, { itemId: '2', qty: 0 }] });
  assert.equal(r.body.order.status, 'Modified');
  assert.equal(await c.avail(1), 24); assert.equal(await c.avail(2), 12);
  assert.equal((await c.act(c.raju, o.id, 'accept')).status, 409); // farmer cannot accept own change
  r = await c.act(c.asha, o.id, 'approve');
  assert.equal(r.body.order.status, 'Accepted');
  assert.equal(await c.avail(1), 24); // approving does not change stock again
  // a second order, farmer modifies, customer cancels
  const o2 = (await c.place(c.ben, [{ itemId: '3', qty: 5 }])).body.orders[0];
  await c.act(c.raju, o2.id, 'modify', { items: [{ itemId: '3', qty: 2 }] });
  assert.equal(await c.avail(3), 13);
  await c.act(c.ben, o2.id, 'cancel');
  assert.equal(await c.avail(3), 15);
});

test('farmer cannot raise quantities or remove everything via modify', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  assert.equal((await c.act(c.raju, o.id, 'modify', { items: [{ itemId: '1', qty: 6 }] })).body.error, 'farmer_cannot_increase');
  assert.equal((await c.act(c.raju, o.id, 'modify', { items: [{ itemId: '1', qty: 0 }] })).body.error, 'use_reject_or_cancel');
  assert.equal((await c.act(c.raju, o.id, 'modify', { items: [{ itemId: '9', qty: 1 }] })).body.error, 'item_not_in_order');
  assert.equal(await c.avail(1), 25);
});

test('state machine: invalid transitions are refused and leave stock unchanged', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  assert.equal((await c.act(c.raju, o.id, 'collect')).body.error, 'invalid_transition'); // not accepted yet
  await c.act(c.raju, o.id, 'reject');
  for (const a of ['accept', 'reject', 'modify', 'collect']) assert.equal((await c.act(c.raju, o.id, a, { items: [{ itemId: '1', qty: 1 }] })).status, 409, a);
  for (const a of ['cancel', 'edit', 'approve']) assert.equal((await c.act(c.asha, o.id, a, { items: [{ itemId: '1', qty: 1 }] })).status, 409, a);
  assert.equal(await c.avail(1), 30); // released exactly once
});

test('collected orders keep stock sold and cannot be cancelled', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  await c.act(c.raju, o.id, 'accept');
  assert.equal((await c.act(c.raju, o.id, 'collect')).body.order.status, 'Collected');
  assert.equal((await c.act(c.asha, o.id, 'cancel')).status, 409);
  assert.equal(await c.avail(1), 25);
});

test('permissions: only the right party can act; strangers cannot see orders', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  assert.equal((await c.act(c.asha, o.id, 'accept')).status, 403);     // customer cannot accept
  assert.equal((await c.act(c.raju, o.id, 'cancel')).status, 403);     // farmer cannot cancel as customer
  assert.equal((await c.act(c.latha, o.id, 'accept')).status, 404);    // another farmer
  assert.equal((await c.act(c.ben, o.id, 'cancel')).status, 404);      // another customer
  assert.equal((await c.s.call('GET', '/orders', { token: c.ben.token })).body.orders.length, 0);
  assert.equal((await c.s.call('POST', `/orders/${o.id}/action`, { body: { action: 'accept' } })).status, 401);
  assert.equal((await c.act(c.raju, o.id, 'explode')).status, 400);
});

test('organizer can resolve an order on a farmer\'s behalf', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  assert.equal((await c.act(c.org, o.id, 'reject')).body.order.status, 'Rejected');
  assert.equal(await c.avail(1), 30);
});

test('validation: quantities, items, farmers and pre-order flag', async t => {
  const c = await setup(); t.after(c.s.close);
  for (const q of [0, -1, 'x', null, 1e9]) assert.equal((await c.place(c.asha, [{ itemId: '1', qty: q }])).status, 400, String(q));
  assert.equal((await c.place(c.asha, [{ itemId: '1', qty: 1 }, { itemId: '1', qty: 1 }])).body.error, 'duplicate_item');
  assert.equal((await c.place(c.asha, [{ itemId: '4', qty: 1 }])).body.error, 'item_not_from_farmer'); // Latha's item sent to Raju
  assert.equal((await c.place(c.asha, [])).body.error, 'no_items');
  const r = await c.s.call('POST', '/orders', { token: c.asha.token, body: { marketDate: '2026-12-13', orders: [{ farmerPhone: PHONES.sanjeev, items: [{ itemId: '6', qty: 1 }] }] } });
  assert.equal(r.body.error, 'farmer_not_taking_preorders');
  const u = await c.s.call('POST', '/orders', { token: c.asha.token, body: { marketDate: '2026-12-13', orders: [{ farmerPhone: '9000000099', items: [] }] } });
  assert.equal(u.body.error, 'unknown_farmer');
  assert.equal((await c.s.call('POST', '/orders', { token: c.asha.token, body: { marketDate: '1999-01-01', orders: [{}] } })).status, 404);
  const self = await c.s.call('POST', '/orders', { token: c.raju.token, body: { marketDate: '2026-12-13', orders: [{ farmerPhone: PHONES.raju, items: [{ itemId: '1', qty: 1 }] }] } });
  assert.equal(self.body.error, 'cannot_order_from_self');
  assert.equal(await c.avail(1), 30);
});

test('one request can order from several farmers; all-or-nothing', async t => {
  const c = await setup(); t.after(c.s.close);
  const body = { marketDate: '2026-12-13', customerName: 'A', clientRef: 'r1', orders: [
    { farmerPhone: PHONES.raju, items: [{ itemId: '1', qty: 2 }] },
    { farmerPhone: PHONES.latha, items: [{ itemId: '4', qty: 9 }] }] };
  const bad = await c.s.call('POST', '/orders', { token: c.asha.token, body });
  assert.equal(bad.status, 409); assert.equal(await c.avail(1), 30);
  body.orders[1].items[0].qty = 3;
  const ok = await c.s.call('POST', '/orders', { token: c.asha.token, body });
  assert.equal(ok.body.orders.length, 2); assert.equal(await c.avail(4), 2);
});

test('idempotency: retrying the same clientRef does not double reserve', async t => {
  const c = await setup(); t.after(c.s.close);
  const a = await c.place(c.asha, [{ itemId: '1', qty: 5 }], { clientRef: 'same' });
  const b = await c.place(c.asha, [{ itemId: '1', qty: 5 }], { clientRef: 'same' });
  assert.equal(b.body.idempotent, true); assert.equal(b.body.orders[0].id, a.body.orders[0].id);
  assert.equal(await c.avail(1), 25);
});

test('untracked items (no quantity) can be ordered without limit but are still recorded', async t => {
  const c = await setup(); t.after(c.s.close);
  const r = await c.s.call('POST', '/orders', { token: c.asha.token, body: { marketDate: '2026-12-13', orders: [{ farmerPhone: PHONES.latha, items: [{ itemId: '5', qty: 40 }] }] } });
  assert.equal(r.status, 200); assert.equal(r.body.stock[5].available, null);
});

test('farmer stock controls: out of stock blocks new orders, total cannot drop below reserved', async t => {
  const c = await setup(); t.after(c.s.close);
  await c.place(c.asha, [{ itemId: '1', qty: 10 }]);
  const setS = (who, body) => c.s.call('POST', '/markets/2026-12-13/stock', { token: who.token, body });
  assert.equal((await setS(c.raju, { itemId: '1', total: 8 })).body.error, 'total_below_reserved');
  assert.equal((await setS(c.raju, { itemId: '1', total: 12 })).body.available, 2);
  assert.equal((await setS(c.latha, { itemId: '1', oos: true })).status, 403);
  assert.equal((await setS(c.raju, { itemId: '1', oos: true })).body.status, 'Out of Stock');
  assert.equal((await c.place(c.ben, [{ itemId: '1', qty: 1 }])).body.error, 'insufficient_stock');
  assert.equal((await setS(c.raju, { itemId: '1', oos: false })).body.status, 'Low Stock');
  assert.equal((await setS(c.raju, { itemId: '99', oos: true })).status, 404);
  assert.equal((await setS(c.raju, { itemId: '1', total: -2 })).status, 400);
  assert.equal((await setS(c.org, { itemId: '1', total: 40 })).body.available, 30); // organizer override
});

test('republishing keeps reservations and never lets total fall below reserved', async t => {
  const c = await setup(); t.after(c.s.close);
  await c.place(c.asha, [{ itemId: '1', qty: 10 }]);
  const edited = JSON.parse(JSON.stringify(FIXTURE)); edited.items[0].qty = '4'; edited.items = edited.items.filter(i => i.id !== 3);
  await c.s.publish(c.org.token, edited);
  const st = await c.s.stock();
  assert.equal(st[1].total, 10); assert.equal(st[1].available, 0); assert.equal(st[3], undefined);
});

test('ordering cutoff blocks new orders and late customer changes', async t => {
  const c = await setup(); t.after(c.s.close);
  const withCutoff = JSON.parse(JSON.stringify(FIXTURE)); withCutoff.market.cutoffAt = c.s.clock.t + 3600 * 1000;
  await c.s.publish(c.org.token, withCutoff);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 2 }])).body.orders[0];
  await c.act(c.raju, o.id, 'accept');
  c.s.clock.t += 2 * 3600 * 1000;
  assert.equal((await c.place(c.ben, [{ itemId: '1', qty: 1 }])).body.error, 'ordering_closed');
  assert.equal((await c.act(c.asha, o.id, 'cancel')).body.error, 'ordering_closed');
  assert.equal((await c.act(c.raju, o.id, 'collect')).status, 200); // farmers can still serve
});

test('listing: each side sees its own orders and can fetch incrementally', async t => {
  const c = await setup(); t.after(c.s.close);
  const o1 = (await c.place(c.asha, [{ itemId: '1', qty: 1 }])).body.orders[0];
  c.s.clock.t += 1000;
  const mine = (await c.s.call('GET', '/orders', { token: c.asha.token })).body;
  assert.equal(mine.orders.length, 1);
  assert.equal((await c.s.call('GET', '/orders', { token: c.raju.token })).body.orders.length, 1);
  assert.equal((await c.s.call('GET', '/orders', { token: c.latha.token })).body.orders.length, 0);
  c.s.clock.t += 1000;
  await c.act(c.raju, o1.id, 'accept');
  const delta = (await c.s.call('GET', `/orders?since=${mine.cursor + 1}`, { token: c.asha.token })).body;
  assert.equal(delta.orders.length, 1); assert.equal(delta.orders[0].status, 'Accepted');
  const none = (await c.s.call('GET', `/orders?since=${delta.cursor + 1}`, { token: c.asha.token })).body;
  assert.equal(none.orders.length, 0);
});

test('organizer listing: scope=all shows every order; without it an organizer still sees only their own', async t => {
  const c = await setup(); t.after(c.s.close);
  const a = (await c.place(c.asha, [{ itemId: '1', qty: 2 }])).body.orders[0];
  const b = (await c.place(c.ben, [{ itemId: '3', qty: 1 }])).body.orders[0];
  const all = (await c.s.call('GET', '/orders?scope=all', { token: c.org.token })).body;
  assert.equal(all.scope, 'all');
  assert.deepEqual(all.orders.map(o => o.id).sort(), [a.id, b.id].sort());
  const own = (await c.s.call('GET', '/orders', { token: c.org.token })).body;
  assert.equal(own.scope, 'mine');
  assert.deepEqual(own.orders, []); // the organizer placed none of these
  const asha = (await c.s.call('GET', '/orders', { token: c.asha.token })).body;
  assert.equal(asha.scope, 'mine');
  assert.deepEqual(asha.orders.map(o => o.id), [a.id]);
  const raju = (await c.s.call('GET', '/orders', { token: c.raju.token })).body; // farmer of both orders
  assert.deepEqual(raju.orders.map(o => o.id).sort(), [a.id, b.id].sort());
  assert.deepEqual((await c.s.call('GET', '/orders', { token: c.latha.token })).body.orders, []);
  assert.equal((await c.s.call('GET', '/orders')).status, 401);
  // scope=all is ignored for people who are not organizers
  const wide = (await c.s.call('GET', '/orders?scope=all', { token: c.asha.token })).body;
  assert.equal(wide.scope, 'mine');
  assert.deepEqual(wide.orders.map(o => o.id), [a.id]);
  assert.deepEqual((await c.s.call('GET', '/orders?scope=all', { token: c.raju.token })).body.orders.map(o => o.id).sort(), [a.id, b.id].sort());
});

test('organizer listing: the market-day filter narrows it, and does not widen a customer list', async t => {
  const c = await setup(); t.after(c.s.close);
  const a = (await c.place(c.asha, [{ itemId: '1', qty: 1 }])).body.orders[0];
  const today = (await c.s.call('GET', '/orders?scope=all&date=2026-12-13', { token: c.org.token })).body;
  assert.deepEqual(today.orders.map(o => o.id), [a.id]);
  assert.deepEqual((await c.s.call('GET', '/orders?scope=all&date=2026-12-20', { token: c.org.token })).body.orders, []);
  // a customer's list is scoped by phone only, so a stray date cannot show them someone else's order
  const asha = (await c.s.call('GET', '/orders?date=2026-12-20', { token: c.asha.token })).body;
  assert.deepEqual(asha.orders.map(o => o.id), [a.id]);
  const ben = (await c.s.call('GET', '/orders?date=2026-12-13', { token: c.ben.token })).body;
  assert.deepEqual(ben.orders, []);
});

test('organizer listing: acting on someone else\'s order updates the organizer list and the stock', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 4 }])).body.orders[0];
  assert.equal((await c.act(c.org, o.id, 'accept')).status, 200);
  const all = (await c.s.call('GET', '/orders?scope=all', { token: c.org.token })).body;
  assert.equal(all.orders.find(x => x.id === o.id).status, 'Accepted');
  assert.equal((await c.act(c.org, o.id, 'reject')).status, 200);
  assert.equal(await c.avail(1), 30);
});

test('stock endpoint supports ETag so unchanged polls are cheap', async t => {
  const c = await setup(); t.after(c.s.close);
  const a = await c.s.call('GET', '/markets/2026-12-13/stock');
  const etag = a.headers.get('etag');
  assert.ok(etag);
  assert.equal((await c.s.call('GET', '/markets/2026-12-13/stock', { headers: { 'If-None-Match': etag } })).status, 304);
  await c.place(c.asha, [{ itemId: '1', qty: 1 }]);
  assert.equal((await c.s.call('GET', '/markets/2026-12-13/stock', { headers: { 'If-None-Match': etag } })).status, 200);
  assert.equal((await c.s.call('GET', '/markets/2099-01-01/stock')).status, 404);
});

test('audit trail records every transition', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  await c.act(c.raju, o.id, 'accept'); await c.act(c.asha, o.id, 'cancel');
  const ev = c.s.app.db.prepare('SELECT action,role FROM order_events WHERE order_id=? ORDER BY id').all(o.id).map(e => `${e.role}:${e.action}`);
  assert.deepEqual(ev, ['customer:place', 'farmer:accept', 'customer:cancel']);
});

test('stale version is rejected (concurrent edits)', async t => {
  const c = await setup(); t.after(c.s.close);
  const o = (await c.place(c.asha, [{ itemId: '1', qty: 5 }])).body.orders[0];
  await c.act(c.raju, o.id, 'accept');
  const r = await c.act(c.asha, o.id, 'cancel', { expectedVersion: o.version });
  assert.equal(r.body.error, 'stale_order');
  assert.equal(await c.avail(1), 25);
});
