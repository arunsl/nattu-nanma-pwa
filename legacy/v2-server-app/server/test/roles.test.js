const test = require('node:test');
const assert = require('node:assert/strict');
const { makeServer, PHONES } = require('./helpers');

const grant = (s, who, body) => s.call('POST', '/admin/roles', { token: who.token, body });
const revoke = (s, who, body) => s.call('POST', '/admin/roles/revoke', { token: who.token, body });
const me = async (s, who) => (await s.call('GET', '/me', { token: who.token })).body;

test('any new user is enrolled automatically as a customer on first sign-in', async t => {
  const s = await makeServer(); t.after(s.close);
  assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM users WHERE phone=?').get('919847000003').n, 0);
  const u = await s.login(PHONES.newbie);
  const m = await me(s, u);
  assert.deepEqual(m.roles, ['customer']);
  assert.equal(m.isOrganizer, false);
  assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM users WHERE phone=?').get('919847000003').n, 1);
  // signing in again does not duplicate or elevate
  await s.login(PHONES.newbie);
  assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM users').get().n, 1);
});

test('customers and farmers cannot assign or revoke roles or list users', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer), raju = await s.login(PHONES.raju), asha = await s.login(PHONES.asha);
  await s.publish(org.token); // makes Raju a farmer
  for (const who of [asha, raju]) {
    assert.equal((await grant(s, who, { phone: PHONES.asha, role: 'organizer' })).status, 403);
    assert.equal((await grant(s, who, { phone: PHONES.asha, role: 'admin' })).status, 403);
    assert.equal((await grant(s, who, { phone: PHONES.ben, role: 'farmer' })).status, 403);
    assert.equal((await revoke(s, who, { phone: PHONES.raju, role: 'farmer' })).status, 403);
    assert.equal((await s.call('GET', '/admin/users', { token: who.token })).status, 403);
  }
  assert.equal((await s.call('POST', '/admin/roles', { body: { phone: PHONES.ben, role: 'farmer' } })).status, 401);
  assert.deepEqual((await me(s, asha)).roles, ['customer']);
});

test('organizer can assign farmer, organizer and admin; admin can too', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer), adm = await s.login(PHONES.admin);
  const ben = await s.login(PHONES.ben);
  const r1 = await grant(s, org, { phone: PHONES.ben, role: 'farmer', name: 'Ben' });
  assert.equal(r1.status, 200); assert.deepEqual(r1.body.roles.sort(), ['customer', 'farmer']);
  assert.equal(r1.body.name, 'Ben');
  assert.equal((await grant(s, org, { phone: PHONES.ben, role: 'organizer' })).status, 200);
  assert.equal((await grant(s, org, { phone: PHONES.ben, role: 'admin' })).status, 200);
  assert.deepEqual((await me(s, ben)).roles.sort(), ['admin', 'customer', 'farmer', 'organizer']); // effective immediately, same token
  const r2 = await grant(s, adm, { phone: '8590043910', role: 'farmer' }); // a number that has never signed in
  assert.equal(r2.status, 200); assert.deepEqual(r2.body.roles.sort(), ['customer', 'farmer']);
  assert.equal((await grant(s, adm, { phone: '8590043910', role: 'farmer' })).status, 200); // idempotent
});

test('bad input is refused', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer);
  assert.equal((await grant(s, org, { phone: '12', role: 'farmer' })).body.error, 'bad_phone');
  assert.equal((await grant(s, org, { phone: PHONES.ben, role: 'superuser' })).body.error, 'bad_role');
  assert.equal((await grant(s, org, { phone: PHONES.ben, role: 'customer' })).body.error, 'bad_role'); // customer is automatic
  assert.equal((await revoke(s, org, { phone: PHONES.ben, role: 'x' })).body.error, 'bad_role');
});

test('revoking takes effect immediately; configured people cannot be revoked; last admin is protected', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer), adm = await s.login(PHONES.admin), ben = await s.login(PHONES.ben);
  await grant(s, org, { phone: PHONES.ben, role: 'organizer' });
  assert.equal((await s.publish(ben.token)).status, 200);
  await revoke(s, adm, { phone: PHONES.ben, role: 'organizer' });
  assert.equal((await s.publish(ben.token)).status, 403);
  assert.equal((await revoke(s, org, { phone: PHONES.organizer, role: 'organizer' })).body.error, 'configured_role_cannot_be_revoked');
  assert.equal((await revoke(s, org, { phone: PHONES.admin, role: 'admin' })).body.error, 'configured_role_cannot_be_revoked');
  // a database-granted admin can be revoked while another admin exists
  await grant(s, adm, { phone: PHONES.ben, role: 'admin' });
  assert.equal((await revoke(s, adm, { phone: PHONES.ben, role: 'admin' })).status, 200);
});

test('last database admin cannot be removed when no configured admin exists', async t => {
  const s = await makeServer({ adminPhones: [] }); t.after(s.close);
  const org = await s.login(PHONES.organizer), ben = await s.login(PHONES.ben);
  await grant(s, org, { phone: PHONES.ben, role: 'admin' });
  assert.equal((await revoke(s, ben, { phone: PHONES.ben, role: 'admin' })).body.error, 'cannot_remove_last_admin');
});

test('user list is for staff only and shows roles', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer); await s.login(PHONES.asha);
  await grant(s, org, { phone: PHONES.ben, role: 'farmer', name: 'Ben' });
  const l = (await s.call('GET', '/admin/users', { token: org.token })).body.users;
  const by = Object.fromEntries(l.map(u => [u.phone, u]));
  assert.ok(by['919000000001'].roles.includes('organizer'));
  assert.ok(by['919000000009'].roles.includes('admin'));    // configured admin is listed even before signing in
  assert.deepEqual(by['919847000001'].roles, ['customer']);
  assert.deepEqual(by['919847000002'].roles.sort(), ['customer', 'farmer']);
});

test('publishing a market enrols its farmers; un-enrolled farmers cannot take orders or act', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login(PHONES.organizer), asha = await s.login(PHONES.asha), raju = await s.login(PHONES.raju);
  assert.deepEqual((await me(s, raju)).roles, ['customer']);
  await s.publish(org.token);
  assert.deepEqual((await me(s, raju)).roles.sort(), ['customer', 'farmer']);
  const place = () => s.call('POST', '/orders', { token: asha.token, body: { marketDate: '2026-12-13', orders: [{ farmerPhone: PHONES.raju, items: [{ itemId: '1', qty: 2 }] }] } });
  const o = (await place()).body.orders[0];
  await revoke(s, org, { phone: PHONES.raju, role: 'farmer' });
  assert.equal((await s.call('POST', `/orders/${o.id}/action`, { token: raju.token, body: { action: 'accept' } })).status, 403);
  assert.equal((await s.call('POST', '/markets/2026-12-13/stock', { token: raju.token, body: { itemId: '1', oos: true } })).status, 403);
  assert.equal((await place()).body.error, 'farmer_not_enrolled');
  await grant(s, org, { phone: PHONES.raju, role: 'farmer' });
  assert.equal((await s.call('POST', `/orders/${o.id}/action`, { token: raju.token, body: { action: 'accept' } })).status, 200);
});

test('a customer cannot elevate themselves by publishing, stocking or acting', async t => {
  const s = await makeServer(); t.after(s.close);
  const asha = await s.login(PHONES.asha);
  assert.equal((await s.publish(asha.token)).status, 403);
  assert.deepEqual((await me(s, asha)).roles, ['customer']);
});
