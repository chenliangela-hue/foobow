// Everything Foobow keeps in this browser. The privacy page, the saved copy and
// "clear everything" all read this one list, so a promise made there stays true.
// A new thing to keep must be added here; tests/on-device.test.mjs checks it.
// The admin console's own keys are never listed: they are not a visitor's data.
const onDevice = (() => {
  const kept = {
    visits:["foobow.visits.v1"],
    choices:["foobow.locale.v1","foobow.appearance.v1","foobow.region"],
    play:["foobow.prototype.state.v1","foobow.peaceGarden.v1","foobow.kindnessGarden","foobow.kindnessQuest.v1",
      "foobow.lovingKindnessLantern.v1","foobow.fiveSenses.v1","foobow.sanctuary.prototype.v1"],
    account:["foobow.account.v1","foobow_user_session"]
  };
  function read(key) {
    const raw = localStorage.getItem(key);
    try { return JSON.parse(raw); } catch { return raw; }
  }
  return {
    keys:Object.values(kept).flat(),
    has:group => kept[group].some(key => localStorage.getItem(key) !== null),
    visits() { const rows = read(kept.visits[0]); return Array.isArray(rows) ? rows.length : 0; },
    // The sign-in stays out of the copy: people send such files to each other.
    copy() {
      const keys = [...kept.visits,...kept.choices,...kept.play].filter(key => localStorage.getItem(key) !== null);
      return {app:"foobow",savedAt:new Date().toISOString(),kept:Object.fromEntries(keys.map(key => [key,read(key)]))};
    },
    clear(...groups) { for (const group of groups.length ? groups : Object.keys(kept)) kept[group].forEach(key => localStorage.removeItem(key)); }
  };
})();
