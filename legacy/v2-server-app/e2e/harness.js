/* Real-browser end-to-end harness: one in-process NaattuNanma server, one static copy of the app
   pointed at it, and one isolated browser context per person.

   Why this exists: the jsdom suite in tests/ needs about 700 KB of WebAssembly per simulated phone
   and runs out of memory on a small machine. Here every "phone" is a real Chromium context, so the
   whole flow (service worker, IndexedDB, WASM, fetch) is the real thing.

   Needs: Chromium or Chrome on the machine, and `npm install` (puppeteer-core).
   Set PUPPETEER_EXECUTABLE_PATH if the browser is not in a usual place. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const puppeteer = require('puppeteer-core');
const { makeServer, PHONES } = require('../server/test/helpers');

const ROOT = path.join(__dirname, '..');
const APP_FILES = ['index.html', 'app.js', 'api.js', 'i18n.js', 'phone.js', 'localdb.js', 'styles.css', 'sw.js', 'manifest.webmanifest', 'icon.svg'];
const APP_DIRS = ['assets', 'vendor'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };

const BROWSERS = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  '/usr/local/bin/chromium', '/usr/local/bin/chromium-headless-shell', '/usr/local/bin/google-chrome',
  '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
].filter(Boolean);

function browserPath() {
  const hit = BROWSERS.find(p => { try { return fs.existsSync(p); } catch { return false; } });
  if (!hit) throw new Error('No Chromium or Chrome found. Install one, or set PUPPETEER_EXECUTABLE_PATH to its full path.');
  return hit;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, what = 'condition', timeout = 15000) {
  const t0 = Date.now();
  for (;;) {
    let v; try { v = await fn(); } catch { v = false; }
    if (v) return v;
    if (Date.now() - t0 > timeout) throw new Error('Timed out waiting for ' + what);
    await sleep(100);
  }
}

/** Copy just the app files into a temp folder, with config.js pointing at `apiBase`. */
function buildSite(apiBase) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nn-e2e-'));
  for (const f of APP_FILES) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  for (const d of APP_DIRS) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true });
  fs.writeFileSync(path.join(dir, 'config.js'), `window.NN_CONFIG = { apiBase: ${JSON.stringify(apiBase)}, waBusinessNumber: '' };\n`);
  return dir;
}

function serveSite(dir) {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const file = path.join(dir, rel === '/' ? 'index.html' : rel);
    fs.readFile(file, (e, buf) => {
      if (e) { res.statusCode = 404; return res.end('not found'); }
      res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.end(buf);
    });
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

class Person {
  constructor(ctx, page, origin) { this.ctx = ctx; this.page = page; this.origin = origin; this.errors = []; }
  async open(hash = '') {
    await this.page.goto(this.origin + '/' + hash, { waitUntil: 'networkidle0' });
    await this.page.waitForFunction('window.NN_READY === true', { timeout: 20000 });
    return this;
  }
  $(sel) { return this.page.$(sel); }
  text(sel) { return this.page.$eval(sel, e => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => null); }
  async click(sel) {
    // the app re-renders often, so a handle can go stale between finding and clicking it
    for (let i = 0; ; i++) {
      try { await this.page.click(sel); return; }
      catch (e) { if (i >= 2) throw new Error(`could not click ${sel}: ${e.message}`); await sleep(150); }
    }
  }
  visible(sel) { return this.page.$eval(sel, e => !e.classList.contains('hidden') && !e.hidden).catch(() => false); }
  async count(sel) { return (await this.page.$$(sel)).length; }

  /** Full WhatsApp reverse-OTP sign-in, using the server's real webhook. */
  async signIn(server, phone) {
    await this.click('#signInBtn');
    const code = await waitFor(() => this.page.$eval('#loginCode', e => e.textContent.trim()).then(t => (/^NN-/.test(t) ? t : null)), 'login code');
    await server.inbound('91' + phone, 'Login ' + code);
    await waitFor(() => this.page.$eval('#authPhone', e => !e.classList.contains('hidden') && e.textContent.trim().length > 3).catch(() => false), 'signed in ' + phone);
    await sleep(300);
    return code;
  }

  /** Add `times` steps of a product from the customer grid. */
  async add(name, times = 1) {
    await waitFor(() => this.page.evaluate(n => [...document.querySelectorAll('#custProductGrid .p-card')].some(c => c.querySelector('.p-title').textContent.trim() === n), name), 'card ' + name);
    for (let i = 0; i < times; i++) {
      await this.page.evaluate(n => {
        const card = [...document.querySelectorAll('#custProductGrid .p-card')].find(c => c.querySelector('.p-title').textContent.trim() === n);
        card.querySelector('[data-cart-inc]').click();
      }, name);
    }
  }
  availOf(name) {
    return this.page.evaluate(n => {
      const card = [...document.querySelectorAll('#custProductGrid .p-card')].find(c => c.querySelector('.p-title').textContent.trim() === n);
      return card ? card.querySelector('.avail').textContent.replace(/\s+/g, ' ').trim() : null;
    }, name);
  }
  async confirmOrder() {
    await this.page.evaluate(() => document.getElementById('confirmOrderBtn').click());
    await waitFor(() => this.page.$eval('#toast', e => /Order confirmed/.test(e.textContent)).catch(() => false), 'order confirmed');
  }
  orderIds() { return this.page.$$eval('#myOrders [data-order-id]', els => els.map(e => e.dataset.orderId)); }
  statusOf(id) { return this.page.$eval(`#myOrders [data-order-id="${id}"] [data-status]`, e => e.textContent.trim()).catch(() => null); }
  /** Quantity on the first line of an order card, as the app shows it ("100 g", "2 kg"). */
  orderedQty(id) {
    return this.page.$eval(`#myOrders [data-order-id="${id}"] .order-line strong`, e => e.textContent.trim()).catch(() => null);
  }
  async refresh() {
    await this.click('#refreshBtn');
    await sleep(900); // let the stock + orders calls settle
  }
  async close() { try { await this.ctx.close(); } catch {} }
}

/** A running server + site + browser. Call `close()` in a `t.after`. */
async function market() {
  const server = await makeServer();
  const dir = buildSite(server.base);
  const site = await serveSite(dir);
  const origin = `http://127.0.0.1:${site.address().port}`;
  const browser = await puppeteer.launch({ executablePath: browserPath(), args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
  const people = [];
  const errors = [];

  async function person({ hash = '', phone = null, signIn = true, role = null, onDialog = 'accept' } = {}) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    // a native confirm() blocks the renderer until someone answers it
    page.on('dialog', d => (onDialog === 'dismiss' ? d.dismiss() : d.accept()).catch(() => {}));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
    // 4xx from the API is a normal refusal the app shows to the user; a 5xx or a missing file is a real problem
    page.on('response', r => {
      const api = /\/(orders|auth|markets|admin|me|webhooks)\b/.test(new URL(r.url()).pathname);
      if (r.status() >= 500) errors.push('http ' + r.status() + ' ' + r.url());
      else if (r.status() === 404 && !api && !/market-data\.json|favicon/.test(r.url())) errors.push('http 404 ' + r.url());
    });
    const p = new Person(ctx, page, origin);
    await p.open(hash);
    if (phone && signIn) await p.signIn(server, phone);
    if (role) await p.click('#role' + role[0].toUpperCase() + role.slice(1));
    people.push(p);
    return p;
  }

  /** Organizer signs in, publishes the demo market and returns the customer share hash. */
  async function publish(beforeApprove) {
    const org = await person({ phone: PHONES.organizer, role: 'organizer' });
    if (beforeApprove) await beforeApprove(org);
    await org.click('#approveBtn');
    await waitFor(() => org.page.$eval('#publishNotice', e => /Pre-orders are open/.test(e.textContent)).catch(() => false), 'market published');
    await sleep(500);
    return { org, hash: await org.page.evaluate(() => encodeShareHash()) };
  }

  return {
    server, origin, browser, person, publish, PHONES, errors,
    close: async () => {
      await Promise.all(people.map(p => p.close()));
      await browser.close();
      await new Promise(r => site.close(r));
      await server.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
}

module.exports = { market, waitFor, sleep, PHONES, browserPath };
