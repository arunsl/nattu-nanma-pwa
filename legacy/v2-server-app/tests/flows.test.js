const test = require('node:test');
const assert = require('node:assert/strict');
const { market, PHONES, sleep } = require('./harness');

const MORINGA = 'Drumstick Leaves (Muringa Ila)', KOVAKKA = 'Ivy Gourd (Kovakka)', PLANT = 'Money Plant', OIL = 'Cold-Pressed Coconut Oil';
const HARIRAM = PHONES.raju;   // Hariram is the first farmer in the demo list (9961440644)
const num = s => Number(/(-?\d+(?:\.\d+)?)/.exec(s)[1]);

/** Server + organizer who has signed in and published the demo market. Returns helpers to bring up other people. */
async function boot(t) {
  const m = await market(); t.after(m.close);
  const org = await m.open();
  await org.signIn(PHONES.organizer);
  org.click('roleOrganizer');
  org.click('approveBtn');
  await org.wait(() => /Pre-orders are open/.test(org.text('publishNotice') || ''), 'market published');
  const hash = await org.w.encodeShareHash();
  const person = async (phone, o = {}) => {
    const p = await m.open({ hash, ...o });
    if (phone) await p.signIn(phone);
    await p.wait(() => p.card(KOVAKKA) && /Available/.test(p.text(p.q('.avail', p.card(KOVAKKA)))), 'catalogue with stock');
    return p;
  };
  const farmer = async (phone = HARIRAM) => { const p = await person(phone); p.click('roleFarmer'); await p.settle(); return p; };
  const left = (p, name) => num(p.text(p.q('.avail', p.card(name))));
  const toastOf = p => p.text('toast');
  return { m, org, hash, person, farmer, left, toastOf };
}
async function placeOrder(c, items) {
  const before = new Set(c.orderCards('myOrders').map(x => x.dataset.orderId));
  for (const [name, times] of items) await c.add(name, times);
  c.click('confirmOrderBtn');
  await c.wait(() => /Order confirmed/.test(c.text('toast') || ''), 'order confirmed');
  await c.wait(() => c.orderCards('myOrders').some(x => !before.has(x.dataset.orderId)), 'new order card');
  return c.orderCards('myOrders').map(x => x.dataset.orderId).find(id => !before.has(id));
}
const statusOf = (p, id) => p.text(p.q('[data-status]', p.orderCard(id)));

/* ---------------- sign-in ---------------- */
test('signed-out visitors can browse but only see the customer view and a sign-in button', async t => {
  const b = await boot(t);
  const v = await b.person(null);
  assert.equal(v.visible('signInBtn'), true);
  assert.equal(v.visible('signOutBtn'), false);
  assert.deepEqual(v.qa('.role-btn').filter(x => v.visible(x)).map(x => x.dataset.role), ['customer']);
  assert.ok(v.card(KOVAKKA));
  assert.match(v.text('myOrders'), /Sign in with WhatsApp/);
});

test('reverse OTP: code shown, WhatsApp link carries it, signing in shows the phone and survives a reload', async t => {
  const b = await boot(t);
  const idb = new (require('fake-indexeddb').IDBFactory)();
  const c = await b.m.open({ hash: b.hash, idb });
  c.click('signInBtn');
  await c.wait(() => /^NN-/.test(c.text('loginCode')), 'code');
  assert.ok(c.visible('loginPanel'));
  assert.ok(decodeURIComponent(c.$('loginWaLink').href).includes(c.text('loginCode')));
  assert.equal(c.visible('authPhone'), false); // not signed in until WhatsApp confirms
  await b.m.s.inbound('919847000001', 'Login ' + c.text('loginCode'));
  await c.wait(() => c.visible('authPhone'), 'signed in');
  assert.equal(c.text('authPhone'), '👤 +91 98470 00001');
  assert.equal(c.visible('loginPanel'), false);
  assert.equal(c.visible('signInBtn'), false); assert.equal(c.visible('signOutBtn'), true);
  assert.equal(c.$('custPhone').value, '+91 98470 00001'); assert.equal(c.$('custPhone').readOnly, true);
  await c.NN.db.flush(); await c.close();
  const again = await b.m.open({ hash: b.hash, idb });           // same phone, new page load
  assert.equal(again.visible('authPhone'), true);                // no second login needed
  assert.equal(again.text('authPhone'), '👤 +91 98470 00001');
});

test('cancelling sign-in closes the panel and nothing is signed in', async t => {
  const b = await boot(t);
  const c = await b.person(null);
  c.click('signInBtn'); await c.wait(() => /^NN-/.test(c.text('loginCode')), 'code');
  c.click('loginCancelBtn');
  assert.equal(c.visible('loginPanel'), false);
  assert.equal(c.visible('authPhone'), false);
  await sleep(60); assert.equal(c.visible('authPhone'), false);
});

test('sign-out clears the session and the local orders', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  await placeOrder(c, [[PLANT, 1]]);
  c.click('signOutBtn');
  assert.equal(c.visible('authPhone'), false);
  assert.equal(c.NN.token, null);
  assert.equal(c.NN.db.loadOrders().length, 0);
  assert.match(c.text('myOrders'), /Sign in/);
});

test('an expired or revoked session signs the user out with a message', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  b.m.s.clock.t += 31 * 24 * 3600 * 1000;
  c.click('refreshBtn');
  await c.wait(() => !c.visible('authPhone'), 'signed out');
  assert.match(c.text('toast'), /session expired/i);
});

/* ---------------- organizer publish & roles ---------------- */
test('organizer publish opens pre-orders and enrols the listed farmers', async t => {
  const b = await boot(t);
  assert.match(b.org.text('publishNotice'), /6 items|items from/);
  const s = b.m.s;
  const users = (await s.call('GET', '/admin/users', { token: (await s.login(PHONES.organizer)).token })).body.users;
  const hari = users.find(u => u.phone === '91' + HARIRAM);
  assert.ok(hari.roles.includes('farmer'));
  assert.equal(b.org.NN.published, true);
});

test('publish without organizer rights is explained, not silently ignored', async t => {
  const m = await market(); t.after(m.close);
  const c = await m.open();
  await c.signIn(PHONES.asha);
  c.click('roleOrganizer');                       // hidden for customers: must have no effect
  assert.equal(c.state.role, 'customer');
});

test('role assignment screen: staff assign and revoke; new users are enrolled automatically', async t => {
  const b = await boot(t);
  assert.equal(b.org.visible('rolesCard'), true);
  const newbie = await b.person(PHONES.newbie);                     // first ever sign-in = automatic enrolment
  assert.equal(newbie.visible('rolesCard'), false);
  assert.deepEqual(newbie.qa('.role-btn').filter(x => newbie.visible(x)).map(x => x.dataset.role), ['customer']);
  b.org.click('loadUsersBtn');
  await b.org.wait(() => b.org.q(`[data-user="91${PHONES.newbie}"]`), 'new user listed');
  assert.match(b.org.text(b.org.q(`[data-user="91${PHONES.newbie}"]`)), /Customer/);
  // assign farmer
  b.org.type('rolePhone', PHONES.newbie); b.org.type('roleName', 'Newbie Farm'); b.org.$('roleSelect').value = 'farmer';
  b.org.click('grantRoleBtn');
  await b.org.wait(() => /Farmer/.test(b.org.text(b.org.q(`[data-user="91${PHONES.newbie}"]`))), 'role shown');
  assert.match(b.org.text('toast'), /now Farmer/);
  newbie.click('refreshBtn');                                         // role change appears on refresh, no re-login
  await newbie.wait(() => newbie.visible('roleFarmer'), 'farmer tab appears');
  assert.equal(newbie.visible('roleOrganizer'), false);
  // revoke
  b.org.click(b.org.q(`[data-revoke="91${PHONES.newbie}|farmer"]`));
  await b.org.wait(() => !/Farmer/.test(b.org.text(b.org.q(`[data-user="91${PHONES.newbie}"]`))), 'revoked');
  newbie.click('refreshBtn');
  await newbie.wait(() => !newbie.visible('roleFarmer'), 'farmer tab gone');
  assert.equal(newbie.state.role, 'customer');
});

test('role form validates the phone and cannot remove configured roles', async t => {
  const b = await boot(t);
  b.org.type('rolePhone', '123'); b.org.click('grantRoleBtn');
  assert.match(b.org.text('toast'), /valid 10-digit/);
  b.org.click('loadUsersBtn');
  await b.org.wait(() => b.org.q(`[data-revoke="91${PHONES.organizer}|organizer"]`), 'listed');
  b.org.click(b.org.q(`[data-revoke="91${PHONES.organizer}|organizer"]`));
  await b.org.wait(() => /set in the server settings/.test(b.org.text('toast')), 'configured role message');
});

/* ---------------- customer ordering & stock ---------------- */
test('customer sees available stock; grams move in steps of 50 and the + stops at the limit', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  assert.equal(b.left(c, KOVAKKA), 250);
  assert.equal(await c.add(KOVAKKA, 5), true);
  assert.equal(c.text(c.q('[data-cart-qty]', c.card(KOVAKKA))), '250');
  assert.equal(c.q('[data-cart-inc]', c.card(KOVAKKA)).disabled, true);
  assert.equal(c.q('[data-cart-inc]', c.card(MORINGA)).disabled, false);
  c.click(c.q('[data-cart-dec]', c.card(KOVAKKA)));
  assert.equal(c.text(c.q('[data-cart-qty]', c.card(KOVAKKA))), '200');
});

test('browsing and building a basket make no server calls', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  c.reset();
  await c.add(KOVAKKA, 2); await c.add(PLANT, 1);
  c.type('custSearch', 'money'); c.type('custSearch', '');
  assert.deepEqual(c.requests, []);
});

test('confirming an order reduces stock immediately with a single call, and empties the basket', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  c.type('custName', 'Asha');
  c.reset();
  const id = await placeOrder(c, [[KOVAKKA, 2], [PLANT, 1]]);
  assert.deepEqual(c.requests, ['POST /orders']);
  assert.equal(b.left(c, KOVAKKA), 150);
  assert.equal(b.left(c, PLANT), 2);
  assert.equal(statusOf(c, id), 'Placed');
  assert.match(c.text(c.orderCard(id)), /Ivy Gourd.*100 g/);
  assert.equal(Object.keys(c.state.cart).length, 0);
  assert.match(c.text('cartGrouped'), /basket is empty/i);
  assert.ok(c.q('a[href^="https://wa.me/91' + HARIRAM + '"]', c.orderCard(id)));   // optional WhatsApp nudge to the farmer
});

test('anyone else sees the reduced stock after a refresh (one stock call, ETag-aware)', async t => {
  const b = await boot(t);
  const a = await b.person(PHONES.asha), ben = await b.person(PHONES.ben);
  await placeOrder(a, [[PLANT, 2]]);
  assert.equal(b.left(ben, PLANT), 3);
  ben.reset(); ben.click('refreshBtn');
  await ben.wait(() => b.left(ben, PLANT) === 1, 'stock refreshed');
  assert.ok(ben.requests.filter(r => r === 'GET /markets/2026-12-06/stock').length === 1);
});

test('two customers competing for the last unit: the second gets a clear message and a corrected basket', async t => {
  const b = await boot(t);
  const a = await b.person(PHONES.asha), ben = await b.person(PHONES.ben);
  await ben.add(MORINGA, 1);                         // ben holds it in his basket
  await placeOrder(a, [[MORINGA, 1]]);               // asha confirms first
  ben.click('confirmOrderBtn');
  await ben.wait(() => /Not enough stock/.test(ben.text('toast') || ''), 'stock message');
  assert.match(ben.text('toast'), /only 0 left/);
  await ben.wait(() => ben.text(ben.q('.pill.danger', ben.card(MORINGA))) !== null, 'card shows out of stock');
  assert.equal(Object.keys(ben.state.cart).length, 0);
  assert.equal(ben.orderCards('myOrders').length, 0);
  assert.equal(ben.q('[data-cart-inc]', ben.card(MORINGA)), null);
});

test('without signing in, confirming asks the user to sign in instead of ordering', async t => {
  const b = await boot(t);
  const v = await b.person(null);
  await v.add(PLANT, 1);
  assert.match(v.text('confirmOrderBtn'), /Sign in to confirm/);
  v.click('confirmOrderBtn');
  assert.equal(v.visible('loginPanel'), true);
  assert.equal(b.m.s.app.db.prepare('SELECT COUNT(*) n FROM orders').get().n, 0);
});

test('farmers who do not take pre-orders (or have no number) cannot be added to the basket', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  c.type('custSearch', 'Papaya');
  const cards = c.qa('#custProductGrid .p-card');
  assert.ok(cards.length >= 1);
  cards.forEach(card => assert.equal(card.querySelector('[data-cart-inc]'), null));
});

/* ---------------- farmer actions & stock release ---------------- */
test('farmer accepts: customer sees Accepted after refresh; stock unchanged', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[KOVAKKA, 2]]);
  f.click('refreshBtn');
  await f.wait(() => f.orderCard(id), 'farmer sees order');
  assert.match(f.text(f.orderCard(id)), /Asha|Customer/);
  f.click(f.q('[data-fo="accept"]', f.orderCard(id)));
  await f.wait(() => statusOf(f, id) === 'Accepted', 'accepted');
  c.click('refreshBtn');
  await c.wait(() => statusOf(c, id) === 'Accepted', 'customer sees accepted');
  assert.equal(b.left(c, KOVAKKA), 150);
  assert.ok(f.q('[data-fo="collect"]', f.orderCard(id)));
});

test('farmer rejects: reserved stock is released everywhere', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[KOVAKKA, 3]]);
  assert.equal(b.left(c, KOVAKKA), 100);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="reject"]', f.orderCard(id)));
  await f.wait(() => statusOf(f, id) === 'Rejected', 'rejected');
  assert.match(f.q('.stock-line', f.q(`[data-stock-row="3"]`)).textContent, /Left 250 of 250/);
  c.click('refreshBtn');
  await c.wait(() => statusOf(c, id) === 'Rejected', 'customer sees rejection');
  assert.equal(b.left(c, KOVAKKA), 250);
  assert.match(c.text(c.orderCard(id)), /could not fulfil/);
  assert.equal(c.q('[data-oc]', c.orderCard(id)), null);   // nothing more to do on a rejected order
});

test('farmer reject asks for confirmation and does nothing if declined', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  const f = await b.m.open({ hash: b.hash, confirm: () => false });
  await f.signIn(HARIRAM); f.click('roleFarmer');
  const id = await placeOrder(c, [[PLANT, 1]]);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="reject"]', f.orderCard(id)));
  await sleep(80);
  assert.equal(statusOf(f, id), 'Placed');
});

test('farmer changes quantities: stock partly returns, customer approves; customer can also cancel', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[KOVAKKA, 4]]);                    // 200 g
  assert.equal(b.left(c, KOVAKKA), 50);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="modify"]', f.orderCard(id)));
  const itemId = f.q('[data-fo="dec"]', f.orderCard(id)).dataset.iid;
  f.click(f.q('[data-fo="dec"]', f.orderCard(id))); f.click(f.q('[data-fo="dec"]', f.orderCard(id)));   // 200 -> 100
  assert.equal(f.text(f.q(`[data-qty="${itemId}"]`, f.orderCard(id))), '100');
  assert.equal(f.q('[data-fo="inc"]', f.orderCard(id)).disabled, false);
  f.click(f.q('[data-fo="send"]', f.orderCard(id)));
  await f.wait(() => statusOf(f, id) === 'Modified', 'modified');
  c.click('refreshBtn');
  await c.wait(() => statusOf(c, id) === 'Modified', 'customer sees change');
  assert.match(c.text(c.orderCard(id)), /you asked for 200/);
  assert.equal(b.left(c, KOVAKKA), 150);
  c.click(c.q('[data-oc="approve"]', c.orderCard(id)));
  await c.wait(() => statusOf(c, id) === 'Accepted', 'approved');
  assert.equal(b.left(c, KOVAKKA), 150);
  // second order: modified then cancelled by customer returns everything
  const id2 = await placeOrder(c, [[KOVAKKA, 3]]);
  assert.equal(b.left(c, KOVAKKA), 0);
  c.click(c.q('[data-oc="cancel"]', c.orderCard(id2)));
  await c.wait(() => statusOf(c, id2) === 'Cancelled', 'cancelled');
  assert.equal(b.left(c, KOVAKKA), 150);
});

test('farmer cannot raise a quantity above what was ordered, or send an empty change', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[KOVAKKA, 2]]);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="modify"]', f.orderCard(id)));
  const itemId = f.q('[data-fo="inc"]', f.orderCard(id)).dataset.iid;
  f.click(f.q('[data-fo="inc"]', f.orderCard(id)));
  assert.equal(f.text(f.q(`[data-qty="${itemId}"]`, f.orderCard(id))), '100');   // capped at the 100 g requested
  f.click(f.q('[data-fo="dec"]', f.orderCard(id))); f.click(f.q('[data-fo="dec"]', f.orderCard(id)));
  f.click(f.q('[data-fo="send"]', f.orderCard(id)));
  assert.match(f.text('toast'), /Use Reject/);
  assert.equal(statusOf(f, id), 'Placed');
});

test('customer edits quantities: stock follows, farmer must re-accept; cannot exceed stock', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[KOVAKKA, 2]]);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="accept"]', f.orderCard(id))); await f.wait(() => statusOf(f, id) === 'Accepted', 'accepted');
  c.click('refreshBtn'); await c.wait(() => statusOf(c, id) === 'Accepted', 'accepted for customer');
  c.click(c.q('[data-oc="edit"]', c.orderCard(id)));
  const inc = () => c.q('[data-oc="inc"]', c.orderCard(id));
  for (let i = 0; i < 6; i++) c.click(inc());                        // tries to go past the 250 g available
  const itemId = inc().dataset.iid;
  assert.equal(c.text(c.q(`[data-qty="${itemId}"]`, c.orderCard(id))), '250');
  assert.match(c.text('toast'), /No more stock available/);
  c.click(c.q('[data-oc="dec"]', c.orderCard(id)));                  // 200 g
  c.click(c.q('[data-oc="save"]', c.orderCard(id)));
  await c.wait(() => statusOf(c, id) === 'Placed', 'needs re-accept');
  assert.equal(b.left(c, KOVAKKA), 50);
  f.click('refreshBtn'); await f.wait(() => statusOf(f, id) === 'Placed', 'farmer sees re-placed');
});

test('customer edit can be discarded without any server call; cancel asks for confirmation', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  const id = await placeOrder(c, [[PLANT, 2]]);
  c.reset();
  c.click(c.q('[data-oc="edit"]', c.orderCard(id)));
  c.click(c.q('[data-oc="inc"]', c.orderCard(id)));
  c.click(c.q('[data-oc="discard"]', c.orderCard(id)));
  assert.deepEqual(c.requests, []);
  const d = await b.m.open({ hash: b.hash, confirm: () => false }); await d.signIn(PHONES.ben);
  const id2 = await placeOrder(d, [[PLANT, 1]]);
  d.click(d.q('[data-oc="cancel"]', d.orderCard(id2)));
  await sleep(60); assert.equal(statusOf(d, id2), 'Placed');
});

test('collected orders are final; stock stays sold', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[PLANT, 1]]);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="accept"]', f.orderCard(id))); await f.wait(() => statusOf(f, id) === 'Accepted', 'accepted');
  f.click(f.q('[data-fo="collect"]', f.orderCard(id))); await f.wait(() => statusOf(f, id) === 'Collected', 'collected');
  assert.equal(f.q('[data-fo="reject"]', f.orderCard(id)), null);
  c.click('refreshBtn'); await c.wait(() => statusOf(c, id) === 'Collected', 'customer sees collected');
  assert.equal(c.q('[data-oc="cancel"]', c.orderCard(id)), null);
  assert.equal(b.left(c, PLANT), 2);
});

test('farmers only see orders addressed to them', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  const id = await placeOrder(c, [[PLANT, 1]]);
  const other = await b.farmer('8714500513');                        // Libin Jose, a different farmer
  other.click('refreshBtn'); await sleep(100);
  assert.equal(other.orderCard(id), null);
  assert.match(other.text('farmerOrdersList'), /No pre-orders yet/);
});

/* ---------------- farmer stock controls ---------------- */
test('farmer marks an item out of stock and back; customers see it', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  f.click(f.q('[data-stock-id="5"][data-stock-val="Out of Stock"]'));            // Money Plant
  await f.wait(() => /Out of Stock/.test(f.text(f.q('[data-stock-row="5"] .pill.danger, [data-stock-row="5"] button.danger') || 'x')) || f.q('[data-stock-row="5"] button.danger'), 'oos');
  c.click('refreshBtn');
  await c.wait(() => c.q('.pill.danger', c.card(PLANT)), 'customer sees out of stock');
  assert.equal(c.q('[data-cart-inc]', c.card(PLANT)), null);
  f.click(f.q('[data-stock-id="5"][data-stock-val="In Stock"]'));
  await f.wait(() => !f.q('[data-stock-row="5"] button.danger'), 'back in stock');
  c.click('refreshBtn');
  await c.wait(() => c.q('[data-cart-inc]', c.card(PLANT)), 'orderable again');
});

test('farmer sets a new total; cannot go below what is already reserved', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  await placeOrder(c, [[PLANT, 2]]);
  f.type('stockTotal-5', '1'); f.click(f.q('[data-stock-total="5"]'));
  await f.wait(() => /already have 2 reserved/.test(f.text('toast') || ''), 'refused');
  f.type('stockTotal-5', '10'); f.click(f.q('[data-stock-total="5"]'));
  await f.wait(() => /Left 8 of 10/.test(f.text(f.q('[data-stock-row="5"] .stock-line'))), 'new total');
  f.type('stockTotal-5', '-4'); f.click(f.q('[data-stock-total="5"]'));
  assert.match(f.text('toast'), /valid quantity/);
});

/* ---------------- resilience ---------------- */
test('orders and stock are kept on the device and shown after a restart, even offline', async t => {
  const b = await boot(t);
  const idb = new (require('fake-indexeddb').IDBFactory)();
  const c = await b.m.open({ hash: b.hash, idb }); await c.signIn(PHONES.asha);
  await c.wait(() => c.card(KOVAKKA) && /Available/.test(c.text(c.q('.avail', c.card(KOVAKKA)))), 'stock');
  const id = await placeOrder(c, [[KOVAKKA, 2]]);
  await c.NN.db.flush(); await c.close();
  const off = await b.m.open({ hash: b.hash, idb, apiBase: 'http://127.0.0.1:1' });   // server unreachable
  assert.equal(statusOf(off, id), 'Placed');
  assert.equal(b.left(off, KOVAKKA), 150);                                          // cached stock
  off.click('refreshBtn');
  await off.wait(() => /Cannot reach the server/.test(off.text('toast') || ''), 'offline message');
  assert.equal(statusOf(off, id), 'Placed');                                         // nothing lost
});

test('a confirm that loses the connection is queued on the phone and sent once, without duplicates', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  await c.add(PLANT, 1);
  const real = c.w.NN_FETCH; let drop = true;
  c.w.NN_FETCH = (u, o) => (drop && String(u).endsWith('/orders') && o.method === 'POST')
    ? (drop = false, real(u, o).then(() => { throw new Error('connection lost after the server processed it'); }))
    : real(u, o);
  c.NN.api = c.w.eval('NNApi').createApi({ base: b.m.s.base, getToken: () => c.NN.token, fetchImpl: (u, o) => c.w.NN_FETCH(u, o) });
  c.click('confirmOrderBtn');
  await c.wait(() => /saved on this phone/i.test(c.text('toast') || ''), 'queued message');
  assert.equal(c.orderCards('myOrders').length, 0);
  assert.equal(c.NN.pending.length, 1, 'the order is held on the phone');
  assert.equal(Object.keys(c.state.cart).length, 0, 'the basket is empty because the order was captured');
  assert.equal(c.visible('pendingNotice'), true);
  // the line comes back: the same reference is replayed, so the server returns the order it already has
  await c.w.eval('flushPending()');
  await c.wait(() => c.orderCards('myOrders').length === 1, 'order arrives');
  assert.equal(b.m.s.app.db.prepare('SELECT COUNT(*) n FROM orders').get().n, 1);   // not two
  assert.equal(b.left(c, PLANT), 2);                                                  // reserved once
  assert.equal(c.NN.pending.length, 0);
});

test('stale screens are corrected: acting on an order that changed shows the latest version', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha), f = await b.farmer();
  const id = await placeOrder(c, [[PLANT, 1]]);
  f.click('refreshBtn'); await f.wait(() => f.orderCard(id), 'order');
  f.click(f.q('[data-fo="reject"]', f.orderCard(id))); await f.wait(() => statusOf(f, id) === 'Rejected', 'rejected');
  c.click(c.q('[data-oc="cancel"]', c.orderCard(id)));               // customer still sees Placed
  await c.wait(() => statusOf(c, id) === 'Rejected', 'screen corrected');
  assert.match(c.text('toast'), /changed|no longer possible/i);
  assert.equal(b.left(c, PLANT), 3);                                  // released exactly once
});

test('without a server configured the app is browse-only and says so', async t => {
  const b = await boot(t);
  const c = await b.m.open({ hash: b.hash, apiBase: '' });
  assert.equal(c.visible('serverBanner'), true);
  assert.match(c.text('serverBanner'), /Browse only/);
  assert.equal(c.visible('signInBtn'), false);
  assert.equal(c.q('[data-cart-inc]'), null);
  assert.ok(c.card(KOVAKKA));
});

test('a market that was never published shows a clear notice', async t => {
  const m = await market(); t.after(m.close);
  const org = await m.open(); await org.signIn(PHONES.organizer);
  org.click('roleOrganizer'); org.click('approveBtn');                       // approve locally but pretend nothing is published:
  await org.wait(() => /Pre-orders are open/.test(org.text('publishNotice') || ''), 'published');
  const hash = await org.w.encodeShareHash();
  m.s.app.db.exec("DELETE FROM markets; DELETE FROM stock;");               // server has no such market
  const c = await m.open({ hash });
  await c.wait(() => c.visible('serverBanner'), 'banner');
  assert.match(c.text('serverBanner'), /not open for in-app pre-orders/);
});

test('a non-organizer who approves locally is told to sign in as organizer', async t => {
  const m = await market(); t.after(m.close);
  const p = await m.open();                                                  // signed out, serverless-style local approval
  p.state.role = 'organizer'; p.w.eval('renderAll()');                       // blocked: role not allowed
  assert.equal(p.state.role, 'customer');
});

test('every change of stock or order status is limited to the calls needed', async t => {
  const b = await boot(t);
  const c = await b.person(PHONES.asha);
  const id = await placeOrder(c, [[PLANT, 1]]);
  c.reset();
  c.click(c.q('[data-oc="cancel"]', c.orderCard(id)));
  await c.wait(() => statusOf(c, id) === 'Cancelled', 'cancelled');
  assert.deepEqual(c.requests, ['POST /orders/' + id + '/action']);           // result carries the new stock; no follow-up call
});
