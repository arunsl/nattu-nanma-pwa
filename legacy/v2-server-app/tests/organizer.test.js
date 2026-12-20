const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { market, openApp, PHONES, sleep } = require('./harness');

const fresh = async (o = {}) => openApp({ apiBase: '', ...o });

test('first run loads the demo list: farmers, products and data gaps are shown', async () => {
  const p = await fresh();
  assert.ok(p.state.farmers.length >= 6 && p.state.items.length >= 20);
  assert.ok(p.qa('#orgItemsBody tr').length >= 20);
  assert.equal(p.state.role, 'organizer');                       // offline organizers start in the studio
  assert.equal(p.visible('viewOrganizer'), true);
  await p.close();
});

test('editing a product un-approves the list and is saved to the local database', async () => {
  const p = await fresh();
  p.click('approveBtn');
  assert.equal(p.state.approved, true);
  const price = p.q('#orgItemsBody [data-k="price"]');
  price.value = '55'; price.dispatchEvent(new p.w.Event('change', { bubbles: true }));
  assert.equal(p.state.approved, false);
  assert.equal(p.NN.db.kvGet('state').items[Number(price.dataset.i)].price, '55');
  await p.close();
});

test('add product, add farmer and delete product', async () => {
  const p = await fresh();
  const n = p.state.items.length;
  p.click('addItemBtn'); assert.equal(p.state.items.length, n + 1);
  const answers = ['Test Farmer', '9876543210']; p.w.prompt = () => answers.shift();
  p.click('addFarmerBtn');
  assert.ok(p.state.farmers.some(f => f.name === 'Test Farmer' && f.phone === '9876543210'));
  p.click(p.q('#orgItemsBody [data-del]')); assert.equal(p.state.items.length, n);
  await p.close();
});

test('pasting a market message and extracting replaces the list', async () => {
  const p = await fresh();
  p.$('rawInput').value = '*NaattuNanma*\n*13-12-2026*\n*8:00AM to 11:00AM*\n\n*Farmer wise list of items:*\n\n1. *Test Farm*\n9876501234\nTomato - 5 kg\nBrinjal - 3 kg\n';
  p.click('parseBtn');
  assert.ok(p.state.items.some(i => /tomato/i.test(i.name) && i.qty === '5'));
  assert.ok(p.state.farmers.some(f => f.name === 'Test Farm' && f.phone === '9876501234'));
  await p.close();
});

test('language switch translates the screen and keeps working for all six languages', async () => {
  const p = await fresh();
  for (const l of ['ml', 'ta', 'kn', 'te', 'hi', 'en']) {
    p.$('langSelect').value = l; p.$('langSelect').dispatchEvent(new p.w.Event('change'));
    assert.equal(p.state.lang, l);
  }
  p.$('langSelect').value = 'ml'; p.$('langSelect').dispatchEvent(new p.w.Event('change'));
  assert.match(p.text('roleCustomer'), /[\u0D00-\u0D7F]/);
  await p.close();
});

test('the customer link round-trips the approved catalogue', async () => {
  const a = await fresh(); a.click('approveBtn');
  const hash = await a.w.encodeShareHash();
  const b = await fresh({ hash });
  assert.equal(b.state.approved, true);
  assert.equal(b.state.items.length, a.state.items.length);
  assert.equal(b.state.role, 'customer');
  await a.close(); await b.close();
});

test('a copy of the old localStorage state is migrated into the local database once', async () => {
  const dom = new JSDOM('<!doctype html>', { url: 'http://localhost/' });
  void dom;
  const m = await market();
  try {
    const seed = await openApp({ apiBase: '' });
    const old = { ...seed.state, orders: [{ id: 'legacy' }], syncUrl: 'https://example.invalid', lang: 'ml', custCategory: 'All' };
    await seed.close();
    const { IDBFactory } = require('fake-indexeddb');
    const idb = new IDBFactory();
    // simulate an upgrade: localStorage has state but the SQLite file does not exist yet
    const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
    void html;
    const p = await openApp({ apiBase: '', idb, beforeInit: w => w.localStorage.setItem('naattunanma-state-v2', JSON.stringify(old)) });
    assert.equal(p.state.lang, 'ml');
    assert.equal(p.w.localStorage.getItem('naattunanma-state-v2'), null);
    assert.equal(p.NN.db.kvGet('state').lang, 'ml');
    assert.equal(p.state.orders.length, 0);                     // legacy local-only orders are not carried over
    assert.equal(p.NN.db.kvGet('state').syncUrl, undefined);
    await p.close();
  } finally { await m.close(); }
});

test('the app still works when the local database cannot start (falls back to localStorage)', async () => {
  const p = await openApp({ apiBase: '', idb: null, noWasm: true });
  assert.equal(p.NN.db, null);
  p.click('approveBtn');
  assert.ok(p.w.localStorage.getItem('naattunanma-state-v2'));
  await p.close();
});

test('re-opening the app keeps the organizer\'s edits (restart)', async () => {
  const { IDBFactory } = require('fake-indexeddb');
  const idb = new IDBFactory();
  const a = await openApp({ apiBase: '', idb });
  a.click('addItemBtn'); const n = a.state.items.length;
  await a.NN.db.flush(); await a.close();
  const b = await openApp({ apiBase: '', idb });
  assert.equal(b.state.items.length, n);
  await b.close();
});
