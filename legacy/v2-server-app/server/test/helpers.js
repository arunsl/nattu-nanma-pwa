const crypto = require('crypto');
const { createApp } = require('../src/app');
const { loadConfig } = require('../src/config');

const SECRET = 'app-secret-for-tests';
const PHONES = { organizer: '9000000001', admin: '9000000009', newbie: '9847000003', raju: '9961440644', latha: '8714500513', sanjeev: '8590043910', asha: '9847000001', ben: '9847000002' };
const FIXTURE = {
  market: { date: '2026-12-13', name: 'NaattuNanma', time: '8-11', place: 'Kakkanad' },
  farmers: [
    { name: 'Raju', phone: PHONES.raju, status: 'Open' },
    { name: 'Latha', phone: PHONES.latha, status: 'Open' },
    { name: 'Sanjeev', phone: PHONES.sanjeev, status: 'No pre-booking' }
  ],
  items: [
    { id: 1, name: 'Tomato', farmer: 'Raju', qty: '30', unit: 'kg', price: '40' },
    { id: 2, name: 'Brinjal', farmer: 'Raju', qty: '12', unit: 'kg', price: '60' },
    { id: 3, name: 'Okra', farmer: 'Raju', qty: '15', unit: 'kg', price: '50' },
    { id: 4, name: 'Kovakka', farmer: 'Latha', qty: '5', unit: 'kg', price: '' },
    { id: 5, name: 'Curry leaves', farmer: 'Latha', qty: '', unit: 'bunch', price: '10' },
    { id: 6, name: 'Papaya', farmer: 'Sanjeev', qty: '4', unit: 'nos', price: '' }
  ]
};

async function makeServer(over = {}) {
  const clock = { t: Date.UTC(2026, 11, 12, 12, 0, 0) };
  const sent = [];
  const cfg = { ...loadConfig({ JWT_SECRET: 'jwt-secret-for-tests-1234', WA_APP_SECRET: SECRET, WA_VERIFY_TOKEN: 'vt', WA_BUSINESS_NUMBER: '919999999999', ORGANIZER_PHONES: PHONES.organizer, ADMIN_PHONES: PHONES.admin }), dbPath: ':memory:', ...over };
  const wa = { sendText: async (to, body) => { sent.push({ to, body }); } };
  const app = createApp(cfg, { now: () => clock.t, wa });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${app.server.address().port}`;

  async function call(method, path, { token, body, headers = {}, raw } = {}) {
    const h = { ...headers };
    if (token) h.Authorization = 'Bearer ' + token;
    if (body !== undefined && !raw) h['Content-Type'] = 'application/json';
    const r = await fetch(base + path, { method, headers: h, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) });
    const text = await r.text();
    let json = null; try { json = JSON.parse(text); } catch {}
    return { status: r.status, body: json, text, headers: r.headers };
  }
  const whPayload = (from, text) => JSON.stringify({ entry: [{ changes: [{ value: { messages: [{ from, type: 'text', text: { body: text } }] } }] }] });
  const sign = raw => 'sha256=' + crypto.createHmac('sha256', SECRET).update(raw).digest('hex');
  /** Simulate WhatsApp delivering a user's message to the business number. */
  async function inbound(from, text) {
    const raw = whPayload(from, text);
    return call('POST', '/webhooks/whatsapp', { raw, headers: { 'x-hub-signature-256': sign(raw), 'content-type': 'application/json' } });
  }
  /** Full reverse-OTP login; returns { token, phone }. */
  async function login(phone) {
    const pollSecret = crypto.randomBytes(16).toString('hex');
    const s = (await call('POST', '/auth/start', { body: { pollSecret } })).body;
    await inbound('91' + phone, 'Login ' + s.code);
    const st = (await call('POST', '/auth/status', { body: { sessionId: s.sessionId, pollSecret } })).body;
    if (st.status !== 'verified') throw new Error('login failed: ' + JSON.stringify(st));
    return { token: st.token, phone: st.phone };
  }
  async function publish(token, data = FIXTURE) { return call('POST', `/markets/${data.market.date}/publish`, { token, body: data }); }
  const stock = async () => (await call('GET', '/markets/2026-12-13/stock')).body.stock;
  return { app, cfg, clock, sent, base, call, inbound, login, publish, stock, sign, close: () => app.close() };
}
module.exports = { makeServer, FIXTURE, PHONES, SECRET };
