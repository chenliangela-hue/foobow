import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import vm from 'node:vm';
import { keepsake } from '../prototype/play/koi-release/src/visit.mjs';

const read = async path => (await readFile(new URL('../' + path, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
const app = await read('prototype/app/app.js');
const album = await read('prototype/app/keepsakes.js');
const visitorSource = await read('prototype/app/visit.js');
const gamePath = 'prototype/play/koi-release/';
function declaration(name) {
  const match = app.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, `${name} exists`);
  return match[0];
}
function routing(language = 'en', protocol = 'https:') {
  const assigned = [], replaced = [];
  const context = vm.createContext({ URLSearchParams, state: { language },
    normalizeLocale: value => value === 'zh' ? 'zh-Hans' : value,
    location: { protocol, assign: url => assigned.push(url), replace: url => replaced.push(url) } });
  vm.runInContext(declaration('koiReleaseAddress'), context);
  vm.runInContext(declaration('lotusAddress'), context);
  vm.runInContext(declaration('plantingAddress'), context);
  vm.runInContext(declaration('cushionAddress'), context);
  vm.runInContext(declaration('woodfishAddress'), context);
  vm.runInContext(declaration('incenseAddress'), context);
  vm.runInContext(declaration('breathAddress'), context);
  vm.runInContext(declaration('pebblesAddress'), context);
  vm.runInContext(declaration('wheelAddress'), context);
  vm.runInContext(declaration('lanternAddress'), context);
  vm.runInContext(declaration('streetAddress'), context);
  vm.runInContext(declaration('shoreAddress'), context);
  vm.runInContext(declaration('blossomAddress'), context);
  vm.runInContext(declaration('birdsAddress'), context);
  vm.runInContext(declaration('bellsAddress'), context);
  vm.runInContext(declaration('ferryAddress'), context); vm.runInContext(declaration('teaAddress'), context); vm.runInContext(declaration('craneAddress'), context); vm.runInContext(declaration('kiteAddress'), context);
  vm.runInContext(declaration('listenAddress'), context);
  vm.runInContext(declaration('letterAddress'), context);
  vm.runInContext(declaration('mapReturn'), context);
  return { context, assigned, replaced };
}
for (const language of ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja']) {
  test(`lake and album addresses preserve ${language} and encode the return address`, () => {
    const { context } = routing(language);
    for (const from of ['/app/?view=map&place=lake', '/app/?view=profile']) {
      const address = context.koiReleaseAddress('lake', from);
      const url = new URL(address, 'https://example.test');
      assert.equal(url.pathname, '/play/koi-release/');
      assert.deepEqual([...url.searchParams], [['lang', language], ['from', from]]);
      assert.ok(address.includes('from=%2Fapp%2F%3Fview%3D'));
    }
  });
}
test('other places and file previews retain their existing scenes', () => {
  for (const place of ['sea', 'river', 'hill', 'temple', 'places', '', undefined]) {
    assert.equal(routing().context.koiReleaseAddress(place), null);
  }
  assert.equal(routing('en', 'file:').context.koiReleaseAddress('lake'), null);
});
test('restoring legacy lake links replaces once, never assigns or writes history; hill opens its planting', () => {
  for (const [place, deed, protocol] of [
    ['lake', 'release-fish', 'https:'], ['hill', 'plant-tree', 'https:'], ['lake', 'release-fish', 'file:'], ['hill', 'plant-tree', 'file:'],
    ['sea', 'release-fish', 'https:'], ['lake', 'plant-tree', 'https:']
  ]) {
    const { context, assigned, replaced } = routing('ja', protocol);
    const opened = [], historyWrites = [];
    const params = new URLSearchParams({ view: 'deeds', place, deed });
    const places = { lake: { id: 'lake', deed: 'release-fish' }, hill: { id: 'hill', deed: 'plant-tree' },
      sea: { id: 'sea', deed: 'release-fish' } };
    const elements = new Map();
    const click = app.match(/function openMapActivity\([^]*?\n}/)[0] + "\nopenMapActivity();";
    context.location.search = '?' + params;
    context.location.href = 'https://example.test/app/?' + params;
    Object.assign(context, { URL, destinations: [], waterMode: true, deedOrigin: null,
      data: { spots: { 'east-lake': {} }, deeds: [{ id: deed }] },
      waterMap: { valid: true, selection: { place: null }, findPlace: id => places[id],
        choosePlace: value => { context.waterMap.selection.place = value; } },
      history: { replaceState: (...args) => historyWrites.push(args), pushState: (...args) => historyWrites.push(args) },
      window: { addEventListener() {} }, showWaters() {},
      openMatchingDeed: id => opened.push(id),
      document: { getElementById(id) {
        if (!elements.has(id)) elements.set(id, { children: [], textContent: place, close() {},
          classList: { contains: () => false },
          click: () => vm.runInContext(`(() => {${click}\n})()`, context) });
        return elements.get(id);
      } } });
    vm.runInContext(visitorSource + '\nvisitor.start(); visitor.record("map");', context);
    const redirects = protocol !== 'file:' && ((place === 'lake' && deed === 'release-fish') || place === 'hill');
    assert.equal(replaced.length, redirects ? 1 : 0, `${place} ${protocol}: replace count`);
    assert.equal(assigned.length, 0, `${place} ${protocol}: assign count`);
    if (redirects) {
      assert.deepEqual(opened, []);
      assert.deepEqual(historyWrites, [], 'redirect leaves recording disabled');
      const url = new URL(replaced[0], 'https://example.test');
      assert.equal(url.pathname, place === 'hill' ? '/play/planting/' : '/play/koi-release/');
      assert.equal(url.searchParams.get('lang'), 'ja');
      assert.equal(url.searchParams.get('from'), '/app/?view=map&place=' + place);
    } else assert.deepEqual(opened, [deed]);
  }
  assert.doesNotMatch(app, /redirectKoiRelease/);
});
test('lake button and album revisit use the shared route; free water points keep the old flow', () => {
  const { context, assigned } = routing('fr');
  const click = app.match(/function openMapActivity\([^]*?\n}/)[0] + "\nopenMapActivity();";
  const opened = [];
  Object.assign(context, { data: { spots: { 'east-lake': { deedId: 'release-fish' } } }, waterMode: true,
    waterMap: { valid: true, selection: { place: { id: 'lake' } } },
    openMatchingDeed: (...args) => opened.push(args), openStillness() {},
    document: { getElementById: () => ({ textContent: 'Sea' }) } });
  vm.runInContext(`(() => {${click}\n})()`, context);
  assert.equal(assigned.length, 1);
  assert.equal(opened.length, 0);
  for (const kind of ['sea', 'river']) {
    context.waterMap.selection = { kind };
    vm.runInContext(`(() => {${click}\n})()`, context);
  }
  assert.equal(opened.length, 2);
  context.waterMap.valid = false;
  vm.runInContext(`(() => {${click}\n})()`, context);
  assert.equal(assigned.length, 1);
  const revisit = album.match(/  function addressOf\([^]*?\n  }\n  function revisit\([^]*?\n  }/)[0];
  vm.runInContext(`(() => {${revisit}\nrevisit();})()`, context);
  assert.equal(new URL(assigned[1], 'https://example.test').searchParams.get('from'), '/app/?view=profile');

  const preview = routing('en', 'file:');
  const fallback = [];
  Object.assign(preview.context, { data: context.data, waterMode: true,
    waterMap: { valid: true, selection: { place: { id: 'lake' } }, visit: value => fallback.push(value) },
    openMatchingDeed: () => fallback.push('scene'), navigateTo: value => fallback.push(value),
    showWaters: value => fallback.push(value),
    byId: () => ({ click: () => fallback.push('click') }),
    document: { getElementById: () => ({ textContent: 'Lake', click: () => fallback.push('click') }) } });
  vm.runInContext(`(() => {${click}\n})()`, preview.context);
  vm.runInContext(`(() => {${revisit}\nrevisit();})()`, preview.context);
  assert.deepEqual(fallback, ['scene', 'map', true, 'places', 'click']);
  assert.equal(preview.assigned.length, 0);
});
test('the real game save handler is accepted by the real album reader and deduplicates the local day', async () => {
  const main = await read(gamePath + 'src/main.mjs');
  const save = main.match(/\$\('keep'\).addEventListener\('click', \(\) => {([^]*?)\n}\);/)[1];
  const reader = album.match(/  function read\(\) {([^]*?)\n  }/)[0];
  let stored = null;
  const context = vm.createContext({ keepsake: () => keepsake(new Date(2026, 11, 22, 23, 59)),
    SAVE: 'foobow.visits.v1', key: 'foobow.visits.v1', present() {},
    $: () => assert.fail('save must succeed'), localStorage: {
      getItem(key) { assert.equal(key, 'foobow.visits.v1'); return stored; },
      setItem(key, value) { assert.equal(key, 'foobow.visits.v1'); stored = value; }
    } });
  const saveNow = () => vm.runInContext(`(() => {${save}\n})()`, context);
  saveNow(); saveNow();
  vm.runInContext(reader, context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.read())), [keepsake(new Date(2026, 11, 22))]);
  context.keepsake = () => keepsake(new Date(2026, 11, 23));
  saveNow(); saveNow();
  assert.equal(context.read().length, 2);
});
async function files(path) {
  const entries = await readdir(new URL('../' + path, import.meta.url), { withFileTypes: true });
  const lists = await Promise.all(entries.map(e => e.isDirectory() ? files(path + e.name + '/') : [path + e.name]));
  return lists.flat();
}
// Every change to the approved sample, line by line. Anything not listed here still fails.
// Safari cannot blur canvas drawings, so soft.mjs does it there; and an open card hides the words behind it.
// On a small screen the still-picture note stands at the bottom, where it covers nothing.
const ADDED = ['src/engine/soft.mjs'], EDITS = {
  "src/main.mjs": [
    [
      "  if (visit.reduced || still) { for (let i = 0; i < 700; i++) swim(koi[0], 1 / 60); if (!still) for (let i = 0; i < 20; i++) stage.water.advance(1 / 20); send('near'); }\n}",
      "  settle();\n}\n// Without motion the koi is simply there. Runs again when the lake is ready, for a touch that came early.\nfunction settle() {\n  if (visit.phase !== 'meet' || visit.bond !== 'called' || !(still || (visit.reduced && stage))) return;\n  for (let i = 0; i < 700; i++) swim(koi[0], 1 / 60); if (!still) for (let i = 0; i < 20; i++) stage.water.advance(1 / 20); send('near');\n}"
    ],
    [
      "visit = { ...visit, reduced: true }; present(); }",
      "visit = { ...visit, reduced: true }; present(); settle(); }"
    ],
    [
      "root.classList.add('awake'); present(); wake();",
      "root.classList.add('awake'); present(); wake(); settle();"
    ]
  ],
  "src/engine/lotus.mjs": [
    [
      "  vWorld=vec3(aDrift.x,l.x+.013,aDrift.y)+p; if(uMode>.5) vWorld.y-=.02; vNormal=n; vUv=uv; vKind=aLook.y; gl_Position=toScreen(vWorld); }`;",
      "  vWorld=vec3(aDrift.x,l.x+.013,aDrift.y)+p; if(uMode>.5) vWorld.y-=.02; else vWorld.y=max(vWorld.y,.003); vNormal=n; vUv=uv; vKind=aLook.y; gl_Position=toScreen(vWorld); }`;"
    ],
    [
      "export function createLotus() {",
      "// Another place on the lake may bring its own leaves and flowers. Without them this is the koi's lake.\nexport function createLotus({ leaves: seats = PADS, blooms = BLOOMS } = {}) {"
    ],
    [
      "  const air = [], both = [], R = seeded(771), pads = PADS.map(p => [...p]);",
      "  const air = [], both = [], R = seeded(771), pads = seats.map(p => [...p]);"
    ],
    [
      "  for (const [x, z, h, size, open, turn] of BLOOMS) {",
      "  for (const [x, z, h, size, open, turn] of blooms) {"
    ]
  ],
  "src/ui.css": [
    [
      "#cardClose { font-size: 26px; }",
      "#cardClose { font-size: 26px; } #cardBox { overflow: visible; } body:has(#cardBox[open]) #farewell { opacity: 0; }"
    ],
    [
      "@media (max-height: 560px) { #welcome p { display: none; }",
      "@media (max-width: 640px), (max-height: 560px) { #notice { top: auto; bottom: max(12px, env(safe-area-inset-bottom)); font-size: 13px; line-height: 1.35; padding: 5px 16px; text-align: center; } #visit:has(#notice:not([hidden])) #guide { bottom: calc(max(12px, env(safe-area-inset-bottom)) + 60px); transition: none !important; } } @media (max-width: 640px) { #visit:has(#notice:not([hidden])) #farewell { bottom: calc(max(12px, env(safe-area-inset-bottom)) + 60px); } } @media (min-width: 641px) and (max-height: 560px) { #notice { left: auto; right: var(--edge); transform: none; max-width: 40vw; } }\n@media (max-height: 560px) { #welcome p { display: none; }"
    ]
  ],
  "src/engine/air.mjs": [
    [
      "import { seeded } from './bed.mjs';",
      "import { seeded } from './bed.mjs'; import { softly } from './soft.mjs';"
    ],
    [
      "const g = c.getContext('2d'); g.filter = 'none'; ",
      "const g = c.getContext('2d'); "
    ],
    [
      "g.filter = 'blur(11px)';",
      "softly(g, 11, g => {"
    ],
    [
      "['#1d3d1c', '#5d7c2b']); }",
      "['#1d3d1c', '#5d7c2b']); } });"
    ],
    [
      "g.filter = 'blur(20px)'; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) {",
      "g.globalCompositeOperation = 'lighter'; softly(g, 20, g => { for (let i = 0; i < 7; i++) {"
    ],
    [
      "14 + R() * 20, 0, 7); g.fill(); }",
      "14 + R() * 20, 0, 7); g.fill(); } });"
    ],
    [
      "const twig = draw(8, (g, R) => {",
      "const twig = draw(8, (top, R) => softly(top, 3.5, g => {"
    ],
    [
      "g.filter = 'blur(3.5px)'; g.strokeStyle",
      "g.strokeStyle"
    ],
    [
      "g.fillStyle = '#c4503f'; g.beginPath(); g.arc(cx, cy, s * .20, 0, 7); g.fill(); }\n  });",
      "g.fillStyle = '#c4503f'; g.beginPath(); g.arc(cx, cy, s * .20, 0, 7); g.fill(); }\n  }));"
    ]
  ]
};

test('the approved sample is copied byte for byte with exactly the requested main edits', async () => {
  const source = 'samples/koi-release/';
  const sourceFiles = ['index.html', ...(await files(source + 'src/')).map(p => p.slice(source.length)),
    ...(await files(source + 'assets/')).map(p => p.slice(source.length)),
    ...(await files(source + 'vendor/')).map(p => p.slice(source.length))];
  assert.deepEqual((await files(gamePath)).map(p => p.slice(gamePath.length)).sort(), [...sourceFiles, ...ADDED].sort());
  const custom = new Set(['src/camera-path.mjs', 'src/visit.mjs', 'src/koi-brain.mjs']);
  for (const path of sourceFiles) {
    if (custom.has(path)) continue;
    let expected = await readFile(new URL('../' + source + path, import.meta.url));
    if (path === 'src/main.mjs') expected = Buffer.from(expected.toString('utf8')
      .replace('import { poseFor, look, ahead }', 'import { poseFor, look, ahead, guideTarget }')
      .replace('const s = visit.clock, lead = visit.travel, sway = .95 * Math.min(1, .30 + .45 * innerWidth / innerHeight);', 'const s = visit.clock, lead = visit.travel;')
      .replace('guide(koi[0], ahead(lead, 3.3 + .35 * Math.sin(s * .23), -.05 + sway * Math.sin(s * .42 + .4), .02 + .14 * Math.sin(s * .19)))', 'guide(koi[0], guideTarget(visit, innerWidth / innerHeight))')
      .replace('const pose = poseFor(visit, innerWidth / innerHeight),', 'const pose = poseFor(visit, innerWidth / innerHeight, koi[0]),'));
    for (const [from, to] of EDITS[path] ?? []) { const text = expected.toString('utf8').replaceAll('\r\n', '\n'); assert.equal(text.split(from).length, 2, from); expected = Buffer.from(text.replace(from, () => to)); }
    assert.deepEqual(EDITS[path] ? Buffer.from((await readFile(new URL('../' + gamePath + path, import.meta.url), 'utf8')).replaceAll('\r\n', '\n')) : await readFile(new URL('../' + gamePath + path, import.meta.url)), expected, path);
  }
});
