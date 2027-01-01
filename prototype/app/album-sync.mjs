// The album in two places: this browser and the account. Pure rules, no page, no storage, no network.
//
// Each side only knows what it holds. To tell "new here" from "removed there", the browser remembers which visits both had the last time:
//   note = { mark, seen }     mark: which account, a random number that says nothing about the person · seen: the names of those visits
//
//   here, not there: seen before -> it was removed there, so it goes here too · never seen -> it is new here, so the account gets it
//   there, not here: seen before -> it was removed here, so it goes there too · never seen -> it is new there, so it comes here
export const nameOfVisit = visit => `${visit.activity} ${visit.date}`;
export function merge({ here, note, person, known }) {
  // Somebody else was signed in here before: what came from their account leaves with them.
  if (note?.mark !== person.mark) { const theirs = new Set(note?.seen ?? []); here = here.filter(v => !theirs.has(nameOfVisit(v))); note = null; }
  const seen = new Set(note?.seen ?? []), mine = new Set(here.map(nameOfVisit)), there = new Map(person.visits.map(v => [nameOfVisit(v), v])), rows = [], keep = [], drop = [];
  for (const visit of here) { const name = nameOfVisit(visit); if (there.has(name)) rows.push(visit); else if (!seen.has(name)) { rows.push(visit); keep.push(visit); } }
  for (const [name, visit] of there) if (!mine.has(name)) { if (seen.has(name)) { const [activity, date] = name.split(' '); drop.push({ activity, date }); } else if (known(visit)) rows.push(visit); } // a kind this page does not know yet stays where it is
  rows.sort((a, b) => b.date.localeCompare(a.date)); const held = new Set(rows.map(nameOfVisit));
  // Until the account has answered, only what both really have counts as seen, and what is still to be removed there stays remembered.
  return { rows, keep, drop, note: { mark: person.mark, seen: [...there.keys()].filter(name => held.has(name) || seen.has(name)) } };
}
// Signing out: what is safe in the account leaves this browser, what never reached it stays.
export const afterLeaving = (here, note) => { const safe = new Set(note?.seen ?? []); return here.filter(v => !safe.has(nameOfVisit(v))); };
