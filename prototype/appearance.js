// Shared by the landing page and app. Resolve once per visit using local calendar dates.
const lakeAppearance = (() => {
  const key = "foobow.appearance.v1";
  const seasons = ["spring","summer","autumn","winter"];
  const system = matchMedia("(prefers-color-scheme: dark)");
  const now = new Date();
  // Only versioned IDs persist. The filenames are chosen from this build,
  // never from a URL or data read from a visitor's storage.
  const collections = new Map([
    // One shore through the whole year. Every season has a painting for the day and one for the night.
    ["year-v1", {year:{spring:["year/spring","year/spring-night"],summer:["year/summer","year/summer-night"],autumn:["year/autumn","year/autumn-night"],winter:["year/winter","year/winter-night"]}, name:{en:"One shore, four seasons","zh-Hans":"一岸四时",fr:"Une rive, quatre saisons",es:"Una orilla, cuatro estaciones",th:"ฝั่งเดียว สี่ฤดู",ja:"ひとつの岸、四つの季節"}}],
    ["lake-v1", {art:["arrival","dawn"], name:{en:"East Lake","zh-Hans":"东湖烟波",fr:"Lac de l’Est",es:"Lago del Este",th:"ทะเลสาบตะวันออก",ja:"東湖の波"}}],
    ["garden-v1", {art:["stream","village"], name:{en:"Garden paths","zh-Hans":"溪山花径",fr:"Sentiers du jardin",es:"Jardines",th:"ทางเดินในสวน",ja:"庭の小道"}}]
  ]);
  // Original Web Audio arrangements. Timing in seconds, pitches in MIDI notes.
  const scores = new Map([
    ["lake-v1", {
      name:{en:"Still Water","zh-Hans":"静水",fr:"Eau calme",es:"Agua tranquila",th:"ผืนน้ำสงบ",ja:"静かな湖"},
      length:8, times:[0,1.4,2.2,4,5.6], attack:.09, decay:3.8, overtone:.032,
      phrases:[[50,69,73,76,73,69],[45,64,69,71,73,69],[47,66,69,76,78,76],[50,73,71,69,64,62]]
    }],
    ["bamboo-v1", {
      name:{en:"Bamboo Rain","zh-Hans":"竹间雨",fr:"Pluie sur le bambou",es:"Lluvia en el bambú",th:"ฝนในกอไผ่",ja:"竹林の雨"},
      length:7.5, times:[0,.72,2.4,3.12,5.1], attack:.045, decay:2.65, overtone:.046,
      phrases:[[48,67,72,74,76,72],[43,67,64,62,67,69],[45,69,72,76,74,72],[48,67,64,62,60,55]]
    }],
    ["moon-v1", {
      name:{en:"Reeds in Moonlight","zh-Hans":"芦间月",fr:"Roseaux au clair de lune",es:"Juncos bajo la luna",th:"กออ้อใต้แสงจันทร์",ja:"月と葦"},
      length:11, times:[0,2.35,4.1,6.45,8.2], attack:.47, decay:5.6, overtone:.016,
      phrases:[[41,60,65,67,69,67],[45,64,69,72,69,64],[43,62,60,55,60,62],[41,60,57,53,57,60]]
    }]
  ]);
  const choice = { cadence:"monthly", season:"spring", mode:"system", collection:"year-v1", score:"lake-v1" };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved) {
      const legacy = JSON.parse(localStorage.getItem("foobow.prototype.state.v1"))?.theme;
      if (["dark","light"].includes(legacy)) choice.mode = legacy;
    } else {
      if (collections.has(saved.collection)) choice.collection = saved.collection;
      if (scores.has(saved.score)) choice.score=saved.score;
      if (["monthly","weekly","fixed"].includes(saved.cadence)) choice.cadence = saved.cadence;
      if (seasons.includes(saved.season)) choice.season = saved.season;
      if (["light","dark","system"].includes(saved.mode)) choice.mode = saved.mode;
    }
  } catch { /* Defaults also work without storage. */ }

  function resolve(preference=choice) {
    const date = new Date(now);
    const weekly = preference.cadence === "weekly";
    if (weekly) date.setDate(date.getDate() - (date.getDay()+6)%7);
    const month = date.getMonth();
    const monday = Date.UTC(date.getFullYear(),month,date.getDate());
    const slot = weekly ? Math.floor(monday/604800000) : month;
    const collection = collections.has(preference.collection) ? preference.collection : "year-v1";
    const {year,art} = collections.get(collection);
    // The four seasons turn with the calendar, or one comes after the other every Monday.
    const season = preference.cadence === "fixed" ? preference.season
      : year && weekly ? seasons[slot%4] : seasons[Math.floor(((month+10)%12)/3)];
    const light = preference.mode === "system" ? (system.matches ? "dark" : "light") : preference.mode;
    const variant = preference.cadence === "fixed" ? seasons.indexOf(season) : slot;
    return {season,light,collection,art:year ? year[season][light === "dark" ? 1 : 0] : art[variant % art.length]};
  }
  function options(select, locale) {
    const menus = [
      [select,collections,choice.collection,{en:"Collection","zh-Hans":"风景集",fr:"Collection",es:"Colección",th:"ชุดภาพ",ja:"風景集"}],
      [document.getElementById("soundtrack"),scores,choice.score,{en:"Music","zh-Hans":"曲目",fr:"Musique",es:"Música",th:"ดนตรี",ja:"曲目"}]
    ];
    for (const [menu,entries,current,title] of menus) {
      menu.replaceChildren(...Array.from(entries, ([id,{name}])=>new Option(name[locale] || name.en, id)));
      menu.value=current;
      menu.previousElementSibling.textContent = title[locale] || title.en;
    }
  }
  function paint(img, frame, scene, root="") {
    frame.dataset.season = scene.season;
    frame.dataset.light = scene.light;
    frame.dataset.collection = scene.collection;
    const folder = root + "assets/lake/";
    const src = folder + scene.art + ".webp";
    if (img.dataset.requested === src) return;
    img.dataset.requested = src;
    img.onerror = () => {
      img.onerror = null;
      frame.dataset.collection = "lake-v1";
      if (scene.art !== "arrival") img.src = folder + "arrival.webp";
    };
    if (img.getAttribute("src") !== src) img.src = src;
  }
  function save(next) {
    const previous=choice.score;
    Object.assign(choice,next);
    if (!scores.has(choice.score)) choice.score="lake-v1";
    if (previous!==choice.score) document.dispatchEvent(new Event("lake-score"));
    try { localStorage.setItem(key,JSON.stringify(choice)); }
    catch { /* This page keeps the selection until navigation. */ }
  }
  return { lists:{collection:collections, score:scores}, choice, seasons, system, resolve, save, options, paint, get score(){ return scores.get(choice.score); } };
})();
