// Silent until asked. Everything is made on the spot: wind in leaves, a far bird, water on earth, a soft pat.
export function createSound() {
  let ctx, master, water, on = false, next = 0, noise; const now = () => ctx.currentTime;
  const filter = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  function open() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); master = gain(0); master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .96 + (Math.random() * 2 - 1) * .11; d[i] = b; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); }
    const loop = () => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.loopEnd = 5 - 4000 / ctx.sampleRate; s.start(0, Math.random() * 3); return s; }, sway = (rate, depth, to) => { const o = ctx.createOscillator(), g = gain(depth); o.frequency.value = rate; o.connect(g).connect(to); o.start(); };
    const wind = filter('bandpass', 420, .5), w = gain(.15), rustle = filter('highpass', 2600, .3), r = gain(.030); loop().connect(wind).connect(w).connect(master); loop().connect(rustle).connect(r).connect(master); sway(.07, .07, w.gain); sway(.11, 160, wind.frequency); sway(.09, .018, r.gain);
    water = gain(0); const a = filter('bandpass', 900, 1.1), c = filter('bandpass', 2300, .9), h = gain(.5); loop().connect(a).connect(water); loop().connect(c).connect(h).connect(water); sway(7.3, 260, a.frequency); sway(11.9, 420, c.frequency); water.connect(master);
  }
  const tone = (f0, f1, t, len, v) => { const o = ctx.createOscillator(), g = gain(0); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .2); g.gain.exponentialRampToValueAtTime(.0003, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len + .05); };
  return {
    get on() { return on; },
    toggle() { if (!(window.AudioContext || window.webkitAudioContext)) return false; on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); next = now() + 2.5; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? .85 : 0, now(), .35); if (!on) setTimeout(() => !on && ctx.suspend(), 1400); } return on; },
    hold(v) { if (ctx && on) v ? ctx.suspend() : ctx.resume(); },
    pour(v) { if (ctx) water.gain.setTargetAtTime(v ? .20 : 0, now(), v ? .12 : .18); },
    pat() { if (!on || !ctx) return; const t = now(); tone(150, 62, t, .20, .34); const s = ctx.createBufferSource(), f = filter('lowpass', 700, .4), g = gain(0); s.buffer = noise; g.gain.setValueAtTime(.34, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 3, .2); },
    leaf() { if (on && ctx) { const t = now(); tone(1400 + Math.random() * 500, 2300, t, .12, .035); } },
    // now and then a bird, never twice the same
    tick() { if (!on || !ctx || now() < next) return; let t = now(); const f = 2300 + Math.random() * 1300, n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) { tone(f * (1 + Math.random() * .12), f * (.82 + Math.random() * .4), t, .07 + Math.random() * .09, .022); t += .11 + Math.random() * .12; } next = t + 6 + Math.random() * 11; },
    close() { ctx?.close(); }
  };
}
