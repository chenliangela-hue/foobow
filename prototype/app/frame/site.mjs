// The whole site in one list. Menus, sub-menus, the contents page, addresses and back links
// are all built from it. To add a page or a game, add an entry here and its names in words.mjs.
// Waiting entries are reserved and never exposed in visitor menus.

export const GAMES = {
  koi: { folder: '../koi-release/', place: 'lake' },
  lotus: { folder: '../morning-lotus/', place: 'lake' },
  listen: { folder: '../listen/', place: 'lake' },
  letter: { folder: '../letter/', place: 'cloud-tower' },
  together: { folder: '../together/', place: 'lake-of-lamps' },
  cards: { folder: '../cards/', place: 'lake-of-lamps' },
  shore: { folder: '../shore/', place: 'lake' },
  blossom: { folder: '../blossom/', place: 'lake' },
  birds: { folder: '../birds/', place: 'lake' },
  bells: { folder: '../bells/', place: 'temple' },
  ferry: { folder: '../ferry/', place: 'river' },
  tree: { folder: '../planting/', place: 'hill' },
  cushion: { folder: '../cushion/', place: 'temple' },
  lamps: { folder: '../street/', place: 'street' },
  muyu: { folder: '../woodfish/', place: 'quiet' },
  incense: { folder: '../incense/', place: 'quiet' },
  breath: { folder: '../breath/', place: 'quiet' },
  pebbles: { folder: '../pebbles/', place: 'quiet' },
  wheel: { folder: '../wheel/', place: 'quiet' },
  lantern: { folder: '../lantern/', place: 'quiet' }
};

// A good deed that lives at a place. Its page is the deed's own; its id is the deed's id.
// A deed that has grown into a visit names the game, and its line opens that visit.
const deed = (id, more = {}) => ({ id, kind: 'deed', status: 'ready', ...more });
const waiting = (id, more = {}) => ({ id, kind: 'slot', status: 'waiting', ...more });

export const SITE = [
  { id: 'today', menu: 'none', art: 'dawn', pages: [] },

  { id: 'map', menu: 'map', art: 'arrival', pages: [
    { id: 'lake', kind: 'place', status: 'ready', setting: 'water', at: [822, 392], art: 'arrival', pages: [
      { id: 'koi', kind: 'game', game: 'koi', status: 'ready' },
      { id: 'lotus', kind: 'game', game: 'lotus', status: 'ready' },
      { id: 'listen', kind: 'game', game: 'listen', status: 'ready' },
      deed('coastline-cleanup', { game: 'shore' }),
      deed('litter-five', { game: 'blossom' }),
      deed('winter-birds', { game: 'birds' })
    ] },
    { id: 'hill', kind: 'place', status: 'ready', setting: 'hill', at: [908, 556], art: 'stream', pages: [
      { id: 'tree', kind: 'game', game: 'tree', status: 'ready' }
    ] },
    { id: 'temple', kind: 'place', status: 'ready', setting: 'temple', at: [462, 476], art: 'dawn', pages: [
      { id: 'cushion', kind: 'game', game: 'cushion', status: 'ready' },
      deed('anonymous-blessing', { game: 'bells' })
    ] },
    { id: 'street', kind: 'place', status: 'ready', setting: 'street', at: [652, 406], art: 'village', pages: [
      { id: 'lamps', kind: 'game', game: 'lamps', status: 'ready' }
    ] },
    { id: 'river', kind: 'place', status: 'ready', setting: 'river', at: [719, 251], art: 'river', pages: [
      { id: 'ferry', kind: 'game', game: 'ferry', status: 'ready' }
    ] }
  ] },

  { id: 'wishes', menu: 'side', art: 'rain-room', pages: [
    { id: 'bless', group: 'heart', kind: 'practice', status: 'ready', topic: 0, scene: 'lamp' },
    { id: 'kindness', group: 'heart', kind: 'practice', status: 'ready', topic: 1, scene: 'slip' },
    { id: 'card', group: 'heart', kind: 'card', status: 'ready' },
    { id: 'almanac', group: 'reflect', kind: 'practice', status: 'ready', topic: 2, scene: 'slip' },
    { id: 'lot', group: 'reflect', kind: 'practice', status: 'ready', topic: 3, scene: 'slip', draws: [3, 8, 9] },
    { id: 'dream', group: 'reflect', kind: 'practice', status: 'ready', topic: 5, scene: 'slip' },
    { id: 'bazi', group: 'reflect', kind: 'practice', status: 'ready', topic: 4, scene: 'slip' },
    { id: 'names', group: 'reflect', kind: 'practice', status: 'ready', topic: 6, scene: 'slip' },
    { id: 'symbols', group: 'reflect', kind: 'practice', status: 'ready', topic: 7, scene: 'slip' },
    { id: 'muyu', group: 'quiet', kind: 'game', game: 'muyu', status: 'ready' },
    { id: 'incense', group: 'quiet', kind: 'game', game: 'incense', status: 'ready' },
    { id: 'breath', group: 'quiet', kind: 'game', game: 'breath', status: 'ready' },
    { id: 'pebbles', group: 'quiet', kind: 'game', game: 'pebbles', status: 'ready' },
    { id: 'wheel', group: 'quiet', kind: 'game', game: 'wheel', status: 'ready' },
    { id: 'lantern', group: 'quiet', kind: 'game', game: 'lantern', status: 'ready' }
  ] },

  { id: 'community', menu: 'tabs', art: 'village', pages: [
    { id: 'stories', kind: 'stories', status: 'ready', items: ['bench', 'bowls', 'stone'] },
    { id: 'send', kind: 'game', game: 'letter', status: 'ready' },
    { id: 'together', kind: 'game', game: 'together', status: 'ready' },
    // Shared cards wait until the server opens them (docs/deployment.md, "Picture cards"); frame.mjs asks it.
    { id: 'cards', kind: 'game', game: 'cards', status: 'waiting', opens: 'cards' },
    waiting('standings', { art: 'river' })
  ] },

  { id: 'profile', menu: 'side', art: 'stream', pages: [
    { id: 'album', group: 'device', kind: 'album', status: 'ready' },
    { id: 'settings', group: 'device', kind: 'settings', status: 'ready' },
    { id: 'privacy', group: 'device', kind: 'privacy', status: 'ready' },
    waiting('seeds', { group: 'account', art: 'stream' }),
    { id: 'posts', group: 'account', kind: 'cards', status: 'waiting', opens: 'cards' },
    { id: 'account', group: 'account', kind: 'account', status: 'ready' }
  ] }
];

export const SETTINGS = ['water', 'hill', 'temple', 'street', 'river'];

export const destination = id => SITE.find(d => d.id === id);
// What the server has opened. Everything else that waits stays out of every menu and address.
const opened = new Set();
export const isOpen = name => opened.has(name);
export const setOpen = (name, on) => { if (on) opened.add(name); else opened.delete(name); };
export const shown = pages => pages.filter(p => p.status === 'ready' || (p.opens && opened.has(p.opens)));
export const child = (parent, id) => shown(parent?.pages || []).find(p => p.id === id);

// Sub-menu entries in order, gathered under their group headings.
export function grouped(dest) {
  const groups = [];
  for (const page of shown(dest.pages)) {
    const last = groups.at(-1);
    if (last && last.id === page.group) last.pages.push(page); else groups.push({ id: page.group, pages: [page] });
  }
  return groups;
}

export function* everyPage(site = SITE) {
  function* walk(pages, trail) { for (const p of pages) { yield { page: p, trail }; yield* walk(p.pages || [], [...trail, p]); } }
  for (const d of site) yield* walk(d.pages, [d]);
}

export function tally() { let ready = 0, open = 0; for (const { page } of everyPage()) page.status === 'ready' ? ready++ : open++; return { ready, waiting: open }; }
