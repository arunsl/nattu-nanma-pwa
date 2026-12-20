const test = require('node:test');
const assert = require('node:assert/strict');
const initSqlJs = require('sql.js');
const { IDBFactory } = require('fake-indexeddb');
const { LocalDB } = require('../localdb.js');

const open = (idb, extra = {}) => LocalDB.open({ initSqlJs, idb, debounceMs: 5, ...extra });
const order = (id, over = {}) => ({ id, marketDate: '2026-12-13', customerPhone: '919847000001', farmerPhone: '919961440644', status: 'Placed', version: 1, updatedAt: 1000, items: [], ...over });

test('kv store round-trips JSON and supports defaults and delete', async () => {
  const db = await open(null);
  assert.equal(db.kvGet('x'), null);
  assert.equal(db.kvGet('x', 7), 7);
  db.kvSet('x', { a: [1, 2, { b: 'മലയാളം' }] });
  assert.deepEqual(db.kvGet('x'), { a: [1, 2, { b: 'മലയാളം' }] });
  db.kvSet('x', 5); assert.equal(db.kvGet('x'), 5);
  db.kvSet('x', null); assert.equal(db.kvGet('x'), null);
  db.kvSet('y', 1); db.kvDelete('y'); assert.equal(db.kvGet('y'), null);
});

test('orders: upsert replaces by id, newest first, clear removes all', async () => {
  const db = await open(null);
  db.upsertOrders([order('A', { updatedAt: 1 }), order('B', { updatedAt: 3 }), order('C', { updatedAt: 2 })]);
  assert.deepEqual(db.loadOrders().map(o => o.id), ['B', 'C', 'A']);
  db.upsertOrders([order('A', { updatedAt: 9, status: 'Accepted', version: 2 })]);
  const l = db.loadOrders();
  assert.equal(l.length, 3); assert.equal(l[0].id, 'A'); assert.equal(l[0].status, 'Accepted');
  db.clearOrders(); assert.deepEqual(db.loadOrders(), []);
});

test('stock: save merges per item, replace drops stale rows, markets are separate', async () => {
  const db = await open(null);
  db.saveStock('d1', { 1: { available: 5 }, 2: { available: 3 } });
  db.saveStock('d1', { 2: { available: 1 } });
  db.saveStock('d2', { 1: { available: 99 } });
  assert.deepEqual(db.loadStock('d1'), { 1: { available: 5 }, 2: { available: 1 } });
  db.replaceStock('d1', { 3: { available: 7 } });
  assert.deepEqual(db.loadStock('d1'), { 3: { available: 7 } });
  assert.deepEqual(db.loadStock('d2'), { 1: { available: 99 } });
});

test('data survives a restart through IndexedDB', async () => {
  const idb = new IDBFactory();
  const a = await open(idb);
  a.kvSet('session', { token: 't' }); a.upsertOrders([order('A')]); a.saveStock('d', { 1: { available: 2 } });
  await a.flush(); a.close();
  const b = await open(idb);
  assert.deepEqual(b.kvGet('session'), { token: 't' });
  assert.equal(b.loadOrders()[0].id, 'A');
  assert.deepEqual(b.loadStock('d'), { 1: { available: 2 } });
});

test('writes are saved automatically after the debounce delay', async () => {
  const idb = new IDBFactory();
  const a = await open(idb); a.kvSet('k', 'v');
  await new Promise(r => setTimeout(r, 80));
  const b = await open(idb);
  assert.equal(b.kvGet('k'), 'v');
});

test('different database names are isolated', async () => {
  const idb = new IDBFactory();
  const a = await open(idb, { name: 'one' }); a.kvSet('k', 1); await a.flush();
  const b = await open(idb, { name: 'two' });
  assert.equal(b.kvGet('k'), null);
});

test('a corrupt saved database is replaced rather than crashing the app', async () => {
  const idb = new IDBFactory();
  const req = idb.open('naattunanma', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('sqlite');
  await new Promise(r => { req.onsuccess = () => { const tx = req.result.transaction('sqlite', 'readwrite'); tx.objectStore('sqlite').put(new Uint8Array([1, 2, 3, 4, 5]), 'db'); tx.oncomplete = r; }; });
  const db = await open(idb);
  assert.equal(db.kvGet('anything'), null);
  db.kvSet('ok', 1); assert.equal(db.kvGet('ok'), 1);
});

test('works without IndexedDB (in-memory only)', async () => {
  const db = await open(null);
  db.kvSet('a', 1); await db.flush(); assert.equal(db.kvGet('a'), 1);
});
