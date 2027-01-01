// Wind over grass, loose paper and a quiet string. No context exists until asked.
export const NOTES = [261.63, 329.63, 392]; // three rising notes from a pentatonic field
export function createSound(make = () => new (window.AudioContext || window.webkitAudioContext)()) {
  let ctx, master, dry, hall, noise, windSound, flutter, string, on = false, gust = 0, bird = 0, papers = null, ending = false, suspended;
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
    windSound=stream('lowpass',700,.4); flutter=stream('bandpass',1500,.5);
    const o=ctx.createOscillator(), g=gain(0); o.type='sine'; o.frequency.value=110; o.connect(g).connect(dry); o.start(); string={volume:g.gain,pitch:o.frequency};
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
  function chirp(loud) {
    const at=ctx.currentTime+.03, o=ctx.createOscillator(), g=gain(0), f=1600+random()*700;
    o.frequency.setValueAtTime(f,at); o.frequency.exponentialRampToValueAtTime(f*1.32,at+.11); o.frequency.exponentialRampToValueAtTime(f*.94,at+.25);
    g.gain.setValueAtTime(0,at); g.gain.linearRampToValueAtTime(loud,at+.04); g.gain.exponentialRampToValueAtTime(1e-5,at+.3); o.connect(g).connect(pan(random()*1.4-.7)); o.start(at); o.stop(at+.35);
  }
  return {
    get on(){return on;}, get context(){return ctx;},
    toggle() {
      try { on=!on; clearTimeout(suspended); if (on) { if (!ctx) open(); ctx.resume().catch(()=>{}); } }
      catch { on=false; return false; }
      if (ctx) { const at=ctx.currentTime; master.gain.cancelScheduledValues(at); master.gain.setTargetAtTime(on ? .8 : 0,at,.4); if (!on) suspended=setTimeout(()=>{if (!on) ctx.suspend().catch(()=>{});},1400); }
      return on;
    },
    hold(held) { if (ctx && on) (held?ctx.suspend():ctx.resume()).catch(()=>{}); },
    follow({ clock=0, wind=.4, pull=0, sink=0, phase, mended=0, events=[] }) {
      if (!on || !ctx) return;
      const at=ctx.currentTime, clamp=x=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0, day=Math.max(0,1-clamp(sink)*2), breeze=clamp(wind), flying=phase==='fly';
      windSound.volume.setTargetAtTime(.065+.065*breeze,at,1.4); windSound.pitch.setTargetAtTime(450+600*breeze,at,1.4);
      string.volume.setTargetAtTime(flying ? .014*clamp(pull)*day : 0,at,.6); string.pitch.setTargetAtTime(100+70*clamp(pull),at,.8);
      flutter.volume.setTargetAtTime(flying && breeze>.55 ? .024*breeze*day : 0,at,.5);
      if (papers !== null && mended>papers) {
        for (let i=papers;i<Math.min(3,mended);i++) { paper(); tone(NOTES[i],.035,2.8,(i-papers)*.45,.16); }
      }
      papers=mended;
      if (clock>bird) { if (bird && day>.5) chirp(.007*day); bird=clock+9+random()*12; }
      if (phase==='shore' && !ending) { ending=true; for (const [i,f] of [130.81,98,65.41].entries()) tone(f,.027,4.8,i*2.8,.10); }
      if (phase==='arrive') { ending=false; papers=0; if (clock<gust) bird=0; gust=clock; }
      // Paper count and phase make gestures sound once, independent of scene event spelling.
    },
    close() { clearTimeout(suspended); on=false; ctx?.close?.(); }
  };
}
