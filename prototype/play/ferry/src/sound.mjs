// A wide river before dawn. Everything is made on the spot, no recording: water along the planks, the creak of the oar, wings, a few far notes when the sun comes.
export const NOTES = [146.83, 220, 293.66, 369.99, 440, 587.33]; // the morning opens upwards, from D
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, dry, deep, lap, pads, on = false, next = 0, drip = 0; const R_ = Math.random, now = () => ctx.currentTime;
  const gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; }, side = x => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); return p; }, filter = (type, f, q = .6) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  let noise;
  function open() {
    ctx = make(); const R = ctx.sampleRate; master = gain(0); { const c = ctx.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 4; master.connect(c).connect(ctx.destination); } dry = gain(1); dry.connect(master);
    { const b = ctx.createBuffer(2, R * 3.6 | 0, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((R_() * 2 - 1) - l) * (.45 - .36 * Math.sqrt(u)); d[i] = l * (1 - u) ** 3 * Math.min(1, i / (R * .02)); } } hall = ctx.createConvolver(); hall.buffer = b; hall.connect(gain(.5)).connect(master); }
    const n = R * 9, K = R * .3 | 0; noise = ctx.createBuffer(2, n, R); for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { a += ((R_() * 2 - 1) - a) * .09; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[n - K + i] * Math.sqrt(1 - u); } }
    const stream = (type, f, q) => { const s = ctx.createBufferSource(), t = filter(type, f, q), g = gain(0); s.buffer = noise; s.loop = true; s.loopEnd = (n - K) / R; g.tone = t.frequency; s.connect(t).connect(g).connect(dry); s.start(0, R_() * 5); return g; };
    deep = stream('lowpass', 260, .4); lap = stream('bandpass', 760, .7);
    pads = NOTES.slice(0, 4).map((f, i) => { const g = gain(0), l = filter('lowpass', 800); for (const d of [-1, 1]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f / 2; o.detune.value = d * (3 + i); o.connect(l); o.start(0); } l.connect(g); g.connect(master); g.connect(hall); return g.gain; });
  }
  // a short breath of noise that swells and sinks: water pushed aside, or a wing
  function swell(f, to, loud, long, pan, late = 0) { const t = now() + .01 + late, s = ctx.createBufferSource(), b = filter('bandpass', f, .9), g = gain(0), p = side(pan); s.buffer = noise; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + long * .35); g.gain.exponentialRampToValueAtTime(1e-4, t + long); s.connect(b).connect(g).connect(p); p.connect(dry); p.connect(hall); s.start(t, R_() * 6, long + .1); }
  // wood on wood: two dull tones that slide a little
  function creak(pan, loud) { const t = now() + .01, p = side(pan); p.connect(dry); p.connect(hall); for (const [f, a] of [[172, 1], [263, .5], [418, .22]]) { const o = ctx.createOscillator(), g = gain(0); o.type = 'triangle'; o.frequency.setValueAtTime(f * (.96 + .08 * R_()), t); o.frequency.linearRampToValueAtTime(f * 1.09, t + .16); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.030 * a * loud, t + .03); g.gain.exponentialRampToValueAtTime(1e-5, t + .26); o.connect(g).connect(p); o.start(t); o.stop(t + .3); } }
  function note(f, loud) { const t = now() + .02, g = gain(0), p = side(R_() * .8 - .4); p.connect(hall); p.connect(gain(.4)).connect(dry); for (const [k, a] of [[1, 1], [2, .28], [3, .09]]) { const o = ctx.createOscillator(); o.frequency.value = f * k; o.connect(gain(a)).connect(g); o.start(t); o.stop(t + 4.2); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .03); g.gain.exponentialRampToValueAtTime(1e-5, t + 4); g.connect(p); }
  function drop() { const t = now() + .01, o = ctx.createOscillator(), g = gain(0), f = 520 + R_() * 700; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + .06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.016, t + .004); g.gain.exponentialRampToValueAtTime(1e-5, t + .13); const p = side(R_() * 1.4 - .7); o.connect(g).connect(p); p.connect(hall); p.connect(dry); o.start(t); o.stop(t + .17); }
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? 1.1 : 0, now(), .5); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    // speed: how fast the boat glides, morning 0..1, far 0..1: how much of the visit already lies behind
    follow({ events, clock, speed = 0, morning = 0, far = 0 }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .8) => n.setTargetAtTime(x, t, k), go = Math.min(1, speed / .1);
      set(deep.gain, .30 - .08 * far); set(lap.gain, .030 + .10 * go); set(lap.tone, 620 + 420 * go, .5); pads.forEach((g, i) => set(g, .020 * [1, .7, .5, .32][i] * Math.max(0, morning * 1.3 - .3), 3));
      for (const e of events) { if (e.kind === 'stroke') { creak(e.side * .35, .5 + .5 * e.loud); swell(420, 950, .22 * (.4 + .6 * e.loud), 1.1, e.side * .5, .12); if (morning > .15) note(NOTES[Math.min(NOTES.length - 1, Math.floor(R_() * (2 + morning * 4)))], .020); } if (e.kind === 'birds') for (let i = 0; i < 14; i++) swell(900, 420, .05 * (1 - i / 18), .22, -.4 + i * .06, i * .21); if (e.kind === 'touch') { creak(0, 1); swell(300, 160, .3, .7, 0); } }
      if (clock > drip) { if (drip) drop(); drip = clock + 1.2 + R_() * 3.6; } if (far > 0 && clock > next) { if (next) note(NOTES[Math.floor(R_() * NOTES.length)], .018); next = clock + 2.5 + R_() * 3; }
    },
    close() { ctx?.close?.(); }
  };
}
