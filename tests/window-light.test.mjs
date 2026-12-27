// The table in which a weak device keeps the light of the windows of Tanhualin.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { TABLE, SPILL, changed } from '../prototype/play/street/src/engine/spill.mjs'; import { BEND, middle, HOUSES, DOORWAYS } from '../prototype/play/street/src/place.mjs';
const number = v => `(${v.toFixed(4)})`;

test('the table is filled again when a window changes, and not for a change nobody sees', () => {
  assert.equal(changed(null, [0, 1]), true); assert.equal(changed([0, .5], [0, .5]), false); assert.equal(changed([0, .5], [0, .505]), false); assert.equal(changed([0, .5], [0, .53]), true);
  assert.equal(changed([0, .995], [0, 1]), true, 'the last step to full light is never left out'); assert.equal(changed([.005, 1], [0, 1]), true, 'nor the last step to dark');
});
test('small steps add up: the light never stays behind by more than one of them', () => { let was = null, worst = 0; for (let i = 0; i <= 400; i++) { const now = [i / 400]; if (changed(was, now)) was = now; worst = Math.max(worst, Math.abs(now[0] - was[0])); } assert.ok(worst < .02 + 1e-9, String(worst)); assert.equal(was[0], 1); });
test('every slice has a place in the table, and the table fits every device', () => { assert.ok(TABLE.columns * TABLE.rows >= TABLE.along); assert.ok(TABLE.across * TABLE.columns <= 2048 && TABLE.up * TABLE.rows <= 2048); });
test('the table covers the whole lane, its doors and its flowers', () => {
  for (const [, from, to] of HOUSES) assert.ok(from >= TABLE.from && to <= TABLE.to); for (const d of DOORWAYS) for (const p of [d.at, d.lamp, d.flower]) { assert.ok(Math.abs(p[0] - middle(-p[2])) < TABLE.half); assert.ok(p[1] < TABLE.tall); }
});
test('the table bends with the lane', () => { for (const v of [BEND.by, BEND.from, BEND.over]) assert.ok(SPILL.includes(number(v)), String(v)); assert.equal(middle(BEND.from), 0 * BEND.by); assert.equal(middle(BEND.from + BEND.over), BEND.by); });
test('the finer levels still add up every window for every dot', () => { const light = readFileSync(new URL('../prototype/play/street/src/engine/light.mjs', import.meta.url), 'utf8'); assert.match(light, /if\(uLite>\.5\)\{ vec4 k=spillAt\(w\);/); assert.match(light, /else for\(int i=0;i<\$\{GLOWS\};i\+\+\)/); });
