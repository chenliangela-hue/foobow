// Match the two existing catalog namespaces without changing public IDs.
const lake = { id: 'deed_release_fish', slug: 'release-fish' };
const lantern = { id: 'deed_send_blessing', slug: 'anonymous-blessing' };
const coast = { id: 'deed_clean_beach', slug: 'coastline-cleanup' };
const crossing = { id: 'deed_elder_crossing', slug: 'elder-crosswalk' };
const choices = { calm: lake, heavy: lantern, lonely: lantern, grateful: crossing, hopeful: coast, anxious: lake };

export function dailyChoice(mood) {
  return Object.hasOwn(choices, mood) ? choices[mood] : lake;
}
