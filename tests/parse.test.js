/* The parsing engine: the WhatsApp list in, a catalogue out. Run: npm test */
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../parse.js');

test('the demo message becomes farmers and items', () => {
  const r = P.parseAnnouncement(P.DEMO_MESSAGE, false);
  assert.ok(r.farmers.length >= 5, 'farmers found');
  assert.ok(r.items.length >= 30, 'items found');
  assert.equal(r.header.date, '06-12-2026');
  assert.match(r.header.place, /Kakkanad/);
  r.items.forEach(it => {
    assert.ok(it.name && it.farmer, 'every item has a name and a farmer');
    assert.ok(r.farmers.some(f => f.name === it.farmer), 'the farmer exists: ' + it.farmer);
  });
});

test('Malayalam item names are standardised, not lost', () => {
  const r = P.parseAnnouncement(P.DEMO_MESSAGE, false);
  const muringa = r.items.find(i => /Drumstick/i.test(i.name));
  assert.ok(muringa, 'drumstick leaves are recognised');
  assert.ok(muringa.rawName.length > 0, 'the original text is kept for the organizer to check');
});

test('a phone number written in the list is picked up for its farmer', () => {
  const r = P.parseAnnouncement(P.DEMO_MESSAGE, false);
  const withPhone = r.farmers.filter(f => /^\d{10}$/.test(f.phone));
  assert.ok(withPhone.length >= 3, 'at least three farmers have a number');
});

test('grams and millilitres move in 50s, everything else in 1s', () => {
  assert.equal(P.orderStep({ unit: 'g' }), 50);
  assert.equal(P.orderStep({ unit: 'ml' }), 50);
  assert.equal(P.orderStep({ unit: 'kg' }), 1);
  assert.equal(P.orderStep({ unit: 'bunch' }), 1);
});
