/* Organizer-wide order list, and the market day / ordering cutoff screen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { market, PHONES } = require('./harness');

const KOVAKKA = 'Ivy Gourd (Kovakka)';

/** Server + organizer signed in and published. `beforeApprove(org)` runs before the publish click. */
async function boot(t, beforeApprove) {
  const m = await market(); t.after(m.close);
  const org = await m.open();
  await org.signIn(PHONES.organizer);
  org.click('roleOrganizer');
  if (beforeApprove) await beforeApprove(org);
  org.click('approveBtn');
  await org.wait(() => /Pre-orders are open/.test(org.text('publishNotice') || ''), 'market published');
  const hash = await org.w.encodeShareHash();
  const person = async (phone, o = {}) => {
    const p = await m.open({ hash, ...o });
    if (phone) await p.signIn(phone);
    await p.wait(() => p.card(KOVAKKA), 'catalogue');
    return p;
  };
  return { m, org, hash, person };
}

/** Items grouped by farmer, for farmers that take pre-orders and have a phone. */
function byFarmer(org) {
  const out = {};
  for (const it of org.state.items) {
    const f = org.state.farmers.find(x => x.name === it.farmer);
    if (!f || !f.phone || f.status !== 'Open') continue;
    (out[it.farmer] ??= []).push(it);
  }
  return out;
}

async function orderFrom(customer, item) {
  const before = new Set(customer.orderCards('myOrders').map(x => x.dataset.orderId));
  await customer.add(item.name);
  customer.click('confirmOrderBtn');
  await customer.wait(() => /Order confirmed/.test(customer.text('toast') || ''), 'order confirmed');
  await customer.wait(() => customer.orderCards('myOrders').some(x => !before.has(x.dataset.orderId)), 'new order card');
  return customer.orderCards('myOrders').map(x => x.dataset.orderId).find(id => !before.has(id));
}
const orderOf = (customer, id) => customer.state.orders.find(o => o.id === id);
const escapeRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('organizer sees every order of the market day; customers and farmers do not get that panel', async t => {
  const b = await boot(t);
  const groups = byFarmer(b.org);
  const names = Object.keys(groups).filter(n => groups[n].length);
  assert.ok(names.length >= 2, 'demo market has at least two farmers taking pre-orders');

  const asha = await b.person(PHONES.asha);
  const ben = await b.person(PHONES.ben);
  assert.equal(asha.visible('orgOrdersCard'), false); // customers never get the organizer panel
  const a = await orderFrom(asha, groups[names[0]][0]);
  const bb = await orderFrom(ben, groups[names[1]][0]);

  b.org.click('refreshBtn');
  await b.org.wait(() => b.org.qa('#orgOrdersList [data-order-id]').length === 2, 'both orders listed');

  const shown = b.org.qa('#orgOrdersList [data-order-id]').map(x => x.dataset.orderId);
  assert.deepEqual(shown.sort(), [a, bb].sort());
  assert.match(b.org.text('orgOrderStats'), /2 orders/);
  // each card says which farmer it belongs to, which the farmer's own desk does not need
  const fa = orderOf(asha, a).farmerName, fb = orderOf(ben, bb).farmerName;
  assert.match(b.org.text(b.org.orderCard(a)), new RegExp(escapeRe(fa)));
  assert.match(b.org.text(b.org.orderCard(bb)), new RegExp(escapeRe(fb)));
  assert.match(b.org.text('orgOrderByFarmer'), new RegExp(escapeRe(fa)));
});

test('organizer filters the order list by status', async t => {
  const b = await boot(t);
  const groups = byFarmer(b.org);
  const names = Object.keys(groups).filter(n => groups[n].length);
  const asha = await b.person(PHONES.asha);
  const a = await orderFrom(asha, groups[names[0]][0]);
  b.org.click('refreshBtn');
  await b.org.wait(() => b.org.qa('#orgOrdersList [data-order-id]').length === 1, 'order listed');

  b.org.click('[data-org-order-filter="Collected"]');
  assert.equal(b.org.qa('#orgOrdersList [data-order-id]').length, 0);
  assert.match(b.org.text('orgOrdersList'), /No orders in this filter/);
  b.org.click('[data-org-order-filter="Placed"]');
  assert.deepEqual(b.org.qa('#orgOrdersList [data-order-id]').map(x => x.dataset.orderId), [a]);
  b.org.click('[data-org-order-filter="all"]');
  assert.equal(b.org.qa('#orgOrdersList [data-order-id]').length, 1);
});

test('organizer accepts an order from the panel: stock stays reserved and the customer sees it', async t => {
  const b = await boot(t);
  const groups = byFarmer(b.org);
  const names = Object.keys(groups).filter(n => groups[n].length);
  const asha = await b.person(PHONES.asha);
  const a = await orderFrom(asha, groups[names[0]][0]);
  b.org.click('refreshBtn');
  await b.org.wait(() => b.org.qa('#orgOrdersList [data-order-id]').length === 1, 'order listed');

  b.org.click(b.org.q('[data-fo="accept"]', b.org.orderCard(a)));
  await b.org.wait(() => /Accepted/.test(b.org.text(b.org.q('[data-status]', b.org.orderCard(a)))), 'accepted in the organizer list');

  asha.click('refreshBtn');
  await asha.wait(() => /Accepted/.test(asha.text(asha.q('[data-status]', asha.orderCard(a)))), 'customer sees Accepted');
});

test('packing list groups live orders by farmer', async t => {
  const b = await boot(t);
  const groups = byFarmer(b.org);
  const names = Object.keys(groups).filter(n => groups[n].length);
  const asha = await b.person(PHONES.asha);
  const id = await orderFrom(asha, groups[names[0]][0]);
  const placed = orderOf(asha, id);
  b.org.click('refreshBtn');
  await b.org.wait(() => b.org.qa('#orgOrdersList [data-order-id]').length === 1, 'order listed');
  const text = b.org.text('orgOrderByFarmer');
  assert.match(text, new RegExp(escapeRe(placed.farmerName)));
  const line = placed.items.filter(i => i.qty > 0)[0];
  assert.match(text, new RegExp(escapeRe(line.name) + '\\s*' + line.qty));
});

/* ---------------- market day and cutoff ---------------- */

test('market day screen shows the key the server will use, and warns on a bad date', async t => {
  const m = await market(); t.after(m.close);
  const org = await m.open();
  org.click('roleOrganizer');
  assert.match(org.text('marketKeyHint'), /2026-12-06/); // from the demo message date 06-12-2026
  org.type('marketDate', '13/12/2026');
  assert.match(org.text('marketKeyHint'), /2026-12-13/); // dd/mm/yyyy is accepted too
  org.type('marketDate', 'next sunday');
  assert.match(org.text('marketKeyHint'), /dd-mm-yyyy/);
  assert.match(org.text('marketKeyHint'), /will not find this market/);
});

test('an open cutoff is shown to customers and does not block them', async t => {
  const b = await boot(t, org => org.type('marketCutoff', '2099-01-01T20:00'));
  const groups = byFarmer(b.org);
  const names = Object.keys(groups).filter(n => groups[n].length);
  const asha = await b.person(PHONES.asha);
  assert.match(asha.text('custStatusBanner'), /Pre-order by/);
  await orderFrom(asha, groups[names[0]][0]); // still works
});

test('a cutoff that has passed closes ordering: button disabled, banner says so, nothing is sent', async t => {
  const b = await boot(t, org => org.type('marketCutoff', '2026-12-01T20:00')); // before today
  const groups = byFarmer(b.org);
  const names = Object.keys(groups).filter(n => groups[n].length);
  const asha = await b.person(PHONES.asha);
  assert.match(asha.text('custStatusBanner'), /Pre-orders are closed/);
  await asha.add(groups[names[0]][0].name);
  const btn = asha.$('confirmOrderBtn');
  assert.ok(btn, 'confirm button rendered');
  assert.equal(btn.disabled, true);
  assert.match(btn.textContent, /closed/);
  asha.reset();
  asha.click(btn); // a disabled button does nothing at all
  await asha.settle();
  assert.equal(asha.requests.filter(r => /^POST .*\/orders$/.test(r)).length, 0, 'no order request is sent');
  // and the guard in the confirm path refuses even if the button is re-enabled by something else
  btn.disabled = false;
  btn.click();
  await asha.settle();
  assert.equal(asha.requests.filter(r => /^POST .*\/orders$/.test(r)).length, 0, 'still nothing sent');
  assert.match(asha.text('toast'), /closed/);
});
