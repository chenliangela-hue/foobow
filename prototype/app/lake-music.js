// Still Water. Four eight-second phrases, with room for the tail of each note.
(() => {
  const home = document.getElementById("langSelect");
  const homeLabels = {
    en: ["Play music", "Pause music", "Volume"], "zh-Hans": ["听音乐","暂停音乐","音量"],
    fr: ["Musique","Pause","Volume"], es: ["Música","Pausa","Volumen"],
    ja: ["音楽","一時停止","音量"], th: ["ฟังเพลง","หยุดเพลง","เสียง"]
  };
  const phrases = [
    [50, 69, 73, 76, 73, 69],
    [45, 64, 69, 71, 73, 69],
    [47, 66, 69, 76, 78, 76],
    [50, 73, 71, 69, 64, 62]
  ];
  const buttons = document.querySelectorAll("[data-lake-song]");
  const volume = document.getElementById("lakeVolume");
  const Audio = window.AudioContext || window.webkitAudioContext;
  let session;
  let phrase = 0;

  function tone({ctx, bus}, note, at, sustain, level) {
    const source = ctx.createOscillator();
    const envelope = ctx.createGain();
    source.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(level, at + (sustain ? 1.6 : .09));
    const end = at + (sustain ? 9 : 3.8);
    envelope.gain.exponentialRampToValueAtTime(.00001, end);
    source.connect(envelope).connect(bus);
    source.start(at);
    source.stop(end);
  }

  function schedule(track) {
    if (track !== session) return;
    const [root, ...melody] = phrases[phrase];
    phrase = (phrase + 1) % phrases.length;
    const start = Math.max(track.next, track.ctx.currentTime + .05);
    tone(track, root, start, true, .25);
    tone(track, root + 7, start + .32, true, .11);
    melody.forEach((note, index) => {
      const at = start + [0, 1.4, 2.2, 4, 5.6][index];
      tone(track, note, at, false, .28);
      tone(track, note + 12, at + .018, false, .032);
    });
    track.next = start + 8;
    track.timer = setTimeout(() => schedule(track), (track.next - track.ctx.currentTime - .5) * 1000);
  }

  function render() {
    const words = home ? (homeLabels[home.value] || homeLabels.en) : null;
    for (const button of buttons) {
      button.textContent = words ? words[session ? 1 : 0] : dictionary()[session ? "pauseSong" : "playSong"];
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
      session = {ctx, bus, water, next: 0};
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
