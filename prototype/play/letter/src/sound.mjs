// High above the clouds: wind, paper, wings, and geese far away. Everything is made on the spot.
export const CHORD = [146.83, 220, 293.66, 369.99, 440];
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, on = false, call = 0, note = 0; const v = {}, rnd = Math.random, now = () => ctx.currentTime;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, x)); return p; };
  function open() {
    ctx = make(); master = gain(0); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 6; c.attack.value = .004; master.connect(c).connect(ctx.destination); } dry = gain(1); dry.connect(master); const R = ctx.sampleRate, K = R * .2 | 0;
    { const b = ctx.createBuffer(2, R * 5 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((rnd() * 2 - 1) - l) * (.34 - .28 * u); d[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * .02)); } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.6)).connect(master); }
    const noise = (soft, sec) => { const b = ctx.createBuffer(2, R * sec, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((rnd() * 2 - 1) - a) * soft; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return b; };
    const low = noise(.05, 9), mid = noise(.4, 7), voice = (k, buffer, ...f) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.loopEnd = (buffer.length - K) / R; s.start(0); let n = s; for (const q of f) n = n.connect(q); const g = gain(0); n.connect(g).connect(dry); v[k] = { gain: g.gain, tone: f[0].frequency }; };
    voice('far', low, filter('lowpass', 190)); voice('air', low, filter('bandpass', 430, .7)); voice('thin', mid, filter('bandpass', 820, 4));
    v.pads = CHORD.map((f, i) => { const g = gain(0), l = filter('lowpass', 820); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g; });
  }
  const ring = (t, parts, a, pan, wet, attack = .003) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); for (const [f, l, d] of parts) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + attack); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + .05); } };
  const puff = (t, len, f, q, a, attack, pan, wet = .4) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0), p = side(pan); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(p); p.connect(dry); p.connect(gain(wet)).connect(hall); s.start(t); };
  // a wild goose, far away: a low tone that breaks upwards
  const goose = (t, a, pan) => { const f = 330 + rnd() * 60; for (const [k, at, len] of [[1, 0, .16], [1.42, .15, .30]]) { const o = ctx.createOscillator(), g = gain(0), p = side(pan), l = filter('bandpass', 980 * (k > 1 ? 1.2 : 1), 2.2), s = t + at; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * .96, s); o.frequency.linearRampToValueAtTime(f * k, s + .04); o.frequency.linearRampToValueAtTime(f * k * .9, s + len); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(a, s + .03); g.gain.exponentialRampToValueAtTime(1e-5, s + len); o.connect(l).connect(g).connect(p); p.connect(gain(.18)).connect(dry); p.connect(gain(2.2)).connect(hall); o.start(s); o.stop(s + len + .05); } };
  const rustle = (t, len, a) => { const n = 5 + (len * 9 | 0); for (let i = 0; i < n; i++) puff(t + len * (i + rnd()) / n, .03 + rnd() * .07, 2400 + rnd() * 3200, 1.1, a * (.3 + .7 * rnd()), .004, rnd() * .3 - .15, .12); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.1 : 0, now(), .5); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    follow({ events, wind, night, geese, warm }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .3) => n.setTargetAtTime(x, t, k), w = Math.min(1.2, wind);
      set(v.far.gain, .20 + .16 * w); set(v.air.gain, .10 + .46 * w * w); set(v.air.tone, 260 + 420 * w); set(v.thin.gain, .018 * w ** 2); set(v.thin.tone, 620 + 420 * w); v.pads.forEach((g, i) => set(g.gain, .017 * [1, .8, .5, .4, .3][i] * (i < 2 ? .6 + .4 * warm : warm * (night > .5 ? .7 : 1)), 2.4));
      if (geese && call < t) { const n = 2 + (rnd() * 3 | 0), p = rnd() * 1.2 - .6; for (let i = 0; i < n; i++) goose(t + i * (.42 + rnd() * .5), .05 * (.5 + .5 * rnd()), p + rnd() * .2); call = t + 5 + rnd() * 8; }
      // now and then one string of a zither
      if (note < t && warm > .2) { const f = CHORD[rnd() * CHORD.length | 0] * (rnd() < .5 ? 2 : 1); ring(t, [[f, 1, 4.5], [f * 2.003, .42, 2.8], [f * 3.01, .20, 1.6], [f * 4.02, .08, .9]], .020 * warm, rnd() * .6 - .3, 1.4, .004); note = t + 3.5 + rnd() * 5; }
      for (const e of events) {
        if (e.kind === 'write') { for (let i = 0; i < 6; i++) puff(t + .1 + i * .22 + rnd() * .06, .16, 1500 + rnd() * 700, 1.6, .030, .05, .1, .1); }
        if (['folding', 'unfolding', 'opening'].includes(e.kind)) { rustle(t + .5, 1.4, .10); rustle(t + 2.3, 1.7, .12); rustle(t + 4.9, .9, .08); }
        if (e.kind === 'wing') { puff(t, .22, 520, .8, .14 * e.near, .06, 0, .3); rustle(t, .14, .05 * e.near); }
        if (e.kind === 'landed' || e.kind === 'read' || e.kind === 'shore') { const k = e.kind === 'landed' ? 1 : 2; [587.33, 880, 739.99].slice(0, k + 1).forEach((f, i) => ring(t + .05 + i * .34, [[f, 1, 5], [f * 2.01, .3, 2.6], [f * 2.98, .1, 1.2]], .034, 0, 1.6, .006)); }
      }
    },
    close() { ctx?.close?.(); }
  };
}
