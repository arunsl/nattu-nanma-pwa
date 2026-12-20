const crypto = require('crypto');
const { tx } = require('./db');
const { ApiError } = require('./errors');
const NNPhone = require('../../phone.js');

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
const CODE_RE = new RegExp(`\\bNN-?([${CODE_CHARS}]{6})\\b`, 'i');
const SESSION_TTL_MS = 10 * 60 * 1000;
const TOKEN_TTL_S = 30 * 24 * 3600;

const b64u = b => Buffer.from(b).toString('base64url');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

function createAuth({ db, cfg, now, wa }) {
  const hits = new Map(); // ip -> [timestamps]; in-memory is fine for a single small instance
  const hmac = s => crypto.createHmac('sha256', cfg.jwtSecret).update(s).digest('hex');

  function genCode() {
    let c = '';
    for (let i = 0; i < 6; i++) c += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    return c;
  }
  function throttle(ip) {
    const t = now(), arr = (hits.get(ip) || []).filter(x => t - x < 10 * 60 * 1000);
    if (arr.length >= (cfg.authStartLimit || 10)) throw new ApiError(429, 'too_many_requests');
    arr.push(t); hits.set(ip, arr);
  }

  function signToken(phone) {
    const iat = Math.floor(now() / 1000);
    const h = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const p = b64u(JSON.stringify({ sub: phone, iat, exp: iat + TOKEN_TTL_S }));
    const s = crypto.createHmac('sha256', cfg.jwtSecret).update(`${h}.${p}`).digest('base64url');
    return `${h}.${p}.${s}`;
  }
  function verifyToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const exp = crypto.createHmac('sha256', cfg.jwtSecret).update(`${parts[0]}.${parts[1]}`).digest('base64url');
    if (!safeEq(exp, parts[2])) return null;
    try {
      const p = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
      if (!p.sub || p.exp * 1000 < now()) return null;
      return { phone: p.sub };
    } catch { return null; }
  }

  function startSession({ pollSecret, ip }) {
    if (typeof pollSecret !== 'string' || pollSecret.length < 16 || pollSecret.length > 200) throw new ApiError(400, 'bad_poll_secret');
    throttle(ip || 'unknown');
    const t = now(), id = crypto.randomUUID();
    let code;
    for (let i = 0; i < 5; i++) {
      code = genCode();
      try {
        db.prepare('INSERT INTO auth_sessions(id,code_hash,poll_hash,created_at,expires_at,ip) VALUES(?,?,?,?,?,?)')
          .run(id, hmac(code), sha(pollSecret), t, t + SESSION_TTL_MS, ip || null);
        break;
      } catch (e) { if (i === 4) throw e; }
    }
    const display = `NN-${code}`;
    const num = String(cfg.waBusinessNumber || '').replace(/\D/g, '');
    return {
      sessionId: id, code: display, expiresAt: t + SESSION_TTL_MS,
      waLink: `https://wa.me/${num}?text=${encodeURIComponent('Login ' + display)}`
    };
  }

  /** Called from the webhook for each inbound text. Returns true if it completed a login. */
  async function handleIncoming({ from, text }) {
    const m = CODE_RE.exec(String(text || ''));
    if (!m) return false;
    const phone = NNPhone.norm(from);
    if (!phone) return false;
    const t = now();
    const ok = tx(db, () => {
      const s = db.prepare('SELECT id FROM auth_sessions WHERE code_hash=? AND verified_at IS NULL AND expires_at>?').get(hmac(m[1].toUpperCase()), t);
      if (!s) return false;
      db.prepare('UPDATE auth_sessions SET phone=?, verified_at=? WHERE id=?').run(phone, t, s.id);
      db.prepare('INSERT INTO users(phone,created_at,last_login) VALUES(?,?,?) ON CONFLICT(phone) DO UPDATE SET last_login=excluded.last_login').run(phone, t, t);
      return true;
    });
    if (ok && cfg.sendAuthAck && wa) {
      try { await wa.sendText(phone, 'NaattuNanma: you are signed in. You can go back to the app.'); } catch { /* ack is best-effort */ }
    }
    return ok;
  }

  function pollStatus({ sessionId, pollSecret }) {
    const s = db.prepare('SELECT * FROM auth_sessions WHERE id=?').get(String(sessionId || ''));
    if (!s || !safeEq(s.poll_hash, sha(String(pollSecret || '')))) throw new ApiError(404, 'unknown_session');
    if (s.token_issued_at) return { status: 'consumed' };
    if (!s.verified_at) return now() > s.expires_at ? { status: 'expired' } : { status: 'pending' };
    const claimed = db.prepare('UPDATE auth_sessions SET token_issued_at=? WHERE id=? AND token_issued_at IS NULL').run(now(), s.id);
    if (!claimed.changes) return { status: 'consumed' };
    return { status: 'verified', token: signToken(s.phone), phone: s.phone };
  }

  function verifyWebhookSignature(rawBody, header) {
    if (!cfg.waAppSecret) return false; // refuse unsigned webhooks unless a secret is configured
    const exp = 'sha256=' + crypto.createHmac('sha256', cfg.waAppSecret).update(rawBody).digest('hex');
    return safeEq(exp, header || '');
  }

  function purgeExpired() {
    db.prepare('DELETE FROM auth_sessions WHERE expires_at < ?').run(now() - 24 * 3600 * 1000);
  }

  return { startSession, handleIncoming, pollStatus, signToken, verifyToken, verifyWebhookSignature, purgeExpired };
}

module.exports = { createAuth, CODE_RE };
