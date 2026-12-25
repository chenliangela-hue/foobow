// One opt-in player. A score change fades the current phrase into a fresh one.
(() => {
  const home = document.getElementById("homeKoi") ? document.getElementById("languageSelect") : null;
  const homeLabels = {
    en: ["Play music", "Pause music", "Volume"], "zh-Hans": ["听音乐","暂停音乐","音量"],
    fr: ["Musique","Pause","Volume"], es: ["Música","Pausa","Volumen"],
    ja: ["音楽","一時停止","音量"], th: ["ฟังเพลง","หยุดเพลง","เสียง"]
  };
  const buttons = document.querySelectorAll("[data-lake-song]");
  const volume = document.getElementById("lakeVolume");
  const Audio = window.AudioContext || window.webkitAudioContext;
  let session;
  let phrase = 0;

  function timbres(ctx) {
    const wave = harmonics => ctx.createPeriodicWave(
      new Float32Array(harmonics.length),new Float32Array(harmonics)
    );
    return {
      pluck:wave([0,1,.32,.17,.055,.061,.023,.009]),
      breath:wave([0,1,.095,.14,.012,.03]),
      drone:wave([0,1,.27,.09,.047])
    };
  }

  function tone({ctx, mix, voices}, note, at, sustain, level) {
    const score=lakeAppearance.score;
    const source = ctx.createOscillator();
    source.setPeriodicWave(sustain ? voices.drone : score.attack < .08 ? voices.pluck : voices.breath);
    const envelope = ctx.createGain();
    source.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(level, at + (sustain ? 1.6 : score.attack));
    const end = at + (sustain ? score.length+1 : score.decay);
    envelope.gain.exponentialRampToValueAtTime(level*.15, at+(end-at)*.61);
    envelope.gain.exponentialRampToValueAtTime(.00001, end);
    source.connect(envelope).connect(mix);
    source.start(at);
    source.stop(end);
  }

  function schedule(track) {
    if (track !== session) return;
    const {phrases,length,times,overtone}=lakeAppearance.score;
    const [root, ...melody] = phrases[phrase];
    phrase = (phrase + 1) % phrases.length;
    const start = Math.max(track.next, track.ctx.currentTime + .05);
    tone(track, root, start, true, .25);
    tone(track, root + 7, start + .32, true, .11);
    melody.forEach((note, index) => {
      const at = start + times[index];
      tone(track, note, at, false, [.27,.18,.24,.21,.16][index]);
      tone(track, note + 12, at + .018, false, overtone);
    });
    track.next = start + length;
    track.timer = setTimeout(() => schedule(track), (track.next - track.ctx.currentTime - .5) * 1000);
  }

  function render() {
    const words = home ? (homeLabels[home.value] || homeLabels.en) : null;
    for (const button of buttons) {
      button.textContent = button.dataset.frameWord || (words ? words[session ? 1 : 0] : dictionary()[session ? "pauseSong" : "playSong"]);
      button.setAttribute("aria-pressed", String(Boolean(session)));
      button.disabled = !Audio;
    }
    volume.setAttribute("aria-label", words ? words[2] : dictionary().songVolume);
    volume.hidden = !session;
    const mute = document.getElementById("swimMute");
    if (mute) mute.hidden = !session;
  }

  function stop() {
    if (!session) return;
    const {ctx, bus, timer} = session;
    session = null;
    clearTimeout(timer);
    bus.gain.setTargetAtTime(0, ctx.currentTime, .025);
    setTimeout(() => ctx.close().catch(() => {}), 160);
    render();
  }

  async function toggle() {
    if (session) return stop();
    let ctx;
    try {
      ctx = new Audio();
      const bus = ctx.createGain();
      bus.gain.value = volume.valueAsNumber / 300;
      const water = ctx.createBiquadFilter();
      water.type = "lowpass";
      water.frequency.value = 18000;
      water.Q.value = -4;
      bus.connect(water);
      water.connect(ctx.destination);
      const mix = ctx.createGain();
      mix.connect(bus);
      // Opposing, non-recursive reflections leave room between phrases.
      for (const [seconds,pan,amount] of [[.185,-.46,.17],[.38,.52,.11],[.72,-.21,.055]]) {
        const delay=ctx.createDelay(1);
        const gain=ctx.createGain();
        const side=ctx.createStereoPanner();
        delay.delayTime.value=seconds;
        gain.gain.value=amount;
        side.pan.value=pan;
        bus.connect(delay).connect(gain).connect(side).connect(water);
      }
      session = {ctx, bus, mix, water, voices:timbres(ctx), next: 0};
      if (!home && soundscapePlaying) document.getElementById("soundscapeToggle").click();
      if (!home && !getSanskritAudioEl().paused) toggleChantPlayback();
      render();
      await ctx.resume();
      if (session?.ctx === ctx) schedule(session);
    } catch {
      if (session?.ctx === ctx) stop();
      else if (ctx) ctx.close().catch(() => {});
    }
  }

  for (const button of buttons) button.addEventListener("click", toggle);
  document.addEventListener("lake-score", () => {
    phrase=0;
    if (!session || session.ctx.state !== "running") return;
    const {ctx,mix,bus,timer}=session;
    clearTimeout(timer);
    mix.gain.setTargetAtTime(0,ctx.currentTime,.15);
    setTimeout(()=>mix.disconnect(),1200);
    session.mix=ctx.createGain();
    session.mix.gain.setValueAtTime(0,ctx.currentTime);
    session.mix.gain.linearRampToValueAtTime(1,ctx.currentTime+.55);
    session.mix.connect(bus);
    session.next=ctx.currentTime;
    schedule(session);
  });
  function changeDepth(below) {
    if (!session) return;
    const {ctx,water} = session;
    water.frequency.setTargetAtTime(below ? 920 : 18000,ctx.currentTime,below ? .22 : .35);
  }
  document.addEventListener("submerge", () => {
    changeDepth(true);
    render();
  });
  document.addEventListener("surface", () => changeDepth(false));
  document.addEventListener("stop-lake-song", stop);
  // Echo the current phrase only when the visitor has started the music.
  let lastRipple = -Infinity;
  document.addEventListener("koi-release", () => {
    if (!session || document.hidden || performance.now() - lastRipple < 450) return;
    lastRipple = performance.now();
    const {phrases}=lakeAppearance.score;
    const melody = phrases[(phrase + phrases.length - 1) % phrases.length];
    tone(session, melody[2] + 12, session.ctx.currentTime + .03, false, .12);
  });
  volume.addEventListener("input", () => {
    if (session) session.bus.gain.setTargetAtTime(volume.valueAsNumber / 300, session.ctx.currentTime, .05);
  });
  (home || document.getElementById("languageSelect")).addEventListener("change", render);
  if (home) document.addEventListener("DOMContentLoaded", render);
  document.getElementById("soundscapeToggle")?.addEventListener("click", () => {
    if (soundscapePlaying) stop();
  });
  if (!home) getSanskritAudioEl().addEventListener("play", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);
  render();
})();
