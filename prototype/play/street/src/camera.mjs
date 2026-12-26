// One camera for the whole visit. Visit state in, pose out. The first door and the end follow the approved film; the other doors are framed by rule, so that every screen shape gets its door.
import { lengthOf } from './visit.mjs'; import { beside, doorway, middle } from './place.mjs'; import { rise } from './act.mjs';
const { min, max, abs, exp, sin, tan, atan, atan2, hypot, PI } = Math, RAD = PI / 180, clamp = t => max(0, min(1, t)), mix = (a, b, t) => a + (b - a) * t, ease = u => rise(0, 1, u);
// sets off and stops softly, and walks at one pace in between
const pace = (u, k = .16) => { u = clamp(u); const top = 1 / (1 - k); return u < k ? top * u * u / (2 * k) : u > 1 - k ? 1 - top * (1 - u) ** 2 / (2 * k) : top * (u - k / 2); };
const K = ['x', 'y', 'z', 'pitch', 'yaw', 'fov', 'focus', 'blur', 'expose', 'near'], blend = (a, b, t) => Object.fromEntries(K.map(k => [k, mix(a[k], b[k], t)]));
export const tallness = aspect => clamp((1.3 - aspect) / .6);

// ---- the film: time, x, y, z, pitch, yaw, fov, focus, blur, expose
const WIDE = [[0, -.72, 1.50, 6.5, 5, -4.5, 44, 6.6, .10, 2.05], [6, -.85, 1.50, 6.0, 5, -4, 44, 6.6, .10, 2.0], [11, -.80, 1.46, 3.0, 4, -24, 46, 4.6, .13, 1.75], [15, -.72, 1.34, 1.6, 3, -39, 46, 3.4, .18, 1.4], [18.5, .30, .86, .30, -1, -24, 43, 1.95, .34, 1.35], [22, .53, .66, -.20, 2, -17, 42, 1.50, .42, 1.3], [30, .56, .62, -.35, 3, -14, 42, 1.34, .42, 1.25], [37, -1.05, 1.42, 1.55, 1.5, -41, 48, 3.5, .20, 1.3], [48, -.35, 1.75, 3.9, 5, 3, 48, 9, .10, 1.35], [58, -.42, 1.70, 3.0, 5, 3, 48, 9, .10, 1.35], [66, -.9, 1.62, .6, 5.5, 9, 48, 9, .10, 1.35], [76, -.95, 1.60, .1, 5.5, 9.5, 48, 9, .10, 1.35]];
const TALL = { 0: { x: -.80, yaw: -1, fov: 60 }, 6: { x: -.9, yaw: -1, fov: 60 }, 11: { x: -.75, yaw: -14, z: 4.4, fov: 60 }, 15: { x: -.62, z: 3.0, yaw: -23, pitch: 3, fov: 60 }, 18.5: { x: .45, yaw: -26, pitch: -1, fov: 57 }, 22: { x: .66, y: .70, yaw: -23, pitch: 1, fov: 56 }, 30: { x: .72, y: .67, z: -.32, yaw: -21, pitch: 0, fov: 56 }, 37: { x: -.9, z: 2.0, yaw: -40, pitch: -13, fov: 66 }, 48: { x: -.35, fov: 62 }, 58: { x: -.42, fov: 62 }, 66: { x: -.95, fov: 62, pitch: -9 }, 76: { x: -1.0, fov: 62, pitch: -9 } };
const keys = tall => WIDE.map(k => { const o = Object.fromEntries(K.slice(0, 9).map((n, i) => [n, k[i + 1]])), p = { t: k[0], near: .7, ...o, ...(tall ? TALL[k[0]] : {}) }; p.pitch *= RAD; p.yaw *= RAD; return p; }), FILM = [keys(false), keys(true)];
// a curve that passes every place without a jolt
function along(at, t) {
  const i = max(0, min(at.length - 2, at.findLastIndex(k => k.t <= t))), a = at[max(0, i - 1)], b = at[i], c = at[i + 1], d = at[min(at.length - 1, i + 2)], h = c.t - b.t, u = clamp((t - b.t) / h), pose = {};
  for (const n of K) { const m0 = (c[n] - a[n]) / max(c.t - a.t, 1e-3) * h * ((c[n] - b[n]) * (b[n] - a[n]) > 0 ? 1 : 0), m1 = (d[n] - b[n]) / max(d.t - b.t, 1e-3) * h * ((d[n] - c[n]) * (c[n] - b[n]) > 0 ? 1 : 0), u2 = u * u, u3 = u2 * u; pose[n] = (2 * u3 - 3 * u2 + 1) * b[n] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[n] + (u3 - u2) * m1; } return pose;
}
const film = (t, a) => { const k = tallness(a); return k <= 0 ? along(FILM[0], t) : k >= 1 ? along(FILM[1], t) : blend(along(FILM[0], t), along(FILM[1], t), k); };

// ---- the other doors: stand here, and turn until the target is at that place in the picture (-1..1)
const facing = d => d.face ?? [d.at[0], 1.62, d.at[2]], stand = (s, out, y) => { const [x, z] = beside(s, 1, out); return [x, y, z]; };
function aim(eye, to, [nx, ny], fov, aspect, look) { const T = tan(fov * RAD / 2), dx = to[0] - eye[0], dy = to[1] - eye[1], dz = to[2] - eye[2], far = hypot(dx, dz); return { x: eye[0], y: eye[1], z: eye[2], yaw: atan2(-dx, -dz) + atan(nx * T * aspect), pitch: atan2(dy, far) - atan(ny * T), fov, focus: hypot(far, dy), near: .7, ...look }; }
export const SHOTS = {
  door(i, a) { if (!i) return film(15, a); const d = doorway(i), k = tallness(a), f = facing(d); return aim(stand(-f[2] - mix(3.0, 3.6, k), -d.side * mix(.95, .7, k), 1.40), f, [mix(.10, 0, k), mix(-.02, .04, k)], mix(47, 60, k), a, { blur: .18, expose: 1.4 }); },
  flower(i, a) { const d = doorway(i), [x, y, z] = d.flower, k = tallness(a); return aim([x - d.side * mix(.72, .62, k), .74, z + mix(1.12, 1.2, k)], [x, y + .12, z], [mix(.30, .04, k), mix(-.08, .02, k)], mix(42, 56, k), a, { blur: .42, expose: 1.28 }); },
  choose(i, a) { if (!i) return film(37, a); const d = doorway(i), k = tallness(a), f = facing(d); return aim(stand(-f[2] - mix(2.7, 3.2, k), -d.side * mix(1.05, .8, k), 1.42), f, [mix(.42, .02, k), mix(0, .46, k)], mix(48, 64, k), a, { blur: .20, expose: 1.3 }); }
};
const at = (v, i, a) => SHOTS[v.lit[i] ? 'choose' : 'door'](i, a);
// From one place to another through the middle of the lane, looking where one walks. Going back one walks backwards, and sees more of the lane at every step.
function way(A, B, u) {
  const e = ease(u), p = blend(A, B, e), sA = -A.z, sB = -B.z, s = mix(sA, sB, e), far = clamp(abs(sB - sA) / 3), ahead = atan2(middle(s) - middle(s + 3), 3) * .9, w = far * rise(0, .38, u) * (1 - rise(.60, 1, u)), out = mix(A.x - middle(sA), B.x - middle(sB), e) * (1 - .55 * w);
  p.z = -s; p.x = middle(s) + out; p.yaw = mix(p.yaw, ahead, w * .92); p.pitch = mix(p.pitch, 3.2 * RAD, w); p.y = mix(p.y, 1.55, w); p.fov = mix(p.fov, max(A.fov, B.fov) + 2, w * .5); p.focus = mix(p.focus, 6.5, w); p.blur = mix(p.blur, .10, w); return p;
}
const settled = (t, k) => 1 - exp(-t / k), REST = 48, HOME = 68;
export function poseFor(v, aspect) {
  const u = clamp(v.t / (lengthOf(v) || 1)), a = aspect, still = v.reduced, slow = (from, by, k, t) => from + (still ? by : by * settled(t, k));
  const p = {
    arrive: () => film(slow(0, 6, 4, v.t), a), approach: () => film(mix(slow(0, 6, 4, v.left), 15, pace(u, .22)), a), door: () => SHOTS.door(v.door, a), walk: () => way(at(v, v.from, a), at(v, v.door, a), u),
    bloom: () => { if (!v.door) return film(mix(15, 37, pace(u, .08)), a); const D = SHOTS.door(v.door, a), F = SHOTS.flower(v.door, a), C = SHOTS.choose(v.door, a), near = { ...F, x: mix(F.x, doorway(v.door).flower[0], .07), z: mix(F.z, doorway(v.door).flower[2], .07) }; return blend(blend(D, blend(F, near, clamp((u - .2) / .6)), rise(.03, .40, u)), C, rise(.64, 1, u)); },
    choose: () => SHOTS.choose(v.door, a), stroll: () => way(SHOTS.choose(v.door, a), film(REST, a), u), rest: () => film(slow(REST, 10, 9, v.t), a), home: () => film(mix(slow(REST, 10, 9, v.left), HOME, pace(u, .22)), a), shore: () => film(slow(HOME, 7, 8, v.t), a)
  }[v.phase]();
  if (still) return p; return { ...p, x: p.x + .010 * sin(v.clock * .17), y: p.y + .007 * sin(v.clock * .23) };
}
