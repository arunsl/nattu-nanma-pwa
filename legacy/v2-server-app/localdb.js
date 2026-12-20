/* Local SQLite (sql.js / WebAssembly) persisted to IndexedDB. Holds the organizer's working state, the
   signed-in session, cached stock and the user's orders, so the app works from the device and only talks
   to the server when it must. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NNLocalDB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const SCHEMA = `
    CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, market_date TEXT, customer_phone TEXT, farmer_phone TEXT,
      status TEXT, version INTEGER, updated_at INTEGER, json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS stock(market_date TEXT, item_id TEXT, json TEXT NOT NULL, PRIMARY KEY(market_date, item_id));
  `;
  const STORE = 'sqlite', KEY = 'db';

  function idbRequest(req) { return new Promise((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); }
  async function idbOpen(idb, name) {
    const req = idb.open(name, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    return idbRequest(req);
  }
  async function idbLoad(idb, name) {
    const d = await idbOpen(idb, name);
    try { return await idbRequest(d.transaction(STORE).objectStore(STORE).get(KEY)); } finally { d.close(); }
  }
  async function idbSave(idb, name, bytes) {
    const d = await idbOpen(idb, name);
    try {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(bytes, KEY);
      await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
    } finally { d.close(); }
  }

  class LocalDB {
    constructor(sql, db, idb, name) { this.SQL = sql; this.db = db; this.idb = idb; this.name = name; this._timer = null; this._saving = Promise.resolve(); }

    static async open({ initSqlJs, sqlConfig, idb, name = 'naattunanma', debounceMs = 250 }) {
      const SQL = await initSqlJs(sqlConfig || {});
      let bytes = null;
      if (idb) { try { bytes = await idbLoad(idb, name); } catch { bytes = null; } }
      let db;
      try { db = bytes ? new SQL.Database(bytes) : new SQL.Database(); db.exec('SELECT 1 FROM sqlite_master'); }
      catch { db = new SQL.Database(); } // corrupt snapshot: start clean rather than brick the app
      db.exec(SCHEMA);
      const l = new LocalDB(SQL, db, idb, name); l.debounceMs = debounceMs;
      return l;
    }

    _dirty() {
      if (!this.idb) return;
      clearTimeout(this._timer);
      this._timer = setTimeout(() => { this._timer = null; this.flush().catch(() => {}); }, this.debounceMs);
    }
    /** Write the database file to IndexedDB now. */
    flush() {
      clearTimeout(this._timer); this._timer = null;
      if (!this.idb) return Promise.resolve();
      const bytes = this.db.export();
      this._saving = this._saving.then(() => idbSave(this.idb, this.name, bytes));
      return this._saving;
    }
    close() { clearTimeout(this._timer); this.db.close(); }

    _run(sql, params) { this.db.run(sql, params); this._dirty(); }
    _all(sql, params) {
      const st = this.db.prepare(sql, params), out = [];
      while (st.step()) out.push(st.getAsObject());
      st.free(); return out;
    }

    kvGet(k, dflt = null) {
      const r = this._all('SELECT v FROM kv WHERE k=?', [k]);
      if (!r.length) return dflt;
      try { return JSON.parse(r[0].v); } catch { return dflt; }
    }
    kvSet(k, v) { if (v === undefined || v === null) this.kvDelete(k); else this._run('INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)', [k, JSON.stringify(v)]); }
    kvDelete(k) { this._run('DELETE FROM kv WHERE k=?', [k]); }

    upsertOrders(list) {
      this.db.exec('BEGIN');
      try {
        for (const o of list) {
          this.db.run('INSERT OR REPLACE INTO orders(id,market_date,customer_phone,farmer_phone,status,version,updated_at,json) VALUES(?,?,?,?,?,?,?,?)',
            [o.id, o.marketDate, o.customerPhone, o.farmerPhone, o.status, o.version, o.updatedAt, JSON.stringify(o)]);
        }
        this.db.exec('COMMIT');
      } catch (e) { this.db.exec('ROLLBACK'); throw e; }
      this._dirty();
    }
    loadOrders() { return this._all('SELECT json FROM orders ORDER BY updated_at DESC, id').map(r => JSON.parse(r.json)); }
    clearOrders() { this._run('DELETE FROM orders'); }

    saveStock(date, map) {
      this.db.exec('BEGIN');
      try {
        for (const [id, s] of Object.entries(map)) this.db.run('INSERT OR REPLACE INTO stock(market_date,item_id,json) VALUES(?,?,?)', [date, String(id), JSON.stringify(s)]);
        this.db.exec('COMMIT');
      } catch (e) { this.db.exec('ROLLBACK'); throw e; }
      this._dirty();
    }
    replaceStock(date, map) { this.db.run('DELETE FROM stock WHERE market_date=?', [date]); this.saveStock(date, map); }
    loadStock(date) { return Object.fromEntries(this._all('SELECT item_id,json FROM stock WHERE market_date=?', [date]).map(r => [r.item_id, JSON.parse(r.json)])); }
  }
  return { LocalDB };
});
