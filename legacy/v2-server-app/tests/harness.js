/* Test harness: real server (in-process, stubbed WhatsApp) + one jsdom browser per person. */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { IDBFactory } = require('fake-indexeddb');
const { makeServer, PHONES } = require('../server/test/helpers');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SCRIPTS = ['config.js', 'vendor/sql-wasm.js', 'phone.js', 'localdb.js', 'api.js', 'i18n.js', 'app.js'];
const wasm = fs.readFileSync(path.join(ROOT, 'vendor/sql-wasm.wasm'));

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, what = 'condition', timeout = 4000) {
  const t0 = Date.now();
  for (;;) {
    let v; try { v = fn(); } catch { v = false; }
    if (v) return v;
    if (Date.now() - t0 > timeout) throw new Error('Timed out waiting for ' + what);
    await sleep(10);
  }
}

/** Open the PWA in a fresh jsdom "phone". opts: { server, hash, idb, apiBase, confirm } */
async function openApp(opts = {}) {
  const html = read('index.html').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { url: 'http://localhost/' + (opts.hash || ''), runScripts: 'dangerously', pretendToBeVisual: true });
  const w = dom.window;
  w.indexedDB = opts.idb === null ? undefined : (opts.idb || new IDBFactory());
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  if (!w.crypto || !w.crypto.getRandomValues) w.crypto = require('crypto').webcrypto;
  w.fetch = async () => ({ ok: false, status: 404, json: async () => null });  // ./market-data.json does not exist
  w.confirm = opts.confirm || (() => true);
  const requests = []; let pending = 0;
  w.NN_FETCH = (url, o) => { requests.push(((o && o.method) || 'GET') + ' ' + url.replace(opts.server ? opts.server.base : '', '').split('?')[0]); pending++; return fetch(url, o).finally(() => pending--); }; // API calls reach the real in-process server
  w.NN_POLL_MS = [15];
  w.NN_SQLJS_CONFIG = { wasmBinary: wasm };
  if (opts.beforeInit) opts.beforeInit(w);
  const cfg = SCRIPTS.map(f => [f, read(f)]);
  const run = src => { const s = w.document.createElement('script'); s.textContent = src; w.document.body.appendChild(s); }; // classic scripts share top-level const/let, as in a browser
  for (const [f, src] of cfg) {
    run(src);
    if (f === 'vendor/sql-wasm.js' && opts.noWasm) w.initSqlJs = () => Promise.reject(new Error('wasm blocked'));
    if (f === 'config.js') w.NN_CONFIG.apiBase = opts.apiBase !== undefined ? opts.apiBase : (opts.server ? opts.server.base : '');
  }
  await waitFor(() => w.NN_READY, 'app init');
  const p = new Phone(dom, opts.server); p.requests = requests; p.pending = () => pending; return p;
}

class Phone {
  constructor(dom, server) { this.dom = dom; this.w = dom.window; this.d = dom.window.document; this.server = server; }
  $(id) { return this.d.getElementById(id); }
  q(sel, root) { return (root || this.d).querySelector(sel); }
  qa(sel, root) { return [...(root || this.d).querySelectorAll(sel)]; }
  text(sel) { const e = typeof sel === 'string' ? (this.$(sel) || this.q(sel)) : sel; return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }
  visible(el) { el = typeof el === 'string' ? this.$(el) : el; return !!el && !el.classList.contains('hidden') && !el.hidden; }
  click(el) { el = typeof el === 'string' ? (this.$(el) || this.q(el)) : el; if (!el) throw new Error('no element to click'); if (el.disabled) return false; el.click(); return true; }
  type(id, v) { const e = this.$(id); e.value = v; e.dispatchEvent(new this.w.Event('input', { bubbles: true })); e.dispatchEvent(new this.w.Event('change', { bubbles: true })); }
  wait(fn, what, t) { return waitFor(fn, what, t); }
  get state() { return this.w.NNApp.state; }
  get NN() { return this.w.NNApp.NN; }
  /** Customer-grid card for an item name. */
  card(name) { return this.qa('#custProductGrid .p-card').find(c => c.querySelector('.p-title').textContent.trim() === name); }
  async add(name, times = 1) { for (let i = 0; i < times; i++) { const b = this.q('[data-cart-inc]', this.card(name)); if (!b || b.disabled) return false; b.click(); } return true; }
  orderCard(id) { return this.q(`[data-order-id="${id}"]`); }
  orderCards(box) { return this.qa(`#${box} [data-order-id]`); }
  /** Full WhatsApp reverse-OTP sign-in for `phone` (10 digits). */
  async signIn(phone) {
    this.click('signInBtn');
    await this.wait(() => /^NN-/.test(this.text('loginCode')), 'login code');
    const code = this.text('loginCode');
    const r = await this.server.inbound('91' + phone, 'Login ' + code);
    if (r.status !== 200) throw new Error('webhook ' + r.status);
    await this.wait(() => this.visible('authPhone') && this.text('authPhone').length > 3, 'signed in');
    await this.settle();
  }
  reset() { this.requests.length = 0; }
  async settle() { await sleep(60); }
  async close() { const t0 = Date.now(); while (this.pending() && Date.now() - t0 < 2000) await sleep(10); await sleep(40); this.w.close(); }
}

/** A running server plus helpers to bring up the three kinds of people. */
async function market() {
  const s = await makeServer();
  const phones = [];
  const open = async (o = {}) => { const p = await openApp({ server: s, ...o }); phones.push(p); return p; };
  return { s, open, PHONES, close: async () => { await Promise.all(phones.map(p => p.close())); await s.close(); } };
}

module.exports = { openApp, market, waitFor, sleep, PHONES };
