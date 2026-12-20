/* NaattuNanma — Kakkanad Sunday organic farmers' market.
   A single-page app that runs entirely on the phone: no server, no account, no network needed.
   Data lives in a local SQLite file (sql.js) inside the browser. */

/* ---------------------------------------------------------------- i18n */
const I18N = {
  en: {
    market: 'Market', orders: 'My orders', desk: 'Farmer desk', studio: 'Organizer', account: 'Account',
    search: 'Search vegetables, greens, banana…', all: 'All', available: 'left', add: 'Add', inbasket: 'In basket',
    basket: 'Basket', empty_basket: 'Your basket is empty. Tap + on anything you want.',
    confirm: 'Confirm pre-order', clear: 'Clear', your_name: 'Your name', send_farmer: 'Send to farmer',
    no_orders: 'No pre-orders yet.', signin: 'Sign in', signout: 'Sign out', phone: 'WhatsApp number',
    code: 'Access code', who: 'Who are you?', customer: 'Customer', farmer: 'Farmer', organizer: 'Organizer',
    save: 'Save', cancel: 'Cancel', close: 'Close', done: 'Done', pending: 'Pending', accepted: 'Accepted',
    rejected: 'Rejected', collected: 'Collected', changes: 'Changes', accept: 'Accept', reject: 'Reject',
    reduce: 'Change quantity', collect: 'Mark collected', msg_customer: 'Message customer',
    publish: 'Publish list', paste: 'Paste the WhatsApp list', extract: 'Read the list',
    people: 'People & roles', export: 'Download market-data.json', copy_link: 'Copy customer link',
    items: 'items', farmers: 'farmers', signin_needed: 'Sign in to pre-order', offline: 'Offline — saved on this phone',
  },
  ml: {
    market: 'ചന്ത', orders: 'എന്റെ ഓർഡറുകൾ', desk: 'കർഷകൻ', studio: 'സംഘാടകൻ', account: 'അക്കൗണ്ട്',
    search: 'പച്ചക്കറി, ഇലക്കറി, പഴം തിരയുക…', all: 'എല്ലാം', available: 'ബാക്കി', add: 'ചേർക്കുക', inbasket: 'കൂടയിൽ',
    basket: 'കൂട', empty_basket: 'കൂടയിൽ ഒന്നുമില്ല. വേണ്ടതിന്റെ + അമർത്തുക.',
    confirm: 'ഓർഡർ ഉറപ്പാക്കുക', clear: 'ഒഴിവാക്കുക', your_name: 'നിങ്ങളുടെ പേര്', send_farmer: 'കർഷകന് അയക്കുക',
    no_orders: 'ഇതുവരെ ഓർഡറുകളില്ല.', signin: 'പ്രവേശിക്കുക', signout: 'പുറത്തുകടക്കുക', phone: 'വാട്സാപ്പ് നമ്പർ',
    code: 'രഹസ്യ കോഡ്', who: 'നിങ്ങൾ ആരാണ്?', customer: 'ഉപഭോക്താവ്', farmer: 'കർഷകൻ', organizer: 'സംഘാടകൻ',
    save: 'സൂക്ഷിക്കുക', cancel: 'റദ്ദാക്കുക', close: 'അടയ്ക്കുക', done: 'കഴിഞ്ഞു', pending: 'കാത്തിരിക്കുന്നു', accepted: 'സ്വീകരിച്ചു',
    rejected: 'നിരസിച്ചു', collected: 'എടുത്തു', changes: 'മാറ്റം', accept: 'സ്വീകരിക്കുക', reject: 'നിരസിക്കുക',
    reduce: 'അളവ് മാറ്റുക', collect: 'എടുത്തതായി അടയാളപ്പെടുത്തുക', msg_customer: 'ഉപഭോക്താവിന് അയക്കുക',
    publish: 'പട്ടിക പ്രസിദ്ധീകരിക്കുക', paste: 'വാട്സാപ്പ് പട്ടിക ഒട്ടിക്കുക', extract: 'പട്ടിക വായിക്കുക',
    people: 'ആളുകളും റോളുകളും', export: 'market-data.json ഡൗൺലോഡ്', copy_link: 'ലിങ്ക് പകർത്തുക',
    items: 'ഇനങ്ങൾ', farmers: 'കർഷകർ', signin_needed: 'ഓർഡർ ചെയ്യാൻ പ്രവേശിക്കുക', offline: 'ഓഫ്‌ലൈൻ — ഈ ഫോണിൽ സൂക്ഷിച്ചു',
  }
};

/* ---------------------------------------------------------------- state */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = x => Math.round(x * 100) / 100;
const rupees = n => '₹' + (Math.round(Number(n) * 100) / 100);

const S = {
  lang: 'en', tab: 'market', me: null,        // {phone, name, role}
  market: { date: '', name: '', time: '', place: '' },
  farmers: [], items: [], orders: [], people: [],
  cart: {}, q: '', cat: 'All', toastTimer: null, ready: false
};
let DB = null;

const t = k => (I18N[S.lang] && I18N[S.lang][k]) || I18N.en[k] || k;
const ROLE_RANK = { customer: 1, farmer: 2, organizer: 3 };
const can = r => S.me && ROLE_RANK[S.me.role] >= ROLE_RANK[r];
const myPhone = () => (S.me ? S.me.phone : '');
const itemStep = it => /^(g|gm|gms|gram|grams|ml)$/i.test(String(it.unit || '').trim()) ? 50 : 1;
const findItem = id => S.items.find(x => String(x.id) === String(id));
/* What the farmer listed, and how much of it is still free to add to the basket. */
const qtyOf = it => { const n = parseFloat(String(it.qty ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? n : null; };
const leftOf = it => { const q = qtyOf(it); return q === null ? null : Math.max(0, r2(q - (S.cart[String(it.id)] || 0))); };

/* ---------------------------------------------------------------- helpers */
function toast(msg, kind) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast show' + (kind === 'warn' ? ' warn' : '');
  clearTimeout(S.toastTimer);
  S.toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}
const pack = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = s => JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')))));
const waLink = (phone, text) => { const p = NNPhone.norm(phone); return p ? `https://wa.me/${p}?text=${encodeURIComponent(text)}` : ''; };
const linkFor = hash => location.origin + location.pathname + hash;

/* A published market is a few kilobytes of JSON. Gzip it in the browser (no library) so the
   share link stays short enough to paste into WhatsApp. */
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = str => Uint8Array.from(atob(String(str).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function packGz(obj) {
  const data = new TextEncoder().encode(JSON.stringify(obj));
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'));
  return 'z' + b64url(new Uint8Array(await new Response(stream).arrayBuffer()));
}
async function unpackGz(str) {
  const body = String(str).slice(1);
  const stream = new Blob([unb64url(body)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text());
}
/** Items are packed as short arrays to keep the link small before gzip even runs. */
const slimItems = items => items.map(i => [i.id, i.name, i.farmer, i.qty, i.unit, i.price, i.category, i.stock]);
const plumpItems = rows => rows.map(r => ({ id: r[0], name: r[1], farmer: r[2], qty: r[3], unit: r[4], price: r[5], category: r[6], stock: r[7] }));

/* ---------------------------------------------------------------- storage */
async function openDB() {
  DB = await NNDB.DB.open({
    initSqlJs: window.initSqlJs,
    sqlConfig: window.NN_SQLJS_CONFIG || { locateFile: f => 'vendor/' + f },
    idb: window.indexedDB || null
  });
}

function loadAll() {
  S.lang = DB.get('lang', 'en');
  S.me = DB.get('session', null);
  const m = DB.one('SELECT * FROM market LIMIT 1');
  if (m) S.market = { date: m.date, name: m.name, time: m.time, place: m.place };
  S.farmers = DB.all('SELECT * FROM farmers ORDER BY name');
  S.items = DB.all('SELECT * FROM items ORDER BY seq, name').map(r => ({ ...r, corrections: r.corrections ? JSON.parse(r.corrections) : [] }));
  S.orders = DB.all('SELECT * FROM orders ORDER BY updated_at DESC').map(r => ({ ...r, items: JSON.parse(r.json) }));
  S.people = DB.all('SELECT * FROM people ORDER BY role DESC, name');
}

function saveMarket() {
  DB.run('INSERT OR REPLACE INTO market(date,name,time,place,approved,approved_at) VALUES(?,?,?,?,?,?)',
    [S.market.date, S.market.name, S.market.time, S.market.place, 1, new Date().toISOString()]);
}

function replaceCatalogue(farmers, items) {
  DB.tx(() => {
    DB.run('DELETE FROM farmers');
    DB.run('DELETE FROM items');
    farmers.forEach(f => DB.run('INSERT OR REPLACE INTO farmers(name,phone,status,updated_at) VALUES(?,?,?,?)',
      [f.name, f.phone || '', f.status || 'Open', Date.now()]));
    items.forEach((it, i) => DB.run(
      `INSERT OR REPLACE INTO items(id,farmer,name,raw_name,qty,unit,price,category,status,stock,corrections,seq)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
      [String(it.id), it.farmer, it.name, it.rawName || '', String(it.qty ?? ''), it.unit || '', String(it.price ?? ''),
       it.category || '', it.status || 'Open', it.stock || 'In Stock', JSON.stringify(it.corrections || []), i]));
  });
  S.farmers = DB.all('SELECT * FROM farmers ORDER BY name');
  S.items = DB.all('SELECT * FROM items ORDER BY seq, name').map(r => ({ ...r, corrections: r.corrections ? JSON.parse(r.corrections) : [] }));
}

/* ---------------------------------------------------------------- seeding */
function seedFromMessage(text) {
  const res = NNParse.parseAnnouncement(text, false);
  S.market = {
    date: res.header.date || S.market.date || '',
    name: S.market.name || 'NaattuNanma – Organic Farmers’ Market',
    time: res.header.time || S.market.time || '',
    place: res.header.place || S.market.place || ''
  };
  saveMarket();
  replaceCatalogue(res.farmers, res.items);
  return res;
}

/* Roles are decided by the number. people.json ships the organizer so the app is usable on
   the first device without any setup; farmers are added in People & roles and learn their
   role from the link the organizer sends. */
async function loadPeople() {
  try {
    const r = await fetch('./people.json', { cache: 'no-store' });
    if (!r.ok) return 0;
    const list = await r.json();
    if (!Array.isArray(list)) return 0;
    let added = 0;
    list.forEach(p => {
      const phone = NNPhone.norm(p.phone);
      if (!phone || !p.role) return;
      const known = DB.one('SELECT role FROM people WHERE phone=?', [phone]);
      if (!known) added++;
      // never downgrade someone the organizer promoted on this phone
      if (known && known.role === 'organizer') return;
      DB.run('INSERT OR REPLACE INTO people(phone,name,role,code,updated_at) VALUES(?,?,?,?,?)',
        [phone, p.name || '', p.role, p.code || null, Date.now()]);
    });
    S.people = DB.all('SELECT * FROM people ORDER BY role DESC, name');
    return added;
  } catch { return 0; }
}

/* The market's own farmer list: names, WhatsApp numbers and who takes pre-orders.
   Loading it means the organizer never types 29 numbers by hand, and a pasted list gets
   its phone numbers filled in from here. */
async function loadFarmerList(force) {
  try {
    const r = await fetch('./farmers.json', { cache: 'no-store' });
    if (!r.ok) return 0;
    const list = await r.json();
    if (!Array.isArray(list) || !list.length) return 0;
    let added = 0;
    DB.tx(() => {
      list.forEach(f => {
        if (!f.name) return;
        const phone = NNPhone.norm(f.phone) || '';
        const known = DB.one('SELECT phone FROM farmers WHERE name=?', [f.name]);
        if (!known) added++;
        DB.run('INSERT OR REPLACE INTO farmers(name,phone,status,updated_at) VALUES(?,?,?,?)',
          [f.name, phone, f.status || 'Open', Date.now()]);
        if (phone && !DB.one('SELECT phone FROM people WHERE phone=?', [phone])) {
          DB.run('INSERT OR REPLACE INTO people(phone,name,role,code,updated_at) VALUES(?,?,?,?,?)',
            [phone, f.name, 'farmer', null, Date.now()]);
        }
      });
    });
    S.farmers = DB.all('SELECT * FROM farmers ORDER BY name');
    S.people = DB.all('SELECT * FROM people ORDER BY role DESC, name');
    return added;
  } catch { return 0; }
}

/** After reading a pasted list, give every farmer the number we already know. */
function fillPhonesFromList() {
  const byName = new Map(S.farmers.filter(f => f.phone).map(f => [f.name.trim().toLowerCase(), f.phone]));
  S.farmers.forEach(f => {
    if (!f.phone) {
      const known = byName.get(f.name.trim().toLowerCase());
      if (known) { f.phone = known; DB.run('UPDATE farmers SET phone=? WHERE name=?', [known, f.name]); }
    }
  });
}

async function seedIfEmpty() {
  if (S.items.length) return;
  try {
    const r = await fetch('./market-data.json', { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      if (d && d.market) { S.market = d.market; saveMarket(); }
      if (d && d.farmers && d.items) { replaceCatalogue(d.farmers, d.items); return; }
    }
  } catch {}
  seedFromMessage(NNParse.DEMO_MESSAGE);   // first run with nothing published yet
}

/* ---------------------------------------------------------------- session */
function signIn(phone, code) {
  const p = NNPhone.norm(phone);
  if (!p || p.length < 10) { toast('Enter a 10-digit WhatsApp number.', 'warn'); return false; }
  const person = DB.one('SELECT * FROM people WHERE phone=?', [p]);
  if (person && person.code && String(person.code).toLowerCase() !== String(code || '').toLowerCase()) {
    toast('That access code does not match this number.', 'warn'); return false;
  }
  if (!person) {
    DB.run('INSERT OR REPLACE INTO people(phone,name,role,code,updated_at) VALUES(?,?,?,?,?)', [p, '', 'customer', null, Date.now()]);
    S.people = DB.all('SELECT * FROM people ORDER BY role DESC, name');
  }
  S.me = { phone: p, name: (person && person.name) || '', role: (person && person.role) || 'customer' };
  DB.set('session', S.me);
  if (S.me.role === 'customer') S.tab = 'market';
  else if (S.me.role === 'farmer') S.tab = 'desk';
  else S.tab = 'studio';
  closeSheet();
  render();
  toast(`Signed in as ${S.me.role}${S.me.name ? ' · ' + S.me.name : ''}`);
  return true;
}

function signOut() {
  S.me = null; DB.del('session'); S.tab = 'market';
  render();
}

function setRole(phone, role, name, code, { system = false } = {}) {
  const p = NNPhone.norm(phone);
  if (!p) { toast('Enter a number.', 'warn'); return; }
  // nobody promotes themselves: a role comes from the shipped people.json (system) or an organizer
  if (!system && !can('organizer')) { toast('Only an organizer can add people or change roles.', 'warn'); return; }
  DB.run('INSERT OR REPLACE INTO people(phone,name,role,code,updated_at) VALUES(?,?,?,?,?)', [p, name || '', role, code || null, Date.now()]);
  S.people = DB.all('SELECT * FROM people ORDER BY role DESC, name');
  if (S.me && S.me.phone === p) { S.me.role = role; DB.set('session', S.me); }
  render();
}

/* ---------------------------------------------------------------- orders */
function cartGroups() {
  const by = {};
  Object.entries(S.cart).filter(([, q]) => q > 0).forEach(([id, qty]) => {
    const it = findItem(id); if (!it) return;
    (by[it.farmer] ??= []).push({ it, qty });
  });
  return by;
}

function confirmBasket() {
  if (!S.me) { openSignIn(); return; }
  const groups = cartGroups(), names = Object.keys(groups);
  if (!names.length) return;
  const now = Date.now(), made = [];
  DB.tx(() => {
    names.forEach(n => {
      const f = S.farmers.find(x => x.name === n) || { name: n, phone: '' };
      const lines = groups[n].map(({ it, qty }) => [it.name, qty, it.unit || '', it.price || '']);
      const id = 'NN-' + now.toString(36).toUpperCase().slice(-4) + Math.random().toString(36).slice(2, 5).toUpperCase();
      const o = {
        id, market_date: S.market.date, customer_phone: S.me.phone, customer_name: S.me.name || '',
        farmer_phone: NNPhone.norm(f.phone) || '', farmer_name: n, status: 'Pending', note: '',
        created_at: now, updated_at: now, items: lines
      };
      DB.run(`INSERT OR REPLACE INTO orders(id,market_date,customer_phone,customer_name,farmer_phone,farmer_name,status,note,created_at,updated_at,json)
              VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
        [o.id, o.market_date, o.customer_phone, o.customer_name, o.farmer_phone, o.farmer_name, o.status, o.note, now, now, JSON.stringify(lines)]);
      made.push(o);
    });
  });
  S.cart = {};
  S.orders = DB.all('SELECT * FROM orders ORDER BY updated_at DESC').map(r => ({ ...r, items: JSON.parse(r.json) }));
  S.tab = 'orders';
  render();
  openSendSheet(made);
}

function orderText(o) {
  return `Namaskaram ${o.farmer_name},\nPre-order ${o.id} for ${o.market_date}:\n`
    + o.items.map(([n, q, u]) => `• ${n} × ${q} ${u}`).join('\n')
    + `\n${o.customer_name || 'Customer'} (${NNPhone.display(o.customer_phone)})`;
}

function orderLink(o) {
  return linkFor('#o=' + pack({ t: 'o', i: o.id, d: o.market_date, f: o.farmer_phone, fn: o.farmer_name, c: o.customer_name, p: o.customer_phone, l: o.items }));
}

function importOrder(d) {
  if (!d || d.t !== 'o') return false;
  const existing = DB.one('SELECT id, status FROM orders WHERE id=?', [d.i]);
  const now = Date.now();
  DB.run(`INSERT OR REPLACE INTO orders(id,market_date,customer_phone,customer_name,farmer_phone,farmer_name,status,note,created_at,updated_at,json)
          VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
    [d.i, d.d || '', NNPhone.norm(d.p) || '', d.c || '', NNPhone.norm(d.f) || '', d.fn || '', (existing && existing.status) || 'Pending', '', now, now, JSON.stringify(d.l || [])]);
  S.orders = DB.all('SELECT * FROM orders ORDER BY updated_at DESC').map(r => ({ ...r, items: JSON.parse(r.json) }));
  return true;
}

function setOrderStatus(id, status, items) {
  const o = S.orders.find(x => x.id === id);
  if (!o) return null;
  const lines = items || o.items;
  DB.run('UPDATE orders SET status=?, updated_at=?, json=? WHERE id=?', [status, Date.now(), JSON.stringify(lines), id]);
  S.orders = DB.all('SELECT * FROM orders ORDER BY updated_at DESC').map(r => ({ ...r, items: JSON.parse(r.json) }));
  return { ...o, status, items: lines };
}

function statusLink(o) {
  return linkFor('#s=' + pack({ t: 's', i: o.id, s: o.status, l: o.items }));
}

/* ---------------------------------------------------------------- share / import */
async function applyHash() {
  const h = location.hash || '';
  if (h.startsWith('#c=')) {
    try {
      const raw = h.slice(3);
      const d = raw.startsWith('z') ? await unpackGz(raw) : unpack(raw);
      if (d.market) { S.market = d.market; saveMarket(); }
      const farmers = (d.farmers || []).map(f => Array.isArray(f) ? { name: f[0], phone: f[1], status: f[2] || 'Open' } : f);
      const items = (d.items || []).map(i => Array.isArray(i) ? plumpItems([i])[0] : i);
      replaceCatalogue(farmers, items);
      if (d.people) d.people.forEach(p => setRole(p.phone, p.role, p.name, p.code, { system: true }));
      toast('Market list updated from the link.');
      return true;
    } catch { toast('That link could not be read.', 'warn'); }
  }
  if (h.startsWith('#p=')) {
    try {
      const d = unpack(h.slice(3));
      setRole(d.phone, d.role || 'farmer', d.name || '', d.code || '', { system: true });
      toast(`This phone is set up as ${d.role}${d.name ? ' for ' + d.name : ''}. Sign in with ${NNPhone.display(d.phone)}.`);
      return true;
    } catch { toast('That access link could not be read.', 'warn'); }
  }
  if (h.startsWith('#e=')) {
    try {
      const d = unpack(h.slice(3));
      let n = 0;
      DB.tx(() => (d.items || []).forEach(([id, name, qty, unit, price]) => {
        if (!DB.one('SELECT id FROM items WHERE id=?', [id])) return;
        DB.run('UPDATE items SET name=?, qty=?, unit=?, price=? WHERE id=?', [name, qty, unit, price, id]);
        n++;
      }));
      S.items = DB.all('SELECT * FROM items ORDER BY seq, name').map(r => ({ ...r, corrections: [] }));
      toast(`${d.f || 'A farmer'} sent ${n} corrections. Check and publish.`);
      return true;
    } catch { toast('That corrections link could not be read.', 'warn'); }
  }
  if (h.startsWith('#o=')) {
    try {
      if (importOrder(unpack(h.slice(3)))) {
        S.tab = can('farmer') ? 'desk' : 'orders';
        toast('Order received and saved on this phone.');
        return true;
      }
    } catch { toast('That order link could not be read.', 'warn'); }
  }
  if (h.startsWith('#s=')) {
    try {
      const d = unpack(h.slice(3));
      setOrderStatus(d.i, d.s, d.l);
      toast(`Order ${d.i} is now ${d.s}.`);
      return true;
    } catch { toast('That update link could not be read.', 'warn'); }
  }
  return false;
}

/* ---------------------------------------------------------------- render */
function render() {
  if (!S.ready) return;
  document.documentElement.lang = S.lang === 'ml' ? 'ml' : 'en';
  $('mktDate').textContent = S.market.date || '—';
  $('mktTime').textContent = S.market.time || '';
  $('mktPlace').textContent = S.market.place || '';
  const roleChip = $('roleChip');
  roleChip.textContent = S.me ? (t(S.me.role) + (S.me.name ? ' · ' + S.me.name : '')) : t('signin');
  roleChip.className = 'chip' + (S.me ? ' on' : '');

  const tabs = ['market'];
  if (S.me) tabs.push('orders');
  if (can('farmer')) tabs.push('desk');
  if (can('organizer')) tabs.push('studio');
  if (![...tabs, 'account'].includes(S.tab)) S.tab = tabs[0];
  $('nav').innerHTML = tabs.map(k => `<button class="tab ${S.tab === k ? 'on' : ''}" data-tab="${k}">${esc(t(k))}</button>`).join('')
    + `<button class="tab" data-tab="account">${esc(t('account'))}</button>`;

  ['market', 'orders', 'desk', 'studio', 'account'].forEach(k => {
    const el = $('view-' + k);
    if (el) el.hidden = S.tab !== k;
  });

  if (S.tab === 'market') renderMarket();
  if (S.tab === 'orders') renderOrders();
  if (S.tab === 'desk') renderDesk();
  if (S.tab === 'studio') renderStudio();
  if (S.tab === 'account') renderAccount();
  renderBasketBar();
}

function renderMarket() {
  const cats = ['All', ...new Set(S.items.map(i => i.category).filter(Boolean))];
  $('cats').innerHTML = cats.map(c => `<button class="pill ${S.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${esc(c === 'All' ? t('all') : c)}</button>`).join('');
  const q = S.q.toLowerCase();
  const list = S.items.filter(it => {
    if (S.cat !== 'All' && it.category !== S.cat) return false;
    if (q && !`${it.name} ${it.farmer} ${it.raw_name}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const byFarmer = {};
  list.forEach(it => (byFarmer[it.farmer] ??= []).push(it));
  const names = Object.keys(byFarmer);
  $('marketList').innerHTML = names.length ? names.map(n => {
    const f = S.farmers.find(x => x.name === n) || { phone: '', status: 'Open' };
    return `<section class="farmer">
      <h3>${esc(n)}${f.phone ? ` <span class="muted">· ${esc(NNPhone.display(f.phone))}</span>` : ''}</h3>
      ${byFarmer[n].map(it => {
        const qty = S.cart[String(it.id)] || 0;
        const left = leftOf(it);
        const out = it.stock === 'Out of Stock' || (left !== null && left <= 0);
        const unit = esc(it.unit || '');
        const stockLine = left === null ? '' : ` · <b>${left}</b> ${unit} ${esc(t('available'))}`;
        return `<div class="row ${out && !qty ? 'out' : ''}" data-item="${esc(it.id)}">
          <div class="grow">
            <div class="nm">${esc(it.name)}</div>
            <div class="sub">${it.price ? rupees(it.price) + ' / ' + (unit || 'unit') : 'Price at stall'}${stockLine}</div>
          </div>
          ${qty
            ? `<div class="stepper"><button data-dec="${esc(it.id)}" aria-label="less">−</button><b>${qty}</b><button data-inc="${esc(it.id)}" aria-label="more" ${left !== null && left <= 0 ? 'disabled' : ''}>+</button></div>`
            : out ? `<span class="badge">${left === 0 ? 'All taken' : 'Out'}</span>`
            : `<button class="add" data-inc="${esc(it.id)}">${esc(t('add'))}</button>`}
        </div>`;
      }).join('')}
    </section>`;
  }).join('') : `<p class="muted pad">Nothing matches.</p>`;
}

function renderBasketBar() {
  const bar = $('basketBar');
  const n = Object.values(S.cart).reduce((a, b) => a + (b > 0 ? 1 : 0), 0);
  const total = Object.entries(S.cart).reduce((s, [id, q]) => { const it = findItem(id); return s + (it && it.price ? Number(it.price) * q : 0); }, 0);
  if (!n || S.tab !== 'market') { bar.hidden = true; document.body.classList.remove('hasbasket'); return; }
  bar.hidden = false;
  document.body.classList.add('hasbasket');
  $('basketCount').textContent = n === 1 ? '1 item' : `${n} ${t('items')}`;
  $('basketTotal').textContent = total > 0 ? rupees(total) : '';
}

function renderOrders() {
  const mine = S.orders.filter(o => NNPhone.norm(o.customer_phone) === myPhone());
  $('ordersList').innerHTML = mine.length ? mine.map(o => {
    const total = o.items.reduce((s, [n, q, u, p]) => s + (p ? Number(p) * q : 0), 0);
    return `<article class="card">
      <div class="line"><b>${esc(o.farmer_name)}</b><span class="badge ${o.status.toLowerCase()}">${esc(t(o.status.toLowerCase()) || o.status)}</span></div>
      <div class="lines">${o.items.map(([n, q, u]) => `<div><span>${esc(n)}</span><b>${q} ${esc(u)}</b></div>`).join('')}</div>
      <div class="line foot"><span class="muted">${esc(o.id)} · ${esc(o.market_date)}</span>${total > 0 ? `<b>${rupees(total)}</b>` : ''}</div>
    </article>`;
  }).join('') : `<p class="muted pad">${esc(t('no_orders'))}</p>`;
}

function renderDesk() {
  const phone = myPhone();
  const mine = S.orders.filter(o => NNPhone.norm(o.farmer_phone) === phone);
  $('deskOrders').innerHTML = mine.length ? mine.map(o => `<article class="card">
      <div class="line"><b>${esc(o.customer_name || 'Customer')}</b><span class="badge ${o.status.toLowerCase()}">${esc(o.status)}</span></div>
      <div class="lines">${o.items.map(([n, q, u]) => `<div><span>${esc(n)}</span><b>${q} ${esc(u)}</b></div>`).join('')}</div>
      <div class="muted small">${esc(NNPhone.display(o.customer_phone))} · ${esc(o.id)}</div>
      <div class="actions">
        ${o.status === 'Pending' ? `<button class="primary sm" data-accept="${esc(o.id)}">${esc(t('accept'))}</button>
        <button class="ghost sm" data-reject="${esc(o.id)}">${esc(t('reject'))}</button>` : ''}
        ${o.status === 'Accepted' ? `<button class="primary sm" data-collect="${esc(o.id)}">${esc(t('collect'))}</button>` : ''}
        <a class="ghost sm" target="_blank" rel="noopener" href="${esc(waLink(o.customer_phone, statusLinkMessage(o)))}">${esc(t('msg_customer'))}</a>
      </div>
    </article>`).join('') : `<p class="muted pad">${esc(t('no_orders'))}</p>`;

  const myNames = new Set(S.farmers.filter(f => NNPhone.norm(f.phone) === phone).map(f => f.name));
  if (S.me && S.me.name) myNames.add(S.me.name);
  const items = S.items.filter(i => myNames.has(i.farmer));
  $('deskItems').innerHTML = items.length ? items.map(it => `<div class="editrow" data-item="${esc(it.id)}">
      <div class="nm">${esc(it.name)}</div>
      <div class="editfields">
        <label>Price ₹<input data-price="${esc(it.id)}" inputmode="decimal" value="${esc(it.price || '')}" placeholder="—"></label>
        <label>Qty<input data-qty="${esc(it.id)}" inputmode="decimal" value="${esc(it.qty || '')}" placeholder="—"></label>
        <label>Unit<input data-unit="${esc(it.id)}" value="${esc(it.unit || '')}" placeholder="kg"></label>
        <button class="ghost sm" data-saveitem="${esc(it.id)}">Save</button>
        <button class="ghost sm" data-oos="${esc(it.id)}" data-val="${it.stock === 'Out of Stock' ? 'In Stock' : 'Out of Stock'}">
          ${it.stock === 'Out of Stock' ? 'Out of stock' : 'In stock'}</button>
      </div>
    </div>`).join('') + `<button class="primary block" id="btnSendCorrections" style="margin-top:10px">Send my list to the organizer</button>`
    : `<p class="muted pad">No items are listed under your number.</p>`;
}

function statusLinkMessage(o) {
  const s = o.status === 'Pending' ? 'Accepted' : o.status;
  return `Namaskaram ${o.customer_name || ''}, your pre-order ${o.id}: ${s}.\n`
    + o.items.map(([n, q, u]) => `• ${n} × ${q} ${u}`).join('\n');
}

function renderStudio() {
  if (!can('organizer')) return; // the tab is hidden for everyone else, so there is nothing to draw
  $('studioStats').innerHTML = `<b>${S.farmers.length}</b> ${esc(t('farmers'))} · <b>${S.items.length}</b> ${esc(t('items'))} · <b>${S.orders.length}</b> orders`;
  const counts = S.people.reduce((a, p) => (a[p.role] = (a[p.role] || 0) + 1, a), {});
  $('userCounts').innerHTML = ['organizer', 'farmer', 'customer']
    .map(r => `<span class="pill">${esc(t(r))} ${counts[r] || 0}</span>`).join('');
  $('peopleList').innerHTML = S.people.length ? S.people.map(p => {
    const link = waLink(p.phone, `Namaskaram ${p.name || ''}, this is your NaattuNanma access link. Tap it once, then sign in with this number${p.code ? ' and code ' + p.code : ''}:\n`
      + linkFor('#p=' + pack({ t: 'p', phone: p.phone, name: p.name, role: p.role, code: p.code })));
    return `<div class="row">
      <div class="grow"><div class="nm">${esc(p.name || NNPhone.display(p.phone))}</div>
      <div class="sub">${esc(NNPhone.display(p.phone))}${p.code ? ' · code set' : ''}</div></div>
      <select class="rolesel" data-userrole="${esc(p.phone)}" aria-label="Role for ${esc(p.name || p.phone)}">
        ${['organizer', 'farmer', 'customer'].map(r => `<option value="${r}" ${p.role === r ? 'selected' : ''}>${esc(t(r))}</option>`).join('')}
      </select>
      ${p.role === 'farmer' ? `<a class="ghost sm" target="_blank" rel="noopener" href="${esc(link)}">Send link</a>` : ''}
    </div>`;
  }).join('') : `<p class="muted">No accounts yet.</p>`;
}

const hasOrganizer = () => S.people.some(p => p.role === 'organizer');

function renderAccount() {
  $('acctBody').innerHTML = (!hasOrganizer() ? `
    <div class="notice">
      <b>Set up this market</b>
      <p class="muted small">No organizer is set on this phone yet. If you run the Kakkanad market, make this phone the organizer — it can then add farmers and publish the weekly list.</p>
      <input id="claimPhone" inputmode="tel" placeholder="Your WhatsApp number">
      <input id="claimName" placeholder="Your name">
      <button class="primary" id="btnClaimOrg">Make this phone the organizer</button>
    </div>` : '') + (S.me ? `
    <div class="row"><div class="grow"><div class="nm">${esc(S.me.name || NNPhone.display(S.me.phone))}</div>
    <div class="sub">${esc(NNPhone.display(S.me.phone))} · ${esc(t(S.me.role))}</div></div>
    <button class="ghost sm" id="btnSignOut">${esc(t('signout'))}</button></div>` : `
    <p class="muted">Sign in with your WhatsApp number. The number decides what you see: organizer sees everything, a farmer sees the market, their desk and orders, a customer sees the market and their own orders.</p>
    <button class="primary" id="btnSignIn">${esc(t('signin'))}</button>`);
  $('langRow').innerHTML = ['en', 'ml'].map(l => `<button class="pill ${S.lang === l ? 'on' : ''}" data-lang="${l}">${l === 'en' ? 'English' : 'മലയാളം'}</button>`).join('');
}

/* ---------------------------------------------------------------- sheets */
function openSheet(html) {
  $('sheetBody').innerHTML = html;
  $('sheet').hidden = false;
  requestAnimationFrame(() => $('sheet').classList.add('open'));
}
function closeSheet() { $('sheet').classList.remove('open'); setTimeout(() => { $('sheet').hidden = true; }, 180); }

function openSignIn() {
  openSheet(`<h2>${esc(t('signin'))}</h2>
    <p class="muted small">${esc(t('phone'))}</p>
    <input id="inPhone" inputmode="tel" autocomplete="tel" placeholder="10-digit number">
    <p class="muted small">${esc(t('code'))} — only if the organizer gave you one</p>
    <input id="inCode" placeholder="optional">
    <div class="actions"><button class="primary" id="btnDoSignIn">${esc(t('signin'))}</button>
    <button class="ghost" data-close>${esc(t('cancel'))}</button></div>`);
}

function openSendSheet(orders) {
  openSheet(`<h2>${esc(t('confirm'))} ✓</h2>
    <p class="muted small">Saved on this phone. Send it to the farmer so they can pack it.</p>
    ${orders.map(o => `<a class="primary block" target="_blank" rel="noopener" href="${esc(waLink(o.farmer_phone, orderText(o) + '\n\n' + orderLink(o)))}">${esc(t('send_farmer'))} · ${esc(o.farmer_name)}</a>`).join('')}
    <div class="actions"><button class="ghost" data-close>${esc(t('done'))}</button></div>`);
}

/* ---------------------------------------------------------------- events */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-tab],[data-cat],[data-inc],[data-dec],[data-lang],[data-close],[data-accept],[data-reject],[data-collect],[data-oos],[data-role]');
  if (!el) {
    if (e.target.id === 'btnSignIn') return openSignIn();
    if (e.target.id === 'btnClaimOrg') {
      if (hasOrganizer()) { toast('This market already has an organizer.', 'warn'); return; }
      const phone = $('claimPhone').value, name = $('claimName').value;
      if (!NNPhone.norm(phone)) { toast('Enter your WhatsApp number.', 'warn'); return; }
      setRole(phone, 'organizer', name, '', { system: true });
      signIn(phone, '');
      return;
    }
    if (e.target.id === 'btnSignOut') return signOut();
    if (e.target.id === 'btnDoSignIn') return signIn($('inPhone').value, $('inCode').value);
    if (e.target.id === 'btnConfirm') return confirmBasket();
    if (e.target.id === 'btnClear') { S.cart = {}; render(); return; }
    if (e.target.id === 'btnExtract') return doExtract();
    if (e.target.id === 'btnPublish') return publishLink();
    if (e.target.id === 'btnExport') return exportJson();
    if (e.target.id === 'btnAddPerson') return addPerson();
    if (e.target.id === 'roleChip') return S.me ? (S.tab = 'account', render()) : openSignIn();
    if (e.target.id === 'btnSendCorrections') return sendCorrections();
    return;
  }
  if (el.dataset.tab) { S.tab = el.dataset.tab; render(); }
  else if (el.dataset.cat) { S.cat = el.dataset.cat; renderMarket(); }
  else if (el.dataset.lang) { S.lang = el.dataset.lang; DB.set('lang', S.lang); render(); }
  else if (el.dataset.close !== undefined) closeSheet();
  else if (el.dataset.inc) bump(el.dataset.inc, 1);
  else if (el.dataset.dec) bump(el.dataset.dec, -1);
  else if (el.dataset.accept) deskAction(el.dataset.accept, 'Accepted');
  else if (el.dataset.reject) deskAction(el.dataset.reject, 'Rejected');
  else if (el.dataset.collect) deskAction(el.dataset.collect, 'Collected');
  else if (el.dataset.saveitem) {
    const id = el.dataset.saveitem;
    const price = document.querySelector(`[data-price="${id}"]`);
    const qty = document.querySelector(`[data-qty="${id}"]`);
    const unit = document.querySelector(`[data-unit="${id}"]`);
    DB.run('UPDATE items SET price=?, qty=?, unit=? WHERE id=?', [price.value.trim(), qty.value.trim(), unit.value.trim(), id]);
    S.items = DB.all('SELECT * FROM items ORDER BY seq, name').map(r => ({ ...r, corrections: [] }));
    renderDesk(); toast('Saved on this phone. Send it to the organizer so the market list matches.');
  }
  else if (el.dataset.oos) {
    const id = el.dataset.oos, val = el.dataset.val;
    DB.run('UPDATE items SET stock=? WHERE id=?', [val, id]);
    S.items = DB.all('SELECT * FROM items ORDER BY seq, name').map(r => ({ ...r, corrections: [] }));
    renderDesk();
  }
});

document.addEventListener('change', e => {
  const sel = e.target.closest('[data-userrole]');
  if (!sel) return;
  if (!can('organizer')) { toast('Only an organizer can change roles.', 'warn'); render(); return; }
  const phone = sel.dataset.userrole, role = sel.value;
  const person = DB.one('SELECT * FROM people WHERE phone=?', [phone]);
  setRole(phone, role, person && person.name, person && person.code);
  toast(`${(person && person.name) || NNPhone.display(phone)} is now ${role}.`);
});

/** A farmer sends the organizer whatever they changed, with a link the organizer can tap. */
function sendCorrections() {
  const phone = myPhone();
  const names = new Set(S.farmers.filter(f => NNPhone.norm(f.phone) === phone).map(f => f.name));
  if (S.me && S.me.name) names.add(S.me.name);
  const mine = S.items.filter(i => names.has(i.farmer));
  const org = S.people.find(p => p.role === 'organizer' && p.phone) || {};
  const payload = { t: 'e', f: S.me && S.me.name, items: mine.map(i => [String(i.id), i.name, String(i.qty ?? ''), i.unit || '', String(i.price ?? '')]) };
  const text = `Corrections to my list (${[...names].join(', ')}):\n`
    + mine.map(i => `• ${i.name} — ${i.price ? '₹' + i.price : 'no price'}, ${i.qty || '?'} ${i.unit || ''}`).join('\n')
    + `\n\nOpen this on the organizer's phone to apply them:\n` + linkFor('#e=' + pack(payload));
  const link = waLink(org.phone, text);
  if (!link) { toast('No organizer number is set.', 'warn'); return; }
  window.open(link, '_blank');
}

function bump(id, dir) {
  const it = findItem(id); if (!it) return;
  const step = itemStep(it);
  if (dir > 0) {
    const left = leftOf(it);
    if (left !== null && left - step < -1e-9) {
      toast(left > 0 ? `Only ${left} ${it.unit || ''} left with ${it.farmer}.` : `${it.farmer} has no more of this listed.`, 'warn');
      return;
    }
  }
  const next = r2(Math.max(0, (S.cart[id] || 0) + dir * step));
  if (next > 0) S.cart[id] = next; else delete S.cart[id];
  renderMarket(); renderBasketBar();
}

function deskAction(id, status) {
  const o = setOrderStatus(id, status);
  if (!o) return;
  render();
  openSheet(`<h2>${esc(status)}</h2>
    <p class="muted small">Tell the customer.</p>
    <a class="primary block" target="_blank" rel="noopener" href="${esc(waLink(o.customer_phone, statusLinkMessage(o) + '\n\n' + statusLink(o)))}">${esc(t('msg_customer'))}</a>
    <div class="actions"><button class="ghost" data-close>${esc(t('done'))}</button></div>`);
}

function doExtract() {
  const text = $('pasteBox').value.trim();
  if (!text) { toast('Paste the WhatsApp list first.', 'warn'); return; }
  const res = seedFromMessage(text);
  fillPhonesFromList();
  render();
  const missing = S.farmers.filter(f => !f.phone).length;
  toast(`Read ${res.items.length} items from ${res.farmers.length} farmers${missing ? `, ${missing} without a number` : ''}.`);
}

async function publishLink() {
  const payload = { market: S.market, farmers: S.farmers.map(f => [f.name, f.phone, f.status]), items: slimItems(S.items) };
  const url = linkFor('#c=' + await packGz(payload));
  $('shareOut').value = url;
  try { await navigator.clipboard.writeText(url); toast('Customer link copied — paste it in the WhatsApp group.'); }
  catch { $('shareOut').select?.(); toast('Copy the link from the box below.'); }
}

function exportJson() {
  const payload = { market: S.market, farmers: S.farmers, items: S.items };
  const blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'market-data.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function addPerson() {
  if (!can('organizer')) { toast('Only an organizer can add people.', 'warn'); return; }
  const phone = $('pPhone').value, name = $('pName').value, role = $('pRole').value, code = $('pCode').value;
  if (!phone) { toast('Enter a number.', 'warn'); return; }
  setRole(phone, role, name, code);
  $('pPhone').value = ''; $('pName').value = ''; $('pCode').value = '';
  toast('Saved.');
}

/* ---------------------------------------------------------------- boot */
(async function boot() {
  try { await openDB(); } catch (e) { console.error(e); }
  if (!DB) { $('boot').textContent = 'This browser could not start the local database. Try a private window, or another browser.'; return; }
  loadAll();
  await loadPeople();
  await loadFarmerList(false);
  await seedIfEmpty();
  fillPhonesFromList();
  S.ready = true;
  $('boot').hidden = true;
  $('app').hidden = false;
  await applyHash();
  window.addEventListener('hashchange', async () => { if (await applyHash()) render(); });
  const search = $('search');
  if (search) search.addEventListener('input', e => { S.q = e.target.value; renderMarket(); });
  render();
  window.NN_READY = true;
})();

/* read-only handle for tests */
window.NNApp = { get state() { return S; }, get db() { return DB; }, pack, unpack, signIn, confirmBasket };
