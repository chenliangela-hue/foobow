// Three bronze bells in an open valley. Everything is made on the spot, no recording: the bells, the wind, the last drops from the roof.
// A bell is a handful of pure tones that do not fit together quite evenly, each in two slightly different copies: that slow beating is what makes bronze sound like bronze.
export const BELL = [[.5, .34, 1.5], [1, 1, 1], [1.19, .46, .8], [1.56, .30, .6], [2, .50, .55], [2.66, .22, .34], [3.01, .16, .26], [4.1, .10, .16]]; // height, strength, how long
export const HEIGHTS = [659.26, 440, 587.33];   // the small, the large and the middle bell: E, A and D go together in any order
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, air, leaves, pads, on = false, drip = 0; const R_ = Math.random, now = () => ctx.currentTime;
  const gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); return p; }, filter = (type, f, q = .6) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  function open() {
    ctx = make(); const R = ctx.sampleRate; master = gain(0); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 4; master.connect(c).connect(ctx.destination); } dry = gain(1); dry.connect(master);
    // the valley answers late and for a long time, and it keeps the low tones longest
    { const b = ctx.createBuffer(2, R * 4.5 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((R_() * 2 - 1) - l) * (.5 - .42 * Math.sqrt(u)); d[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * .03)); } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.55)).connect(master); }
    const n = R * 9, b = ctx.createBuffer(2, n, R), K = R * .3 | 0; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { a += ((R_() * 2 - 1) - a) * .09; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[n - K + i] * Math.sqrt(1 - u); } }
    const stream = (type, f, q) => { const s = ctx.createBufferSource(), t = filter(type, f, q), g = gain(0); s.buffer = b; s.loop = true; s.loopEnd = (n - K) / R; g.tone = t.frequency; s.connect(t).connect(g).connect(dry); s.start(0, R_() * 5); return g; };
    air = stream('bandpass', 320, .5); leaves = stream('highpass', 2600, .4);
    pads = [110, 164.81, 220, 293.66].map((f, i) => { const g = gain(0), l = filter('lowpass', 700); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g.gain; });
  }
  function ring(bell, loud, pan) {
    const t = now() + .01, p = side(pan), long = [3.4, 5.4, 4.2][bell], f = HEIGHTS[bell]; p.connect(gain(.75)).connect(dry); p.connect(gain(.9)).connect(hall);
    // a soft touch wakes the low tones, a firmer one the bright ones too
    for (const [k, a, l] of BELL) for (const d of [-1, 1]) { const o = ctx.createOscillator(), g = gain(0), end = t + long * l * (.7 + .5 * loud), level = .034 * a * (.25 + .75 * loud) * (k > 1.9 ? .25 + loud : 1); o.frequency.value = f * k + d * (.35 + .22 * k); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + .004 + .006 * (1 - loud)); g.gain.exponentialRampToValueAtTime(1e-5, end); o.connect(g).connect(p); o.start(t); o.stop(end + .05); }
  }
  function drop() { const t = now() + .01, o = ctx.createOscillator(), g = gain(0), f = 900 + R_() * 900; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.018, t + .004); g.gain.exponentialRampToValueAtTime(1e-5, t + .11); const p = side(R_() * 1.4 - .7); o.connect(g).connect(p); p.connect(hall); p.connect(dry); o.start(t); o.stop(t + .15); }
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.1 : 0, now(), .5); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    // air: how strongly the wind blows, evening 0..1, far 0..1: how far the visitor has walked away
    follow({ events, clock, air: blow, evening, far = 0 }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .8) => n.setTargetAtTime(x, t, k);
      set(air.gain, .05 + .34 * blow); set(air.tone, 240 + 420 * blow); set(leaves.gain, .05 * Math.max(0, blow - .15)); pads.forEach((g, i) => set(g, .015 * [1, .7, .5, .35][i] * Math.max(0, evening * 1.4 - .4), 3));
      for (const e of events) if (e.kind === 'ring') ring(e.bell, e.loud * (1 - .6 * far), [-.5, 0, .5][e.bell] * (1 - far));
      if (clock > drip) { if (drip && evening < .5) drop(); drip = clock + .7 + R_() * 2.4; }
    },
    close() { ctx?.close?.(); }
  };
}
