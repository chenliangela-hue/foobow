import test from 'node:test';
import assert from 'node:assert/strict';
const box = new Map(); globalThis.localStorage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) };
const { visits, removeVisit, forgetVisits, speak, language } = await import('../src/keep.mjs');
const koi = date => ({ place: 'lake', activity: 'release-fish', fish: 'kohaku', version: 1, date }), put = v => box.set('foobow.visits.v1', JSON.stringify(v)), kept = () => JSON.parse(box.get('foobow.visits.v1'));
test('removing one visit leaves every other record, even one this page cannot read', () => {
  const later = { place: 'moon', version: 9 }; put([koi('2026-12-20'), later, koi('2026-12-22')]);
  assert.equal(visits().length, 2); removeVisit(1); assert.deepEqual(kept(), [koi('2026-12-20'), later]);
  removeVisit(5); assert.deepEqual(kept(), [koi('2026-12-20'), later]);
});
test('a damaged album is shown as empty and is not overwritten', () => { box.set('foobow.visits.v1', '{"a":1}'); assert.deepEqual(visits(), []); removeVisit(0); assert.equal(box.get('foobow.visits.v1'), '{"a":1}'); });
test('clearing forgets everything', () => { put([koi('2026-12-20')]); forgetVisits(); assert.deepEqual(visits(), []); });
test('the language choice is the one the app already keeps', () => { speak('fr'); assert.equal(box.get('foobow.locale.v1'), 'fr'); assert.equal(language(), 'fr'); });
