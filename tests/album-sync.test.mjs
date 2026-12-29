// One album, several devices: nothing is lost, nothing removed comes back, and nobody sees the album of the person before them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { merge, afterLeaving, nameOfVisit } from '../prototype/app/album-sync.mjs';
const v = (activity, day, more) => ({ place:'quiet', activity, ...more, version:1, date:`2026-12-${day}` }), KNOWN = ['breath','wheel','pebbles','lantern'], known = r => KNOWN.includes(r.activity), names = rows => rows.map(nameOfVisit);
// a device and an account that answers like the real one
function account(mark = 'a') { const held = new Map(); return { mark, held, get person() { return { mark, visits:[...held.values()] }; }, take({ keep, drop }) { drop.forEach(d => held.delete(nameOfVisit(d))); keep.forEach(k => held.set(nameOfVisit(k), k)); return this.person; } }; }
function device(rows = []) { return { rows, note:null, sync(acc, { fails = false } = {}) { let m = merge({ here:this.rows, note:this.note, person:acc.person, known }); this.rows = m.rows; this.note = m.note; if (fails || !m.keep.length && !m.drop.length) return m; const again = merge({ here:this.rows, note:this.note, person:acc.take(m), known }); this.rows = again.rows; this.note = again.note; assert.deepEqual([again.keep, again.drop], [[], []], 'one round is enough'); return m; }, remove(name) { this.rows = this.rows.filter(r => nameOfVisit(r) !== name); } }; }

test('two devices come to the same album, newest first', () => {
  const acc = account(), phone = device([v('breath',20)]), desk = device([v('wheel',22), v('breath',20)]); phone.sync(acc); desk.sync(acc); phone.sync(acc);
  assert.deepEqual(names(phone.rows), ['wheel 2026-12-22','breath 2026-12-20']); assert.deepEqual(phone.rows, desk.rows); assert.equal(acc.held.size, 2);
});
test('what is removed on one device goes everywhere and does not come back', () => {
  const acc = account(), phone = device([v('breath',20), v('wheel',21)]), desk = device(); phone.sync(acc); desk.sync(acc); desk.remove('breath 2026-12-20'); desk.sync(acc); phone.sync(acc);
  assert.deepEqual(names(phone.rows), ['wheel 2026-12-21']); assert.deepEqual([...acc.held.keys()], ['wheel 2026-12-21']);
});
test('a lost connection loses nothing: the next time finishes the work', () => {
  const acc = account(), phone = device([v('breath',20)]); phone.sync(acc); phone.remove('breath 2026-12-20'); phone.rows.push(v('wheel',21)); phone.sync(acc, { fails:true }); phone.sync(acc, { fails:true }); assert.equal(acc.held.size, 1);
  assert.deepEqual(names(phone.rows), ['wheel 2026-12-21'], 'the removed one did not come back'); phone.sync(acc); assert.deepEqual([...acc.held.keys()], ['wheel 2026-12-21']);
});
test('the same visit done again after it was removed is kept', () => { const acc = account(), d = device([v('breath',20)]); d.sync(acc); d.remove('breath 2026-12-20'); d.sync(acc); d.rows.push(v('breath',20)); d.sync(acc); assert.equal(acc.held.size, 1); assert.equal(d.rows.length, 1); });
test('another person on the same browser gets nothing from the one before', () => {
  const ana = account('a'), ben = account('b'), d = device([v('breath',20)]); d.sync(ana); d.rows.push(v('pebbles',23)); ben.held.set('wheel 2026-12-21', v('wheel',21)); d.sync(ben);
  assert.deepEqual(names(d.rows), ['pebbles 2026-12-23','wheel 2026-12-21']); assert.ok(!ben.held.has('breath 2026-12-20')); assert.ok(ana.held.has('breath 2026-12-20'));
});
test('a kind of visit this page does not know stays safe in the account', () => { const acc = account(); acc.held.set('moon-tea 2026-12-24', v('moon-tea',24)); const d = device(); const m = d.sync(acc); d.sync(acc); assert.deepEqual([d.rows, m.drop, d.note.seen], [[], [], []]); assert.equal(acc.held.size, 1); });
test('signing out takes the album off this browser, but never what the account does not have', () => {
  const acc = account(), d = device([v('breath',20)]); d.sync(acc); d.rows.push(v('wheel',21)); assert.deepEqual(names(afterLeaving(d.rows, d.note)), ['wheel 2026-12-21']); assert.equal(afterLeaving([v('breath',20)], null).length, 1);
});
test('thousands of random mornings: both devices always agree in the end, and nothing kept is ever lost', () => {
  let seed = 7; const r = n => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 300; round++) {
    const acc = account(), two = [device(), device()], gone = new Set(), made = new Set();
    for (let i = 0; i < 24; i++) { const d = two[r(2)]; if (r(5) < 2) { const x = v(KNOWN[r(4)], 10 + r(9)), n = nameOfVisit(x); if (!made.has(n)) { made.add(n); d.rows = [x, ...d.rows]; } } else if (r(4) === 0 && d.rows.length) { const n = nameOfVisit(d.rows[r(d.rows.length)]); d.remove(n); gone.add(n); } else d.sync(acc, { fails:r(4) === 0 }); }
    for (let i = 0; i < 3; i++) two.forEach(d => d.sync(acc)); assert.deepEqual(names(two[0].rows).sort(), names(two[1].rows).sort()); assert.deepEqual(names(two[0].rows).sort(), [...acc.held.keys()].sort());
    for (const n of made) if (!gone.has(n)) assert.ok(acc.held.has(n), n);
  }
});
