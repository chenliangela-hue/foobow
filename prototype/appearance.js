// Shared by the landing page and app. Resolve once per visit using local calendar dates.
const lakeAppearance = (() => {
  const key = "foobow.appearance.v1";
  const seasons = ["spring","summer","autumn","winter"];
  const system = matchMedia("(prefers-color-scheme: dark)");
  const now = new Date();
  const choice = { cadence:"monthly", season:"spring", mode:"system" };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved) {
      const legacy = JSON.parse(localStorage.getItem("foobow.prototype.state.v1"))?.theme;
      if (["dark","light"].includes(legacy)) choice.mode = legacy;
    } else {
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
    return {season,light,art:variant%2 ? "dawn" : "arrival"};
  }
  function save(next) {
    Object.assign(choice,next);
    try { localStorage.setItem(key,JSON.stringify(choice)); }
    catch { /* This page keeps the selection until navigation. */ }
  }
  return { choice, seasons, system, resolve, save };
})();
