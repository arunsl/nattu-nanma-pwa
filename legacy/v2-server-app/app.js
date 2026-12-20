/* NaattuNanma Kakkanad Organic Farmers' Market PWA */
const DEMO_MESSAGE = `*നാട്ടുനന്മ - ജൈവകർഷകരുടെ നാട്ടുചന്ത*
*NaattuNanma - Organic farmers’ Market*
*06-12-2026*
*8:00AM to 11:00AM*
M.A.A.M Govt. LP School, Kakkanad, Kochi.

*Farmer wise list of items:*

1. *Hariram*
9961440644
മുരിങ്ങ ഇല - 1 കെട്ട്
പൊന്നങ്കണ്ണി ചീര - 1 കെട്ട്
കോവയ്ക്ക - 250 gm
കറിവേപ്പില - 1 കെട്ട്
Money Plant - 3 nos
ചക്കിൽ ആട്ടിയ വെളിച്ചെണ്ണ - 25 litres

2. *Libin Jose*
8714500513
Vegetables :
Ponnagani cheera -
Sarvasuganthi -
Pindi -4
Cheera chembe -
Fruits:
Robusta -
Palenkodan -
Dairy :
Vechur cow curd -
Free range chicken eggs -10.

3. *Sainty Antony* 8590043910
Mushroom 30 pkts
Milk
Curd 25
Turmeric powder 10 pkts
Mushroom curry 10 pkts

4. *Joji Xavier*
9847957242
ഞാലിപ്പൂവൻ പഴം 3 kg
കുമ്പളങ്ങ 2
വേപ്പില 5 കെട്ട്
മുരിങ്ങയില 5 കെട്ട്
ചേന 1
കുരുമുളക് 250 ഗ്രാം

5. *Sanjeev*
*not taking any orders for tmrow 6/12/26*
Green papaya - 4
Mathan leaves -4
Venda-4 kg
Kappa - 10 kg
Chena - 4 pieces
Kanthari-300gms

10. *Natural Ayurvedic Herbal Products*
Irfan 8848942962
ABC Lehyam half kg - 500
Hair Oil 100ml - 400
Black Oil 100ml - 500
Nannari Surbat 1 ltr 400 rs

14. *Arunima N Sankar*
*No pre-booking*
Palayam kodan - 5kg
Redlady papaya - 8N
Salad cucumber - 10 kg

*Customers are humbly requested NOT TO ENTER the market place before 8 AM*
*Pre ordered customers are requested to collect their orders after 9 am*`;

const CATEGORIES = [
  'Vegetables & others',
  'Leafy greens',
  'Fruits',
  'Dairy & oils',
  'Prepared foods',
  'Seedlings & seeds'
];


const STANDARD_DICT = [
  [/മുരിങ്ങ\s*ഇല|മുരിങ്ങയില|muringa\s*ila|drumstick\s*leav/i, 'Drumstick Leaves (Muringa Ila)'],
  [/പൊന്നങ്കണ്ണി\s*ചീര|ponnagani\s*cheera|ponnanganni/i, 'Ponnanganni Spinach (Cheera)'],
  [/സാമ്പാർ\s*ചീര|sambar\s*cheera/i, 'Sambar Spinach (Sambar Cheera)'],
  [/വേലി\s*ചീര|veli\s*cheera/i, 'Veli Spinach (Veli Cheera)'],
  [/ചീര\s*ചേമ്പ്|cheera\s*chemb[eu]/i, 'Colocasia / Spinach Yam (Cheera Chembu)'],
  [/കറിവേപ്പില|വേപ്പില|curry\s*leav/i, 'Curry Leaves (Kariveppila)'],
  [/കോവയ്ക്ക|kovakka|ivy\s*gourd/i, 'Ivy Gourd (Kovakka)'],
  [/ചക്കിൽ\s*ആട്ടിയ\s*വെളിച്ചെണ്ണ|rotory\s*cold\s*pressed\s*coconut\s*oil|cold\s*pressed\s*coconut\s*oil/i, 'Cold-Pressed Coconut Oil'],
  [/തലയിൽ\s*തേക്കാൻ|hair\s*oil/i, 'Herbal Hair Oil'],
  [/black\s*oil/i, 'Black Herbal Oil'],
  [/ഞാലിപ്പൂവൻ|njalipoovan/i, 'Njalipoovan Banana'],
  [/palenkodan|palayam\s*kodan/i, 'Palayankodan Banana'],
  [/robusta/i, 'Robusta Banana'],
  [/കുമ്പളങ്ങ|കുമ്പളം|kumbalam|kumbalanga|ash\s*gourd/i, 'Ash Gourd (Kumbalanga)'],
  [/mathan\s*leav/i, 'Pumpkin Leaves (Mathan Ila)'],
  [/mathan|മത്തൻ/i, 'Pumpkin (Mathan)'],
  [/churakka|bottle\s*gourd/i, 'Bottle Gourd (Churakka)'],
  [/ചേന|chena|elephant\s*foot\s*yam/i, 'Elephant Foot Yam (Chena)'],
  [/കുരുമുളക്|pepper/i, 'Black Pepper (Kurumulaku)'],
  [/കാന്താരി|kanthari/i, "Bird's Eye Chilli (Kanthari)"],
  [/venda|okra|lady.?s\s*finger/i, "Lady's Finger / Okra (Venda)"],
  [/kappa|tapioca/i, 'Tapioca (Kappa)'],
  [/pindi|പിണ്ടി/i, 'Banana Stem (Pindi)'],
  [/erumpan\s*puli|irumban\s*puli/i, 'Bilimbi (Irumban Puli)'],
  [/sarvasuganthi|allspice/i, 'Allspice Leaves (Sarvasuganthi)'],
  [/kaadamutta|quail\s*egg/i, 'Quail Eggs (Kaadamutta)'],
  [/free\s*range\s*chicken\s*egg/i, 'Free-Range Chicken Eggs'],
  [/vechur\s*cow\s*curd/i, 'Vechur Cow Curd'],
  [/raw\s*papaya|green\s*papaya|pappaya\s*raw/i, 'Raw Papaya'],
  [/redlady\s*papaya/i, 'Red Lady Papaya'],
  [/pappaya|papaya/i, 'Papaya'],
  [/salad\s*cucumber/i, 'Salad Cucumber'],
  [/cucumber/i, 'Cucumber'],
  [/brinjal/i, 'Brinjal (Vazhuthananga)'],
  [/nannari\s*surbat/i, 'Nannari Sarbath'],
  [/abc\s*lehyam/i, 'ABC Lehyam'],
  [/turmeric\s*powder/i, 'Turmeric Powder'],
  [/mushroom\s*curry/i, 'Mushroom Curry'],
  [/^mushroom$/i, 'Fresh Mushroom'],
  [/butter\s*milk/i, 'Buttermilk (Sambharam)'],
  [/^curd$/i, 'Farm Curd'],
  [/^milk$/i, 'Fresh Farm Milk'],
  [/^ghee$/i, 'Pure Desi Ghee'],
  [/^paneer$/i, 'Fresh Paneer'],
  [/^butter$/i, 'Farm Butter']
];

function standardizeItemName(rawName) {
  const clean = String(rawName || '').trim();
  for (const [re, std] of STANDARD_DICT) {
    if (re.test(clean)) return std;
  }
  return clean.replace(/\s+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
}

function t(key) {
  const dict = (typeof I18N !== 'undefined' && I18N[state.lang]) || (typeof I18N !== 'undefined' && I18N.en) || {};
  return dict[key] || (typeof I18N !== 'undefined' && I18N.en && I18N.en[key]) || key;
}

function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (k) el.textContent = t(k);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const k = el.getAttribute('data-i18n-ph');
    if (k) el.placeholder = t(k);
  });
  if ($('langSelect')) $('langSelect').value = state.lang || 'en';
}

const STORAGE_KEY = 'naattunanma-state-v2';

let state = {
  lang: 'en',
  role: 'customer',
  orgTab: 'products',
  orgFilter: 'all',
  custCategory: 'All',
  approved: false,
  approvedAt: '',
  market: {
    name: 'NaattuNanma – Organic Farmers’ Market',
    date: '06-12-2026',
    time: '8:00 AM – 11:00 AM',
    place: 'M.A.A.M Govt. LP School, Kakkanad, Kochi',
    cutoff: ''      // optional ordering cutoff, as a datetime-local string
  },
  raw: DEMO_MESSAGE,
  farmers: [],
  items: [],
  corrections: [],
  gaps: [],
  cart: {},       // { itemId: qty }
  orders: [],     // [{ id, createdAt, customerName, customerPhone, farmerName, farmerPhone, items:[{id,name,qty,unit,price}], status:'Pending'|'Acknowledged'|'Out of Stock', note }]
};

let chatAnnouncements = []; // Detected weekly announcements from uploaded .txt
let historyIndex = { phones: {}, prices: {} }; // Cross-week knowledge base
let deferredInstall = null;

const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const normKey = s => String(s || '').toLowerCase().replace(/[\s\-_.*•()]/g, '').trim();

/* ==================== SERVER, SESSION & LOCAL DB ==================== */
const CFG = window.NN_CONFIG || {};
const NN = { users: [], db: null, api: null, token: null, me: null, stock: {}, cursor: 0, editDraft: {}, modDraft: {}, loginHandle: null, lastRefresh: 0, published: null, pendingRef: null, toastTimer: null, allOrders: [], cutoffAt: null, orgOrderFilter: 'all', pending: [] };
const serverOn = () => !!CFG.apiBase;
const signedIn = () => !!NN.token && !!NN.me;
const myPhone = () => (NN.me ? NN.me.phone : '');
const r3 = x => Math.round(x * 1000) / 1000;
const rupees = n => '₹' + (Math.round(n * 100) / 100);

function marketKey() {
  const m = String(state.market.date || '').trim();
  const x = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(m);
  if (x) return `${x[3]}-${x[2].padStart(2, '0')}-${x[1].padStart(2, '0')}`;
  return m.replace(/[^\w-]/g, '-');
}
function orderStep(it) { return /^(g|gm|gms|gram|grams|ml)$/i.test(String(it.unit || '').trim()) ? 50 : 1; }
const stockOf = it => NN.stock[String(it.id)] || null;
const findItem = id => state.items.find(x => String(x.id) === String(id));
const findOrder = id => state.orders.find(o => o.id === id) || NN.allOrders.find(o => o.id === id) || null;

/* ---- ordering cutoff (set by the organizer when publishing) ---- */
function cutoffAtMs() {
  const v = String(state.market.cutoff || '').trim();
  if (!v) return null;
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? t : null;
}
function cutoffLabel(ms) {
  const d = new Date(Number(ms));
  if (!Number.isFinite(d.getTime())) return '';
  return d.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
/** True once the organizer's cutoff has passed and the server is closed for new orders. */
function orderingClosed() { return !!NN.cutoffAt && Date.now() > NN.cutoffAt; }

function toast(msg, kind) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'notice' + (kind === 'warn' ? ' warn' : '');
  clearTimeout(NN.toastTimer);
  NN.toastTimer = setTimeout(() => el.classList.add('hidden'), 7000);
}

function errorMessage(err) {
  const d = err.detail || {};
  switch (err.code) {
    case 'network': return 'Cannot reach the server. Check your connection and try again.';
    case 'server_not_configured': return 'Pre-orders are not enabled on this installation yet.';
    case 'insufficient_stock': return 'Not enough stock: ' + (d.items || []).map(i => `${i.name} (only ${i.available} left)`).join(', ') + '.';
    case 'stale_order': return 'This order was changed by someone else. Showing the latest version.';
    case 'invalid_transition': return 'That is no longer possible for this order (' + (d.status || 'status changed') + ').';
    case 'ordering_closed': return 'Ordering is closed for this market.';
    case 'farmer_not_taking_preorders': return `${d.farmerName || 'This farmer'} is not taking pre-orders. Please buy at the stall.`;
    case 'unknown_market': return 'This market is not open for app pre-orders yet.';
    case 'total_below_reserved': return `You already have ${d.reserved} reserved in orders, so stock cannot go below that.`;
    case 'unauthorized': return 'Please sign in again.';
    default: return `Something went wrong (${err.code || 'error'}).`;
  }
}
function handleApiError(err) {
  toast(errorMessage(err), 'warn');
  if (err.code === 'insufficient_stock' && err.detail && err.detail.items) {
    err.detail.items.forEach(i => { const s = NN.stock[String(i.itemId)]; if (s) { s.available = i.available; s.status = i.available <= 0 ? 'Out of Stock' : s.status; } });
    clampCart();
  }
}

function snapshotState() { const { orders, ...rest } = state; return rest; }
function persist() {
  try {
    if (NN.db) NN.db.kvSet('state', snapshotState());
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshotState()));
  } catch {}
}

async function openLocalDb() {
  try {
    const sqlConfig = window.NN_SQLJS_CONFIG || { locateFile: f => 'vendor/' + f };
    NN.db = await NNLocalDB.LocalDB.open({ initSqlJs: window.initSqlJs, sqlConfig, idb: window.indexedDB || null });
  } catch (e) { NN.db = null; console.warn('Local database unavailable, using localStorage', e); }
}

function setupApi() {
  NN.api = NNApi.createApi({
    base: CFG.apiBase,
    fetchImpl: window.NN_FETCH,
    getToken: () => NN.token,
    onUnauthorized: () => { signOut(true); toast('Your session expired. Please sign in again.', 'warn'); }
  });
}

function restoreSession() {
  const s = NN.db && NN.db.kvGet('session');
  if (s && s.token && s.me) { NN.token = s.token; NN.me = s.me; }
  NN.cursor = (NN.db && NN.db.kvGet('ordersCursor', 0)) || 0;
  NN.pending = loadPending();
}

function applyStockSnapshot(snap) {
  NN.stock = snap.stock || {};
  NN.cutoffAt = Number.isFinite(snap.cutoffAt) ? snap.cutoffAt : null;
  NN.published = true;
  if (NN.db) NN.db.replaceStock(marketKey(), NN.stock);
  syncItemStatuses(); clampCart();
}
function mergeStock(map) {
  if (!map) return;
  Object.assign(NN.stock, map);
  if (NN.api) NN.api.forgetStockEtag(marketKey()); // our copy now differs from the last full download, so the next refresh must fetch
  if (NN.db) NN.db.saveStock(marketKey(), map);
  syncItemStatuses(); clampCart();
}
function syncItemStatuses() {
  state.items.forEach(it => { const s = stockOf(it); if (s) it.stock = s.status; });
  persist();
}
function clampCart() {
  let changed = false;
  for (const [id, q] of Object.entries(state.cart)) {
    const it = findItem(id), s = it && stockOf(it);
    if (!it) { delete state.cart[id]; changed = true; continue; }
    if (s && s.available !== null && q > s.available + 1e-9) {
      const step = orderStep(it), fit = Math.floor(s.available / step + 1e-9) * step;
      if (fit > 0) state.cart[id] = r3(fit); else delete state.cart[id];
      changed = true;
    }
  }
  if (changed) persist();
}

async function refreshStock() {
  if (!serverOn() || !state.approved) return;
  try {
    const snap = await NN.api.getStock(marketKey());
    if (snap) applyStockSnapshot(snap);
  } catch (e) {
    if (e.code === 'unknown_market') { NN.published = false; NN.stock = {}; }
    else if (e.code === 'network') toast(errorMessage(e), 'warn');
  }
}
async function refreshOrders() {
  if (!serverOn() || !signedIn()) return;
  try {
    const r = await NN.api.listOrders(NN.cursor);
    if (r.orders.length && NN.db) NN.db.upsertOrders(r.orders);
    NN.cursor = r.cursor;
    if (NN.db) { NN.db.kvSet('ordersCursor', NN.cursor); state.orders = NN.db.loadOrders(); }
    else { const m = new Map(state.orders.map(o => [o.id, o])); r.orders.forEach(o => m.set(o.id, o)); state.orders = [...m.values()]; }
  } catch (e) { if (e.code === 'network') toast(errorMessage(e), 'warn'); }
}
async function refreshMe() {
  if (!serverOn() || !signedIn()) return;
  try {
    const m = await NN.api.me();
    NN.me = { phone: m.phone, isOrganizer: !!m.isOrganizer, roles: m.roles || ['customer'], farmerOf: m.farmerOf || [] };
    if (NN.db) NN.db.kvSet('session', { token: NN.token, me: NN.me });
  } catch (e) { if (e.code === 'network') toast(errorMessage(e), 'warn'); }
}
/* ---- offline order queue: a confirm with no connection is kept on the phone and sent later ---- */
function loadPending() {
  try {
    const raw = NN.db ? NN.db.kvGet('pendingOrders', []) : JSON.parse(localStorage.getItem('nn-pending-orders') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}
function savePending() {
  try {
    if (NN.db) { NN.db.kvSet('pendingOrders', NN.pending); NN.db.flush(); } // write it out now: a queued order must survive the app closing
    else localStorage.setItem('nn-pending-orders', JSON.stringify(NN.pending));
  } catch {}
}
function renderPending() {
  const el = $('pendingNotice');
  if (!el) return;
  const n = NN.pending.length;
  el.classList.toggle('hidden', !n);
  if (!n) { el.innerHTML = ''; return; }
  el.innerHTML = `⏳ <strong>${n} pre-order${n > 1 ? 's' : ''} waiting to send.</strong> Saved on this phone — ${n > 1 ? 'they' : 'it'} will be sent by itself when the connection is back.`
    + ` <button class="secondary sm" id="pendingSendBtn" style="margin-left:6px">Send now</button>`;
}
/** Send every queued order, oldest first. Stops quietly if the connection is still down. */
async function flushPending() {
  if (!NN.pending.length || !serverOn() || !signedIn()) return;
  const keep = [], done = [];
  for (const p of [...NN.pending]) {
    try {
      const r = await NN.api.placeOrders({ marketDate: p.marketDate, customerName: p.customerName, clientRef: p.ref, orders: p.orders });
      if (NN.db) { NN.db.upsertOrders(r.orders); state.orders = NN.db.loadOrders(); }
      else { const m = new Map(state.orders.map(o => [o.id, o])); r.orders.forEach(o => m.set(o.id, o)); state.orders = [...m.values()]; }
      NN.cursor = Math.max(NN.cursor, ...r.orders.map(o => o.updatedAt));
      if (NN.db) NN.db.kvSet('ordersCursor', NN.cursor);
      mergeStock(r.stock);
      done.push(p);
    } catch (e) {
      if (e.code === 'network') { keep.push(p); continue; }  // still offline: hold on to it
      // the server refused it (stock gone, market closed): drop it and say why, so it cannot loop forever
      toast(`A saved pre-order could not be sent. ${errorMessage(e)}`, 'warn');
    }
  }
  NN.pending = keep;
  savePending();
  if (done.length) toast(`Saved pre-order sent: ${done.reduce((s, p) => s + p.orders.length, 0)} farmer${done.length === 1 ? '' : 's'} notified.`);
  renderAll();
  // a line that drops again right after `online` must not leave the order stuck: try once more, quietly
  if (keep.length && !NN.pendingTimer) {
    NN.pendingTimer = setTimeout(() => { NN.pendingTimer = null; flushPending(); }, 5000);
  }
}

async function refreshOrgOrders() {
  if (!serverOn() || !signedIn() || !(NN.me && NN.me.isOrganizer)) { NN.allOrders = []; return; }
  try {
    const r = await NN.api.listOrders(0, marketKey(), 'all');
    NN.allOrders = r.orders || [];
  } catch (e) { if (e.code === 'network') toast(errorMessage(e), 'warn'); }
}
async function refreshAll(force) {
  if (!force && Date.now() - NN.lastRefresh < 30000) return;
  NN.lastRefresh = Date.now();
  if (force) await flushPending(); // a queued order goes out before we ask for fresh stock
  else if (NN.pending.length) await flushPending(); // coming back to the app is also a chance to send it
  await Promise.all([force ? refreshMe() : null, refreshStock(), refreshOrders(), refreshOrgOrders()]);
  renderAll();
}

/* ---- sign in (WhatsApp reverse OTP) ---- */
function openLogin() {
  if (!serverOn()) { toast('Sign-in is not available: server not configured.', 'warn'); return; }
  if (NN.loginHandle) return;
  $('loginPanel').classList.remove('hidden');
  $('loginCode').textContent = '…';
  $('loginStatus').textContent = 'Getting your code…';
  $('loginWaLink').removeAttribute('href');
  const h = NNApi.startLogin(NN.api, {
    pollMs: window.NN_POLL_MS,
    onCode: s => {
      $('loginCode').textContent = s.code;
      $('loginWaLink').href = s.waLink;
      $('loginStatus').textContent = 'Waiting for your WhatsApp message… (code valid for 10 minutes)';
    }
  });
  NN.loginHandle = h;
  h.promise.then(async st => {
    NN.token = st.token;
    NN.me = { phone: st.phone, isOrganizer: !!(st.me && st.me.isOrganizer), roles: (st.me && st.me.roles) || ['customer'], farmerOf: (st.me && st.me.farmerOf) || [] };
    if (NN.db) NN.db.kvSet('session', { token: NN.token, me: NN.me });
    NN.loginHandle = null;
    $('loginPanel').classList.add('hidden');
    toast('Signed in as ' + NNPhone.display(st.phone));
    await refreshAll(true);
  }).catch(err => {
    NN.loginHandle = null;
    if (err.code === 'login_cancelled') return;
    $('loginStatus').textContent = err.code === 'login_expired' ? 'Code expired. Close this and try again.' : errorMessage(err);
  });
}
function cancelLogin() {
  if (NN.loginHandle) NN.loginHandle.cancel();
  NN.loginHandle = null;
  $('loginPanel').classList.add('hidden');
}
function signOut(quiet) {
  cancelLogin();
  NN.token = null; NN.me = null; NN.cursor = 0; NN.editDraft = {}; NN.modDraft = {}; NN.allOrders = [];
  state.orders = [];
  if (NN.db) { NN.db.kvDelete('session'); NN.db.kvDelete('ordersCursor'); NN.db.clearOrders(); }
  if (!quiet) toast('Signed out.');
  renderAll();
}

function allowedRoles() {
  if (!serverOn()) return ['customer', 'organizer', 'farmer'];
  const r = ['customer'];
  if (signedIn()) {
    if (NN.me.isOrganizer) r.push('organizer');
    if (NN.me.isOrganizer || (NN.me.roles || []).includes('farmer')) r.push('farmer');
  }
  return r;
}
/* ---- people & roles (organizer / admin) ---- */
const ROLE_LABEL = { farmer: 'Farmer', organizer: 'Organizer', admin: 'Admin' };
function renderRoles() {
  const card = $('rolesCard');
  const show = serverOn() && signedIn() && NN.me.isOrganizer;
  card.classList.toggle('hidden', !show);
  if (!show) return;
  $('usersList').innerHTML = NN.users.length ? NN.users.map(u => `
    <div class="order-line" data-user="${esc(u.phone)}">
      <span><strong>${esc(u.name || NNPhone.display(u.phone))}</strong> <span class="hint">${esc(NNPhone.display(u.phone))}</span></span>
      <span class="row">${u.roles.map(r => r === 'customer' ? `<span class="pill">Customer</span>`
        : `<span class="pill ${r === 'admin' ? 'warn' : ''}">${ROLE_LABEL[r]} <button class="ghost sm" data-revoke="${esc(u.phone)}|${r}" aria-label="Remove ${ROLE_LABEL[r]} from ${esc(u.phone)}">✕</button></span>`).join('')}</span>
    </div>`).join('') : '<div class="hint">Press “Load people” to see everyone who has signed in.</div>';
}
async function loadUsers() {
  try { NN.users = (await NN.api.users()).users; } catch (e) { handleApiError(e); }
  renderRoles();
}
async function changeRole(kind, body) {
  try {
    const u = kind === 'grant' ? await NN.api.grantRole(body) : await NN.api.revokeRole(body);
    const i = NN.users.findIndex(x => x.phone === u.phone);
    if (i >= 0) NN.users[i] = u; else NN.users.unshift(u);
    toast(kind === 'grant' ? `${NNPhone.display(u.phone)} is now ${ROLE_LABEL[body.role]}.` : `${ROLE_LABEL[body.role]} role removed.`);
  } catch (e) {
    const m = { bad_phone: 'Enter a valid 10-digit WhatsApp number.', configured_role_cannot_be_revoked: 'This role is set in the server settings and cannot be removed here.', cannot_remove_last_admin: 'You cannot remove the last admin.', organizer_or_admin_only: 'Only organizers and admins can change roles.' }[e.code];
    if (m) toast(m, 'warn'); else handleApiError(e);
  }
  renderRoles();
}

function renderAuthBar() {
  const on = serverOn(), si = signedIn();
  $('signInBtn').classList.toggle('hidden', !on || si);
  $('signOutBtn').classList.toggle('hidden', !on || !si);
  $('refreshBtn').classList.toggle('hidden', !on);
  $('authPhone').classList.toggle('hidden', !si);
  $('authPhone').textContent = si ? '👤 ' + NNPhone.display(myPhone()) : '';
  const roles = allowedRoles();
  document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('hidden', !roles.includes(b.dataset.role)));
  const ban = $('serverBanner');
  if (!on) { ban.classList.remove('hidden'); ban.textContent = 'Browse only: pre-ordering needs the NaattuNanma server, which is not configured on this installation yet.'; }
  else if (state.approved && NN.published === false) { ban.classList.remove('hidden'); ban.textContent = 'This market is not open for in-app pre-orders yet. You can still browse and buy at the stall.'; }
  else ban.classList.add('hidden');
}

/* ---- customer: place / change orders ---- */
function cartGroups() {
  const byFarmer = {};
  Object.entries(state.cart).filter(([, q]) => q > 0).forEach(([id, qty]) => {
    const it = findItem(id); if (!it) return;
    (byFarmer[it.farmer] ??= []).push({ it, qty });
  });
  return byFarmer;
}
async function placeOrderFromCart() {
  if (!signedIn()) { openLogin(); return; }
  if (orderingClosed()) { toast(`Pre-orders closed at ${cutoffLabel(NN.cutoffAt)}. You can still buy at the stall.`, 'warn'); return; }
  const groups = cartGroups(), names = Object.keys(groups);
  if (!names.length) return;
  const orders = names.map(n => ({ farmerPhone: NNPhone.norm(getFarmerObj(n).phone), items: groups[n].map(g => ({ itemId: String(g.it.id), qty: g.qty })) }));
  if (orders.some(o => !o.farmerPhone)) { toast('One of the farmers has no WhatsApp number, so it cannot be pre-ordered.', 'warn'); return; }
  const btn = $('confirmOrderBtn'); if (btn) btn.disabled = true;
  const clientRef = NN.pendingRef = NN.pendingRef || NNApi.randomSecret().slice(0, 16);
  try {
    const r = await NN.api.placeOrders({ marketDate: marketKey(), customerName: ($('custName').value || '').trim(), clientRef, orders });
    NN.pendingRef = null;
    if (NN.db) NN.db.upsertOrders(r.orders);
    state.orders = NN.db ? NN.db.loadOrders() : [...r.orders, ...state.orders];
    NN.cursor = Math.max(NN.cursor, ...r.orders.map(o => o.updatedAt));
    if (NN.db) NN.db.kvSet('ordersCursor', NN.cursor);
    mergeStock(r.stock);
    state.cart = {}; persist();
    toast(`Order confirmed. Stock is reserved for you. ${r.orders.length > 1 ? r.orders.length + ' farmers' : r.orders[0].farmerName} will accept or change it.`);
  } catch (e) {
    if (e.code === 'network') {
      // no connection: keep the order on the phone and send it when the line is back
      NN.pending.push({ ref: clientRef, marketDate: marketKey(), customerName: ($('custName').value || '').trim(), orders, queuedAt: Date.now() });
      NN.pendingRef = null;
      savePending();
      state.cart = {}; persist();
      toast('No connection. Your pre-order is saved on this phone and will be sent automatically.', 'warn');
    } else {
      NN.pendingRef = null; // the server answered, so a retry is a fresh attempt, not a duplicate
      handleApiError(e);
      if (e.code === 'insufficient_stock') await refreshStock();
    }
  }
  renderAll();
}
async function runOrderAction(id, body) {
  const o = findOrder(id);
  const mine = state.orders.some(x => x.id === id);
  try {
    const r = await NN.api.orderAction(id, { ...body, expectedVersion: o ? o.version : undefined });
    if (mine) {
      if (NN.db) { NN.db.upsertOrders([r.order]); state.orders = NN.db.loadOrders(); }
      else state.orders = state.orders.map(x => x.id === id ? r.order : x);
    } else if (NN.allOrders.some(x => x.id === id)) {
      NN.allOrders = NN.allOrders.map(x => x.id === id ? r.order : x); // someone else's order, only the organizer holds it
    }
    mergeStock(r.stock);
    delete NN.editDraft[id]; delete NN.modDraft[id];
    renderAll();
    return r;
  } catch (e) {
    handleApiError(e);
    if (e.code === 'stale_order' || e.code === 'invalid_transition') await refreshOrders();
    await refreshStock();
    renderAll();
    return null;
  }
}
const ACTION_TOAST = { cancel: 'Order cancelled. The stock was released.', approve: 'Changes approved.', edit: 'Order updated. The farmer will review it again.', accept: 'Order accepted.', reject: 'Order rejected. The stock was released.', modify: 'Changes sent to the customer.', collect: 'Marked as collected.' };
async function act(id, body) { const r = await runOrderAction(id, body); if (r) toast(ACTION_TOAST[body.action] || 'Done.'); return r; }

async function publishToServer() {
  const payload = {
    market: { date: marketKey(), name: state.market.name, time: state.market.time, place: state.market.place, cutoffAt: cutoffAtMs() },
    farmers: state.farmers.map(f => ({ name: f.name, phone: f.phone, status: f.status })),
    items: state.items.map(x => ({ id: x.id, name: x.name, farmer: x.farmer, qty: x.qty, unit: x.unit, price: x.price }))
  };
  const r = await NN.api.publish(marketKey(), payload);
  NN.api.forgetStockEtag(marketKey());
  await refreshStock();
  return r;
}
async function setServerStock(itemId, patch) {
  try {
    const row = await NN.api.setStock(marketKey(), { itemId: String(itemId), ...patch });
    mergeStock({ [String(itemId)]: row });
    toast('Stock updated.');
  } catch (e) { handleApiError(e); }
  renderAll();
}

function orderTotal(o) { return o.items.reduce((s, i) => s + (i.price ? i.price * i.qty : 0), 0); }
function orderLinesText(o) { return o.items.filter(i => i.qty > 0).map(i => `• ${i.name} × ${i.qty}${i.unit ? ' ' + i.unit : ''}`).join('\n'); }
function waLink(phone, text) { const p = NNPhone.norm(phone); return p ? `https://wa.me/${p}?text=${encodeURIComponent(text)}` : ''; }
const STATUS_PILL = { Placed: 'warn', Accepted: '', Modified: 'warn', Rejected: 'danger', Cancelled: 'danger', Collected: '' };


function cleanLine(s) {
  return String(s || '').replace(/^[-•*\s]+|[*\s]+$/g, '').trim();
}

function classifyCategory(name) {
  const x = name.toLowerCase();
  if (/cheera|leaf|leaves|ila|keerai|greens|ചീര|ഇല|വേപ്പില|കറിവേപ്പില|മുരിങ്ങ/.test(x)) return 'Leafy greens';
  if (/pazham|banana|papaya|pappaya|fruit|mango|passion|robusta|palayam|palen|nendran|പഴം|പപ്പായ|മാങ്ങ/.test(x)) return 'Fruits';
  if (/oil|enna|ghee|butter|milk|curd|paneer|egg|mutta|വെളിച്ചെണ്ണ|നെയ്യ്|പാൽ|തൈര്|മുട്ട/.test(x)) return 'Dairy & oils';
  if (/powder|pickle|jam|squash|cake|vada|appam|chips|snack|henna|lehyam|biscuit|laddu|podi|masala|soap|surbat|അച്ചാർ|പൊടി|ലേഹ്യം/.test(x)) return 'Prepared foods';
  if (/seed|seedling|plant|thail|sapling|വിത്ത്|തൈ/.test(x)) return 'Seedlings & seeds';
  return 'Vegetables & others';
}

const UNIT_MAP = {
  kgs: 'kg', kilo: 'kg', kg: 'kg', 'കിലോ': 'kg', 'കിലോഗ്രാം': 'kg',
  gm: 'g', gms: 'g', g: 'g', gram: 'g', grams: 'g', 'ഗ്രാം': 'g', 'ഗ్రామം': 'g',
  litre: 'L', litres: 'L', ltr: 'L', ltrs: 'L', ltrl: 'L', l: 'L', ml: 'ml',
  pkt: 'packet', pkts: 'packet', packet: 'packet', packets: 'packet',
  bottle: 'bottle', bottles: 'bottle',
  bunch: 'bunch', bunches: 'bunch', 'കെട്ട്': 'bunch', 'കുല': 'bunch',
  nos: 'nos', no: 'nos', n: 'nos',
  piece: 'pcs', pieces: 'pcs', pcs: 'pcs', pc: 'pcs',
  box: 'box', boxes: 'box'
};

function parseQtyAndPrice(rawLine) {
  const corrections = [];
  // Strip trailing periods/commas left by WhatsApp authors (e.g. "-10.")
  let line = rawLine.replace(/[.,;]+$/, '').trim();
  let price = '';
  let qty = '';
  let unit = '';

  // 1. Explicit currency prices: ₹60/-, ₹ 90, rs 400, 400 rs, Rs.200
  let pm = line.match(/(?:₹|rs\.?)\s*(\d+(?:\.\d+)?)\s*(?:\/-)?/i)
        || line.match(/\b(\d+(?:\.\d+)?)\s*(?:rs\.?|\/-)\b/i);
  if (pm) {
    price = pm[1];
    line = (line.slice(0, pm.index) + ' ' + line.slice(pm.index + pm[0].length)).trim();
  } else {
    // Check for price only when separated by dash AND preceded by a unit or "half kg - 500"
    const dashNum = line.match(/[-–]\s*(\d+(?:\.\d+)?)\s*$/);
    if (dashNum) {
      const before = line.slice(0, dashNum.index).trim();
      const hasUnitBefore = /\b(kg|kgs|gm|gms|g|ml|ltr|litre|litres|half\s*kg|pkts?|packets?|bottles?|bunch)\b/i.test(before);
      const val = parseFloat(dashNum[1]);
      // Only treat trailing "- N" as price if a pack/weight unit was already specified (e.g. "Hair Oil 100ml - 400") or N >= 30 with unit
      if (hasUnitBefore && val >= 20) {
        price = dashNum[1];
        line = before;
      } else {
        corrections.push(`Kept "${dashNum[1]}" as quantity (not ₹ price)`);
      }
    }
  }

  // 2. Handle "half kg" / ".500 ml"
  if (/\bhalf\s*kg\b/i.test(line)) {
    qty = '500';
    unit = 'g';
    line = line.replace(/\bhalf\s*kg\b/i, '').trim();
    corrections.push('Normalized "half kg" → 500 g');
  } else {
    // Match quantity + optional unit at end (with or without separator -, :, space)
    const qm = line.match(/(?:[-–:]\s*)?(\.?\d+(?:\.\d+)?)\s*(kg|kgs|kilo|gm|gms|grams?|g|ഗ്രാം|കിലോ|കിലോഗ്രാം|litres?|ltrl|ltrs?|ltr|l|ml|pkts?|packets?|bottles?|bunches|bunch|കെട്ട്|കുല|nos?|pieces?|pcs?|pc|boxes?|box|n)?\s*$/i);
    if (qm) {
      qty = qm[1].startsWith('.') ? '0' + qm[1] : qm[1];
      const rawUnit = (qm[2] || '').toLowerCase();
      if (rawUnit) {
        unit = UNIT_MAP[rawUnit] || rawUnit;
        if (unit !== rawUnit) corrections.push(`Unit "${qm[2]}" → ${unit}`);
      }
      line = line.slice(0, qm.index).trim();
    }
  }

  const name = line.replace(/\s*[-–:]+\s*$/, '').trim();
  return { name, qty, unit, price, corrections };
}

/* Split WhatsApp .txt export into individual messages */
function splitWhatsAppMessages(text) {
  const lines = text.split(/\r?\n/);
  const msgStart = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*\d{1,2}:\d{2}(?:\s*[ap]m)?\s*-\s*([^:]+):\s*(.*)$/i;
  const sysStart = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*\d{1,2}:\d{2}(?:\s*[ap]m)?\s*-\s*(.*)$/i;
  const msgs = [];
  let cur = null;

  for (const raw of lines) {
    const m = raw.match(msgStart);
    if (m) {
      if (cur) msgs.push(cur);
      cur = { date: m[1], sender: m[2].trim(), body: m[3] };
    } else if (sysStart.test(raw)) {
      if (cur) { msgs.push(cur); cur = null; }
    } else if (cur) {
      cur.body += '\n' + raw;
    }
  }
  if (cur) msgs.push(cur);
  return msgs;
}

function extractMarketHeader(body) {
  const dateM = body.match(/\*?(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\*?/);
  const timeM = body.match(/(\d{1,2}:\d{2}\s*[AP]M\s*(?:to|-|–)\s*\d{1,2}:\d{2}\s*[AP]M)/i);
  const lines = body.split(/\r?\n/).map(cleanLine);
  const venueLine = lines.find(l => /school|kakkanad|kochi/i.test(l)) || 'M.A.A.M Govt. LP School, Kakkanad, Kochi';
  return {
    date: dateM ? dateM[1] : '',
    time: timeM ? timeM[1] : '8:00 AM – 11:00 AM',
    place: venueLine.replace(/\.$/, '')
  };
}

/* Core parser for a single market announcement */
function parseAnnouncement(raw, useHistory = true) {
  const lines = raw.split(/\r?\n/);
  const farmers = [];
  const items = [];
  const corrections = [];
  const gaps = [];
  let curFarmer = null;
  let lastQtyUnit = { qty: '', unit: '' };
  let itemId = 0;

  for (const rawLine of lines) {
    const t = cleanLine(rawLine);
    if (!t) continue;

    // Skip announcement header/footer noise
    if (/^(നാട്ടുനന്മ|naattunanma|farmer wise list|customers are humbly|pre ordered customers|eat healthy|and several other|m\.a\.a\.m|\d{1,2}[-/]\d{1,2}[-/]\d{4}|\d{1,2}:\d{2}\s*[ap]m)/i.test(t)) {
      continue;
    }
    if (/^0?\d{10}\s*,\s*0?\d{10}$/.test(t)) continue; // Organizer header phones

    // Check numbered heading: could be a Farmer ("1. *Hariram*") OR a nested sub-item ("1. Nadan sarkara 10kg")
    const numMatch = rawLine.trim().match(/^\d+\s*[.)]\s*(.+)$/);
    if (numMatch) {
      const candidateRaw = numMatch[1].trim();
      const hasBold = /\*[^*]+\*/.test(candidateRaw);
      const looksLikeProduct = /\b(\d+\s*(kg|kgs|gm|gms|g|ml|ltr|pkts?|bottles?|rs)|₹|\(customers can)\b/i.test(candidateRaw);

      if (hasBold || !looksLikeProduct) {
        let namePart = candidateRaw.replace(/\*/g, '').trim();
        let phone = '';
        const inlinePhone = namePart.match(/(?:\+91[- ]?)?\b0?([6-9]\d{9})\b/);
        if (inlinePhone) {
          phone = inlinePhone[1];
          namePart = namePart.replace(inlinePhone[0], '').trim();
          corrections.push({ type: 'phone-split', text: `Separated inline phone ${phone} from farmer "${namePart}"` });
        }
        const status = /no pre|not taking any orders/i.test(namePart) ? 'No pre-booking' : 'Open';
        curFarmer = { name: namePart, phone, status, inferredPhoneFrom: '' };
        farmers.push(curFarmer);
        lastQtyUnit = { qty: '', unit: '' };
        continue;
      }
      // Otherwise fall through and parse as an item under curFarmer!
    }

    if (!curFarmer) continue;

    // Booking status line
    if (/no pre[- ]?book|not taking any (pre\s*)?orders/i.test(t)) {
      curFarmer.status = 'No pre-booking';
      continue;
    }

    // Phone line (or "Irfan 8848942962" / "Nubr 8848942962")
    const phMatch = t.match(/(?:\+91[- ]?)?\b0?([6-9]\d{9})\b/);
    if (phMatch && t.replace(phMatch[0], '').trim().length < 22) {
      curFarmer.phone = phMatch[1];
      continue;
    }

    // Section subheaders like "Vegetables :", "Fruits:", "Dairy :"
    if (/^(vegetables|fruits|dairy|pickles|other items|പച്ചക്കറി|തൈകൾ|പച്ചക്കറി വിത്തുകൾ)\s*:?$/i.test(t)) {
      continue;
    }
    if (t.length > 110) continue;

    // Handle ditto marks like: Black Oil "  "  "  - 500
    let workingLine = t.replace(/^\d+\s*[.)]\s*/, '').trim();
    let dittoApplied = false;
    if (/["“”]{2,}/.test(workingLine) && (lastQtyUnit.qty || lastQtyUnit.unit)) {
      workingLine = workingLine.replace(/(?:["“”]\s*)+/g, `${lastQtyUnit.qty}${lastQtyUnit.unit} `);
      dittoApplied = true;
    }

    const parsed = parseQtyAndPrice(workingLine);
    if (!parsed.name || /^(farmer|phone|whats ?up)$/i.test(parsed.name)) continue;

    if (parsed.qty || parsed.unit) {
      lastQtyUnit = { qty: parsed.qty, unit: parsed.unit };
    }

    const itemCorrections = [...parsed.corrections];
    if (dittoApplied) itemCorrections.push(`Expanded ditto marks → ${lastQtyUnit.qty}${lastQtyUnit.unit}`);

    let finalPrice = parsed.price;
    let priceInferredFrom = '';
    if (!finalPrice && useHistory) {
      const histPrice = historyIndex.prices[`${normKey(curFarmer.name)}::${normKey(parsed.name)}`]
                     || historyIndex.prices[normKey(parsed.name)];
      if (histPrice) {
        finalPrice = histPrice.price;
        priceInferredFrom = histPrice.date;
        itemCorrections.push(`Price ₹${finalPrice} inferred from ${histPrice.date}`);
      }
    }

    const stdName = standardizeItemName(parsed.name);
    if (stdName !== parsed.name) {
      itemCorrections.push(`Standardized "${parsed.name}" → "${stdName}"`);
    }
    const item = {
      id: ++itemId,
      name: stdName,
      rawName: parsed.name,
      stdStatus: 'Auto-Standardized',
      overrideRequest: null,
      farmer: curFarmer.name,
      qty: parsed.qty,
      unit: parsed.unit,
      price: finalPrice,
      category: classifyCategory(parsed.name + ' ' + stdName),
      status: curFarmer.status,
      stock: 'In Stock',
      corrections: itemCorrections,
      priceInferredFrom
    };
    items.push(item);

    itemCorrections.forEach(c => corrections.push({ type: 'item', text: `${item.name} (${item.farmer}): ${c}` }));
  }

  // Cross-reference missing farmer phones from earlier weeks
  if (useHistory) {
    for (const f of farmers) {
      if (!f.phone) {
        const hist = historyIndex.phones[normKey(f.name)];
        if (hist) {
          f.phone = hist.phone;
          f.inferredPhoneFrom = hist.date;
          corrections.push({ type: 'phone', text: `Phone ${hist.phone} for "${f.name}" inferred from ${hist.date}` });
        }
      }
    }
  }

  // Build Gaps list
  farmers.forEach(f => {
    if (!f.phone && f.status === 'Open') {
      gaps.push({ type: 'phone', text: `Missing WhatsApp phone for pre-orderable farmer "${f.name}"` });
    }
  });
  items.forEach(it => {
    const missing = [];
    if (!it.price) missing.push('price');
    if (!it.qty) missing.push('qty');
    if (missing.length) {
      gaps.push({ type: 'item', text: `${it.name} (${it.farmer}) — missing ${missing.join(' & ')}` });
    }
  });

  return { farmers, items, corrections, gaps, header: extractMarketHeader(raw) };
}

function buildHistoryFromAnnouncements(anns, excludeIndex) {
  historyIndex = { phones: {}, prices: {} };
  anns.forEach((ann, idx) => {
    if (idx === excludeIndex) return;
    const res = parseAnnouncement(ann.body, false);
    const d = res.header.date || ann.date;
    res.farmers.forEach(f => {
      if (f.phone) historyIndex.phones[normKey(f.name)] = { phone: f.phone, date: d };
    });
    res.items.forEach(it => {
      if (it.price) {
        historyIndex.prices[`${normKey(it.farmer)}::${normKey(it.name)}`] = { price: it.price, date: d };
        if (!historyIndex.prices[normKey(it.name)]) {
          historyIndex.prices[normKey(it.name)] = { price: it.price, date: d };
        }
      }
    });
  });
}

function ingestChatText(text) {
  const isFullChat = /^\d{1,2}\/\d{1,2}\/\d{2,4},\s*\d{1,2}:\d{2}/m.test(text);
  if (!isFullChat) {
    chatAnnouncements = [];
    $('weekPickerWrap').classList.add('hidden');
    $('rawInput').value = text;
    runExtraction(false);
    return;
  }

  const msgs = splitWhatsAppMessages(text);
  chatAnnouncements = msgs.filter(m => /farmer wise list of items/i.test(m.body));
  if (!chatAnnouncements.length) {
    $('parseStatus').textContent = 'No "Farmer wise list of items" announcement found in this chat file.';
    return;
  }

  const sel = $('marketWeekSelect');
  sel.innerHTML = chatAnnouncements.map((a, i) => {
    const h = extractMarketHeader(a.body);
    return `<option value="${i}">Market ${h.date || a.date} (${a.sender})</option>`;
  }).join('');

  const latestIdx = chatAnnouncements.length - 1;
  sel.value = String(latestIdx);
  $('weekPickerWrap').classList.remove('hidden');
  selectAnnouncementWeek(latestIdx);
}

function selectAnnouncementWeek(idx) {
  const ann = chatAnnouncements[idx];
  if (!ann) return;
  buildHistoryFromAnnouncements(chatAnnouncements, idx);
  $('rawInput').value = ann.body;
  runExtraction(true);
}

function runExtraction(useHistory = true) {
  const raw = $('rawInput').value;
  if (!raw.trim()) return;
  const res = parseAnnouncement(raw, useHistory);
  state.raw = raw;
  state.farmers = res.farmers;
  state.items = res.items;
  state.corrections = res.corrections;
  state.gaps = res.gaps;
  state.approved = false;
  state.approvedAt = '';
  if (res.header.date) state.market.date = res.header.date;
  if (res.header.time) state.market.time = res.header.time;
  if (res.header.place) state.market.place = res.header.place;

  $('marketDate').value = state.market.date;
  $('marketTime').value = state.market.time;
  $('marketPlace').value = state.market.place;
  $('parseStatus').textContent = `Extracted ${state.items.length} products across ${state.farmers.length} farmers (${state.corrections.length} auto-corrections, ${state.gaps.length} gaps).`;
  persist();
  renderAll();
}

/* ==================== RENDERING ==================== */
function renderAll() {
  applyLanguage();
  // Hero metadata
  $('heroMarketDate').textContent = `📅 ${state.market.date} · ${state.market.time}`;
  $('heroVenue').textContent = `📍 ${state.market.place}`;
  $('heroStatusBadge').textContent = state.approved ? t('status_approved') : t('status_draft');
  $('heroStatusBadge').className = state.approved ? 'pill' : 'pill warn';

  const roles = allowedRoles();
  if (!roles.includes(state.role)) state.role = 'customer';
  renderAuthBar();
  // Role visibility
  document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('active', b.dataset.role === state.role));
  $('viewCustomer').classList.toggle('hidden', state.role !== 'customer');
  $('viewOrganizer').classList.toggle('hidden', state.role !== 'organizer');
  $('viewFarmer').classList.toggle('hidden', state.role !== 'farmer');

  renderOrganizer();
  renderRoles();
  renderOrgOrders();
  renderCustomer();
  renderMyOrders();
  renderFarmerDesk();
  renderPending();
}

function getFarmerObj(name) {
  return state.farmers.find(f => f.name === name) || { name, phone: '', status: 'Open' };
}

function itemHasGap(it) {
  const f = getFarmerObj(it.farmer);
  return !it.price || !it.qty || (!f.phone && f.status === 'Open');
}

function renderOrganizer() {
  $('statFarmers').textContent = state.farmers.length;
  $('statItems').textContent = state.items.length;
  // Market day and ordering cutoff: show what the server will use, so a mistyped date is obvious.
  const cutEl = $('marketCutoff');
  if (cutEl && document.activeElement !== cutEl) cutEl.value = state.market.cutoff || '';
  const key = marketKey();
  const keyOk = /^\d{4}-\d{2}-\d{2}$/.test(key);
  $('marketKeyHint').innerHTML = keyOk
    ? `App market day: <code>${esc(key)}</code>${cutoffAtMs() ? ` · pre-orders close <strong>${esc(cutoffLabel(cutoffAtMs()))}</strong>` : ' · no ordering cutoff'}${state.approved ? ' · press <strong>Approve &amp; Publish</strong> again to send these settings to the server' : ''}`
    : `⚠️ Write the market date as <code>dd-mm-yyyy</code> (for example 13-12-2026). The app currently reads “${esc(key)}”, so customers will not find this market.`;
  $('marketKeyHint').className = 'hint' + (keyOk ? '' : ' warn-text');
  $('statGaps').textContent = state.gaps.length;
  $('statCorrections').textContent = state.corrections.length;

  $('approvalStatePill').textContent = state.approved ? `Approved (${state.approvedAt})` : 'Pending Approval';
  $('approvalStatePill').className = state.approved ? 'pill' : 'pill warn';

  $('auditCorrections').innerHTML = state.corrections.length
    ? state.corrections.map(c => `<div class="audit-item">✨ ${esc(c.text)}</div>`).join('')
    : '<div class="hint">No automatic corrections applied.</div>';

  $('auditGaps').innerHTML = state.gaps.length
    ? state.gaps.map(g => `<div class="audit-item">⚠️ ${esc(g.text)}</div>`).join('')
    : '<div class="hint">No data gaps detected! Ready for approval.</div>';

  const pendingOverrides = state.items.filter(it => it.overrideRequest);
  $('auditOverrides').innerHTML = pendingOverrides.length
    ? pendingOverrides.map(it => `
        <div class="audit-item">
          <div><strong>${esc(it.farmer)}</strong> wants to rename <em>${esc(it.name)}</em> → <strong>${esc(it.overrideRequest.proposedName)}</strong></div>
          <div class="row" style="margin-top:5px">
            <button class="sm" data-ovr-approve="${it.id}">${esc(t('btn_approve_override'))}</button>
            <button class="danger sm" data-ovr-reject="${it.id}">${esc(t('btn_reject_override'))}</button>
          </div>
        </div>
      `).join('')
    : '<div class="hint">No pending farmer name overrides.</div>';

  // Product-wise table
  const q = ($('orgSearch').value || '').toLowerCase();
  const body = $('orgItemsBody');
  const farmerOpts = state.farmers.map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('');

  body.innerHTML = '';
  state.items.forEach((it, idx) => {
    const gap = itemHasGap(it);
    const fixed = it.corrections && it.corrections.length > 0;
    if (state.orgFilter === 'gaps' && !gap) return;
    if (state.orgFilter === 'fixed' && !fixed) return;
    if (state.orgFilter === 'nopre' && getFarmerObj(it.farmer).status === 'Open') return;
    if (q && !`${it.name} ${it.farmer} ${it.category}`.toLowerCase().includes(q)) return;

    const tr = document.createElement('tr');
    if (gap) tr.className = 'has-gap';
    else if (fixed) tr.className = 'has-fix';

    const auditBadges = [];
    if (!it.price) auditBadges.push('<span class="pill warn">No ₹</span>');
    if (!it.qty) auditBadges.push('<span class="pill warn">No Qty</span>');
    if (fixed) auditBadges.push(`<span class="pill info" title="${esc(it.corrections.join('; '))}">Auto-fixed</span>`);

    tr.innerHTML = `
      <td><input value="${esc(it.name)}" data-i="${idx}" data-k="name">${it.rawName && it.rawName !== it.name ? `<div class="hint" style="font-size:11.5px;margin-top:2px">Raw: ${esc(it.rawName)}</div>` : ''}</td>
      <td><select data-i="${idx}" data-k="farmer">${state.farmers.map(f => `<option value="${esc(f.name)}" ${f.name === it.farmer ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></td>
      <td><input value="${esc(it.qty)}" data-i="${idx}" data-k="qty" style="width:68px"></td>
      <td><input value="${esc(it.unit)}" data-i="${idx}" data-k="unit" style="width:76px"></td>
      <td><input type="number" min="0" step="0.5" placeholder="Add ₹" value="${esc(it.price)}" data-i="${idx}" data-k="price" style="width:88px"></td>
      <td><select data-i="${idx}" data-k="category">${CATEGORIES.map(c => `<option ${it.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
      <td><select data-i="${idx}" data-k="stock">${['In Stock', 'Low Stock', 'Out of Stock'].map(s => `<option ${it.stock === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      <td>${auditBadges.join(' ') || '<span class="pill">OK</span>'}</td>
      <td><button class="danger sm" data-del="${idx}" title="Delete">×</button></td>
    `;
    body.appendChild(tr);
  });

  // Farmer-wise editable cards
  const fv = $('orgFarmerView');
  fv.innerHTML = '';
  state.farmers.forEach((f, fIdx) => {
    const fItems = state.items.filter(it => it.farmer === f.name);
    if (q && !`${f.name} ${fItems.map(x => x.name).join(' ')}`.toLowerCase().includes(q)) return;
    const det = document.createElement('details');
    det.className = 'farmer-card';
    det.innerHTML = `
      <summary>
        <span>${esc(f.name)} (${fItems.length} items)</span>
        <span class="row">
          ${f.inferredPhoneFrom ? `<span class="pill info">Phone from ${esc(f.inferredPhoneFrom)}</span>` : ''}
          ${!f.phone && f.status === 'Open' ? '<span class="pill warn">Missing phone</span>' : ''}
          <span class="pill ${f.status !== 'Open' ? 'warn' : ''}">${esc(f.status)}</span>
        </span>
      </summary>
      <div class="inside">
        <div class="row" style="margin-bottom:10px">
          <div class="field"><label>WhatsApp Phone</label><input value="${esc(f.phone)}" data-fi="${fIdx}" data-fk="phone" placeholder="10-digit number"></div>
          <div class="field"><label>Booking Status</label>
            <select data-fi="${fIdx}" data-fk="status">
              <option value="Open" ${f.status === 'Open' ? 'selected' : ''}>Open for Pre-Order</option>
              <option value="No pre-booking" ${f.status !== 'Open' ? 'selected' : ''}>No pre-booking (Stall only)</option>
            </select>
          </div>
        </div>
        ${fItems.map(it => `<div style="padding:5px 0;border-bottom:1px dashed var(--line);font-size:13.5px">${esc(it.name)} — ${esc(it.qty)} ${esc(it.unit)} · ${it.price ? '₹' + esc(it.price) : '<span class="pill warn">No price</span>'}</div>`).join('')}
      </div>
    `;
    fv.appendChild(det);
  });

  $('orgProductView').classList.toggle('hidden', state.orgTab !== 'products');
  $('orgFarmerView').classList.toggle('hidden', state.orgTab !== 'farmers');
}

function renderCustomer() {
  const banner = $('custStatusBanner');
  if (state.approved) {
    banner.className = 'notice';
    const cut = NN.cutoffAt
      ? (orderingClosed() ? ` 🔒 Pre-orders are closed (closed ${esc(cutoffLabel(NN.cutoffAt))}).` : ` ⏰ Pre-order by <strong>${esc(cutoffLabel(NN.cutoffAt))}</strong>.`)
      : '';
    banner.innerHTML = `✅ <strong>Approved Market Catalogue</strong> for <strong>${esc(state.market.date)}</strong> (${esc(state.market.time)}) · ${esc(state.market.place)}. Pre-ordered items can be collected after 9:00 AM.${cut}`;
  } else {
    banner.className = 'notice warn';
    banner.innerHTML = `⚠️ <strong>Organizer Draft Preview</strong> — This list has not been formally approved yet. Switch to <strong>Organizer Studio</strong> to inspect gaps and click <strong>Approve &amp; Publish</strong>.`;
  }

  // Category chips
  const cats = ['All', ...CATEGORIES];
  $('custCategoryChips').innerHTML = cats.map(c =>
    `<button class="chip ${state.custCategory === c ? 'active' : ''}" data-ccat="${esc(c)}">${esc(t('cat_' + c))}</button>`
  ).join('');

  // Farmer filter dropdown
  const ff = $('custFarmerFilter');
  const prevF = ff.value;
  ff.innerHTML = `<option value="">${esc(t('cust_all_farmers'))}</option>` +
    state.farmers.map(f => `<option value="${esc(f.name)}" ${f.name === prevF ? 'selected' : ''}>${esc(f.name)} ${f.status !== 'Open' ? '(No pre-book)' : ''}</option>`).join('');

  const q = ($('custSearch').value || '').toLowerCase();
  const preOnly = $('custPreorderOnly').checked;
  const grid = $('custProductGrid');
  grid.innerHTML = '';

  const visible = state.items.filter(it => {
    const f = getFarmerObj(it.farmer);
    if (preOnly && f.status !== 'Open') return false;
    if (state.custCategory !== 'All' && it.category !== state.custCategory) return false;
    if (ff.value && it.farmer !== ff.value) return false;
    if (q && !`${it.name} ${it.farmer} ${it.category}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (!visible.length) {
    grid.innerHTML = '<div class="hint">No matching products found.</div>';
  } else {
    visible.forEach(it => {
      const f = getFarmerObj(it.farmer);
      const s = stockOf(it);
      const status = s ? s.status : it.stock;
      const avail = s ? s.available : null;
      const step = orderStep(it);
      const isOOS = status === 'Out of Stock' || (avail !== null && avail < step - 1e-9);
      const canPreorder = serverOn() && !!f.phone && f.status === 'Open' && !isOOS;
      const inCart = state.cart[it.id] || 0;
      const atMax = avail !== null && inCart + step > avail + 1e-9;

      const card = document.createElement('div');
      card.className = `p-card ${isOOS ? 'oos' : ''}`;
      card.dataset.itemId = it.id;
      card.innerHTML = `
        <div>
          <div class="row between" style="margin-bottom:6px">
            <span class="pill">${esc(t('cat_' + it.category))}</span>
            ${isOOS ? `<span class="pill danger">${esc(t('lbl_out_stock'))}</span>`
              : status === 'Low Stock' ? `<span class="pill warn">${esc(t('lbl_low_stock'))}</span>`
              : f.status !== 'Open' ? `<span class="pill warn">${esc(t('lbl_stall_only'))}</span>` : ''}
          </div>
          <div class="p-title">${esc(it.name)}</div>
          ${it.rawName && it.rawName !== it.name ? `<div class="hint" style="font-size:12px">${esc(it.rawName)}</div>` : ''}
          <div class="p-farmer">🌾 ${esc(it.farmer)} ${f.phone ? '· ' + esc(f.phone) : ''}</div>
          ${avail !== null ? `<div class="hint avail" style="margin-top:4px">${esc(t('lbl_available'))}: ${avail} ${esc(it.unit)}</div>`
            : it.qty || it.unit ? `<div class="hint avail" style="margin-top:4px">${esc(t('lbl_available'))}: ${esc(it.qty)} ${esc(it.unit)}</div>` : ''}
        </div>
        <div class="row between" style="margin-top:8px">
          <div class="p-price">${it.price ? '₹' + esc(it.price) : `<span class="hint">${esc(t('lbl_price_stall'))}</span>`}</div>
          ${canPreorder
            ? (inCart > 0
                ? `<div class="row" style="gap:6px">
                     <button class="ghost sm" data-cart-dec="${it.id}" aria-label="Decrease ${esc(it.name)}">−</button>
                     <strong data-cart-qty="${it.id}">${inCart}</strong>
                     <button class="secondary sm" data-cart-inc="${it.id}" aria-label="Increase ${esc(it.name)}" ${atMax ? 'disabled' : ''}>+</button>
                   </div>`
                : `<button class="sm" data-cart-inc="${it.id}" ${atMax ? 'disabled' : ''}>${esc(t('btn_add'))}</button>`)
            : `<span class="hint">${isOOS ? esc(t('lbl_unavailable')) : esc(t('lbl_no_prebook'))}</span>`}
        </div>
      `;
      grid.appendChild(card);
    });
  }

  renderCart();
}

function renderCart() {
  const groups = cartGroups();
  const names = Object.keys(groups);
  let totalCount = 0, totalAmt = 0;
  names.forEach(n => groups[n].forEach(({ it, qty }) => { totalCount += qty; if (it.price) totalAmt += parseFloat(it.price) * qty; }));

  const bar = $('cartBar');
  if (names.length && state.role === 'customer') {
    bar.classList.remove('hidden');
    $('cartBarCount').textContent = `${names.reduce((s, n) => s + groups[n].length, 0)} item${names.reduce((s, n) => s + groups[n].length, 0) > 1 ? 's' : ''}`;
    $('cartBarTotal').textContent = totalAmt > 0 ? `Est. ${rupees(totalAmt)}` : 'Confirm price with farmer';
  } else bar.classList.add('hidden');

  const phoneInput = $('custPhone');
  if (signedIn()) { phoneInput.value = NNPhone.display(myPhone()); phoneInput.readOnly = true; }
  else { phoneInput.readOnly = false; if (phoneInput.value && /^\+\d/.test(phoneInput.value)) phoneInput.value = ''; }
  phoneInput.placeholder = serverOn() ? 'Verified when you sign in' : '10-digit mobile number';

  const box = $('cartGrouped');
  if (!names.length) { box.innerHTML = '<div class="hint">Your basket is empty. Add items above to pre-order.</div>'; return; }
  box.innerHTML = names.map(n => {
    const f = getFarmerObj(n);
    const sub = groups[n].reduce((s, g) => s + (g.it.price ? parseFloat(g.it.price) * g.qty : 0), 0);
    return `<div class="order-card" data-farmer="${esc(n)}">
      <div class="row between"><div><strong>🌾 ${esc(n)}</strong> <span class="hint">${f.phone ? '· WhatsApp: ' + esc(f.phone) : '· Phone missing'}</span></div><strong>${sub > 0 ? rupees(sub) : 'Price TBC'}</strong></div>
      <div style="margin:8px 0;font-size:13.5px">${groups[n].map(g => `<div>• ${esc(g.it.name)} × <strong>${g.qty}</strong> ${esc(g.it.unit || '')}${g.it.price ? ' (' + rupees(parseFloat(g.it.price) * g.qty) + ')' : ''}</div>`).join('')}</div>
    </div>`;
  }).join('') + `<div class="row" style="margin-top:12px">
      <button class="gold" id="confirmOrderBtn" ${orderingClosed() ? 'disabled' : ''}>${!signedIn() ? '🔐 Sign in to confirm' : orderingClosed() ? '🔒 Ordering has closed' : '✅ Confirm order &amp; reserve stock'}</button>
      <span class="hint">${orderingClosed() ? `Pre-orders closed at ${esc(cutoffLabel(NN.cutoffAt))}. You can still buy at the stall.` : 'Stock is reserved as soon as you confirm. You can edit or cancel until the farmer collects it.'}</span>
    </div>`;
}

function customerOrderCard(o) {
  const editing = NN.editDraft[o.id];
  const canEdit = o.status === 'Placed' || o.status === 'Accepted';
  const live = !['Rejected', 'Cancelled'].includes(o.status);
  const lines = o.items.filter(i => editing ? true : i.qty > 0 || !live).map(i => {
    if (editing) {
      return `<div class="order-line"><span>${esc(i.name)} <span class="hint">${esc(i.unit || '')}</span></span>
        <span class="qty-ctl"><button class="ghost sm" data-oc="dec" data-oid="${esc(o.id)}" data-iid="${esc(i.itemId)}">−</button>
        <strong data-qty="${esc(i.itemId)}">${editing[i.itemId]}</strong>
        <button class="secondary sm" data-oc="inc" data-oid="${esc(o.id)}" data-iid="${esc(i.itemId)}">+</button></span></div>`;
    }
    const changed = i.qty !== i.qtyRequested && live ? ` <span class="hint">(you asked for ${i.qtyRequested})</span>` : '';
    return `<div class="order-line"><span>${esc(i.name)}${changed}</span><strong>${live ? i.qty : '—'} ${esc(i.unit || '')}</strong></div>`;
  }).join('');
  const total = orderTotal(o);
  let actions = '';
  if (editing) actions = `<button class="sm" data-oc="save" data-oid="${esc(o.id)}">💾 Save changes</button><button class="ghost sm" data-oc="discard" data-oid="${esc(o.id)}">Discard</button>`;
  else {
    if (o.status === 'Modified') actions += `<button class="sm" data-oc="approve" data-oid="${esc(o.id)}">✅ Approve farmer’s changes</button>`;
    if (canEdit) actions += `<button class="secondary sm" data-oc="edit" data-oid="${esc(o.id)}">✏️ Edit quantities</button>`;
    if (['Placed', 'Accepted', 'Modified'].includes(o.status)) actions += `<button class="danger sm" data-oc="cancel" data-oid="${esc(o.id)}">Cancel order</button>`;
    const link = waLink(o.farmerPhone, `Namaskaram ${o.farmerName}, I placed pre-order ${o.id} on NaattuNanma for ${o.marketDate}:\n${orderLinesText(o)}\n${o.customerName || ''} (${NNPhone.display(o.customerPhone)})\nI will collect after 9 AM. Thank you!`);
    if (link && live) actions += `<a class="btn ghost sm" href="${link}" target="_blank" rel="noopener">📲 Message farmer</a>`;
  }
  const note = o.status === 'Modified' ? '<div class="hint" style="color:#8A5E08">The farmer changed this order. Please approve or cancel.</div>'
    : o.status === 'Rejected' ? '<div class="hint">The farmer could not fulfil this order. Your stock reservation was released.</div>' : '';
  return `<div class="order-card" data-order-id="${esc(o.id)}">
    <div class="row between"><div><strong>${esc(o.id)}</strong> · 🌾 ${esc(o.farmerName)}</div><span class="pill ${STATUS_PILL[o.status] || ''}" data-status>${esc(o.status)}</span></div>
    <div style="margin:8px 0;font-size:13.5px">${lines}</div>${total > 0 ? `<div class="hint">Est. total ${rupees(total)}</div>` : ''}${note}
    <div class="row" style="margin-top:8px">${actions}</div></div>`;
}
function renderMyOrders() {
  const box = $('myOrders');
  $('myOrdersCard').classList.toggle('hidden', !serverOn());
  if (!serverOn()) return;
  if (!signedIn()) { box.innerHTML = '<div class="hint">Sign in with WhatsApp to place and track pre-orders.</div>'; return; }
  const list = state.orders.filter(o => o.customerPhone === myPhone());
  box.innerHTML = list.length ? list.map(customerOrderCard).join('') : '<div class="hint">No pre-orders yet.</div>';
}

function farmerOrderCard(o, opts = {}) {
  const modding = NN.modDraft[o.id];
  const lines = o.items.filter(i => modding || i.qty > 0 || ['Rejected', 'Cancelled'].includes(o.status)).map(i => {
    if (modding) {
      return `<div class="order-line"><span>${esc(i.name)} <span class="hint">asked ${i.qtyRequested} ${esc(i.unit || '')}</span></span>
        <span class="qty-ctl"><button class="ghost sm" data-fo="dec" data-oid="${esc(o.id)}" data-iid="${esc(i.itemId)}">−</button>
        <strong data-qty="${esc(i.itemId)}">${modding[i.itemId]}</strong>
        <button class="secondary sm" data-fo="inc" data-oid="${esc(o.id)}" data-iid="${esc(i.itemId)}">+</button></span></div>`;
    }
    return `<div class="order-line"><span>${esc(i.name)}</span><strong>${['Rejected', 'Cancelled'].includes(o.status) ? i.qtyRequested : i.qty} ${esc(i.unit || '')}</strong></div>`;
  }).join('');
  let a = '';
  const id = esc(o.id);
  if (modding) a = `<button class="sm" data-fo="send" data-oid="${id}">📤 Send changes</button><button class="ghost sm" data-fo="discard" data-oid="${id}">Discard</button>`;
  else {
    if (o.status === 'Placed') a += `<button class="sm" data-fo="accept" data-oid="${id}">✅ Accept</button>`;
    if (o.status === 'Accepted') a += `<button class="sm" data-fo="collect" data-oid="${id}">📦 Mark collected</button>`;
    if (['Placed', 'Accepted', 'Modified'].includes(o.status)) a += `<button class="secondary sm" data-fo="modify" data-oid="${id}">✏️ Change quantities</button><button class="danger sm" data-fo="reject" data-oid="${id}">Reject</button>`;
    const text = { Placed: 'I have received your pre-order', Accepted: 'Your pre-order is accepted', Modified: 'I changed your pre-order, please approve it in the app', Rejected: 'Sorry, I cannot fulfil your pre-order', Collected: 'Thank you for collecting your order' }[o.status];
    const link = text && waLink(o.customerPhone, `Namaskaram ${o.customerName || ''}, ${text} (${o.id}):\n${orderLinesText(o)}`);
    if (link) a += `<a class="btn ghost sm" href="${link}" target="_blank" rel="noopener">📲 Message customer</a>`;
  }
  const who = opts.showFarmer ? ` · 🌾 ${esc(o.farmerName)}` : '';
  return `<div class="order-card" data-order-id="${id}">
    <div class="row between"><div><strong>${id}</strong>${who} · ${esc(o.customerName || 'Customer')} <span class="hint">${esc(NNPhone.display(o.customerPhone))}</span></div><span class="pill ${STATUS_PILL[o.status] || ''}" data-status>${esc(o.status)}</span></div>
    <div style="margin:8px 0;font-size:13.5px">${lines}</div>${orderTotal(o) > 0 ? `<div class="hint">Est. total ${rupees(orderTotal(o))}</div>` : ''}
    <div class="row" style="margin-top:8px">${a}</div></div>`;
}

/* Organizer: every order in the market day, with the same actions the farmer has. */
const ORG_ORDER_FILTERS = [['all', 'All'], ['open', 'Needs action'], ['Placed', 'Placed'], ['Accepted', 'Accepted'], ['Modified', 'Modified'], ['Collected', 'Collected'], ['closed', 'Rejected / Cancelled']];
function orgOrderMatches(o, f) {
  if (f === 'all') return true;
  if (f === 'open') return o.status === 'Placed' || o.status === 'Modified';
  if (f === 'closed') return o.status === 'Rejected' || o.status === 'Cancelled';
  return o.status === f;
}
function renderOrgOrders() {
  const card = $('orgOrdersCard');
  const canSee = serverOn() && signedIn() && NN.me && NN.me.isOrganizer;
  card.classList.toggle('hidden', !canSee);
  if (!canSee) return;

  const all = NN.allOrders;
  const live = all.filter(o => !['Rejected', 'Cancelled'].includes(o.status));
  const value = live.reduce((s, o) => s + orderTotal(o), 0);
  const count = st => all.filter(o => o.status === st).length;
  $('orgOrderStats').innerHTML = all.length
    ? `<strong>${all.length}</strong> order${all.length > 1 ? 's' : ''} · ${count('Placed')} to accept · ${count('Modified')} waiting on the customer · ${count('Accepted')} accepted · ${count('Collected')} collected · est. <strong>${rupees(value)}</strong>`
    : 'No orders yet for this market day.';

  $('orgOrderFilters').innerHTML = ORG_ORDER_FILTERS.map(([k, label]) => {
    const n = all.filter(o => orgOrderMatches(o, k)).length;
    return `<button class="chip ${NN.orgOrderFilter === k ? 'active' : ''}" data-org-order-filter="${k}">${esc(label)} (${n})</button>`;
  }).join('');

  const list = all.filter(o => orgOrderMatches(o, NN.orgOrderFilter));
  $('orgOrdersList').innerHTML = list.length
    ? list.map(o => farmerOrderCard(o, { showFarmer: true })).join('')
    : `<div class="hint">${all.length ? 'No orders in this filter.' : 'Nothing to show yet. Orders appear here as soon as customers confirm them.'}</div>`;

  // One line per farmer, so the coordinator can hand out the packing list.
  const byFarmer = {};
  live.forEach(o => o.items.forEach(i => {
    if (!(i.qty > 0)) return;
    const f = (byFarmer[o.farmerName] ??= { phone: o.farmerPhone, items: {}, total: 0 });
    f.items[i.name] = r3((f.items[i.name] || 0) + i.qty);
    if (i.price) f.total += i.price * i.qty;
  }));
  const names = Object.keys(byFarmer);
  $('orgOrderByFarmer').innerHTML = names.length ? names.map(n => {
    const f = byFarmer[n];
    const lines = Object.entries(f.items).map(([k, q]) => `${esc(k)} ${q}`).join(', ');
    return `<div class="audit-item"><strong>🌾 ${esc(n)}</strong> <span class="hint">${esc(NNPhone.display(f.phone))}</span><div style="font-size:13px;margin-top:3px">${lines}${f.total > 0 ? ` · ${rupees(f.total)}` : ''}</div></div>`;
  }).join('') : '<div class="hint">No live orders to prepare.</div>';
}

function renderFarmerDesk() {
  const sel = $('farmerSelect');
  const prev = sel.value;
  const mine = !serverOn() || (NN.me && NN.me.isOrganizer) ? state.farmers : state.farmers.filter(f => NNPhone.norm(f.phone) === myPhone());
  sel.innerHTML = mine.map(f => `<option value="${esc(f.name)}" ${f.name === prev ? 'selected' : ''}>${esc(f.name)}</option>`).join('');
  const activeFarmer = sel.value || mine[0]?.name || '';

  const ordersBox = $('farmerOrdersList');
  if (!serverOn()) ordersBox.innerHTML = '<div class="hint">Orders need the NaattuNanma server, which is not configured.</div>';
  else if (!signedIn()) ordersBox.innerHTML = '<div class="hint">Sign in with WhatsApp to see your orders.</div>';
  else {
    const list = state.orders.filter(o => o.farmerPhone === myPhone());
    ordersBox.innerHTML = list.length ? list.map(farmerOrderCard).join('') : '<div class="hint">No pre-orders yet. Pull to refresh with the ⟳ button.</div>';
  }

  const stockBox = $('farmerStockList');
  const fItems = state.items.filter(it => it.farmer === activeFarmer);
  stockBox.innerHTML = fItems.length ? fItems.map(it => {
    const s = stockOf(it), status = s ? s.status : it.stock, step = orderStep(it);
    void step;
    const stockLine = s ? (s.total === null ? 'Quantity not tracked' : `Left ${s.available} of ${s.total} ${esc(it.unit || '')} · reserved ${s.reserved}`) : 'Not published for app orders yet';
    return `
        <div style="padding:10px 0;border-bottom:1px solid var(--line)" data-stock-row="${esc(it.id)}">
          <div class="row between">
            <div>
              <strong>${esc(it.name)}</strong>
              ${it.rawName && it.rawName !== it.name ? `<span class="hint"> (Raw: ${esc(it.rawName)})</span>` : ''}
              <span class="pill ${it.stdStatus === 'Override Requested' ? 'warn' : ''}" style="margin-left:4px">${esc(it.stdStatus || 'Auto-Standardized')}</span>
              <div class="hint stock-line">${stockLine}${it.price ? ' · ₹' + esc(it.price) : ''}</div>
              ${it.overrideRequest ? `<div class="hint" style="color:#8A5E08">Pending override → <strong>${esc(it.overrideRequest.proposedName)}</strong></div>` : ''}
            </div>
            <div class="row">
              <button class="sm ${status !== 'Out of Stock' ? '' : 'ghost'}" data-stock-id="${it.id}" data-stock-val="In Stock">${esc(t('lbl_in_stock'))}</button>
              <button class="sm ${status === 'Out of Stock' ? 'danger' : 'ghost'}" data-stock-id="${it.id}" data-stock-val="Out of Stock">${esc(t('lbl_out_stock'))}</button>
              ${serverOn() && s ? `<input type="number" min="0" step="any" id="stockTotal-${it.id}" value="${s.total ?? ''}" style="width:90px" aria-label="Total quantity for ${esc(it.name)}"><button class="secondary sm" data-stock-total="${it.id}">Set total</button>` : ''}
              <button class="secondary sm" data-ovr-open="${it.id}">${esc(t('btn_req_override'))}</button>
            </div>
          </div>
          <div class="row hidden" id="ovrBox-${it.id}" style="margin-top:8px">
            <input id="ovrInput-${it.id}" value="${esc(it.overrideRequest ? it.overrideRequest.proposedName : it.name)}" style="max-width:340px" placeholder="Proposed standardized name">
            <button class="gold sm" data-ovr-submit="${it.id}">${esc(t('btn_submit_override'))}</button>
          </div>
        </div>`;
  }).join('') : '<div class="hint">No items found for this farmer.</div>';
}

/* ==================== PERSISTENCE, SHARE LINK & SYNC ==================== */
function bytesToB64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function buildMinimalExport() {
  return {
    m: state.market,
    a: state.approved,
    at: state.approvedAt,
    f: state.farmers.map(f => [f.name, f.phone, f.status]),
    i: state.items.map(x => [x.id, x.name, x.farmer, x.qty, x.unit, x.price, x.category, x.stock, x.rawName || x.name, x.stdStatus || 'Approved'])
  };
}

function applyMinimalPayload(d) {
  state.market = d.m || state.market;
  state.approved = !!d.a;
  state.approvedAt = d.at || '';
  state.farmers = (d.f || []).map(([name, phone, status]) => ({ name, phone, status }));
  state.items = (d.i || []).map(([id, name, farmer, qty, unit, price, category, stock, rawName, stdStatus]) => ({
    id, name, rawName: rawName || name, stdStatus: stdStatus || 'Approved', overrideRequest: null,
    farmer, qty, unit, price, category, stock: stock || 'In Stock',
    status: getFarmerObj(farmer).status, corrections: []
  }));
  state.role = 'customer';
}

async function encodeShareHash() {
  const bytes = new TextEncoder().encode(JSON.stringify(buildMinimalExport()));
  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      return '#z=' + bytesToB64Url(new Uint8Array(buf));
    } catch {}
  }
  return '#c=' + bytesToB64Url(bytes);
}

async function tryLoadFromHash() {
  const h = location.hash || '';
  if (!h.startsWith('#c=') && !h.startsWith('#z=')) return false;
  try {
    const bytes = b64UrlToBytes(h.slice(3));
    let jsonStr;
    if (h.startsWith('#z=') && typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      jsonStr = new TextDecoder().decode(buf);
    } else {
      jsonStr = new TextDecoder().decode(bytes);
    }
    applyMinimalPayload(JSON.parse(jsonStr));
    return true;
  } catch { return false; }
}

function buildWhatsappCatalogue() {
  const lines = [
    `*${state.market.name}*`,
    `📅 ${state.market.date} · ${state.market.time}`,
    `📍 ${state.market.place}`,
    '',
    '*PREORDER CATALOGUE*',
    ''
  ];
  const groups = {};
  state.items.filter(x => x.stock !== 'Out of Stock').forEach(x => (groups[x.category] ??= []).push(x));
  for (const [cat, arr] of Object.entries(groups)) {
    lines.push(`*${cat.toUpperCase()}*`);
    arr.forEach(x => {
      const f = getFarmerObj(x.farmer);
      const tag = f.status !== 'Open' ? ' [Stall only]' : '';
      lines.push(`• ${x.name} — ${x.qty ? x.qty + ' ' + x.unit : 'Qty TBC'} — ${x.price ? '₹' + x.price : 'Price TBC'} (${x.farmer}${f.phone ? ' ' + f.phone : ''})${tag}`);
    });
    lines.push('');
  }
  lines.push('Pre-ordered customers: please collect after 9:00 AM.');
  return lines.join('\n');
}

function downloadFile(name, content, type) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([content], { type }));
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/* ==================== EVENT WIRING ==================== */
document.querySelectorAll('.role-btn').forEach(b => {
  b.onclick = () => { if (!allowedRoles().includes(b.dataset.role)) return; state.role = b.dataset.role; renderAll(); };
});

$('chatFileInput').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  file.text().then(ingestChatText);
};

const dz = $('dropzone');
dz.ondragover = e => { e.preventDefault(); dz.classList.add('dragover'); };
dz.ondragleave = () => dz.classList.remove('dragover');
dz.ondrop = e => {
  e.preventDefault();
  dz.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) file.text().then(ingestChatText);
};

$('marketWeekSelect').onchange = e => selectAnnouncementWeek(Number(e.target.value));
$('parseBtn').onclick = () => runExtraction(chatAnnouncements.length > 0);
$('loadSampleBtn').onclick = () => { $('rawInput').value = DEMO_MESSAGE; runExtraction(false); };
$('clearOrgBtn').onclick = () => {
  $('rawInput').value = '';
  state.farmers = []; state.items = []; state.corrections = []; state.gaps = []; state.approved = false;
  persist(); renderAll();
};

document.querySelectorAll('[data-org-filter]').forEach(b => {
  b.onclick = () => {
    state.orgFilter = b.dataset.orgFilter;
    document.querySelectorAll('[data-org-filter]').forEach(x => x.classList.toggle('active', x === b));
    renderOrganizer();
  };
});

$('tabProducts').onclick = () => {
  state.orgTab = 'products';
  $('tabProducts').classList.add('active');
  $('tabFarmers').classList.remove('active');
  renderOrganizer();
};
$('tabFarmers').onclick = () => {
  state.orgTab = 'farmers';
  $('tabFarmers').classList.add('active');
  $('tabProducts').classList.remove('active');
  renderOrganizer();
};

$('orgSearch').oninput = renderOrganizer;

$('orgItemsBody').addEventListener('change', e => {
  const { i, k } = e.target.dataset;
  if (i !== undefined && k) {
    state.items[+i][k] = e.target.value;
    state.approved = false;
    persist();
    renderAll();
  }
});

$('orgItemsBody').addEventListener('click', e => {
  if (e.target.dataset.del !== undefined) {
    state.items.splice(+e.target.dataset.del, 1);
    state.approved = false;
    persist();
    renderAll();
  }
});

$('orgFarmerView').addEventListener('change', e => {
  const { fi, fk } = e.target.dataset;
  if (fi !== undefined && fk) {
    const f = state.farmers[+fi];
    f[fk] = e.target.value;
    if (fk === 'status') {
      state.items.filter(it => it.farmer === f.name).forEach(it => it.status = f.status);
    }
    state.approved = false;
    persist();
    renderAll();
  }
});

['marketName', 'marketDate', 'marketTime', 'marketPlace', 'marketCutoff'].forEach(id => {
  $(id).onchange = () => {
    state.market.name = $('marketName').value;
    state.market.date = $('marketDate').value;
    state.market.time = $('marketTime').value;
    state.market.place = $('marketPlace').value;
    state.market.cutoff = $('marketCutoff').value;
    persist();
    renderAll();
  };
});

$('addItemBtn').onclick = () => {
  const fname = state.farmers[0]?.name || 'Farmer';
  if (!state.farmers.length) state.farmers.push({ name: fname, phone: '', status: 'Open' });
  state.items.push({ id: Date.now(), name: 'New product', farmer: fname, qty: '', unit: '', price: '', category: 'Vegetables & others', status: 'Open', stock: 'In Stock', corrections: [] });
  persist(); renderAll();
};

$('addFarmerBtn').onclick = () => {
  const name = prompt('Farmer name');
  if (!name) return;
  const phone = prompt('WhatsApp number (10 digits, optional)') || '';
  state.farmers.push({ name: name.trim(), phone: phone.replace(/\D/g, ''), status: 'Open' });
  persist(); renderAll();
};

$('approveBtn').onclick = async () => {
  state.approved = true;
  state.items.forEach(it => { if (!it.overrideRequest) it.stdStatus = 'Approved'; });
  state.approvedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  persist();
  renderAll();
  const hash = await encodeShareHash();
  const base = location.href.split('#')[0];
  const shareUrl = `${base}${hash}`;
  let sync = '';
  if (serverOn()) {
    if (signedIn() && NN.me.isOrganizer) {
      try { const r = await publishToServer(); sync = `<br>🔗 Pre-orders are open: ${r.items} items from ${r.farmers} farmers registered for stock tracking.`; renderAll(); }
      catch (e) { sync = `<br>⚠️ Could not open pre-orders on the server: ${esc(errorMessage(e))}`; }
    } else sync = '<br>⚠️ Sign in with the organizer’s WhatsApp number, then approve again, to open pre-orders.';
  }
  $('publishNotice').classList.remove('hidden');
  $('publishNotice').innerHTML = `✅ <strong>Approved &amp; Published!</strong> Customer View is live. Share this link: <code>${esc(shareUrl.length > 80 ? shareUrl.slice(0, 80) + '…' : shareUrl)}</code>${sync}`;
};

$('copyShareUrlBtn').onclick = async () => {
  const url = location.href.split('#')[0] + (await encodeShareHash());
  try { await navigator.clipboard.writeText(url); $('copyShareUrlBtn').textContent = '✅ Link Copied!'; }
  catch { prompt('Copy Customer Link:', url); }
  setTimeout(() => $('copyShareUrlBtn').textContent = '🔗 Copy Customer Link', 1800);
};

$('exportMarketJsonBtn').onclick = () => downloadFile('market-data.json', JSON.stringify(buildMinimalExport()), 'application/json');

$('copyWaCatBtn').onclick = async () => {
  const txt = buildWhatsappCatalogue();
  $('orgOutput').classList.remove('hidden');
  $('orgOutput').value = txt;
  try { await navigator.clipboard.writeText(txt); $('copyWaCatBtn').textContent = '✅ Copied!'; }
  catch { $('orgOutput').select(); }
  setTimeout(() => $('copyWaCatBtn').textContent = '📋 Copy WhatsApp Catalogue', 1800);
};

$('exportCsvBtn').onclick = () => {
  const rows = [['Product', 'Farmer', 'Phone', 'Qty', 'Unit', 'Price INR', 'Category', 'Booking Status', 'Stock']];
  state.items.forEach(x => {
    const f = getFarmerObj(x.farmer);
    rows.push([x.name, x.farmer, f.phone, x.qty, x.unit, x.price, x.category, f.status, x.stock]);
  });
  downloadFile('naattunanma-market.csv', rows.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
};

$('exportJsonBtn').onclick = () => downloadFile('naattunanma-backup.json', JSON.stringify(snapshotState(), null, 2), 'application/json');


/* Customer events */
$('custSearch').oninput = renderCustomer;
$('custFarmerFilter').onchange = renderCustomer;
$('custPreorderOnly').onchange = renderCustomer;
$('custCategoryChips').addEventListener('click', e => {
  if (e.target.dataset.ccat) { state.custCategory = e.target.dataset.ccat; renderCustomer(); }
});
$('custProductGrid').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const inc = b.dataset.cartInc, dec = b.dataset.cartDec;
  if (inc) {
    const it = findItem(inc), st = stockOf(it), next = r3((state.cart[inc] || 0) + orderStep(it));
    if (st && st.available !== null && next > st.available + 1e-9) return;
    state.cart[inc] = next; persist(); renderCustomer();
  }
  if (dec) {
    const it = findItem(dec), next = Math.max(0, r3((state.cart[dec] || 0) - orderStep(it)));
    if (next) state.cart[dec] = next; else delete state.cart[dec];
    persist(); renderCustomer();
  }
});
$('clearCartBtn').onclick = () => { state.cart = {}; persist(); renderCustomer(); };
$('custName').oninput = renderCart;
$('custPhone').oninput = renderCart;
$('jumpCartBtn').onclick = () => $('cartSection').scrollIntoView({ behavior: 'smooth' });

$('cartGrouped').addEventListener('click', e => {
  if (e.target.id === 'confirmOrderBtn') placeOrderFromCart();
});
$('grantRoleBtn').onclick = async () => {
  const phone = NNPhone.norm($('rolePhone').value);
  if (!/^\d{10,15}$/.test(phone)) { toast('Enter a valid 10-digit WhatsApp number.', 'warn'); return; }
  await changeRole('grant', { phone, role: $('roleSelect').value, name: $('roleName').value.trim() });
  $('rolePhone').value = ''; $('roleName').value = '';
};
$('loadUsersBtn').onclick = loadUsers;
$('usersList').addEventListener('click', e => {
  const b = e.target.closest('[data-revoke]');
  if (!b) return;
  const [phone, role] = b.dataset.revoke.split('|');
  if (window.confirm(`Remove the ${ROLE_LABEL[role]} role from ${NNPhone.display(phone)}?`)) changeRole('revoke', { phone, role });
});
$('signInBtn').onclick = openLogin;
$('signOutBtn').onclick = () => signOut();
$('loginCancelBtn').onclick = cancelLogin;
$('refreshBtn').onclick = () => refreshAll(true);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && signedIn()) refreshAll(false); });
window.addEventListener('online', () => { if (signedIn()) flushPending(); });
document.addEventListener('click', e => { if (e.target && e.target.id === 'pendingSendBtn') flushPending(); });


/* My orders (customer) */
$('myOrders').addEventListener('click', async e => {
  const b = e.target.closest('[data-oc]');
  if (!b || b.disabled) return;
  const id = b.dataset.oid, o = findOrder(id), kind = b.dataset.oc;
  if (!o) return;
  if (kind === 'edit') { NN.editDraft[id] = Object.fromEntries(o.items.map(i => [i.itemId, i.qty])); renderMyOrders(); }
  else if (kind === 'discard') { delete NN.editDraft[id]; renderMyOrders(); }
  else if (kind === 'inc' || kind === 'dec') {
    const d = NN.editDraft[id], line = o.items.find(i => i.itemId === b.dataset.iid), it = findItem(line.itemId);
    const step = it ? orderStep(it) : 1, s = NN.stock[line.itemId];
    if (kind === 'dec') d[line.itemId] = Math.max(0, r3(d[line.itemId] - step));
    else {
      const next = r3(d[line.itemId] + step), room = s && s.available !== null ? line.qty + s.available : Infinity;
      if (next <= room + 1e-9) d[line.itemId] = next;
      else { const more = r3(room - d[line.itemId]); toast(more > 0 ? `Only ${more} more available.` : 'No more stock available.', 'warn'); }
    }
    renderMyOrders();
  }
  else if (kind === 'save') {
    const d = NN.editDraft[id];
    if (!Object.values(d).some(q => q > 0)) { toast('Use Cancel order to remove everything.', 'warn'); return; }
    const items = o.items.filter(i => d[i.itemId] !== i.qty).map(i => ({ itemId: i.itemId, qty: d[i.itemId] }));
    if (!items.length) { delete NN.editDraft[id]; renderMyOrders(); return; }
    await act(id, { action: 'edit', items });
  }
  else if (kind === 'cancel') { if (window.confirm('Cancel this order? The reserved stock will be released.')) await act(id, { action: 'cancel' }); }
  else if (kind === 'approve') await act(id, { action: 'approve' });
});


/* Farmer Desk events */
$('farmerSelect').onchange = renderFarmerDesk;
async function onOrderActionClick(e) {
  const b = e.target.closest('[data-fo]');
  if (!b || b.disabled) return;
  const id = b.dataset.oid, o = findOrder(id), kind = b.dataset.fo;
  if (!o) return;
  if (kind === 'modify') { NN.modDraft[id] = Object.fromEntries(o.items.map(i => [i.itemId, i.qty])); renderFarmerDesk(); }
  else if (kind === 'discard') { delete NN.modDraft[id]; renderFarmerDesk(); }
  else if (kind === 'inc' || kind === 'dec') {
    const d = NN.modDraft[id], line = o.items.find(i => i.itemId === b.dataset.iid), it = findItem(line.itemId), step = it ? orderStep(it) : 1;
    d[line.itemId] = kind === 'dec' ? Math.max(0, r3(d[line.itemId] - step)) : Math.min(line.qtyRequested, r3(d[line.itemId] + step));
    renderFarmerDesk();
  }
  else if (kind === 'send') {
    const d = NN.modDraft[id];
    if (!Object.values(d).some(q => q > 0)) { toast('Use Reject to remove everything.', 'warn'); return; }
    const items = o.items.filter(i => d[i.itemId] !== i.qty).map(i => ({ itemId: i.itemId, qty: d[i.itemId] }));
    if (!items.length) { delete NN.modDraft[id]; renderFarmerDesk(); return; }
    await act(id, { action: 'modify', items });
  }
  else if (['accept', 'reject', 'collect'].includes(kind)) {
    if (kind === 'reject' && !window.confirm('Reject this order? The reserved stock will be released.')) return;
    await act(id, { action: kind });
  }
}
$('farmerOrdersList').addEventListener('click', onOrderActionClick);
$('orgOrdersList').addEventListener('click', onOrderActionClick);
$('orgOrderFilters').addEventListener('click', e => {
  const b = e.target.closest('[data-org-order-filter]');
  if (!b) return;
  NN.orgOrderFilter = b.dataset.orgOrderFilter;
  renderOrgOrders();
});

$('langSelect').onchange = e => {
  state.lang = e.target.value;
  persist();
  renderAll();
};

$('auditOverrides').addEventListener('click', e => {
  const appId = e.target.dataset.ovrApprove;
  const rejId = e.target.dataset.ovrReject;
  if (appId) {
    const it = state.items.find(x => String(x.id) === String(appId));
    if (it && it.overrideRequest) {
      it.corrections = [...(it.corrections || []), `Approved farmer override "${it.name}" → "${it.overrideRequest.proposedName}"`];
      it.name = it.overrideRequest.proposedName;
      it.stdStatus = 'Approved';
      it.overrideRequest = null;
      persist(); renderAll();
    }
  }
  if (rejId) {
    const it = state.items.find(x => String(x.id) === String(rejId));
    if (it) {
      it.overrideRequest = null;
      it.stdStatus = state.approved ? 'Approved' : 'Auto-Standardized';
      persist(); renderAll();
    }
  }
});

$('farmerStockList').addEventListener('click', e => {
  const id = e.target.dataset.stockId;
  const val = e.target.dataset.stockVal;
  if (id && val) {
    const it = state.items.find(x => String(x.id) === String(id));
    if (!it) return;
    if (serverOn() && stockOf(it)) setServerStock(id, { oos: val === 'Out of Stock' });
    else { it.stock = val; persist(); renderAll(); }
  }
  const totalId = e.target.dataset.stockTotal;
  if (totalId) {
    const raw = $('stockTotal-' + totalId).value.trim();
    const total = raw === '' ? null : Number(raw);
    if (total !== null && (!Number.isFinite(total) || total < 0)) { toast('Enter a valid quantity.', 'warn'); return; }
    setServerStock(totalId, { total });
  }
  const openId = e.target.dataset.ovrOpen;
  if (openId) {
    const box = $('ovrBox-' + openId);
    if (box) box.classList.toggle('hidden');
  }
  const subId = e.target.dataset.ovrSubmit;
  if (subId) {
    const inp = $('ovrInput-' + subId);
    const it = state.items.find(x => String(x.id) === String(subId));
    if (it && inp && inp.value.trim()) {
      it.overrideRequest = {
        proposedName: inp.value.trim(),
        farmerName: it.farmer,
        requestedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      it.stdStatus = 'Override Requested';
      persist(); renderAll();
    }
  }
});

/* PWA Service Worker & Install */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('installBtn').hidden = false; });
$('installBtn').onclick = async () => {
  if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('installBtn').hidden = true; }
};

window.addEventListener('hashchange', async () => {
  if (await tryLoadFromHash()) {
    persist();
    renderAll();
    refreshStock().then(renderAll);
  }
});

/* Startup: URL hash > local database > ./market-data.json > Demo */
(async function init() {
  await openLocalDb();
  setupApi();
  restoreSession();
  const fromHash = await tryLoadFromHash();
  if (!fromHash) {
    let loaded = false;
    try {
      let saved = NN.db ? NN.db.kvGet('state') : null;
      if (!saved) { // first run after upgrade: move the old localStorage copy into the local database
        const old = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (old) { delete old.orders; delete old.syncUrl; saved = old; if (NN.db) { NN.db.kvSet('state', old); localStorage.removeItem(STORAGE_KEY); } }
      }
      if (saved && Array.isArray(saved.items) && saved.items.length) {
        delete saved.orders; delete saved.syncUrl;
        state = { ...state, ...saved };
        $('rawInput').value = state.raw || '';
        loaded = true;
      }
    } catch {}

    if (!loaded && location.protocol.startsWith('http')) {
      try {
        const r = await fetch('./market-data.json');
        if (r.ok) {
          applyMinimalPayload(await r.json());
          loaded = true;
        }
      } catch {}
    }

    if (!loaded) {
      $('rawInput').value = DEMO_MESSAGE;
      const res = parseAnnouncement(DEMO_MESSAGE, false);
      state.farmers = res.farmers;
      state.items = res.items;
      state.corrections = res.corrections;
      state.gaps = res.gaps;
      state.role = 'organizer';
    }
  }
  state.orders = NN.db ? NN.db.loadOrders() : [];
  if (NN.db) NN.stock = NN.db.loadStock(marketKey());
  syncItemStatuses();
  $('marketName').value = state.market.name;
  $('marketDate').value = state.market.date;
  $('marketTime').value = state.market.time;
  $('marketPlace').value = state.market.place;
  $('marketCutoff').value = state.market.cutoff || '';
  renderAll();
  window.NN_READY = true;
  if (serverOn()) refreshAll(true);
})();

/* Read-only handle used by the automated tests. */
window.NNApp = { get state() { return state; }, NN, marketKey, orderStep };
