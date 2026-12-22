// Silent until asked. One mix: the approved piece, the lake, and drops made on the spot.
// Going under closes a low-pass over everything, so the whole world softens at once.
export function createSound(url) {
  let ctx, master, soften, on = false, under = false, loading;
  const now = () => ctx.currentTime;
  function open() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; soften = ctx.createBiquadFilter(); soften.type = 'lowpass'; soften.Q.value = .4; soften.frequency.value = under ? 620 : 17000;
    soften.connect(master).connect(ctx.destination);
    // lapping water: slow noise through a wandering band
    const n = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .985 + (Math.random() * 2 - 1) * .06; d[i] = b; }
    for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); }
    const lap = ctx.createBufferSource(); lap.buffer = n; lap.loop = true; lap.loopEnd = 6 - 4000 / ctx.sampleRate; const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 480; band.Q.value = .7; const swell = ctx.createGain(); swell.gain.value = .16;
    const lfo = ctx.createOscillator(), deep = ctx.createGain(); lfo.frequency.value = .11; deep.gain.value = .07; lfo.connect(deep).connect(swell.gain); lfo.start(); lap.connect(band).connect(swell).connect(soften); lap.start();
  }
  async function music() {
    if (!url) return;
    const data = await (await fetch(url)).arrayBuffer(), buffer = await ctx.decodeAudioData(data), gain = ctx.createGain(); gain.gain.value = .62; gain.connect(soften);
    const play = at => { const s = ctx.createBufferSource(), g = ctx.createGain(), fade = Math.min(3, buffer.duration / 6); s.buffer = buffer; s.connect(g).connect(gain); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + fade); g.gain.setValueAtTime(1, at + buffer.duration - fade); g.gain.linearRampToValueAtTime(0, at + buffer.duration); s.start(at); s.onended = () => play(Math.max(now(), at + buffer.duration - fade)); };
    play(now() + .1);
  }
  return {
    get on() { return on; },
    async toggle() {
      on = !on;
      if (on) { if (!ctx) open(); await ctx.resume(); loading ??= music().catch(() => { loading = null; }); }
      if (ctx) { master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(on ? .85 : 0, now(), .35); if (!on) setTimeout(() => !on && ctx.suspend(), 1400); }
      return on;
    },
    submerge(v) { if (v === under) return; under = v; if (ctx) soften.frequency.setTargetAtTime(v ? 620 : 17000, now(), v ? .22 : .35); },
    hold(v) { if (ctx && on) v ? ctx.suspend() : ctx.resume(); },
    drop(strength = 1) {
      if (!on || !ctx) return; const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), base = 520 + Math.random() * 260; o.type = 'sine';
      o.frequency.setValueAtTime(base * .62, t); o.frequency.exponentialRampToValueAtTime(base * 1.7, t + .07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.20 * strength, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + .26); o.connect(g).connect(soften); o.start(t); o.stop(t + .3);
    },
    sweep() { if (!on || !ctx) return; const t = now(), s = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1); s.buffer = b; const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1300, t + .4); f.frequency.exponentialRampToValueAtTime(260, t + 1.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.20, t + .3); g.gain.exponentialRampToValueAtTime(.0005, t + 1.55); s.connect(f).connect(g).connect(soften); s.start(t); },
    close() { ctx?.close(); }
  };
}
