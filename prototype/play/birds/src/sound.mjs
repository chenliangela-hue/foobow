// A garden under snow. Everything is made on the spot, no recording: a very quiet wind, seed on snow, wings, and birds that talk while they eat.
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, wind, pads, on = false; const R_ = Math.random, now = () => ctx.currentTime;
  const gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, x)); return p; }, filter = (type, f, q = .6) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  function open() {
    ctx = make(); const R = ctx.sampleRate; master = gain(0); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 5; master.connect(c).connect(ctx.destination); } dry = gain(1); dry.connect(master);
    // snow swallows sound: the answer of the place is short and dull
    { const b = ctx.createBuffer(2, R * 1.7 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((R_() * 2 - 1) - l) * (.42 - .36 * u); d[i] = l * (1 - u) ** 4; } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.5)).connect(master); }
    { const n = R * 9, b = ctx.createBuffer(2, n, R), K = R * .3 | 0; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { a += ((R_() * 2 - 1) - a) * .06; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[n - K + i] * Math.sqrt(1 - u); } } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - K) / R; const f = filter('bandpass', 300, .5); wind = gain(0); wind.tone = f.frequency; s.connect(f).connect(wind).connect(dry); s.start(0); }
    pads = [146.83, 220, 293.66, 369.99, 440].map((f, i) => { const g = gain(0), l = filter('lowpass', 900); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g.gain; });
  }
  const out = (pan, wet) => { const p = side(pan); p.connect(dry); p.connect(gain(wet)).connect(hall); return p; };
  const hiss = (t, len, f, q, a, attack, pan, wet = .4) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, Math.max(64, (len + .02) * R | 0), R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R_() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + attack); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(filter('bandpass', f, q)).connect(g).connect(out(pan, wet)); s.start(t); };
  // one note of a bird: it slides from one height to the next, with a little of its own second tone
  const note = (t, len, path, a, pan, wet = .9) => { const p = out(pan, wet); for (const [k, l] of [[1, 1], [2, .12]]) { const o = ctx.createOscillator(), g = gain(0); path.forEach(([u, f], i) => i ? o.frequency.exponentialRampToValueAtTime(f * k, t + u * len) : o.frequency.setValueAtTime(f * k, t)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * l, t + len * .18); g.gain.setValueAtTime(a * l, t + len * .55); g.gain.exponentialRampToValueAtTime(1e-5, t + len); o.connect(g).connect(p); o.start(t); o.stop(t + len + .03); } };
  const VOICE = {
    sparrow(t, pan) { const n = 1 + (R_() * 3 | 0); for (let i = 0; i < n; i++) { const f = 3300 + R_() * 700; note(t + i * (.17 + R_() * .08), .075, [[0, f], [.35, f * 1.28], [1, f * .82]], .020, pan); } },
    tit(t, pan) { const f = 5200 + R_() * 300; for (let i = 0; i < 3; i++) { note(t + i * .25, .085, [[0, f * 1.02], [1, f]], .013, pan); note(t + i * .25 + .11, .10, [[0, f * .78], [1, f * .76]], .013, pan); } },
    brambling(t, pan) { for (let i = 0; i < 6; i++) note(t + i * .036, .03, [[0, 2500 + 160 * (i % 2)], [1, 2350]], .012, pan); },
    magpie(t, pan) { const f = 2100 + R_() * 200; for (let i = 0; i < 4; i++) note(t + i * .10, .07, [[0, f * .9], [.4, f * 1.25], [1, f * 1.05]], .011, pan); }
  };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.2 : 0, now(), .5); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    // clock: seconds; day 0..1; birds: where each one is, -1..1, and of which kind
    follow({ events, clock, day, birds }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = 1.2) => n.setTargetAtTime(x, t, k), gust = .5 + .5 * Math.sin(clock * .23) * Math.sin(clock * .071 + 1);
      set(wind.gain, .10 + .13 * gust); set(wind.tone, 230 + 240 * gust); pads.forEach((g, i) => set(g, .017 * [1, .8, .55, .4, .3][i] * Math.max(0, day * 1.5 - .3 - i * .1), 3));
      for (const e of events) { const b = birds[e.bird], pan = b ? b.pan : e.at ? e.at.u : -.5;
        if (e.kind === 'seed') for (let i = 0; i < 16; i++) hiss(t + .2 + R_() * .5, .03, 2400 + R_() * 2600, 3, .020 + .03 * R_(), .002, pan + R_() * .2 - .1, .15);
        if (e.kind === 'wing') for (let i = 0; i < 8; i++) hiss(t + i * .062, .06, b?.kind === 'magpie' ? 520 : 900 + R_() * 200, 1, .055 * (1 - i / 10), .015, pan);
        if (e.kind === 'land') hiss(t, .11, 480, .8, .09, .008, pan); if (e.kind === 'hop') hiss(t + .16, .05, 1500 + R_() * 500, 1.2, .018, .004, pan, .1);
        if (e.kind === 'peck') hiss(t, .022, 3100 + R_() * 1500, 4, .050, .001, pan, .15); if (e.kind === 'shake') hiss(t + .1, .7, 2600, .5, .016, .12, pan);
        if (e.kind === 'chirp' && b) VOICE[b.kind](t + .02, pan); }
    },
    close() { ctx?.close?.(); }
  };
}
