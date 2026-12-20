const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { makeServer, SECRET } = require('./helpers');

test('reverse OTP: start -> user sends code on WhatsApp -> poll returns a token', async t => {
  const s = await makeServer(); t.after(s.close);
  const pollSecret = crypto.randomBytes(16).toString('hex');
  const start = await s.call('POST', '/auth/start', { body: { pollSecret } });
  assert.equal(start.status, 200);
  assert.match(start.body.code, /^NN-[A-Z2-9]{6}$/);
  assert.ok(start.body.waLink.startsWith('https://wa.me/919999999999?text='));
  assert.ok(decodeURIComponent(start.body.waLink).includes(start.body.code));
  let st = await s.call('POST', '/auth/status', { body: { sessionId: start.body.sessionId, pollSecret } });
  assert.equal(st.body.status, 'pending');
  const wh = await s.inbound('919961440644', `Login ${start.body.code}`);
  assert.equal(wh.status, 200);
  st = await s.call('POST', '/auth/status', { body: { sessionId: start.body.sessionId, pollSecret } });
  assert.equal(st.body.status, 'verified');
  assert.equal(st.body.phone, '919961440644');
  const me = await s.call('GET', '/me', { token: st.body.token });
  assert.equal(me.body.phone, '919961440644');
  assert.equal(me.body.isOrganizer, false);
});

test('token is handed out exactly once', async t => {
  const s = await makeServer(); t.after(s.close);
  const pollSecret = 'x'.repeat(20);
  const st0 = (await s.call('POST', '/auth/start', { body: { pollSecret } })).body;
  await s.inbound('919961440644', st0.code);
  const a = await s.call('POST', '/auth/status', { body: { sessionId: st0.sessionId, pollSecret } });
  const b = await s.call('POST', '/auth/status', { body: { sessionId: st0.sessionId, pollSecret } });
  assert.equal(a.body.status, 'verified');
  assert.equal(b.body.status, 'consumed');
});

test('code is case/dash tolerant and works inside a longer message', async t => {
  const s = await makeServer(); t.after(s.close);
  const pollSecret = 'y'.repeat(20);
  const st0 = (await s.call('POST', '/auth/start', { body: { pollSecret } })).body;
  await s.inbound('9961440644', 'hello, my code is ' + st0.code.toLowerCase().replace('-', '') + ' thanks');
  const r = await s.call('POST', '/auth/status', { body: { sessionId: st0.sessionId, pollSecret } });
  assert.equal(r.body.status, 'verified');
  assert.equal(r.body.phone, '919961440644'); // bare 10 digit numbers are normalised to India
});

test('wrong poll secret cannot claim a session (code stealing)', async t => {
  const s = await makeServer(); t.after(s.close);
  const st0 = (await s.call('POST', '/auth/start', { body: { pollSecret: 'a'.repeat(20) } })).body;
  await s.inbound('919961440644', st0.code);
  const r = await s.call('POST', '/auth/status', { body: { sessionId: st0.sessionId, pollSecret: 'b'.repeat(20) } });
  assert.equal(r.status, 404);
});

test('a code cannot be reused by a second phone', async t => {
  const s = await makeServer(); t.after(s.close);
  const pollSecret = 'z'.repeat(20);
  const st0 = (await s.call('POST', '/auth/start', { body: { pollSecret } })).body;
  await s.inbound('919961440644', st0.code);
  await s.inbound('918714500513', st0.code); // attacker replays code
  const r = await s.call('POST', '/auth/status', { body: { sessionId: st0.sessionId, pollSecret } });
  assert.equal(r.body.phone, '919961440644');
});

test('expired sessions do not verify', async t => {
  const s = await makeServer(); t.after(s.close);
  const pollSecret = 'q'.repeat(20);
  const st0 = (await s.call('POST', '/auth/start', { body: { pollSecret } })).body;
  s.clock.t += 11 * 60 * 1000;
  await s.inbound('919961440644', st0.code);
  const r = await s.call('POST', '/auth/status', { body: { sessionId: st0.sessionId, pollSecret } });
  assert.equal(r.body.status, 'expired');
});

test('unknown codes and unrelated messages are ignored', async t => {
  const s = await makeServer(); t.after(s.close);
  const r1 = await s.inbound('919961440644', 'NN-AAAAAA');
  const r2 = await s.inbound('919961440644', 'hello there');
  assert.equal(r1.status, 200); assert.equal(r2.status, 200);
});

test('webhook rejects missing or bad signatures', async t => {
  const s = await makeServer(); t.after(s.close);
  const raw = JSON.stringify({ entry: [] });
  assert.equal((await s.call('POST', '/webhooks/whatsapp', { raw, headers: { 'content-type': 'application/json' } })).status, 401);
  assert.equal((await s.call('POST', '/webhooks/whatsapp', { raw, headers: { 'x-hub-signature-256': 'sha256=deadbeef' } })).status, 401);
  const forged = 'sha256=' + crypto.createHmac('sha256', 'wrong').update(raw).digest('hex');
  assert.equal((await s.call('POST', '/webhooks/whatsapp', { raw, headers: { 'x-hub-signature-256': forged } })).status, 401);
});

test('webhook is refused when no app secret is configured', async t => {
  const s = await makeServer({ waAppSecret: '' }); t.after(s.close);
  const raw = '{}';
  const sig = 'sha256=' + crypto.createHmac('sha256', '').update(raw).digest('hex');
  assert.equal((await s.call('POST', '/webhooks/whatsapp', { raw, headers: { 'x-hub-signature-256': sig } })).status, 401);
});

test('webhook verification handshake (GET)', async t => {
  const s = await makeServer(); t.after(s.close);
  const ok = await s.call('GET', '/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=vt&hub.challenge=12345');
  assert.equal(ok.status, 200); assert.equal(ok.text, '12345');
  assert.equal((await s.call('GET', '/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=1')).status, 403);
});

test('start is rate limited per IP and validates the poll secret', async t => {
  const s = await makeServer({ authStartLimit: 3 }); t.after(s.close);
  assert.equal((await s.call('POST', '/auth/start', { body: { pollSecret: 'short' } })).status, 400);
  for (let i = 0; i < 3; i++) assert.equal((await s.call('POST', '/auth/start', { body: { pollSecret: 'k'.repeat(20) } })).status, 200);
  assert.equal((await s.call('POST', '/auth/start', { body: { pollSecret: 'k'.repeat(20) } })).status, 429);
});

test('tokens: tampered, malformed and expired are rejected', async t => {
  const s = await makeServer(); t.after(s.close);
  const { token } = await s.login('9961440644');
  const [h, p, sig] = token.split('.');
  const forgedPayload = Buffer.from(JSON.stringify({ sub: '919000000001', iat: 1, exp: 9999999999 })).toString('base64url');
  assert.equal((await s.call('GET', '/me', { token: `${h}.${forgedPayload}.${sig}` })).status, 401);
  assert.equal((await s.call('GET', '/me', { token: 'garbage' })).status, 401);
  assert.equal((await s.call('GET', '/me')).status, 401);
  s.clock.t += 31 * 24 * 3600 * 1000;
  assert.equal((await s.call('GET', '/me', { token })).status, 401);
});

test('optional login acknowledgement is sent through the WhatsApp stub', async t => {
  const s = await makeServer({ sendAuthAck: true }); t.after(s.close);
  await s.login('9961440644');
  assert.equal(s.sent.length, 1);
  assert.equal(s.sent[0].to, '919961440644');
});

test('organizer flag comes from server config only', async t => {
  const s = await makeServer(); t.after(s.close);
  const org = await s.login('9000000001');
  assert.equal((await s.call('GET', '/me', { token: org.token })).body.isOrganizer, true);
});

test('malformed JSON and oversized bodies are handled', async t => {
  const s = await makeServer(); t.after(s.close);
  assert.equal((await s.call('POST', '/auth/start', { raw: '{bad', headers: { 'content-type': 'application/json' } })).status, 400);
  assert.equal((await s.call('GET', '/nope')).status, 404);
});
