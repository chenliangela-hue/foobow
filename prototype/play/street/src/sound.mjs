// Silent until asked. Everything is made on the spot: drops from the eaves after rain, night air between walls, crickets, soft steps on wet stone, the hum of an old lamp, and one note for each light.
export const NOTES = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99];   // five tones that never quarrel
export const LAMPS = [293.66, 349.23, 440, 392, 523.25];                            // each door has its own
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, on = false, drop = 0, chirp = 0, foot = 0, side_ = 1, petal = 0; const v = {}, R_ = Math.random, now = () => ctx.currentTime;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); return p; };
  function open() {
    ctx = make(); master = gain(0); master.connect(ctx.destination); dry = gain(1); dry.connect(master); const R = ctx.sampleRate, K = R * .2 | 0;
    // a narrow lane of brick answers quickly, and for a while
    { const b = ctx.createBuffer(2, R * 2.6 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((R_() * 2 - 1) - l) * (.42 - .34 * u); d[i] = l * (1 - u) ** 4 * Math.min(1, i / (R * .006)); } for (const [at, k] of [[.011, .6], [.019, .5], [.031, .36], [.047, .25]]) d[(at + c * .003) * R | 0] += k; } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.5)).connect(master); }
    const noise = (soft, sec) => { const b = ctx.createBuffer(2, R * sec, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((R_() * 2 - 1) - a) * soft; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return () => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (b.length - K) / R; s.start(0); return s; }; };
    const low = noise(.05, 9), mid = noise(.4, 7), voice = (k, src, ...f) => { let n = src(); for (const q of f) n = n.connect(q); v[k] = gain(0); n.connect(v[k]).connect(master); };
    voice('air', low, filter('lowpass', 210)); voice('leaves', mid, filter('bandpass', 2100, .7));
    v.hum = gain(0); { const l = filter('lowpass', 420); for (const [f, k] of [[100, .5], [200, .3], [300.6, .12]]) { const o = ctx.createOscillator(), g = gain(k); o.frequency.value = f; o.connect(g).connect(l); o.start(0); } l.connect(v.hum).connect(master); }
    v.pads = [146.83, 220, 293.66, 349.23, 440].map((f, i) => { const g = gain(0), l = filter('lowpass', 620); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g; });
  }
  const ring = (t, parts, a, pan, wet, attack = .003) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); for (const [f, l, d] of parts) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + attack); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + .05); } };
  const pluck = (t, f, a, pan) => ring(t, [[f, 1, 3], [f * 2, .26, 1.4], [f * 3.01, .08, .7], [f * .5, .24, 3.4]], a, pan, 1.3, .008);
  const blip = (t, f, a, pan) => { const o = ctx.createOscillator(), g = gain(0), p = side(pan); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .003); g.gain.exponentialRampToValueAtTime(1e-5, t + .11); o.connect(g).connect(p); p.connect(dry); p.connect(gain(1.8)).connect(hall); o.start(t); o.stop(t + .15); };
  const puff = (t, len, f, q, a, attack, pan) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R_() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0), p = side(pan); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(p); p.connect(dry); p.connect(gain(.6)).connect(hall); s.start(t); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.2 : 0, now(), .4); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    follow({ events, lamps, walking, wind, all, bloom, phase, pan }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .3) => n.setTargetAtTime(x, t, k), w = Math.min(1.2, wind), light = lamps.reduce((a, b) => a + b, 0) / lamps.length;
      set(v.air.gain, .16 + .20 * w); set(v.leaves.gain, .001 + .012 * w * w); set(v.hum.gain, .0045 * Math.min(1, light * 5) * (1 - .6 * all)); v.pads.forEach((g, i) => set(g.gain, .020 * [1, .7, .5, .32, .2][i] * Math.max(0, .5 * light + .7 * all - i * .12), 2.2));
      if (drop < t) { const p = R_() * 1.6 - .8, a = .010 + .022 * R_() ** 2; blip(t + .03, 620 + R_() * 900, a, p); if (R_() < .4) blip(t + .19 + R_() * .1, 900 + R_() * 700, a * .4, p); drop = t + .5 + R_() * 2.4; }
      if (chirp < t) { const p = R_() * 1.6 - .8, a = .0026 * (.4 + R_() * .6), q = 3700 + R_() * 600; for (let i = 0; i < 4 + R_() * 5; i++) ring(t + .05 + i * .066, [[q, 1, .045]], a, p, .4); chirp = t + 1.6 + R_() * 4; }
      if (walking && foot < t) { if (foot) { puff(t + .02, .10, 210, .9, .050, .008, side_ * .12); puff(t + .05, .12, 1500 + R_() * 500, 1.2, .009, .02, side_ * .16); } side_ *= -1; foot = t + .68 + R_() * .06; } if (!walking) foot = 0;
      // while the flowers open, now and then a petal is heard
      if (phase === 'bloom' && bloom > .03 && bloom < .97 && petal < t) { pluck(t + .02, NOTES[R_() * NOTES.length | 0] * (R_() < .3 ? 2 : 1), .006 + .008 * R_(), pan * .6 + R_() * .5 - .25); petal = t + .45 + R_() * 1.1; }
      for (const e of events) { if (e.kind === 'lamp') { puff(t, .03, 2400, 2, .05, .001, pan); pluck(t + 1.35, LAMPS[e.door], .050, pan * .6); pluck(t + 1.75, LAMPS[e.door] * 1.5, .022, pan * .6); } if (e.kind === 'neighbour') { puff(t, .03, 2200, 2, .014, .001, 0); pluck(t + 1.35, LAMPS[e.door], .030, R_() - .5); } }
    },
    close() { ctx?.close?.(); }
  };
}
