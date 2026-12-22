// Shared by the landing page and app. Resolve once per visit using local calendar dates.
const lakeAppearance = (() => {
  const key = "foobow.appearance.v1";
  const seasons = ["spring","summer","autumn","winter"];
  const system = matchMedia("(prefers-color-scheme: dark)");
  const now = new Date();
  // Only versioned IDs persist. The filenames are chosen from this build,
  // never from a URL or data read from a visitor's storage.
  const collections = new Map([
    ["lake-v1", {art:["arrival","dawn"], name:{en:"East Lake","zh-Hans":"东湖烟波",fr:"Lac de l’Est",es:"Lago del Este",th:"ทะเลสาบตะวันออก",ja:"東湖の波"}}],
    ["garden-v1", {art:["stream","village"], name:{en:"Garden paths","zh-Hans":"溪山花径",fr:"Sentiers du jardin",es:"Jardines",th:"ทางเดินในสวน",ja:"庭の小道"}}]
  ]);
  const choice = { cadence:"monthly", season:"spring", mode:"system", collection:"lake-v1" };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved) {
      const legacy = JSON.parse(localStorage.getItem("foobow.prototype.state.v1"))?.theme;
      if (["dark","light"].includes(legacy)) choice.mode = legacy;
    } else {
      if (collections.has(saved.collection)) choice.collection = saved.collection;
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
    const season = preference.cadence === "fixed" ? preference.season : seasons[Math.floor(((month+10)%12)/3)];
    const light = preference.mode === "system" ? (system.matches ? "dark" : "light") : preference.mode;
    const variant = preference.cadence === "fixed" ? seasons.indexOf(season) : slot;
    const collection = collections.has(preference.collection) ? preference.collection : "lake-v1";
    const plates = collections.get(collection).art;
    return {season,light,collection,art:plates[variant % plates.length]};
  }
  function options(select, locale) {
    const items = Array.from(collections, ([id,{name}])=>new Option(name[locale] || name.en, id));
    select.replaceChildren(...items);
    select.value = choice.collection;
    select.previousElementSibling.textContent = ({
      en:"Collection","zh-Hans":"风景集",fr:"Collection",es:"Colección",th:"ชุดภาพ",ja:"風景集"
    })[locale] || "Collection";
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
    Object.assign(choice,next);
    try { localStorage.setItem(key,JSON.stringify(choice)); }
    catch { /* This page keeps the selection until navigation. */ }
  }
  return { choice, seasons, system, resolve, save, options, paint };
})();
