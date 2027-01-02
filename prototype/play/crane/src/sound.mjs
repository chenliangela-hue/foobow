// Wide water, fine paper and a few pentatonic tones, all made here. Quiet until asked.
export const NOTES = [130.81, 164.81, 196]; // three rising notes from a pentatonic field
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, dry, hall, noise, water, rustle, flutter, voices = [], on = false, bird = 0, papers = null, lastPull = null, lastClock = 0, ending = false, suspended;
  const random = Math.random, gain = value => { const n=ctx.createGain(); n.gain.value=value; return n; };
  const filter = (type, frequency, q = .6) => { const n=ctx.createBiquadFilter(); n.type=type; n.frequency.value=frequency; n.Q.value=q; return n; };
  const pan = value => { const p=ctx.createStereoPanner(); p.pan.value=value; p.connect(dry); p.connect(hall); return p; };
  function open() {
    ctx=make(); master=gain(0); const limiter=ctx.createDynamicsCompressor(); limiter.threshold.value=-22; limiter.ratio.value=5; master.connect(limiter).connect(ctx.destination); dry=gain(1); dry.connect(master);
    const rate=ctx.sampleRate, size=rate*6, seam=rate*.2|0;
    noise=ctx.createBuffer(2,size,rate);
    for (let c=0;c<2;c++) { const data=noise.getChannelData(c); let last=0; for (let i=0;i<size;i++) { last+=(random()*2-1-last)*.23; data[i]=last; } for (let i=0;i<seam;i++) { const u=i/seam; data[i]=data[i]*Math.sqrt(u)+data[size-seam+i]*Math.sqrt(1-u); } }
    hall=ctx.createConvolver(); const room=ctx.createBuffer(2,rate*1.8|0,rate);
    for (let c=0;c<2;c++) { const data=room.getChannelData(c); for (let i=0;i<data.length;i++) data[i]=(random()*2-1)*(1-i/data.length)**3*Math.min(1,i/(rate*.02)); }
    hall.buffer=room; hall.connect(gain(.18)).connect(master);
    const stream=(type,f,q) => { const s=ctx.createBufferSource(), tone=filter(type,f,q), g=gain(0); s.buffer=noise; s.loop=true; s.loopEnd=(size-seam)/rate; s.connect(tone).connect(g).connect(dry); s.start(0,random()*3); return {volume:g.gain,pitch:tone.frequency}; };
    water=stream('lowpass',280,.4); rustle=stream('bandpass',2400,.5); flutter=stream('bandpass',1100,.4);
    for (const f of [130.81,196,329.63]) { const o=ctx.createOscillator(), g=gain(0); o.type='sine'; o.frequency.value=f; o.connect(g).connect(pan((voices.length-1)*.28)); o.start(); voices.push(g.gain); }
  }
  function tone(f, loud, long, late = 0, warmth = .1) {
    const at=ctx.currentTime+.02+late, g=gain(0), p=pan(random()*.5-.25);
    for (const [multiple,level] of [[1,1],[2,warmth],[3,warmth*.2]]) { const o=ctx.createOscillator(); o.type='sine'; o.frequency.value=f*multiple; o.connect(gain(level)).connect(g); o.start(at); o.stop(at+long+.1); }
    g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(loud,at+.018); g.gain.exponentialRampToValueAtTime(1e-5,at+long); g.connect(p);
  }
  function paper() {
    const at=ctx.currentTime+.02, s=ctx.createBufferSource(), tone=filter('bandpass',1800,.5), g=gain(0);
    s.buffer=noise; s.connect(tone).connect(g).connect(pan(0)); g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(.035,at+.045); g.gain.exponentialRampToValueAtTime(1e-5,at+.45); s.start(at); s.stop(at+.5);
  }
  function chirp(loud, late = 0, cricket = false) {
    const at=ctx.currentTime+.03+late, o=ctx.createOscillator(), g=gain(0), f=(cricket ? 3600 : 1600)+random()*700;
    o.frequency.setValueAtTime(f,at); o.frequency.exponentialRampToValueAtTime(f*1.32,at+.11); o.frequency.exponentialRampToValueAtTime(f*.94,at+.25);
    g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(loud,at+.04); g.gain.exponentialRampToValueAtTime(1e-5,at+.3); o.connect(g).connect(pan(random()*1.4-.7)); o.start(at); o.stop(at+.35);
  }
  return {
    get on(){return on;}, get context(){return ctx;},
    toggle() {
      try { on=!on; clearTimeout(suspended); if (on) { if (!ctx) open(); ctx.resume().catch(()=>{}); } }
      catch { on=false; return false; }
      if (ctx) { const at=ctx.currentTime; master.gain.cancelScheduledValues(at); master.gain.setTargetAtTime(on ? 1.8 : 0,at,.4); if (!on) suspended=setTimeout(()=>{if (!on) ctx.suspend().catch(()=>{});},1400); }
      return on;
    },
    hold(held) { if (ctx && on) (held?ctx.suspend():ctx.resume()).catch(()=>{}); },
    follow({ clock=0, wind=.4, flock=0, beat=0, pull=0, sink=0, phase, folded=0, events=[] }) {
      if (!on || !ctx) return;
      const at=ctx.currentTime, clamp=x=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0, morning=clamp(sink), breeze=clamp(wind), flying=phase==='fly' || phase==='wake', together=clamp(flock);
      if (phase==='arrive' && (lastClock>clock || ending)) { ending=false; papers=null; lastPull=null; bird=0; }
      water.volume.setTargetAtTime(.045+.02*breeze,at,1.4); water.pitch.setTargetAtTime(220+90*breeze,at,1.4);
      // A pull that stops is silent, even if no new animation frame follows it.
      const drawing=phase==='fold' && lastPull!==null && Math.abs(clamp(pull)-lastPull)>1e-5 && papers===folded;
      rustle.volume.cancelScheduledValues(at); rustle.volume.setTargetAtTime(drawing ? .026 : 0,at,.025); if (drawing) rustle.volume.setTargetAtTime(0,at+.08,.045);
      flutter.volume.setTargetAtTime(flying ? .012*(.18+.82*clamp(beat)) : 0,at,.12);
      for (let i=0;i<voices.length;i++) { const level=phase==='fly' ? (i ? .007*together : .006+.004*together) : phase==='settle' && i===0 ? .008*(1-morning) : 0; voices[i].setTargetAtTime(level,at,phase==='settle' ? 1.8 : 2.5); }
      if (papers!==null && folded>papers) for (let i=papers;i<Math.min(3,folded);i++) { paper(); tone(NOTES[i],.032,3.2,(i-papers)*.6,.12); }
      papers=folded; lastPull=clamp(pull); lastClock=clock;
      if (clock>bird) { if (bird && !ending) chirp(morning>.8 ? .004 : .0025,0,morning<.8); bird=clock+16+random()*20; }
      if (phase==='shore' && !ending) { ending=true; for (const [i,f] of [130.81,98,65.41].entries()) tone(f,.024,5.2,i*3,.08); chirp(.003,10); chirp(.002,14); }
      // Fold count, not event spelling, sounds each completed fold once. Undo can be folded anew.
    },
    close() { clearTimeout(suspended); on=false; ctx?.close?.(); }
  };
}
