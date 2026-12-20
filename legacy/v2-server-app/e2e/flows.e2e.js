/* Real-browser end-to-end flows. Run with: npm run test:e2e
   Each person is a separate Chromium context (own storage, own service worker), talking to a real
   in-process server over HTTP, with WhatsApp stubbed at the webhook the same way tests/harness.js does. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { market, waitFor, PHONES } = require('./harness');

const KOVAKKA = 'Ivy Gourd (Kovakka)';
const MORINGA = 'Drumstick Leaves (Muringa Ila)';
const HARIRAM = PHONES.raju;
const num = s => Number(/(-?\d+(?:\.\d+)?)/.exec(String(s))[1]);

test('publish, pre-order and accept: one full round in a real browser', async t => {
  const m = await market(); t.after(m.close);
  const { org, hash } = await m.publish();
  assert.match(await org.text('#publishNotice'), /Pre-orders are open/);

  const cust = await m.person({ hash, phone: PHONES.asha });
  assert.match(await cust.text('#authPhone'), /98470 00001/);
  const before = num(await cust.availOf(KOVAKKA));
  await cust.add(KOVAKKA, 2);
  await cust.confirmOrder();
  const [id] = await cust.orderIds();
  assert.ok(id, 'an order id is shown to the customer');
  assert.equal(await cust.statusOf(id), 'Placed');
  const ordered = num(await cust.orderedQty(id)); // grams move in steps of 50, so read what was ordered
  assert.equal(num(await cust.availOf(KOVAKKA)), before - ordered, 'stock drops by the ordered quantity');

  const farmer = await m.person({ hash, phone: HARIRAM, role: 'farmer' });
  await farmer.refresh();
  await waitFor(() => farmer.page.$eval(`#farmerOrdersList [data-order-id="${id}"] [data-status]`, e => e.textContent.trim() === 'Placed').catch(() => false), 'farmer sees the order');
  await farmer.click(`#farmerOrdersList [data-order-id="${id}"] [data-fo="accept"]`);
  await waitFor(() => farmer.page.$eval(`#farmerOrdersList [data-order-id="${id}"] [data-status]`, e => e.textContent.trim() === 'Accepted').catch(() => false), 'farmer accepted');

  await cust.refresh();
  await waitFor(() => cust.statusOf(id).then(s => s === 'Accepted'), 'customer sees Accepted');
  assert.deepEqual(m.errors, [], 'no page errors in any context');
});

test('the organizer sees every order and can resolve it on the farmer\'s behalf', async t => {
  const m = await market(); t.after(m.close);
  const { org, hash } = await m.publish();
  const cust = await m.person({ hash, phone: PHONES.asha });
  const before = num(await cust.availOf(MORINGA));
  await cust.add(MORINGA, 1);
  await cust.confirmOrder();
  const [id] = await cust.orderIds();

  await org.refresh();
  await waitFor(() => org.count('#orgOrdersList [data-order-id]'), 'order in the organizer panel');
  assert.equal(await org.visible('#orgOrdersCard'), true);
  assert.match(await org.text('#orgOrderStats'), /1 order/);
  assert.equal(await org.page.$eval('#orgOrdersList [data-order-id]', e => e.dataset.orderId), id);
  assert.match(await org.text('#orgOrderByFarmer'), new RegExp(MORINGA.replace(/[()]/g, '.')));

  await org.click('#orgOrdersList [data-fo="reject"]'); // harness auto-accepts window.confirm
  await waitFor(() => org.page.$eval('#orgOrdersList [data-order-id] [data-status]', e => e.textContent.trim() === 'Rejected').catch(() => false), 'rejected');

  await cust.refresh();
  await waitFor(() => cust.statusOf(id).then(s => s === 'Rejected'), 'customer sees Rejected');
  assert.equal(num(await cust.availOf(MORINGA)), before, 'the reserved stock came back');
  assert.deepEqual(m.errors, []);
});

test('a cutoff that has passed closes ordering for customers', async t => {
  const m = await market(); t.after(m.close);
  const { hash } = await m.publish(async org => {
    await org.page.evaluate(() => {
      const el = document.getElementById('marketCutoff');
      el.value = '2026-12-01T20:00';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  const cust = await m.person({ hash, phone: PHONES.asha });
  assert.match(await cust.text('#custStatusBanner'), /Pre-orders are closed/);
  await cust.add(KOVAKKA, 1);
  const disabled = await cust.page.$eval('#confirmOrderBtn', b => b.disabled);
  assert.equal(disabled, true);
  assert.match(await cust.text('#confirmOrderBtn'), /closed/i);
  assert.deepEqual(await cust.orderIds(), [], 'nothing was ordered');
  assert.deepEqual(m.errors, []);
});

test('the app opens with no network once the service worker has cached it', async t => {
  const m = await market(); t.after(m.close);
  const { hash } = await m.publish();
  const cust = await m.person({ hash, phone: PHONES.asha });
  await cust.page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const cached = await cust.page.evaluate(async () => (await caches.keys()).length);
  assert.ok(cached > 0, 'a cache exists');

  await cust.page.setOfflineMode(true);
  await cust.page.reload({ waitUntil: 'domcontentloaded' });
  await cust.page.waitForFunction('window.NN_READY === true', { timeout: 20000 });
  await waitFor(() => cust.count('#custProductGrid .p-card'), 'catalogue rendered offline');
  const cards = await cust.count('#custProductGrid .p-card');
  assert.ok(cards > 0, 'the catalogue is still there offline');
  await cust.page.setOfflineMode(false);
  assert.deepEqual(m.errors, []);
});
