/* Offline order queue (HANDOFF pending item 7): a pre-order confirmed with no connection is kept on the
   phone and sent by itself once the connection returns. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { market, waitFor, sleep, PHONES } = require('./harness');

const KOVAKKA = 'Ivy Gourd (Kovakka)';
const num = s => Number(/(-?\d+(?:\.\d+)?)/.exec(String(s))[1]);

async function confirmOffline(cust) {
  await cust.page.setOfflineMode(true);
  await cust.page.evaluate(() => document.getElementById('confirmOrderBtn').click());
  await waitFor(() => cust.page.$eval('#toast', e => /saved on this phone/i.test(e.textContent)).catch(() => false), 'queued message');
}

test('an order confirmed with no network is kept and sent by itself when the connection returns', async t => {
  const m = await market(); t.after(m.close);
  const { hash } = await m.publish();
  const cust = await m.person({ hash, phone: PHONES.asha });
  const before = num(await cust.availOf(KOVAKKA));
  await cust.add(KOVAKKA, 1);

  await confirmOffline(cust);
  assert.deepEqual(await cust.orderIds(), [], 'nothing is shown as placed yet');
  assert.equal(await cust.visible('#pendingNotice'), true, 'the app says an order is waiting');
  assert.match(await cust.text('#pendingNotice'), /1 pre-order/);
  assert.equal(await cust.page.$eval('#pendingSendBtn', b => b.textContent.trim()), 'Send now', 'there is a manual way to send it');
  assert.equal(num(await cust.availOf(KOVAKKA)), before, 'stock has not moved yet');

  await cust.page.setOfflineMode(false); // the browser fires `online`, the app sends the queue
  await waitFor(async () => (await cust.orderIds()).length === 1, 'the order goes through after reconnecting', 20000);
  const [id] = await cust.orderIds();
  assert.equal(await cust.statusOf(id), 'Placed');
  await waitFor(() => cust.visible('#pendingNotice').then(v => v === false), 'the waiting notice is gone');
  assert.equal(num(await cust.availOf(KOVAKKA)), before - num(await cust.orderedQty(id)), 'stock moved by the queued order');
  assert.deepEqual(m.errors, []);
});

test('a queued order survives closing the app, and is not sent twice', async t => {
  const m = await market(); t.after(m.close);
  const { hash } = await m.publish();
  const cust = await m.person({ hash, phone: PHONES.asha });
  await cust.add(KOVAKKA, 1);
  await confirmOffline(cust);

  await sleep(500); // let the queued order reach IndexedDB before the app is closed
  await cust.page.reload({ waitUntil: 'domcontentloaded' }); // still offline: the service worker serves the app
  await cust.page.waitForFunction('window.NN_READY === true', { timeout: 20000 });
  assert.equal(await cust.visible('#pendingNotice'), true, 'the queued order came back with the app');

  await cust.page.setOfflineMode(false);
  await waitFor(async () => (await cust.orderIds()).length === 1, 'sent after reconnecting');
  await cust.click('#refreshBtn');
  await sleep(1200);
  assert.equal((await cust.orderIds()).length, 1, 'the same order is not placed twice');
  assert.equal(await cust.visible('#pendingNotice'), false);
  assert.deepEqual(m.errors, []);
});

test('a queued order the server now refuses is dropped with an explanation, not retried forever', async t => {
  const m = await market(); t.after(m.close);
  const { hash } = await m.publish();
  const cust = await m.person({ hash, phone: PHONES.asha });
  await cust.add(KOVAKKA, 1);
  await confirmOffline(cust);
  assert.equal(await cust.visible('#pendingNotice'), true);

  // someone else takes the whole stock while this customer is offline
  const other = await m.person({ hash, phone: PHONES.ben });
  await other.add(KOVAKKA, 10); // every step it can take; the + stops at what is left
  await other.confirmOrder();
  assert.equal(num(await other.availOf(KOVAKKA)), 0, 'the other customer took the whole stock');

  await cust.page.setOfflineMode(false);
  await waitFor(() => cust.page.$eval('#toast', e => /could not be sent/i.test(e.textContent)).catch(() => false), 'refusal explained', 20000);
  assert.equal(await cust.visible('#pendingNotice'), false, 'the queue is empty, not stuck');
  assert.deepEqual(await cust.orderIds(), [], 'no order was created for this customer');
  assert.deepEqual(m.errors, []);
});
