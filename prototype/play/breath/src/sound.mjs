// Silent until asked. Everything is made on the spot: a night sea that breathes with the visitor, a soft chord, and somebody singing far away.
export const CHORDS = [[110, 164.81, 220, 277.18], [98, 146.83, 220, 246.94], [82.41, 164.81, 207.65, 246.94], [92.5, 138.59, 220, 277.18]];   // slow, warm, never in a hurry to resolve
const swell = (x, at, a, b) => x < at ? Math.exp(-(((x - at) / a) ** 2)) : Math.exp(-(((x - at) / b) ** 2));
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, hall, far, on = false, was = 'none', turn = 0, blown = -1, sung = 0, wasOpen = 0; const v = {}, pads = [], now = () => ctx.currentTime;
  const filter = (type, f, q = .5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }, gain = x => { const g = ctx.createGain(); g.gain.value = x; return g; };
  function open() {
    ctx = make(); master = gain(0); master.connect(ctx.destination); const R = ctx.sampleRate, K = R * .2 | 0;
    const room = (sec, dark, level) => { const b = ctx.createBuffer(2, R * sec | 0, R); for (let c = 0; c < 2; c++) { const t = b.getChannelData(c); let l = 0; for (let i = 0; i < t.length; i++) { const u = i / t.length; l += ((Math.random() * 2 - 1) - l) * (dark - dark * .85 * u); t[i] = l * (1 - u) ** 3 * Math.min(1, i / 900); } } const n = ctx.createConvolver(); n.buffer = b; n.connect(gain(level)).connect(master); return n; }; hall = room(3.2, .32, .6); far = room(5.5, .16, 1.3);
    const noise = (soft, sec) => { const b = ctx.createBuffer(2, R * sec, R); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < d.length; i++) { a += ((Math.random() * 2 - 1) - a) * soft; d[i] = a; } for (let i = 0; i < K; i++) { const u = i / K; d[i] = d[i] * Math.sqrt(u) + d[d.length - K + i] * Math.sqrt(1 - u); } } return () => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (b.length - K) / R; s.start(0); return s; }; };
    const low = noise(.05, 7), mid = noise(.4, 9), high = noise(1, 5), voice = (k, src, ...f) => { let n = src(); for (const q of f) n = n.connect(q); v[k] = gain(0); n.connect(v[k]).connect(master); };
    v.deepTone = filter('lowpass', 240); v.waveTone = filter('bandpass', 520, .45); v.pullTone = filter('bandpass', 1500, .6);
    voice('deep', low, v.deepTone); voice('wave', mid, v.waveTone); voice('fizz', high, filter('highpass', 3200), filter('lowpass', 8200)); voice('pull', mid, v.pullTone);
    for (let i = 0; i < 4; i++) { const g = gain(0), soft = filter('lowpass', 900); const o = [-1, 1].map(d => { const x = ctx.createOscillator(); x.type = i ? 'triangle' : 'sine'; x.frequency.value = CHORDS[0][i]; x.detune.value = d * (3 + i); x.connect(soft); x.start(0); return x; }); soft.connect(g); g.connect(master); g.connect(hall); pads.push({ g, o }); }
  }
  const burst = (t, len, f, q, a, rise) => { const R = ctx.sampleRate, b = ctx.createBuffer(1, len * R | 0, R), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), g = gain(0); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + rise); g.gain.setTargetAtTime(0, t + rise, (len - rise) * .24); s.connect(filter('bandpass', f, q)).connect(g); g.connect(far); g.connect(gain(.35)).connect(master); s.start(t); };
  // one long call that slides, with a little tremble. It is far away: almost only its echo is heard
  const call = (t, path, len, a) => { const g = gain(0), shake = ctx.createOscillator(), depth = gain(5), step = len / (path.length - 1), oscs = [[1, 1], [2, .28], [3, .10]].map(([k, l]) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(path[0] * k, t); path.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f * k, t + step * (i + 1))); depth.connect(o.detune); o.connect(gain(l)).connect(g); o.start(t); o.stop(t + len + .2); return o; });
    shake.frequency.value = 4.6; depth.gain.value = 16; shake.connect(depth); shake.start(t); shake.stop(t + len + .2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + len * .3); g.gain.linearRampToValueAtTime(a * .7, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len); g.connect(far); return oscs; };
  return {
    get on() { return on; }, get context() { return ctx; },
    toggle() { try { on = !on; if (on) { if (!ctx) open(); ctx.resume().catch(() => {}); } } catch { return on = false; } if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? .85 : 0, now(), .4); if (!on) setTimeout(() => !on && ctx.suspend(), 1500); } return on; },
    hold(h) { if (ctx && on) h ? ctx.suspend() : ctx.resume(); },
    // air: how full the breath is. way: in, out, or none. front: seconds since the last wave set out. push: how big it is
    follow({ air, way, front, push, tide, open: sea, blow }) {
      if (!on || !ctx) return; const t = now(), set = (n, x, k = .12) => n.setTargetAtTime(x, t, k), p = sea ? .30 : push, near = .8 + .5 * tide;
      const roll = swell(front, 2.7, 1.25, 1.1) * p, wash = swell(front, 3.6, .9, 1.9) * p; set(v.deep.gain, (sea ? .55 : .62) + 1.5 * roll, .2); set(v.deepTone.frequency, 200 + 260 * roll, .2);
      set(v.wave.gain, .020 + .40 * roll * near + .15 * wash); set(v.waveTone.frequency, 380 + 620 * roll + 240 * wash); set(v.fizz.gain, (sea ? .001 : .003) + .040 * wash * near + .012 * roll); set(v.pull.gain, way === 'in' && !sea ? .10 * Math.sin(Math.PI * Math.min(1, air * .9 + .08)) : 0, .3); set(v.pullTone.frequency, 1900 - 700 * air, .2);
      if (way === 'in' && was !== 'in') { turn++; const c = CHORDS[turn % CHORDS.length]; pads.forEach((q, i) => q.o.forEach(o => o.frequency.setTargetAtTime(c[i], t, .5))); } was = way;
      const body = .012 + .030 * air + (sea ? .016 : 0) + .010 * tide; pads.forEach((q, i) => set(q.g.gain, body * [1.25, .8, .62, .5][i] * (i < 2 || tide > .3 || sea ? 1 : .35), .7));
      if (sea && !wasOpen) sung = t + 3.5; wasOpen = sea; if (sea && blow >= 0 && blown < 0) { burst(t + .02, 2.6, 900, .5, .30, .10); burst(t + .05, 1.6, 2600, .6, .08, .06); sung = t + 3.4; } blown = sea ? blow : -1;
      if (sea && t > sung) { const r = Math.random(); call(t + .05, r < .4 ? [165, 220, 208, 330, 294] : r < .7 ? [330, 294, 220, 165] : [147, 196, 247, 220], 3.2 + Math.random() * 1.4, .16); sung = t + 7 + Math.random() * 6; }
    },
    close() { ctx?.close?.(); }
  };
}
