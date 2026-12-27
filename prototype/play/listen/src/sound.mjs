// The lake as it sounds. Everything is made on the spot. Each of the three voices has its own direction: it moves across the two ears
// when the visitor turns, it is dull from behind, and it comes close when somebody listens to it.
export const CHORD = [146.83, 220, 329.63];                                    // water, wind and reeds each bring one note of the same chord
// where a direction (from straight ahead, to the right) lies between the ears, and how much of it a turned head lets through
export const between = (at, look) => { const d = at - look; return { pan: Math.max(-.86, Math.min(.86, Math.sin(d))), open: .5 + .5 * Math.cos(Math.max(-Math.PI, Math.min(Math.PI, d))) }; };
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, on = false, lap = 0, song = 0; const v = {}, R_ = Math.random, now = () => ctx.currentTime;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, x)); return p; };
  function open() {
    ctx = make(); master = gain(0); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 6; c.attack.value = .004; master.connect(c).connect(ctx.destination); } dry = gain(1); dry.connect(master); const R = ctx.sampleRate, K = R * .2 | 0;
    // open water in the mist: a long, soft answer from far away
    { const b = ctx.createBuffer(2, R * 5.2 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((R_() * 2 - 1) - l) * (.32 - .27 * u); d[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * .03)); } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.55)).connect(master); }
    const noise = (soft, sec) => { const b = ctx.createBuffer(2, R * sec, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((R_() * 2 - 1) - a) * soft; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return b; };
    // dry leaves: thousands of small touches, not a hiss
    const rustle = sec => { const b = noise(.9, sec); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let e = 0, go = 0; for (let i = 0; i < d.length; i++) { if (R_() < 70 / R) go = .25 + R_() ** 3; e += (go - e) * (go > e ? .02 : .0009); go *= .9985; d[i] *= .10 + e; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return b; };
    const low = noise(.05, 9), mid = noise(.4, 7), dryly = rustle(11), voice = (k, buffer, ...f) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.loopEnd = (buffer.length - K) / R; s.start(0); let n = s; for (const q of f) n = n.connect(q); const g = gain(0), p = side(0); n.connect(g).connect(p); p.connect(dry); v[k] = { gain: g.gain, pan: p.pan, tone: f[0].frequency }; };
    voice('far', low, filter('lowpass', 170)); voice('water', mid, filter('lowpass', 520), filter('highpass', 120)); voice('air', low, filter('bandpass', 420, .7)); voice('whistle', mid, filter('bandpass', 760, 5)); voice('reeds', dryly, filter('lowpass', 2600), filter('highpass', 700)); voice('stand', mid, filter('bandpass', 1500, .5));
    v.pads = [...CHORD, 440, 587.33, 659.25].map((f, i) => { const g = gain(0), l = filter('lowpass', 780); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = i > 1 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g; });
  }
  const ring = (t, parts, a, pan, wet, attack = .003) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); for (const [f, l, d] of parts) { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + attack); g.gain.exponentialRampToValueAtTime(1e-5, t + d); o.connect(g).connect(p); o.start(t); o.stop(t + d + .05); } };
  // small bronze: a clear strike, two tones that beat against each other, a long breath
  const bronze = (t, a, pan, wet) => ring(t, [[1174.7, 1, 4.6], [1178.9, .62, 4.2], [2478, .36, 2.2], [3310, .17, 1.2], [4420, .10, .6], [587.3, .12, 3]], a, pan, wet, .002);
  const blip = (t, f, a, pan, wet = 1.3) => { const o = ctx.createOscillator(), g = gain(0), p = side(pan); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.1, t + .06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .003); g.gain.exponentialRampToValueAtTime(1e-5, t + .16); o.connect(g).connect(p); p.connect(dry); p.connect(gain(wet)).connect(hall); o.start(t); o.stop(t + .2); };
  const puff = (t, len, f, q, a, attack, pan) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R_() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0), p = side(pan); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(p); p.connect(dry); p.connect(gain(.5)).connect(hall); s.start(t); };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.15 : 0, now(), .5); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    // ways: the directions of the three voices; look: where the head is turned; open, near 0..1 for each voice; day, sun 0..1; wind
    follow({ events, ways, look, open: heard, near, day, sun, wind, inside }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .25) => n.setTargetAtTime(x, t, k), w = Math.min(1.3, wind), come = inside ? 1 : .55;
      // how loud a voice is: always there, clearer once it was heard, close when somebody turns to it
      const loud = ways.map((at, i) => come * ((i ? .50 : .82) + .16 * heard[i] + (i ? .68 : .42) * near[i]) * (.62 + .38 * between(at, look).open)), pan = ways.map(at => between(at, look).pan), clear = ways.map((at, i) => .35 + .65 * Math.max(near[i], .4 * heard[i]) * between(at, look).open);
      set(v.far.gain, .15 + .08 * w); set(v.water.gain, .058 * loud[0]); set(v.water.pan, pan[0]); set(v.water.tone, 260 + 900 * clear[0]);
      set(v.air.gain, (.10 + .62 * w * w) * loud[1]); set(v.air.pan, pan[1] * .7); set(v.air.tone, 240 + 420 * w * clear[1]); set(v.whistle.gain, .030 * w ** 3 * loud[1]); set(v.whistle.pan, pan[1]); set(v.whistle.tone, 560 + 420 * w);
      set(v.reeds.gain, (.012 + .150 * w ** 1.6) * loud[2]); set(v.reeds.pan, pan[2]); set(v.reeds.tone, 1300 + 5200 * clear[2]); set(v.stand.gain, .020 * w * w * loud[2]); set(v.stand.pan, pan[2]);
      v.pads.forEach((g, i) => set(g.gain, .021 * [1, .8, .7, .42, .28, .2][i] * (i < 3 ? .55 * heard[i] + .75 * sun : Math.max(0, sun - (i - 3) * .15)), 2.6));
      // small waves against wood, two or three at a time
      if (lap < t) { const k = 2 + (R_() * 2 | 0); for (let i = 0; i < k; i++) { const s = t + .05 + i * (.20 + R_() * .22); puff(s, .20 + R_() * .18, 260 + R_() * 420 * clear[0], 2.2, .26 * loud[0] * (.4 + .6 * R_()), .05, pan[0]); if (R_() < .5) blip(s + .06, 330 + R_() * 260, .040 * loud[0], pan[0], .6); } lap = t + 1.7 + R_() * 1.9; }
      if (sun > .4 && song < t) { const f = 2300 + R_() * 900, p = R_() * 1.6 - .8, n = 2 + (R_() * 3 | 0); for (let i = 0; i < n; i++) ring(t + i * .19, [[f * (1 + .12 * (i % 2)), 1, .14], [f * 2, .1, .08]], .0035, p, 1.6, .02); song = t + 3 + R_() * 6; }
      for (const e of events) {
        if (e.kind === 'drop') { const f = 620 + R_() * 520; blip(t, f, .20 * loud[0], pan[0]); blip(t + .055, f * 1.45, .075 * loud[0], pan[0]); }
        if (e.kind === 'bell') bronze(t, .030 * (.4 + .6 * e.force) * loud[1] * 1.3, pan[1], 1.5 - .6 * near[1]);
        if (e.kind === 'hear') ring(t + .1, [[CHORD[e.sound] * 2, 1, 6], [CHORD[e.sound] * 2.006, .7, 5.4], [CHORD[e.sound] * 5.5, .06, 1.6]], .034, 0, 1.8, .30);
      }
    },
    close() { ctx?.close?.(); }
  };
}
