const test = require('node:test');
const assert = require('node:assert/strict');
const { createApi, startLogin, ApiError } = require('../api.js');
const { makeServer, FIXTURE, PHONES } = require('../server/test/helpers');

async function rig() {
  const s = await makeServer();
  const store = { token: null, unauthorized: 0 };
  const api = createApi({ base: s.base, getToken: () => store.token, onUnauthorized: () => { store.unauthorized++; } });
  return { s, api, store, close: s.close };
}
const loginVia = async (r, phone) => {
  const login = startLogin(r.api, { sleep: () => new Promise(x => setTimeout(x, 5)), onCode: c => r.s.inbound('91' + phone, 'Login ' + c.code) });
  const st = await login.promise; r.store.token = st.token; return st;
};

test('login resolves with token and roles once the user sends the code', async t => {
  const r = await rig(); t.after(r.close);
  let seen;
  const st = await (() => { const l = startLogin(r.api, { sleep: () => new Promise(x => setTimeout(x, 5)), onCode: c => { seen = c; r.s.inbound('919961440644', 'Login ' + c.code); } }); return l.promise; })();
  assert.match(seen.code, /^NN-/); assert.ok(seen.waLink.includes('wa.me'));
  assert.equal(st.phone, '919961440644'); assert.deepEqual(st.me.roles, ['customer']);
});

test('login can be cancelled and reports expiry', async t => {
  const r = await rig(); t.after(r.close);
  const l = startLogin(r.api, { sleep: () => new Promise(x => setTimeout(x, 5)), onCode: () => l.cancel() });
  await assert.rejects(l.promise, e => e.code === 'login_cancelled');
  const l2 = startLogin(r.api, { sleep: async () => { r.s.clock.t += 11 * 60 * 1000; } });
  await assert.rejects(l2.promise, e => e.code === 'login_expired');
});

test('login polls on the given schedule with back-off and stops after success', async t => {
  const r = await rig(); t.after(r.close);
  const waits = [];
  const l = startLogin(r.api, { pollMs: [1, 2, 3], sleep: async ms => { waits.push(ms); if (waits.length === 5) await r.s.inbound('919961440644', 'NN-' + code.slice(3)); }, onCode: c => { code = c.code; } });
  let code; await l.promise;
  assert.deepEqual(waits, [1, 2, 3, 3, 3]);
});

test('errors are mapped to ApiError with code and detail', async t => {
  const r = await rig(); t.after(r.close);
  await loginVia(r, PHONES.organizer);
  await r.api.publish('2026-12-13', FIXTURE);
  const asha = createApi({ base: r.s.base, getToken: () => (r.s.login(PHONES.asha).then(x => x), null) });
  void asha;
  await assert.rejects(r.api.placeOrders({ marketDate: '2026-12-13', orders: [{ farmerPhone: PHONES.raju, items: [{ itemId: '1', qty: 999 }] }] }),
    e => e instanceof ApiError && e.status === 409 && e.code === 'insufficient_stock' && e.detail.items[0].available === 30);
});

test('401 clears the session through onUnauthorized', async t => {
  const r = await rig(); t.after(r.close);
  r.store.token = 'bogus';
  await assert.rejects(r.api.me(), e => e.status === 401);
  assert.equal(r.store.unauthorized, 1);
});

test('network failure and missing base URL are distinguished', async t => {
  const api = createApi({ base: 'http://127.0.0.1:1', getToken: () => null });
  await assert.rejects(api.getStock('2026-12-13'), e => e.code === 'network');
  const none = createApi({ base: '', getToken: () => null });
  await assert.rejects(none.me(), e => e.code === 'server_not_configured');
});

test('stock uses ETag: second identical call returns null, change returns data', async t => {
  const r = await rig(); t.after(r.close);
  await loginVia(r, PHONES.organizer);
  await r.api.publish('2026-12-13', FIXTURE);
  const a = await r.api.getStock('2026-12-13');
  assert.equal(a.stock['1'].available, 30);
  assert.equal(await r.api.getStock('2026-12-13'), null);
  await r.api.setStock('2026-12-13', { itemId: '1', total: 20 });
  assert.equal((await r.api.getStock('2026-12-13')).stock['1'].available, 20);
  r.api.forgetStockEtag('2026-12-13');
  assert.ok(await r.api.getStock('2026-12-13'));
});

test('orders and role endpoints round-trip through the client', async t => {
  const r = await rig(); t.after(r.close);
  await loginVia(r, PHONES.organizer);
  await r.api.publish('2026-12-13', FIXTURE);
  const u = await r.api.grantRole({ phone: PHONES.ben, role: 'farmer', name: 'Ben' });
  assert.ok(u.roles.includes('farmer'));
  assert.ok((await r.api.users()).users.some(x => x.phone === '91' + PHONES.ben));
  assert.ok(!(await r.api.revokeRole({ phone: PHONES.ben, role: 'farmer' })).roles.includes('farmer'));
  assert.deepEqual((await r.api.listOrders(0)).orders, []);
});
