const http = require('http');
const crypto = require('crypto');
const { openDb } = require('./db');
const { createAuth } = require('./auth');
const { createOrders } = require('./orders');
const { createRoles } = require('./roles');
const { ApiError } = require('./errors');

/** Build the HTTP server. `deps.wa` (WhatsApp sender) and `deps.now` are injectable so tests can stub them. */
function createApp(cfg, deps = {}) {
  const now = deps.now || Date.now;
  const db = deps.db || openDb(cfg.dbPath);
  const wa = deps.wa || null;
  const auth = createAuth({ db, cfg, now, wa });
  const roles = createRoles({ db, cfg, now });
  const orders = createOrders({ db, cfg, now, roles });

  const readBody = req => new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > 512 * 1024) { reject(new ApiError(413, 'payload_too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
  const parseJson = buf => { try { return buf.length ? JSON.parse(buf.toString()) : {}; } catch { throw new ApiError(400, 'bad_json'); } };
  function needUser(req) {
    const h = req.headers.authorization || '';
    const u = h.startsWith('Bearer ') ? auth.verifyToken(h.slice(7)) : null;
    if (!u) throw new ApiError(401, 'unauthorized');
    return u.phone;
  }

  async function route(req, url, res) {
    const p = url.pathname, m = req.method;
    let mt;
    if (m === 'GET' && p === '/health') return { ok: true };
    if (m === 'POST' && p === '/auth/start') {
      const b = parseJson(await readBody(req));
      return auth.startSession({ pollSecret: b.pollSecret, ip: req.socket.remoteAddress });
    }
    if (m === 'POST' && p === '/auth/status') {
      const st = auth.pollStatus(parseJson(await readBody(req)));
      return st.status === 'verified' ? { ...st, me: orders.me(st.phone) } : st;
    }
    if (p === '/webhooks/whatsapp') {
      if (m === 'GET') {
        const q = url.searchParams;
        if (q.get('hub.mode') === 'subscribe' && cfg.waVerifyToken && q.get('hub.verify_token') === cfg.waVerifyToken) {
          res.raw = q.get('hub.challenge') || ''; return null;
        }
        throw new ApiError(403, 'forbidden');
      }
      if (m === 'POST') {
        const raw = await readBody(req);
        if (!auth.verifyWebhookSignature(raw, req.headers['x-hub-signature-256'])) throw new ApiError(401, 'bad_signature');
        const body = parseJson(raw);
        for (const e of body.entry || []) for (const c of e.changes || []) for (const msg of (c.value && c.value.messages) || []) {
          if (msg.type === 'text' && msg.text) await auth.handleIncoming({ from: msg.from, text: msg.text.body });
        }
        return { ok: true }; // always 200 so Meta does not retry
      }
    }
    if (m === 'GET' && p === '/me') return orders.me(needUser(req));
    if (m === 'GET' && p === '/admin/users') return roles.listUsers(needUser(req));
    if (m === 'POST' && p === '/admin/roles') return roles.grant(needUser(req), parseJson(await readBody(req)));
    if (m === 'POST' && p === '/admin/roles/revoke') return roles.revoke(needUser(req), parseJson(await readBody(req)));
    if ((mt = /^\/markets\/([\w-]+)\/publish$/.exec(p)) && m === 'POST') return orders.publishMarket(needUser(req), parseJson(await readBody(req)));
    if ((mt = /^\/markets\/([\w-]+)\/stock$/.exec(p))) {
      if (m === 'GET') {
        const out = orders.getStock(mt[1]);
        const etag = '"' + crypto.createHash('sha1').update(JSON.stringify(out)).digest('hex') + '"';
        res.setHeader('ETag', etag);
        if (req.headers['if-none-match'] === etag) { res.statusCode = 304; res.raw = ''; return null; }
        return out;
      }
      if (m === 'POST') return orders.setStock(needUser(req), mt[1], parseJson(await readBody(req)));
    }
    if (m === 'POST' && p === '/orders') return orders.placeOrders(needUser(req), parseJson(await readBody(req)));
    if (m === 'GET' && p === '/orders') return orders.listOrders(needUser(req), url.searchParams.get('since'), url.searchParams.get('date'), url.searchParams.get('scope'));
    if ((mt = /^\/orders\/([\w-]+)\/action$/.exec(p)) && m === 'POST') return orders.applyAction(needUser(req), mt[1], parseJson(await readBody(req)));
    throw new ApiError(404, 'not_found');
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    res.setHeader('Access-Control-Allow-Origin', cfg.allowedOrigin || '*');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, If-None-Match');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Expose-Headers', 'ETag');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
    try {
      const out = await route(req, url, res);
      if (out === null) return res.end(res.raw || '');
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(out));
    } catch (e) {
      const known = e instanceof ApiError;
      if (!known) console.error(e);
      res.statusCode = known ? e.status : 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: known ? e.code : 'server_error', detail: known ? e.detail : undefined }));
    }
  });
  return { server, db, auth, orders, roles, close: () => new Promise(r => server.close(() => { try { db.close(); } catch {} r(); })) };
}
module.exports = { createApp };
