// The picture beside "A blessing": a study on a rainy night that comes alive. The writing and its privacy stay with wishes.js; this knows only whether the lamp burns and for what.
import { LONG, cut, light } from './room.mjs';
const still = matchMedia('(prefers-reduced-motion: reduce)'), { exp, max, min } = Math, load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); }, file = name => new URL(`../../assets/lake/lamp/${name}.webp`, import.meta.url).href;

export function createLamp(figure) {
  let canvas, scene, making, isOpen = false, burning = false, kind = 0, since = 0, mix = [0, 1, 0], look = [0, 0], aim = [0, 0], box = { w: 1, h: 1 }, frame = 0, before = 0;
  const moving = () => !!scene && !scene.lost;
  function size() { box = { w: figure.clientWidth || 1, h: figure.clientHeight || 1 }; const k = min(1.5, devicePixelRatio || 1); scene?.size(box.w * k, box.h * k); }
  function show(t, dt) { since = burning ? min(LONG, since + dt) : max(0, since - dt * 2.6); for (const k of [0, 1]) look[k] += (aim[k] - look[k]) * (1 - exp(-dt * 2)); mix = mix.map((v, i) => v + ((i === [1, 0, 2][kind] ? 1 : 0) - v) * (1 - exp(-dt * 1.6))); const l = light(since); scene.draw(t % 3600, { cut: cut(box.w, box.h), look, now: [l.flame, l.room, l.rain, l.garden], kind: mix }); }
  function tick(ms) { frame = 0; if (!isOpen || !moving()) return; const t = ms / 1000, dt = min(.1, max(0, t - before)); before = t; show(t, dt); start(); }
  function start() { if (frame || !isOpen || document.hidden || !moving()) return; frame = requestAnimationFrame(tick); }
  async function wake() {
    if (still.matches || navigator.connection?.saveData || scene || making) return; making = (async () => {
      const [{ createScene }, dark, lit] = await Promise.all([import('./scene.mjs'), load(file('dark')), load(file('lit'))]); if (!isOpen) return; canvas = figure.appendChild(document.createElement('canvas')); const made = await createScene(canvas, { dark, lit, onLost: rest }); if (!made || !isOpen) { made?.leave(); rest(); return; }
      scene = made; since = burning ? LONG : 0; size(); before = performance.now() / 1000; show(before, 0); figure.classList.add('live'); start();
    })().catch(() => {}).finally(() => { making = undefined; });
  }
  // Without the scene the two paintings themselves are there, one over the other.
  function rest() { cancelAnimationFrame(frame); frame = 0; scene = undefined; canvas?.remove(); canvas = undefined; figure.classList.remove('live'); }
  new ResizeObserver(() => { if (!isOpen) return; size(); if (moving()) show(performance.now() / 1000, 0); }).observe(figure); document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  figure.addEventListener('pointermove', e => { const r = figure.getBoundingClientRect(); aim = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2]; }); figure.addEventListener('pointerleave', () => { aim = [0, 0]; });
  return {
    // `lit`: the lamp burns. `what`: 0 a wish, 1 thanks, 2 remembrance.
    show(lit, what) { if (lit && !burning && matchMedia('(max-width: 940px)').matches) figure.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); burning = lit; kind = what; if (!isOpen) { isOpen = true; size(); void wake(); } start(); },
    leave() { if (!isOpen) return; isOpen = false; burning = false; since = 0; const s = scene; rest(); s?.leave(); }
  };
}
