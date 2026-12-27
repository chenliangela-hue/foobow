// What a weak device may leave out without anybody missing it. Nothing in here runs at the finer levels.

// Shadows and reflections change little from one picture to the next, so on a weak device they take turns: each is drawn
// every second time. After a jump (another size, another level, a skipped passage) or while time stands still all are drawn.
export function createTurns(count = 2, jump = .03) {
  let turn = 0, fresh = true, was = [];
  return {
    fresh() { fresh = true; },
    // now: whatever the picture depends on, the eye first of all. Returns a question: is it the turn of number k?
    next(lite, dt, now = []) {
      const all = fresh || !lite || !(dt > 0) || now.length !== was.length || now.some((v, i) => !(Math.abs(v - was[i]) <= jump)), mine = turn;
      fresh = false; was = [...now]; turn = (turn + 1) % count; return k => all || k % count === mine;
    }
  };
}

// The same thing from fewer triangles: more than one triangle to a pixel only costs time. Built when it is first needed.
export function easier(mesh, simple) {
  const fine = mesh.geometry; let plain;
  mesh.ease = lite => { const g = lite ? plain ??= simple() : fine; mesh.geometry = g; if (mesh.twin) mesh.twin.geometry = g; };
  return mesh;
}

// The same for a crowd: every one of them from a simpler shape, each still in its place. The two share places and number.
export function thinner(mesh, simple) {
  const fine = mesh.geometry;
  return easier(mesh, () => {
    const g = new fine.constructor(), base = simple(); g.index = base.index;
    for (const k in fine.attributes) g.setAttribute(k, base.attributes[k] ?? fine.attributes[k]);
    return Object.defineProperty(g, 'instanceCount', { get: () => fine.instanceCount, set: n => { fine.instanceCount = n; } });
  });
}

// The triangles of a shape without those that have no size, for example where the corners of a leaf fall together at its tip.
export function sized(position, index, least = 1e-6) {
  const keep = [], at = i => [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]];
  for (let k = 0; k < index.length; k += 3) {
    const a = at(index[k]), b = at(index[k + 1]).map((v, i) => v - a[i]), c = at(index[k + 2]).map((v, i) => v - a[i]);
    if (Math.hypot(b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]) > least) keep.push(index[k], index[k + 1], index[k + 2]);
  }
  return keep;
}

// Only how near a thing stands, laid down before anything is painted: what it hides is then never worked out. Starts unseen;
// the scene shows it on a weak device. It lies a hair behind the thing itself, so that the thing is painted over it.
export function depthFirst(mesh) {
  const { vertexShader, uniforms, side } = mesh.material;
  const ahead = new mesh.constructor(mesh.geometry, new mesh.material.constructor({ vertexShader, uniforms, side, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
  Object.defineProperty(ahead, 'geometry', { get: () => mesh.geometry, set() {} });
  return Object.assign(ahead, { frustumCulled: false, renderOrder: -5, visible: false });
}
