// What waits behind each of the five doors: the kinds of deeds the site already has, in the order of the houses.
export const ROOMS = [
  { id: 'elders', deeds: ['elder-crosswalk', 'call-elder', 'teach-phone', 'care-home-flowers'] },
  { id: 'learning', deeds: ['read-aloud', 'share-skill', 'donate-book'] },
  { id: 'community', deeds: ['food-drive', 'soup-kitchen', 'carry-groceries'] },
  { id: 'animals', deeds: ['shelter-day', 'walk-neighbour-dog'] },
  { id: 'environment', deeds: ['unplug-devices'] }
];
export const doorOf = id => { const n = ROOMS.findIndex(r => r.id === id); return n < 0 ? null : n; };
// Every deed keeps the address it always had.
export const deedAddress = (deed, lang) => `../../app/?${new URLSearchParams({ view: 'deeds', deed, place: 'street', lang })}`;
// This page's own address while somebody is away at a deed: going back leads to the same door. It names the kind of deed, never the deed.
export function homeOf(search, door, lang) { const q = new URLSearchParams(search); q.set('door', ROOMS[door].id); q.set('lang', lang); return `?${q}`; }
