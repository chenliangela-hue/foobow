// A lake at night: water that laps at a step, crickets far away, a singing bowl, and a soft chord that swells with the shared breath. All made on the spot.
export const CHORD = [130.81, 196, 293.66, 329.63, 440];
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, on = false, lap = 0, chirp = 0, note = 0; const v = {}, rnd = Math.random, now = () => ctx.currentTime;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, x)); return p; };
  function open() {
    ctx = make(); master = gain(0); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 6; c.attack.value = .004; master.connect(c).connect(ctx.destination); } dry = gain(1); dry.connect(master); const R = ctx.sampleRate, K = R * .2 | 0;
    { const b = ctx.createBuffer(2, R * 5 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((rnd() * 2 - 1) - l) * (.34 - .28 * u); d[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * .02)); } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.6)).connect(master); }
    const b = ctx.createBuffer(2, R * 9, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((rnd() * 2 - 1) - a) * .06; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } }
    for (const [k, ...f] of [['deep', filter('lowpass', 170)], ['water', filter('bandpass', 520, .6)]]) { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (b.length - K) / R; s.start(0); let n = s; for (const q of f) n = n.connect(q); const g = gain(0); n.connect(g).connect(dry); v[k] = g.gain; }
    v.pads = CHORD.map((f, i) => { const g = gain(0), l = filter('lowpass', 760); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g; });
  }
  const ring = (t, parts, a, pan, wet, attack = .003) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); for (const [f, l, d] of parts) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + attack); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + .05); } };
  const bowl = (t, f, a, pan = 0) => ring(t, [[f, 1, 9], [f * 1.004, .7, 9], [f * 2.71, .34, 5], [f * 5.15, .10, 2.4]], a, pan, 1.3, .012);
  const puff = (t, len, f, q, a, attack, pan, wet = .4) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0), p = side(pan); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(p); p.connect(dry); p.connect(gain(wet)).connect(hall); s.start(t); };
  const drop = (t, a, pan) => { const o = ctx.createOscillator(), g = gain(0), p = side(pan), f = 420 + rnd() * 380; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + .07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .006); g.gain.exponentialRampToValueAtTime(1e-5, t + .16); o.connect(g).connect(p); p.connect(dry); p.connect(gain(1)).connect(hall); o.start(t); o.stop(t + .2); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.1 : 0, now(), .5); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    follow({ events, breath, dawn, many, near, warm }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .3) => n.setTargetAtTime(x, t, k); set(v.deep, .20 + .10 * near); set(v.water, .05 + .10 * near); v.pads.forEach((g, i) => set(g.gain, .015 * [1, .85, .5, .42, .3][i] * (i < 2 ? .6 + .4 * warm : warm * (.35 + .65 * many)) * (.70 + .55 * breath), .5));
      if (lap < t) { puff(t, .5 + rnd() * .5, 380 + rnd() * 260, 1.4, .050 * near, .16, rnd() * 1.2 - .6, .3); if (rnd() < .5) drop(t + .2 + rnd() * .4, .016 * near, rnd() * 1.4 - .7); lap = t + 1.4 + rnd() * 2.6; }
      if (chirp < t && dawn < .5) { const p = rnd() < .5 ? -.7 : .7, f = 4100 + rnd() * 500; for (let i = 0; i < 3; i++) ring(t + i * .055, [[f, 1, .045]], .0028, p, .8, .008); chirp = t + .7 + rnd() * 2.2; }
      if (note < t && warm > .5) { const f = CHORD[1 + (rnd() * 4 | 0)] * (rnd() < .5 ? 2 : 1); ring(t, [[f, 1, 4.5], [f * 2.003, .42, 2.8], [f * 3.01, .20, 1.6]], .014, rnd() * .8 - .4, 1.4, .004); note = t + 4.5 + rnd() * 6; }
      for (const e of events) {
        if (e.kind === 'kindling') { puff(t + .35, .5, 2600, .8, .05, .05, 0, .2); bowl(t + 1.1, 261.63, .050); } if (e.kind === 'sailing') { puff(t, .9, 480, .8, .16, .12, 0, .4); drop(t + .3, .03, .1); }
        if (e.kind === 'ring') { drop(t, .05 * e.k, 0); [392, 440, 587.33, 659.26, 880].forEach((f, i) => ring(t + .5 + i * .62, [[f, 1, 4], [f * 2.01, .3, 2.2]], .012 * e.k * (.3 + .7 * many), (i % 2 ? .4 : -.4), 1.6, .006)); }
        if (e.kind === 'together') bowl(t + .3, 196, .055); if (e.kind === 'fading') bowl(t + .2, 174.61, .05, -.1); if (e.kind === 'shore') { bowl(t, 220, .04, .1); }
      }
    },
    close() { ctx?.close?.(); }
  };
}
