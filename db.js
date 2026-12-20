/* Local SQLite in the browser (sql.js) persisted to IndexedDB.
   Everything the market needs lives on the device: no server, no account, no network. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NNDB = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const SCHEMA = `
    CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS people(phone TEXT PRIMARY KEY, name TEXT, role TEXT NOT NULL, code TEXT, updated_at INTEGER);
    CREATE TABLE IF NOT EXISTS market(date TEXT PRIMARY KEY, name TEXT, time TEXT, place TEXT, approved INTEGER, approved_at TEXT);
    CREATE TABLE IF NOT EXISTS farmers(name TEXT PRIMARY KEY, phone TEXT, status TEXT, updated_at INTEGER);
    CREATE TABLE IF NOT EXISTS items(id TEXT PRIMARY KEY, farmer TEXT, name TEXT, raw_name TEXT, qty TEXT, unit TEXT,
      price TEXT, category TEXT, status TEXT, stock TEXT, corrections TEXT, seq INTEGER);
    CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, market_date TEXT, customer_phone TEXT, customer_name TEXT,
      farmer_phone TEXT, farmer_name TEXT, status TEXT, note TEXT, created_at INTEGER, updated_at INTEGER, json TEXT);
  `;
  const STORE = 'sqlite', KEY = 'db';

  const idbReq = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  async function idbOpen(idb, name) { const r = idb.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); return idbReq(r); }
  async function idbLoad(idb, name) { const d = await idbOpen(idb, name); try { return await idbReq(d.transaction(STORE).objectStore(STORE).get(KEY)); } finally { d.close(); } }
  async function idbSave(idb, name, bytes) {
    const d = await idbOpen(idb, name);
    try {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(bytes, KEY);
      await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
    } finally { d.close(); }
  }

  class DB {
    constructor(SQL, db, idb, name) { this.SQL = SQL; this.db = db; this.idb = idb; this.name = name; this._t = null; this._saving = Promise.resolve(); this._dirtyMs = 250; }

    static async open({ initSqlJs, sqlConfig, idb, name = 'naattunanma3' }) {
      const SQL = await initSqlJs(sqlConfig || {});
      let bytes = null;
      if (idb) { try { bytes = await idbLoad(idb, name); } catch { bytes = null; } }
      let db;
      try { db = bytes ? new SQL.Database(bytes) : new SQL.Database(); db.exec('SELECT 1 FROM sqlite_master'); }
      catch { db = new SQL.Database(); }             // corrupt snapshot: start clean instead of bricking the app
      db.exec(SCHEMA);
      return new DB(SQL, db, idb, name);
    }

    _touch() {
      if (!this.idb) return;
      clearTimeout(this._t);
      this._t = setTimeout(() => { this._t = null; this.flush().catch(() => {}); }, this._dirtyMs);
    }
    flush() {
      clearTimeout(this._t); this._t = null;
      if (!this.idb) return Promise.resolve();
      const bytes = this.db.export();
      this._saving = this._saving.then(() => idbSave(this.idb, this.name, bytes));
      return this._saving;
    }
    run(sql, params = []) { this.db.run(sql, params); this._touch(); }
    all(sql, params = []) {
      const st = this.db.prepare(sql); const out = [];
      if (params && params.length) st.bind(params);
      while (st.step()) out.push(st.getAsObject());
      st.free(); return out;
    }
    one(sql, params = []) { return this.all(sql, params)[0] || null; }
    tx(fn) {
      this.db.exec('BEGIN');
      try { const r = fn(); this.db.exec('COMMIT'); this._touch(); return r; }
      catch (e) { try { this.db.exec('ROLLBACK'); } catch {} throw e; }
    }
    /* kv */
    get(k, dflt = null) { const r = this.one('SELECT v FROM kv WHERE k=?', [k]); if (!r) return dflt; try { return JSON.parse(r.v); } catch { return dflt; } }
    set(k, v) { if (v === undefined || v === null) this.run('DELETE FROM kv WHERE k=?', [k]); else this.run('INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)', [k, JSON.stringify(v)]); }
    del(k) { this.run('DELETE FROM kv WHERE k=?', [k]); }
  }

  return { DB };
});
