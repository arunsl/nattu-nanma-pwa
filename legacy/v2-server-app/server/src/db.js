const { DatabaseSync } = require('node:sqlite');

const MIGRATIONS = [`
CREATE TABLE users(phone TEXT PRIMARY KEY, name TEXT, created_at INTEGER NOT NULL, last_login INTEGER);
CREATE TABLE auth_sessions(
  id TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE, poll_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, ip TEXT,
  phone TEXT, verified_at INTEGER, token_issued_at INTEGER);
CREATE TABLE markets(date TEXT PRIMARY KEY, name TEXT, time TEXT, place TEXT, published_by TEXT, published_at INTEGER, cutoff_at INTEGER);
CREATE TABLE market_farmers(market_date TEXT NOT NULL, phone TEXT NOT NULL, name TEXT, takes_preorders INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(market_date, phone));
CREATE TABLE stock(
  market_date TEXT NOT NULL, item_id TEXT NOT NULL, farmer_phone TEXT NOT NULL, name TEXT, unit TEXT, price REAL,
  total REAL, reserved REAL NOT NULL DEFAULT 0, oos INTEGER NOT NULL DEFAULT 0, updated_at INTEGER,
  PRIMARY KEY(market_date, item_id));
CREATE TABLE orders(
  id TEXT PRIMARY KEY, market_date TEXT NOT NULL, customer_phone TEXT NOT NULL, customer_name TEXT,
  farmer_phone TEXT NOT NULL, farmer_name TEXT, status TEXT NOT NULL, note TEXT, client_ref TEXT,
  version INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
  UNIQUE(customer_phone, client_ref, farmer_phone));
CREATE TABLE order_items(
  order_id TEXT NOT NULL, item_id TEXT NOT NULL, name TEXT, unit TEXT, price REAL,
  qty_requested REAL NOT NULL, qty REAL NOT NULL, PRIMARY KEY(order_id, item_id));
CREATE TABLE order_events(id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL, at INTEGER NOT NULL, actor TEXT, role TEXT, action TEXT, detail TEXT);
CREATE INDEX idx_orders_customer ON orders(customer_phone, updated_at);
CREATE INDEX idx_orders_farmer ON orders(farmer_phone, updated_at);
`, `
CREATE TABLE user_roles(phone TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('farmer','organizer','admin')), granted_by TEXT, granted_at INTEGER NOT NULL, PRIMARY KEY(phone, role));
`];

function openDb(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  if (path !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');
  let v = db.prepare('PRAGMA user_version').get().user_version;
  for (; v < MIGRATIONS.length; v++) {
    db.exec('BEGIN');
    try { db.exec(MIGRATIONS[v]); db.exec(`PRAGMA user_version = ${v + 1}`); db.exec('COMMIT'); }
    catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  return db;
}

/** Run fn inside an immediate transaction (serialises writers; safe against double-booking). */
function tx(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; }
}

module.exports = { openDb, tx };
