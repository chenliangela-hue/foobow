// Silent until asked. Everything is made on the spot: still water against wood, a few drops, mist, wings, and a tone of glass for each thing that leaves the lake.
export const GLASS = [293.66, 349.23, 440, 392, 523.25];                            // each thing has its own; together they are one chord
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, on = false, lap = 0, drip = 0, pole = 0, wing = 0, song = 0; const v = {}, R_ = Math.random, now = () => ctx.currentTime;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); return p; };
  function open() {
    ctx = make(); master = gain(0); master.connect(ctx.destination); dry = gain(1); dry.connect(master); const R = ctx.sampleRate, K = R * .2 | 0;
    // trees standing in water: a wide, soft answer
    { const b = ctx.createBuffer(2, R * 4.4 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((R_() * 2 - 1) - l) * (.34 - .28 * u); d[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * .02)); } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.55)).connect(master); }
    const noise = (soft, sec) => { const b = ctx.createBuffer(2, R * sec, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((R_() * 2 - 1) - a) * soft; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return () => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (b.length - K) / R; s.start(0); return s; }; };
    const low = noise(.05, 9), mid = noise(.4, 7), voice = (k, src, ...f) => { let n = src(); for (const q of f) n = n.connect(q); v[k] = gain(0); n.connect(v[k]).connect(master); };
    voice('mist', low, filter('lowpass', 190)); voice('leaves', mid, filter('bandpass', 2600, .6)); voice('run', mid, filter('bandpass', 620, .8));
    v.pads = [146.83, 220, 293.66, 349.23, 440, 523.25].map((f, i) => { const g = gain(0), l = filter('lowpass', 820); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g; });
  }
  const ring = (t, parts, a, pan, wet, attack = .003) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); for (const [f, l, d] of parts) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + attack); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + .05); } };
  const glass = (t, f, a, pan) => ring(t, [[f, 1, 5.5], [f * 1.003, .7, 5], [f * 2.76, .16, 2.2], [f * 5.4, .04, .9]], a, pan, 1.5, .035);
  const blip = (t, f, a, pan) => { const o = ctx.createOscillator(), g = gain(0), p = side(pan); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .003); g.gain.exponentialRampToValueAtTime(1e-5, t + .11); o.connect(g).connect(p); p.connect(dry); p.connect(gain(1.2)).connect(hall); o.start(t); o.stop(t + .15); };
  const puff = (t, len, f, q, a, attack, pan) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R_() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0), p = side(pan); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(p); p.connect(dry); p.connect(gain(.5)).connect(hall); s.start(t); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.05 : 0, now(), .4); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    // clear 0..1: how much of the sky has the morning; some 0..1: how much of the water is clear; riding: seconds in the boat, or -1
    follow({ events, wind, clear, some, riding, birds, pan }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .3) => n.setTargetAtTime(x, t, k), w = Math.min(1.2, wind);
      set(v.mist.gain, (.20 + .18 * w) * (1 - .45 * clear)); set(v.leaves.gain, .0010 + .012 * w * w); set(v.run.gain, riding > 1 && riding < 28 ? .010 : 0, 1.2); v.pads.forEach((g, i) => set(g.gain, .024 * [1, .8, .6, .42, .3, .2][i] * Math.max(0, .45 * some + .9 * clear - i * .10), 2.4));
      if (lap < t) { const k = 1 + (R_() * 3 | 0), p = R_() * .9 + .05; for (let i = 0; i < k; i++) puff(t + .05 + i * (.15 + R_() * .2), .15 + R_() * .15, 330 + R_() * 420, 2.6, .017 * (.4 + R_()), .04, p); lap = t + 1.5 + R_() * 3; }
      if (drip < t) { blip(t + .03, 700 + R_() * 900, .006 + .010 * R_() ** 2, R_() * 1.6 - .8); drip = t + 1.6 + R_() * 4.5; }
      if (riding > 1.5 && riding < 26 && pole < t) { puff(t, .7, 420, .9, .040, .16, .3); for (let i = 0; i < 5; i++) blip(t + .75 + i * (.09 + .05 * R_()), 800 + R_() * 900, .009 * (1 - i * .15), .35); pole = t + 3.4; } if (riding < 0) pole = 0;
      if (birds?.some(b => b && b.glide < .3) && wing < t) { puff(t, .20, 260, .8, .016, .06, R_() * .8 - .4); wing = t + .42; }
      if (clear > .5 && song < t) { const f = 2300 + R_() * 900, p = R_() * 1.6 - .8, n = 2 + (R_() * 3 | 0); for (let i = 0; i < n; i++) ring(t + i * .19, [[f * (1 + .12 * (i % 2)), 1, .14], [f * 2, .1, .08]], .0035, p, 1.6, .02); song = t + 2.5 + R_() * 5; }
      for (const e of events) { const p = pan(e.thing) * .7; if (e.kind === 'lift') { puff(t, .45, 620, .8, .060, .05, p); for (let i = 0; i < 9; i++) blip(t + .30 + i * .13 * (1 + .1 * i) + R_() * .05, 900 + R_() * 900, .020 * (1 - i * .09), p + R_() * .2 - .1); glass(t + .12, GLASS[e.thing], .050, p); glass(t + .55, GLASS[e.thing] * 1.5, .016, p); } if (e.kind === 'basket') { puff(t, .12, 900, 1.2, .030, .004, .4); puff(t + .05, .2, 2400, 1, .010, .01, .4); } }
    },
    close() { ctx?.close?.(); }
  };
}
