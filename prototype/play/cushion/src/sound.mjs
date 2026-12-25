// Silent until asked. Everything is made on the spot: a still hall, the wind beyond the doors, breath, and a bronze bowl.
export function createSound() {
  let ctx, master, hall, wind, leaves, breath, tint, on = false, next = 0, noise; const now = () => ctx.currentTime;
  const filter = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  function open() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); master = gain(0); master.connect(ctx.destination); const rate = ctx.sampleRate;
    noise = ctx.createBuffer(1, rate * 5, rate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .96 + (Math.random() * 2 - 1) * .11; d[i] = b; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); }
    // the hall answers: a soft tail of wood and brick
    const tail = ctx.createBuffer(2, rate * 2.8 | 0, rate); for (let c = 0; c < 2; c++) { const t = tail.getChannelData(c); let l = 0; for (let i = 0; i < t.length; i++) { const u = i / t.length; l += ((Math.random() * 2 - 1) - l) * (.55 - .45 * u); t[i] = l * (1 - u) ** 3.2 * Math.min(1, i / 300); } } hall = ctx.createConvolver(); hall.buffer = tail; const wet = gain(.55); hall.connect(wet).connect(master);
    const loop = () => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopEnd = 5 - 4000 / rate; s.start(0, Math.random() * 3); return s; }, sway = (f, depth, to) => { const o = ctx.createOscillator(), g = gain(depth); o.frequency.value = f; o.connect(g).connect(to); o.start(); };
    const room = filter('lowpass', 150, .4), r = gain(.10); loop().connect(room).connect(r).connect(master); // the room itself, hardly there
    tint = filter('lowpass', 260, .4); wind = gain(.05); loop().connect(tint).connect(wind).connect(master); sway(.07, .025, wind.gain);
    const high = filter('highpass', 2600, .3); leaves = gain(0); loop().connect(high).connect(leaves).connect(master);
    const mouth = filter('bandpass', 700, .8); breath = gain(0); breath.tone = mouth.frequency; loop().connect(mouth).connect(breath).connect(master);
  }
  const strike = (f, t, len, v, to) => { const o = ctx.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.00012, t + len); o.connect(g); to.forEach(n => g.connect(n)); o.start(t); o.stop(t + len + .05); };
  return {
    get on() { return on; },
    toggle() { if (!(window.AudioContext || window.webkitAudioContext)) return false; on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); next = now() + 4; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? .85 : 0, now(), .35); if (!on) setTimeout(() => !on && ctx.suspend(), 1400); } return on; },
    hold(v) { if (ctx && on) v ? ctx.suspend() : ctx.resume(); },
    // the doors let the morning in; breath is heard only as air
    follow(open, air) { if (!on || !ctx) return; const t = now(); tint.frequency.setTargetAtTime(260 + 900 * open, t, .5); wind.gain.setTargetAtTime(.05 + .11 * open, t, .5); leaves.gain.setTargetAtTime(.022 * open, t, .5); breath.tone.setTargetAtTime(air < 0 ? 1050 : 560, t, .12); breath.gain.setTargetAtTime(Math.min(.09, Math.abs(air) * .11), t, .16); },
    // a bowl: five partials, each a pair that beats slowly against itself
    bell() { if (!on || !ctx) return; const t = now(), f = 232; [[1, .9, .17, 11], [2.71, 1.3, .085, 7.5], [5.15, 1.9, .036, 4.2], [8.1, 2.4, .014, 2.4], [11.6, 3.1, .007, 1.3]].forEach(([k, beat, v, len]) => { strike(f * k - beat / 2, t, len, v, [master, hall]); strike(f * k + beat / 2, t, len * .92, v * .8, [master, hall]); }); strike(1900, t, .05, .02, [hall]); },
    // now and then a bird outside, once the doors stand open
    tick(open) { if (!on || !ctx || now() < next) return; let t = now(); next = t + 7 + Math.random() * 12; if (open < .3) return; const f = 2300 + Math.random() * 1100, n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { strike(f * (.9 + Math.random() * .3), t, .10 + Math.random() * .1, .010 * open, [master, hall]); t += .13 + Math.random() * .12; } },
    close() { ctx?.close(); }
  };
}
