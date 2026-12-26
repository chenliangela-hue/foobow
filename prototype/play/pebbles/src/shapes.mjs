// The shapes of the stones, and how one comes to rest on another.
//
// Nothing here is a guess. A stone is lowered until it touches, and is then tilted until its weight can sink no further:
// that is where a real stone finds its balance. So whatever a visitor puts on whatever else, it lies as it would lie.
import { STONES, ROCK, noise } from './place.mjs';
const { sin, cos, abs, hypot, max, min, floor, ceil } = Math;
// a point on the stone, for a direction from its middle
export function surface({ r, e, wob, seed }, x, y, z) {
  const l = hypot(x, y, z); x /= l; y /= l; z /= l; const s = (abs(x) ** e + abs(y) ** e + abs(z) ** e) ** (-1 / e);
  const k = s * (1 + wob * (2 * noise(x * 1.35 + seed, y * 1.35 + 3, z * 1.35) - 1) * 1.6 + wob * .42 * (2 * noise(x * 3.3 + seed, y * 3.3, z * 3.3 + 9) - 1)); return [x * r[0] * k, y * r[1] * k, z * r[2] * k];
}
// six faces of a cube, blown up to a ball: even all over, no poles
export function mesh(stone, n) {
  const F = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]], pos = [], nor = [], idx = [];
  for (const [c, u, v] of F) { const base = pos.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = Math.tan((i / n * 2 - 1) * Math.PI / 4), b = Math.tan((j / n * 2 - 1) * Math.PI / 4), at = (a, b) => surface(stone, c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b), p = at(a, b), h = .02, p1 = at(a + h, b), p0 = at(a - h, b), q1 = at(a, b + h), q0 = at(a, b - h), s = p1.map((x, k) => x - p0[k]), t = q1.map((x, k) => x - q0[k]), m = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]], l = hypot(...m); pos.push(...p); nor.push(m[0] / l, m[1] / l, m[2] / l); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i; idx.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
}
// turned by yaw, then tilted: about x by a, about z by b
export const turned = (yaw, a, b) => { const c = cos(yaw), s = sin(yaw), ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b); return [cb * c, -sb, cb * s, ca * sb * c + sa * s, ca * cb, ca * sb * s - sa * c, sa * sb * c - ca * s, sa * cb, sa * sb * s + ca * c]; };
const plain = new Map(), cloud = i => { if (!plain.has(i)) plain.set(i, mesh(i < 0 ? ROCK : STONES[i], i < 0 ? 40 : 18)); return plain.get(i); };
// A small map of heights around the rock: what the next stone would come down upon.
const HALF = .80, N = 128, cell = 2 * HALF / (N - 1);
export function emptyGround() { return new Float32Array(N * N).fill(-9); }
export function heightOn(ground, x, z) { const u = (x + HALF) / cell, v = (z + HALF) / cell, i = floor(u), j = floor(v); if (i < 0 || j < 0 || i > N - 2 || j > N - 2) return -9; const f = u - i, g = v - j, k = j * N + i; const a = ground[k], b = ground[k + 1], c = ground[k + N], d = ground[k + N + 1]; if (min(a, b, c, d) < -8) return max(a, b, c, d); return (a * (1 - f) + b * f) * (1 - g) + (c * (1 - f) + d * f) * g; }
export function lay(ground, i, pose) {
  const { pos, idx } = cloud(i), R = turned(pose.yaw || 0, pose.a || 0, pose.b || 0), n = pos.length / 3, w = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2]; w[k * 3] = (R[0] * x + R[1] * y + R[2] * z + pose.x + HALF) / cell; w[k * 3 + 1] = R[3] * x + R[4] * y + R[5] * z + pose.y; w[k * 3 + 2] = (R[6] * x + R[7] * y + R[8] * z + pose.z + HALF) / cell; }
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, ax = w[a], az = w[a + 2], bx = w[b], bz = w[b + 2], cx = w[c], cz = w[c + 2], D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (abs(D) < 1e-9) continue;
    for (let j = max(0, ceil(min(az, bz, cz))); j <= min(N - 1, max(az, bz, cz)); j++) for (let q = max(0, ceil(min(ax, bx, cx))); q <= min(N - 1, max(ax, bx, cx)); q++) { const u = ((bx - q) * (cz - j) - (cx - q) * (bz - j)) / D, v = ((cx - q) * (az - j) - (ax - q) * (cz - j)) / D, s = 1 - u - v; if (u < -1e-6 || v < -1e-6 || s < -1e-6) continue; const y = u * w[a + 1] + v * w[b + 1] + s * w[c + 1], k = j * N + q; if (y > ground[k]) ground[k] = y; } }
  return ground;
}
// how high the middle of stone i stands when it touches, turned like this
export function touch(under, i, x, z, yaw, a, b) { const { pos } = cloud(i), R = turned(yaw, a, b); let y = -9; for (let k = 0; k < pos.length; k += 3) { const p = pos[k], q = pos[k + 1], s = pos[k + 2], low = R[3] * p + R[4] * q + R[5] * s; if (low > 0) continue; const h = under(x + R[0] * p + R[1] * q + R[2] * s, z + R[6] * p + R[7] * q + R[8] * s) - low; if (h > y) y = h; } return y; }
export function settle(under, i, x, z, yaw, most = .30) {
  let a = 0, b = 0, y = touch(under, i, x, z, yaw, 0, 0); for (let s = .08; s > .004; s *= .55) for (let again = 0; again < 5; again++) { let best = null; for (const [p, q] of [[s, 0], [-s, 0], [0, s], [0, -s], [s, s], [-s, -s], [s, -s], [-s, s]]) { const A = a + p, B = b + q; if (hypot(A, B) > most) continue; const h = touch(under, i, x, z, yaw, A, B); if (h < y - 1e-5) { y = h; best = [A, B]; } } if (!best) break; [a, b] = best; }
  return { x, y: y - .0025, z, yaw, a, b };
}
const ground0 = lay(emptyGround(), -1, { x: ROCK.at[0], y: ROCK.at[1], z: ROCK.at[2] });
export const rockTop = (x, z) => heightOn(ground0, x, z);
// where a pile keeps its next stone: never further out than it can carry
export const REACH = .42;
export function pile(ids, spots) {
  const ground = ground0.slice(), out = []; let under = null;
  ids.forEach((i, k) => { let [x, z] = spots[k]; const s = STONES[i], m = under ? min(STONES[under.i].r[0], STONES[under.i].r[2]) * REACH : .20, cx = under ? under.x : 0, cz = under ? under.z : 0, d = hypot(x - cx, z - cz); if (d > m) { x = cx + (x - cx) * m / d; z = cz + (z - cz) * m / d; } const l = hypot(x, z); if (l > .26) { x *= .26 / l; z *= .26 / l; } const pose = settle((p, q) => heightOn(ground, p, q), i, x, z, s.yaw); lay(ground, i, pose); out.push(pose); under = { i, ...pose }; });
  let top = { x: 0, y: -9, z: 0 }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (ground[j * N + i] > top.y) top = { x: i * cell - HALF, y: ground[j * N + i], z: j * cell - HALF }; return { poses: out, top };
}
