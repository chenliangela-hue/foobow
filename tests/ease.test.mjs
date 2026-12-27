// What weak devices may leave out, and the promise that strong ones leave out nothing.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { createTurns, depthFirst, easier, sized, thinner } from '../prototype/play/ease.mjs';
const drawn = ask => [0, 1].map(ask);

test('at the finer levels everything is drawn in every picture', () => { const t = createTurns(); for (let i = 0; i < 6; i++) assert.deepEqual(drawn(t.next(false, .016, [0, 0])), [true, true]); });
test('on a weak device shadows and reflections take turns, and none is ever left out twice', () => {
  const t = createTurns(); assert.deepEqual(drawn(t.next(true, .03, [0])), [true, true], 'the first picture has everything'); const rows = Array.from({ length: 6 }, () => drawn(t.next(true, .03, [0])));
  for (const [i, r] of rows.entries()) { assert.equal(r.filter(Boolean).length, 1); if (i) assert.notDeepEqual(r, rows[i - 1]); }
});
test('after a jump, a new size or while time stands still everything is drawn', () => {
  const t = createTurns(); t.next(true, .03, [0, 0]); assert.deepEqual(drawn(t.next(true, .03, [0, .5])), [true, true]); assert.deepEqual(drawn(t.next(true, 0, [0, .5])), [true, true]); assert.equal(drawn(t.next(true, .03, [0, .51])).filter(Boolean).length, 1);
  t.fresh(); assert.deepEqual(drawn(t.next(true, .03, [0, .51])), [true, true]); assert.deepEqual(drawn(t.next(true, .03, [0, NaN])), [true, true]);
});
test('the simpler shape is built only when it is needed, once, and the fine one comes back', () => {
  let built = 0; const fine = {}, plain = {}, m = easier({ geometry: fine, twin: { geometry: fine } }, () => { built++; return plain; }); m.ease(false); assert.equal(built, 0); assert.equal(m.geometry, fine);
  m.ease(true); m.ease(true); assert.equal(built, 1); assert.equal(m.geometry, plain); assert.equal(m.twin.geometry, plain); m.ease(false); assert.equal(m.geometry, fine); assert.equal(m.twin.geometry, fine);
});
test('triangles without size are dropped and all others stay as they were', () => { assert.deepEqual(sized([0, 0, 0, 1, 0, 0, 0, 1, 0, 2, 0, 0], [0, 1, 2, 0, 1, 1, 0, 1, 3, 2, 1, 3]), [0, 1, 2, 2, 1, 3]); });

test('a crowd from a simpler shape keeps its places and its number', () => {
  class G { constructor() { this.attributes = {}; this.index = null; this.instanceCount = Infinity; } setAttribute(k, v) { this.attributes[k] = v; return this; } }
  const fine = new G(), seat = {}, fineShape = {}, plainShape = {}, index = {}; fine.setAttribute('position', fineShape).setAttribute('aSeat', seat); fine.instanceCount = 7;
  const mesh = thinner({ geometry: fine, twin: { geometry: fine } }, () => ({ index, attributes: { position: plainShape } })); mesh.ease(true); const g = mesh.geometry;
  assert.notEqual(g, fine); assert.equal(mesh.twin.geometry, g); assert.equal(g.index, index); assert.equal(g.attributes.position, plainShape); assert.equal(g.attributes.aSeat, seat); assert.equal(g.instanceCount, 7);
  g.instanceCount = 3; assert.equal(fine.instanceCount, 3); fine.instanceCount = 5; assert.equal(g.instanceCount, 5); mesh.ease(false); assert.equal(mesh.geometry, fine);
});
test('laying the depth down first copies the shape and the places of a thing, never its colours', () => {
  class Mesh { constructor(geometry, material) { Object.assign(this, { geometry, material }); } } class Material { constructor(o) { Object.assign(this, o); } }
  const uniforms = {}, m = new Mesh({ a: 1 }, new Material({ vertexShader: 'V', fragmentShader: 'F', uniforms, side: 2 })), d = depthFirst(m);
  assert.equal(d.material.vertexShader, 'V'); assert.notEqual(d.material.fragmentShader, 'F'); assert.equal(d.material.uniforms, uniforms); assert.equal(d.material.side, 2); assert.equal(d.material.colorWrite, false);
  assert.ok(d.renderOrder < 0, 'it comes before everything else'); assert.equal(d.frustumCulled, false); assert.equal(d.visible, false, 'the finer levels never draw it'); assert.ok(d.material.polygonOffsetFactor > 0 && d.material.polygonOffset, 'it lies a little behind the thing itself'); const g = {}; m.geometry = g; assert.equal(d.geometry, g);
});
