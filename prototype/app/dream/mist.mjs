// The mist over the valley of dreams, without any picture. A hand opens it, and it slowly closes again. Also where the dreams float, and the way from one to the next.
export const GRID = 48;
const { min, max, exp, hypot, round } = Math, hold = (v, a, b) => min(b, max(a, v));
export const createMist = () => ({ clear: new Float32Array(GRID * GRID), vx: new Float32Array(GRID * GRID), vy: new Float32Array(GRID * GRID), next: new Float32Array(GRID * GRID) });

// A hand at x, y (parts of the picture) opens a soft circle of radius r and takes the mist a little with it (dx, dy). `tall` is height by width, so that the circle is round.
export function wipe(m, x, y, r, strength, dx = 0, dy = 0, tall = 1) {
  if (!Number.isFinite(x + y)) return; const reach = r * 2.2;
  for (let j = max(0, Math.floor((y - reach / tall) * GRID)); j < min(GRID, Math.ceil((y + reach / tall) * GRID)); j++) for (let i = max(0, Math.floor((x - reach) * GRID)); i < min(GRID, Math.ceil((x + reach) * GRID)); i++) {
    const d = hypot((i + .5) / GRID - x, ((j + .5) / GRID - y) * tall) / r, w = exp(-d * d * 1.4) * strength, k = j * GRID + i; if (w < .002) continue;
    m.clear[k] += (1 - m.clear[k]) * min(1, w); m.vx[k] = hold(m.vx[k] + dx * w, -1, 1); m.vy[k] = hold(m.vy[k] + dy * w, -1, 1);
  }
}
// The opening closes in about a quarter of a minute, from its edges inwards.
export function step(m, dt) {
  const t = min(dt, .25), back = exp(-t / 8.5), rest = exp(-t / 1.6), soft = 1 - exp(-t * 1.1), { clear, next } = m;
  for (let j = 0, k = 0; j < GRID; j++) for (let i = 0; i < GRID; i++, k++) {
    const a = clear[k], near = ((i ? clear[k - 1] : 0) + (i < GRID - 1 ? clear[k + 1] : 0) + (j ? clear[k - GRID] : 0) + (j < GRID - 1 ? clear[k + GRID] : 0)) / 4;
    next[k] = hold((a + (near - a) * soft) * back, 0, 1); m.vx[k] *= rest; m.vy[k] *= rest;
  }
  m.clear = next; m.next = clear;
}
// How open the mist is at a place, from 0 to 1.
export const open = (m, x, y) => m.clear[hold(Math.floor(y * GRID), 0, GRID - 1) * GRID + hold(Math.floor(x * GRID), 0, GRID - 1)];

// Where the dreams float, in the order of DREAMS, in parts of the picture.
export const SPOTS = [[.50, .43], [.22, .54], [.83, .55], [.80, .83], [.85, .24], [.23, .25], [.50, .74], [.55, .145]];
// On a low stage a dream moves up, so that the one below does not cover its name.
const BELOW = [6, -1, 3, -1, 2, 1, -1, 0];
export function spot(i, w, h) { const size = max(88, min(w * .30, h * .27)), [x, y] = SPOTS[i], under = BELOW[i] < 0 ? h : spot(BELOW[i], w, h).y - size * .79 - 20; return { x: hold(x * w, size * .4, w - size * .4), y: hold(min(y * h, under), size * .4, h - size * .41 - 45), size }; }
// The next dream that has not been met; after the last one the walk begins again.
export function walk(at, met) { const n = SPOTS.length; for (let k = 1; k <= n; k++) { const i = (at + k + n) % n; if (!met.includes(i)) return i; } return (at + 1 + n) % n; }
