/* Thin client for the NaattuNanma server. Every call is explicit and small; nothing polls in the background. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NNApi = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  class ApiError extends Error {
    constructor(status, code, detail) { super(code); this.status = status; this.code = code; this.detail = detail; }
  }

  function randomSecret() {
    const c = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto : require('crypto').webcrypto;
    return Array.from(c.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  }

  function createApi({ base, getToken, onUnauthorized, fetchImpl }) {
    const f = (...a) => (fetchImpl || fetch)(...a);
    const root = String(base || '').replace(/\/+$/, '');
    const etags = {};

    async function call(method, path, body, { auth = true, headers = {} } = {}) {
      if (!root) throw new ApiError(0, 'server_not_configured');
      const h = { ...headers };
      const tok = auth && getToken && getToken();
      if (tok) h.Authorization = 'Bearer ' + tok;
      if (body !== undefined) h['Content-Type'] = 'application/json';
      let r;
      try { r = await f(root + path, { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined }); }
      catch { throw new ApiError(0, 'network'); }
      if (r.status === 304) return { notModified: true };
      let json = null; try { json = await r.json(); } catch {}
      if (!r.ok) {
        if (r.status === 401 && auth && onUnauthorized) onUnauthorized();
        throw new ApiError(r.status, (json && json.error) || 'http_' + r.status, json && json.detail);
      }
      return { json, etag: r.headers && r.headers.get ? r.headers.get('etag') : null };
    }

    return {
      authStart: pollSecret => call('POST', '/auth/start', { pollSecret }, { auth: false }).then(r => r.json),
      authStatus: (sessionId, pollSecret) => call('POST', '/auth/status', { sessionId, pollSecret }, { auth: false }).then(r => r.json),
      me: () => call('GET', '/me').then(r => r.json),
      publish: (date, payload) => call('POST', `/markets/${encodeURIComponent(date)}/publish`, payload).then(r => r.json),
      /** Returns null when the stock has not changed since the last call (304). */
      async getStock(date) {
        const r = await call('GET', `/markets/${encodeURIComponent(date)}/stock`, undefined, { auth: false, headers: etags[date] ? { 'If-None-Match': etags[date] } : {} });
        if (r.notModified) return null;
        if (r.etag) etags[date] = r.etag;
        return r.json;
      },
      forgetStockEtag: date => { delete etags[date]; },
      setStock: (date, patch) => call('POST', `/markets/${encodeURIComponent(date)}/stock`, patch).then(r => r.json),
      placeOrders: payload => call('POST', '/orders', payload).then(r => r.json),
      listOrders: (since, date, scope) => call('GET', '/orders' + (since || date || scope ? '?' + [since ? `since=${encodeURIComponent(since)}` : '', date ? `date=${encodeURIComponent(date)}` : '', scope ? `scope=${encodeURIComponent(scope)}` : ''].filter(Boolean).join('&') : '')).then(r => r.json),
      users: () => call('GET', '/admin/users').then(r => r.json),
      grantRole: body => call('POST', '/admin/roles', body).then(r => r.json),
      revokeRole: body => call('POST', '/admin/roles/revoke', body).then(r => r.json),
      orderAction: (id, body) => call('POST', `/orders/${encodeURIComponent(id)}/action`, body).then(r => r.json)
    };
  }

  /** Reverse-OTP login. onCode({code, waLink, expiresAt}) is called once; resolves with {token, phone, me}. */
  function startLogin(api, { onCode, sleep, pollMs = [3000, 3000, 3000, 5000, 8000] } = {}) {
    const wait = sleep || (ms => new Promise(r => setTimeout(r, ms)));
    let cancelled = false;
    const promise = (async () => {
      const secret = randomSecret();
      const s = await api.authStart(secret);
      if (onCode) onCode(s);
      for (let i = 0; !cancelled; i++) {
        await wait(pollMs[Math.min(i, pollMs.length - 1)]);
        if (cancelled) break;
        const st = await api.authStatus(s.sessionId, secret);
        if (st.status === 'verified') return st;
        if (st.status === 'expired' || st.status === 'consumed') throw new ApiError(410, 'login_' + st.status);
      }
      throw new ApiError(0, 'login_cancelled');
    })();
    return { promise, cancel: () => { cancelled = true; } };
  }

  return { createApi, startLogin, ApiError, randomSecret };
});
