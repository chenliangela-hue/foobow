import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, address, above, heading } from '../src/route.mjs';
import { SITE, shown } from '../src/site.mjs';

test('nothing in the address opens Home', () => assert.deepEqual(parse(''), { view: 'today', page: null, item: null, plan: false }));
test('each destination opens on its first useful page', () => {
  assert.equal(parse('?view=wishes').page, 'bless'); assert.equal(parse('?view=community').page, 'stories'); assert.equal(parse('?view=profile').page, 'album');
});
test('every address survives a round trip', () => {
  for (const plan of [false, true]) for (const d of SITE) for (const p of shown(d.pages, plan)) {
    const a = address({ view: d.id, page: p.id, plan }), r = parse(a); assert.equal(r.view, d.id); assert.equal(r.page, p.id, a); assert.equal(r.plan, plan);
    for (const sub of shown(p.pages || [], plan)) if (sub.kind === 'slot') assert.equal(parse(address({ view: d.id, page: p.id, item: sub.id, plan })).item, sub.id);
  }
});
test('addresses the app already uses still work', () => {
  assert.equal(parse('?view=map&place=lake').page, 'lake');
  assert.equal(parse('?view=map&layout=list').list, true);
  for (const old of ['water', 'rituals', 'deeds']) assert.equal(parse('?view=' + old).view, 'map');
  assert.equal(parse('?view=blessings').view, 'wishes');
  assert.equal(parse('?view=deeds&deed=release-fish').page, 'lake');
});
test('an unknown or unfinished page falls back to the nearest real one', () => {
  assert.equal(parse('?view=nowhere').view, 'today');
  assert.equal(parse('?view=wishes&page=nothing').page, 'bless');
  assert.equal(parse('?view=wishes&page=muyu').page, 'bless');
  assert.equal(parse('?view=wishes&page=muyu&plan').page, 'muyu');
  assert.equal(parse('?view=map&place=lake&deed=lotus').item, null);
  assert.equal(parse('?view=community&item=<script>').item, null);
});
test('a filter that hides the chosen place is dropped', () => assert.equal(parse('?view=map&place=lake&setting=hill').setting, null));
test('back goes one step up and keeps the plan view', () => {
  const r = parse('?view=community&item=bench&plan'); assert.equal(address(above(r)), '?view=community&page=stories&plan'); assert.equal(above(above(r)), null);
});
test('the landscape travels in menu order', () => {
  assert.equal(heading(parse(''), parse('?view=wishes')), 1); assert.equal(heading(parse('?view=profile'), parse('?view=map')), -1); assert.equal(heading(parse('?view=map'), parse('?view=map&place=hill')), 0);
});
