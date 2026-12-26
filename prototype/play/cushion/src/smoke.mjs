// Incense smoke as thin sheets. A ring of threads leaves the ember together and is carried by the same air; where the threads
// drift apart the sheet between them grows thinner, where it folds it looks brighter. The idea is that of "smoke surfaces"
// (von Funck et al., 2008); the code is our own. Numbers only.
import { TIP } from './hall.mjs';
const { sin, cos, exp, PI, max, min, hypot } = Math;
export function createSmoke({ rows = 250, across = 22, rate = 26 } = {}) {
  const n = rows * across, pos = new Float32Array(n * 3), thick = new Float32Array(n), age = new Float32Array(rows).fill(1e9); let owed = 0, clock = 0, filled = 0;
  for (let i = 0; i < n; i++) pos.set(TIP, i * 3);
  // air that swirls and never piles up: the curl of a few travelling waves, still at the ember and livelier above it
  const W = [[13.1, 7.2, -9.4, 1.0, 1.1], [-8.3, 12.7, 7.7, .95, 2.7], [21.3, -15.1, 11.9, .26, 4.2], [-17.7, 23.9, -19.3, .16, .6], [5.2, 4.1, 6.3, 1.9, 5.1]], v = [0, 0, 0];
  function air(x, y, z, wind, still) {
    const h = max(0, y - TIP[1]), k = h < .10 ? 0 : min(1, (h - .10) / .55), a = .0105 * k * k * (3 - 2 * k), yy = y - .15 * clock; let vx = 0, vy = 0, vz = 0;
    for (const [p, q, r, s, f] of W) { const c = cos(p * x + q * yy + r * z + f + .13 * clock) * s * a; vx += (q * 1 - r * .7) * c; vy += (r * .6 - p * 1) * c; vz += (p * .7 - q * .6) * c; }
    const lift = .165 + .11 * min(1, h * 2.2), near = exp(-(((y - 1.0) / .42) ** 2) - ((x / .55) ** 2)); // breath comes at the height of a face
    v[0] = vx + wind * near * .25 * sin(5 * y + clock) - x * .10 * k; v[1] = vy + lift * (1 - .35 * min(1, Math.abs(wind) * near)); v[2] = vz - wind * near * (.95 + .3 * sin(7 * x + 3 * y)) + still * .02 * k;
  }
  function row(back) { for (let i = rows - 1; i > 0; i--) { age[i] = age[i - 1]; } pos.copyWithin(across * 3, 0, (rows - 1) * across * 3); age[0] = back; const flick = .0009 * sin(clock * 3.1); for (let j = 0; j < across; j++) { const a = j / across * 2 * PI; pos[j * 3] = TIP[0] + cos(a) * .0036 + flick; pos[j * 3 + 1] = TIP[1] + .002 + .165 * back; pos[j * 3 + 2] = TIP[2] + sin(a) * .0014; } filled = min(rows, filled + 1); }
  function step(dt, wind = 0) {
    clock += dt; for (let i = 0; i < filled * across; i++) { const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2]; air(x, y, z, wind, 1); const a = v[0], b = v[1], c = v[2]; air(x + a * dt * .5, y + b * dt * .5, z + c * dt * .5, wind, 1); pos[o] = x + v[0] * dt; pos[o + 1] = max(.01, y + v[1] * dt); pos[o + 2] = z + v[2] * dt; }
    for (let i = 0; i < filled; i++) age[i] += dt; owed += dt * rate; while (owed >= 1) { owed--; row(owed / rate); }
  }
  function sheets() { // how much smoke there is on each patch of sheet
    const life = rows / rate, d = (a, b) => hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
    for (let i = 0; i < rows; i++) for (let j = 0; j < across; j++) { const q = i * across + j; if (i >= filled - 1) { thick[q] = 0; continue; } const up = i ? q - across : q, dn = q + across, l = i * across + (j + across - 1) % across, r = i * across + (j + 1) % across, area = max(1.2e-6, d(up, dn) * (i ? .5 : 1) * d(l, r) * .5), u = age[i] / life; thick[q] = min(.42, .60 * (1.7e-6 / area) ** .72) * (1 - u) ** 1.2 * min(1, age[i] * 9 + .25) / (1 + (d(up, dn) / .045) ** 4); }
  }
  return { rows, across, pos, thick, age, get filled() { return filled; }, step, sheets, warm(seconds = 9) { for (let t = 0; t < seconds; t += 1 / 30) step(1 / 30, 0); sheets(); return this; } };
}
