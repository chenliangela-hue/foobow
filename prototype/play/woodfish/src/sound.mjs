// Silent until asked. Everything is made on the spot: rain, drops from the eave, and three wooden fish.
// A wooden fish has two close pitches, on average 1.15 apart (Yuasa et al., J. Acoust. Soc. Am. 2005: 176 instruments measured).
import { FISH } from './place.mjs';
export const PAIR = 1.15;
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, room, bed, tint, drops, plink, falling, on = false, next = 0, count = 0; const now = () => ctx.currentTime;
  const filter = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const seamless = (d, k) => { for (let i = 0; i < k; i++) { const u = i / k; d[i] = d[i] * u + d[d.length - k + i] * (1 - u); } };
  function open() {
    ctx = make(); master = gain(0); master.connect(ctx.destination); const rate = ctx.sampleRate, K = rate * .1 | 0;
    // a small room of wood and plaster
    const tail = ctx.createBuffer(2, rate * 1.1 | 0, rate); for (let c = 0; c < 2; c++) { const t = tail.getChannelData(c); let l = 0; for (let i = 0; i < t.length; i++) { const u = i / t.length; l += ((Math.random() * 2 - 1) - l) * (.42 - .34 * u); t[i] = l * (1 - u) ** 4.5 * Math.min(1, i / 120); } } room = ctx.createConvolver(); room.buffer = tail; const wet = gain(.50); room.connect(wet).connect(master);
    const loop = b => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (b.length - K) / rate; s.start(0); return s; };
    // the wash of rain, a little different at each ear
    const wash = ctx.createBuffer(2, rate * 5, rate); for (let c = 0; c < 2; c++) { const d = wash.getChannelData(c); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a += (w - a) * .55; b += (a - b) * .06; d[i] = (a - b) * .5 + b * .5; } seamless(d, K); }
    tint = filter('lowpass', 5200, .3); bed = gain(0); loop(wash).connect(tint).connect(bed).connect(master);
    // single drops on leaves and stone
    const ones = ctx.createBuffer(2, rate * 7, rate); for (let n = 0; n < 420; n++) { const f = 900 + 3800 * Math.random() ** 2, v = .10 * Math.random() ** 2.2 + .012, len = rate * (.010 + .030 * Math.random()) | 0, at = Math.random() * (ones.length - len * 6) | 0, p = Math.random(); for (let c = 0; c < 2; c++) { const d = ones.getChannelData(c), g = v * (c ? p : 1 - p); for (let i = 0; i < len * 5; i++) d[at + i] += g * Math.sin(6.2832 * f * (1 + .25 * i / (len * 5)) * i / rate) * Math.exp(-i / len) * Math.min(1, i / 20); } } for (let c = 0; c < 2; c++) seamless(ones.getChannelData(c), K);
    drops = loop(ones); plink = filter('lowpass', 6500, .3); falling = gain(0); drops.connect(plink).connect(falling); falling.connect(master); falling.connect(room);
  }
  const ping = (f, t, tau, v, to, glide = 1) => { const o = ctx.createOscillator(), g = gain(0); o.frequency.setValueAtTime(f, t); if (glide !== 1) o.frequency.exponentialRampToValueAtTime(f * glide, t + tau * 2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .0012); g.gain.setTargetAtTime(0, t + .0012, tau); o.connect(g); to.forEach(n => g.connect(n)); o.start(t); o.stop(t + tau * 9); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); next = now() + 1; } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? .8 : 0, now(), .3); if (!on) setTimeout(() => !on && ctx.suspend(), 1300); } return on; },
    hold(v) { if (ctx && on) v ? ctx.suspend() : ctx.resume(); },
    // the mallet meets the wood: two close pitches, a few short high ones, and the soft tap of the head itself
    knock(fish, after = 0) {
      if (!on || !ctx) return; const f = FISH[fish].voice * (1 + .006 * (Math.random() - .5)), t = now() + .002 + after, long = .118 * (196 / f) ** .55, both = [master, room], v = .46 * (1 - .10 * Math.random()), turn = .9 + .2 * Math.random();
      ping(f * 1.035, t, long, v, both, .966); ping(f * PAIR * 1.035, t, long * .78, v * .62 * turn, both, .966);
      for (const [k, a, d] of [[2.47, .16, .34], [3.62, .085, .22], [5.05, .045, .14], [7.3, .020, .09]]) ping(f * k * (1 + .01 * Math.random()), t, long * d, v * a * turn, both);
      const n = ctx.createBuffer(1, ctx.sampleRate * .03 | 0, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * .0035)); const s = ctx.createBufferSource(), band = filter('bandpass', 700 + f * 2.4, .8), g = gain(v * .42); s.buffer = n; s.connect(band).connect(g); both.forEach(o => g.connect(o)); s.start(t); count++;
    },
    // rain: how much falls (1 to 0); slow: how fast it falls after a knock (1 as ever). Held rain sounds far away and low.
    follow(rain, slow) { if (!on || !ctx) return; const t = now(), k = Math.sqrt(slow); bed.gain.setTargetAtTime(.21 * rain ** .8 * (.22 + .78 * k), t, .18); tint.frequency.setTargetAtTime(420 + 4800 * k * (.45 + .55 * rain), t, .16); falling.gain.setTargetAtTime(.55 * rain ** .6 * (.40 + .60 * k), t, .2); drops.playbackRate.setTargetAtTime(.34 + .66 * k, t, .14); },
    // the last drops from the eave
    tick(rain) { if (!on || !ctx || now() < next) return; next = now() + .9 + Math.random() * 3.2; if (rain > .55) return; const f = 620 + Math.random() * 760, v = .035 + .03 * Math.random(); ping(f, now() + .01, .030, v, [master, room], 1.7); if (Math.random() < .4) ping(f * 1.3, now() + .13, .022, v * .5, [master, room], 1.6); },
    close() { ctx?.close?.(); }
  };
}
