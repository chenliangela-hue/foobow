// Silent until asked. Everything is made on the spot: night air, small waves under the planks, crickets, the flutter of a flame in paper, and one soft tone that grows with the lights.
export const NOTES = [293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99];   // five tones that never quarrel
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, far, dry, on = false, lap = 0, chirp = 0, spark = 0; const v = {}, now = () => ctx.currentTime, R_ = Math.random;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); return p; };
  function open() {
    ctx = make(); master = gain(0); master.connect(ctx.destination); dry = gain(1); dry.connect(master); const R = ctx.sampleRate, K = R * .2 | 0;
    // hills round the water answer softly and late
    const room = (sec, dark, level, late) => { const b = ctx.createBuffer(2, R * sec | 0, R); for (let c = 0; c < 2; c++) { const t = b.getChannelData(c); let l = 0; for (let i = 0; i < t.length; i++) { const u = i / t.length; l += ((R_() * 2 - 1) - l) * (dark - dark * .85 * u); t[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * late)); } } const n = ctx.createConvolver(); n.buffer = b; n.connect(gain(level)).connect(master); return n; }; hall = room(4.2, .30, .55, .03); far = room(6, .16, 1.2, .3);
    const noise = (soft, sec) => { const b = ctx.createBuffer(2, R * sec, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((R_() * 2 - 1) - a) * soft; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return () => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (b.length - K) / R; s.start(0); return s; }; };
    const low = noise(.05, 9), mid = noise(.4, 7), voice = (k, src, ...f) => { let n = src(); for (const q of f) n = n.connect(q); v[k] = gain(0); n.connect(v[k]).connect(master); };
    voice('deep', low, filter('lowpass', 170)); voice('reeds', mid, v.reedTone = filter('bandpass', 1900, .8)); voice('flame', low, v.flameTone = filter('bandpass', 150, .7)); voice('breath', mid, v.breathTone = filter('bandpass', 420, .7));
    v.pads = [98, 146.83, 196, 293.66, 440].map((f, i) => { const g = gain(0), l = filter('lowpass', 680); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g; });
  }
  const ring = (t, parts, a, pan, wet, attack = .003) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); for (const [f, l, d] of parts) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + attack); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + .05); } };
  const pluck = (t, f, a, pan) => ring(t, [[f, 1, 2.6], [f * 2, .30, 1.2], [f * 3.01, .10, .6], [f * .5, .22, 3]], a, pan, 1.5, .006);
  const bowl = (t, f, a, len) => { for (const [k, l] of [[1, 1], [1.004, .8], [2.71, .26], [5.1, .07]]) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + .05); g.gain.exponentialRampToValueAtTime(1e-5, t + len / (k > 2 ? k * .7 : 1)); o.connect(g); g.connect(dry); g.connect(hall); o.start(t); o.stop(t + len + .1); } };
  const puff = (t, len, f, q, a, rise, pan) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R_() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + rise); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(side(pan)).connect(dry); s.start(t); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? .85 : 0, now(), .4); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    follow({ events, heat, near, wind, many, pan }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .3) => n.setTargetAtTime(x, t, k), w = Math.min(1.3, wind);
      set(v.deep.gain, .20 + .25 * w); set(v.reeds.gain, .0015 + .010 * w * w); set(v.reedTone.frequency, 1700 + 700 * w);
      const f = heat * near; set(v.flame.gain, .55 * f * (.7 + .3 * R_()), .05); set(v.flameTone.frequency, 120 + 90 * R_(), .08); set(v.breath.gain, .020 * f, .3); v.pads.forEach((g, i) => set(g.gain, .024 * [1, .75, .55, .34, .20][i] * Math.max(0, .35 * heat + many - i * .15), 1.8));
      if (lap < t) { const k = 1 + (R_() * 3 | 0); for (let i = 0; i < k; i++) puff(t + .05 + i * (.16 + R_() * .2), .16 + R_() * .16, 330 + R_() * 420, 2.4, .020 * (.4 + R_()), .04, R_() * 1.4 - .7); lap = t + 1.2 + R_() * 2.6; }
      if (chirp < t) { const p = R_() * 1.6 - .8, a = .0032 * (.4 + R_() * .6) * (1 - .6 * many), q = 3900 + R_() * 700; for (let i = 0; i < 5 + R_() * 6; i++) ring(t + .05 + i * .062, [[q, 1, .045]], a, p, .5); chirp = t + 1.1 + R_() * 3.2; }
      // while the lights go up, now and then one of them is heard
      if (many > .05 && spark < t) { pluck(t + .02, NOTES[R_() * NOTES.length | 0] * (R_() < .25 ? 2 : 1), .006 + .010 * R_(), R_() * 1.6 - .8); spark = t + (.35 + R_() * 1.5) / (.35 + many * .8); }
      for (const e of events) { if (e.kind === 'light') { puff(t, .35, 700, .6, .05, .05, pan); bowl(t + .15, 196, .035, 6); } if (e.kind === 'full') bowl(t + .05, 293.66, .040, 7); if (e.kind === 'go') { puff(t, 1.5, 300, .7, .07, .35, pan); bowl(t + .25, 146.83, .065, 10); [293.66, 392, 440, 587.33].forEach((n, i) => pluck(t + .7 + i * .42, n, .028, pan)); } if (e.kind === 'answer') { bowl(t + .1, [0, 196, 220, 293.66, 392][e.n], .040, 9); } if (e.kind === 'more') { puff(t, .8, 340, .7, .04, .2, pan); pluck(t + .12, NOTES[e.k * 2 % 5], .034, pan); pluck(t + .5, NOTES[e.k * 2 % 5 + 2], .022, pan); } }
    },
    close() { ctx?.close?.(); }
  };
}
