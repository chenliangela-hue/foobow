// The whole site in one list. Menus, sub-menus, the contents page, addresses and back links
// are all built from it. To add a page or a game, add an entry here and its names in words.mjs.
//
// status  'ready'    visitors can see and open it
//         'waiting'  a place kept for it. Only the plan view (?plan) shows it
// kind    which template draws the page (see pages.mjs). A page with `game` opens that game
// brief   for whoever builds it: what goes here

export const GAMES = {
  koi: { folder: '../koi-release/', place: 'lake' }
};

const waiting = (id, brief, more = {}) => ({ id, kind: 'slot', status: 'waiting', brief, ...more });

export const SITE = [
  { id: 'today', menu: 'none', art: 'dawn', pages: [] },

  { id: 'map', menu: 'map', art: 'arrival', pages: [
    { id: 'lake', kind: 'place', status: 'ready', setting: 'water', at: [822, 392], art: 'arrival', pages: [
      { id: 'koi', kind: 'game', game: 'koi', status: 'ready' },
      waiting('lotus', { gesture: 'Touch a petal.', effect: 'A dewdrop rolls down it, falls, and its ring moves the reflections.', reuse: 'Water, lotus, light and air from the koi sample.', issue: 155 }, { art: 'dawn' }),
      waiting('listen', { gesture: 'Turn toward a sound: water, reeds or wind.', effect: 'That layer comes closer and its movement becomes visible.', reuse: 'The koi sample’s lake and sound.', issue: 155 }, { art: 'underwater' })
    ] },
    { id: 'hill', kind: 'place', status: 'ready', setting: 'hill', at: [908, 556], art: 'stream', pages: [
      waiting('tree', { gesture: 'Pour water at the roots.', effect: 'The soil darkens and one leaf opens. The next visit finds it a little taller.', reuse: 'Light, air and leaf shading from the koi sample.', issue: 136 }, { art: 'stream', thing: 'sapling' })
    ] },
    { id: 'temple', kind: 'place', status: 'ready', setting: 'temple', at: [462, 476], art: 'dawn', pages: [
      waiting('cushion', { gesture: 'Choose a cushion.', effect: 'Smoke and light move with a slow breath.', reuse: 'Light and air from the koi sample. One visitor only for now.', issue: 137 }, { art: 'rain-room', thing: 'incense' })
    ] }
  ] },

  { id: 'wishes', menu: 'side', art: 'rain-room', pages: [
    { id: 'bless', group: 'heart', kind: 'practice', status: 'ready', topic: 0, scene: 'lamp' },
    { id: 'kindness', group: 'heart', kind: 'practice', status: 'ready', topic: 1, scene: 'slip' },
    waiting('card', { gesture: 'Write one line for a friend.', effect: 'It settles into a painted card to save or share.', reuse: 'Already built in the app: prototype/app/postcard.mjs. Move it in.' }, { group: 'heart', art: 'desk' }),
    { id: 'almanac', group: 'reflect', kind: 'practice', status: 'ready', topic: 2, scene: 'slip' },
    { id: 'lot', group: 'reflect', kind: 'practice', status: 'ready', topic: 3, scene: 'slip', draws: [3, 8, 9] },
    { id: 'dream', group: 'reflect', kind: 'practice', status: 'ready', topic: 5, scene: 'slip' },
    { id: 'bazi', group: 'reflect', kind: 'practice', status: 'ready', topic: 4, scene: 'slip' },
    { id: 'names', group: 'reflect', kind: 'practice', status: 'ready', topic: 6, scene: 'slip' },
    { id: 'symbols', group: 'reflect', kind: 'practice', status: 'ready', topic: 7, scene: 'slip' },
    waiting('muyu', { gesture: 'Tap the wooden fish.', effect: 'The sound spreads as a ring through the rain outside the window.', reuse: 'The rules in the app’s Quiet Moments. New picture and light.' }, { group: 'quiet', art: 'rain-room', thing: 'muyu' }),
    waiting('incense', { gesture: 'Light one stick.', effect: 'The smoke leans with the visitor’s pointer or breath.', reuse: 'Mist and light from the koi sample.' }, { group: 'quiet', art: 'rain-room', thing: 'incense' }),
    waiting('breath', { gesture: 'Hold, then let go.', effect: 'A lotus opens and closes on the water.', reuse: 'Water and lotus from the koi sample.' }, { group: 'quiet', art: 'blue-hour', thing: 'breath' }),
    waiting('pebbles', { gesture: 'Place a pebble in the stream.', effect: 'The current parts around it and the light net shifts.', reuse: 'Stones, water and light net from the koi sample.' }, { group: 'quiet', art: 'creek', thing: 'pebbles' }),
    waiting('wheel', { gesture: 'Turn the wheel.', effect: 'It keeps turning, and the evening light turns with it.', reuse: 'Light and air from the koi sample.' }, { group: 'quiet', art: 'blue-hour', thing: 'wheel' }),
    waiting('lantern', { gesture: 'Let the lantern go.', effect: 'It rises, and its light climbs the hills and the water.', reuse: 'The koi sample’s evening lake.' }, { group: 'quiet', art: 'blue-hour', thing: 'lamp' })
  ] },

  { id: 'community', menu: 'tabs', art: 'village', pages: [
    { id: 'stories', kind: 'stories', status: 'ready', items: ['bench', 'bowls', 'stone'] },
    waiting('send', { gesture: 'Choose a short phrase and send it.', effect: 'A lotus drifts to the author. No counts are shown.', reuse: 'Needs sign-in and moderation first.', issue: 139 }, { art: 'dawn' }),
    waiting('together', { gesture: 'Take this week’s shared prompt.', effect: 'One stroke is added to a shared painting.', reuse: 'Needs consent and at least ten contributors.', issue: 139 }, { art: 'village' }),
    waiting('standings', { gesture: 'None. Reading only.', effect: 'Optional weekly participation.', reuse: 'Needs a separate decision by the owner. Off for the first release.' }, { art: 'river' })
  ] },

  { id: 'profile', menu: 'side', art: 'stream', pages: [
    { id: 'album', group: 'device', kind: 'album', status: 'ready' },
    { id: 'settings', group: 'device', kind: 'settings', status: 'ready' },
    { id: 'privacy', group: 'device', kind: 'privacy', status: 'ready' },
    waiting('seeds', { gesture: 'Preview a style, then decide.', effect: 'The whole site changes season.', reuse: 'Needs accounts and the owner’s decision on Seeds.' }, { group: 'account', art: 'stream' }),
    waiting('posts', { gesture: 'Open one of your posts.', effect: 'See its status, edit it or take it down.', reuse: 'Needs publishing and moderation first.', issue: 139 }, { group: 'account', art: 'desk' })
  ] }
];

export const SETTINGS = ['water', 'hill', 'temple'];

export const destination = id => SITE.find(d => d.id === id);
export const shown = (pages, plan) => pages.filter(p => plan || p.status === 'ready');
export const child = (parent, id, plan) => shown(parent?.pages || [], plan).find(p => p.id === id);

// Sub-menu entries in order, gathered under their group headings.
export function grouped(dest, plan) {
  const groups = [];
  for (const page of shown(dest.pages, plan)) {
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
