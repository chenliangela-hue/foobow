// Which of many scattered things deserve to be drawn from here, how finely, and in what order.
const FINE = .075, SPECK = .0035;      // apparent size: radius over distance

export function pick(items, eye, planes, out = { near: [], far: [] }) {
  out.near.length = out.far.length = 0; const reach = pick.reach; reach.length = items.length;
  for (let i = 0; i < items.length; i++) {
    const s = items[i]; let seen = true;
    for (const p of planes) if (p.x * s.x + p.y * s.y + p.z * s.z + p.w < -s.r) { seen = false; break; }
    if (!seen) continue;
    const d = Math.hypot(s.x - eye.x, s.y - eye.y, s.z - eye.z), size = s.r / Math.max(d, 1e-3); reach[i] = d - s.r;
    if (size < SPECK) continue; (size > FINE ? out.near : out.far).push(i);
  }
  const closer = (a, b) => reach[a] - reach[b]; out.near.sort(closer); out.far.sort(closer); return out;
}
pick.reach = [];
