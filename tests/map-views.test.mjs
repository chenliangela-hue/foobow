import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import * as route from '../prototype/app/frame/route.mjs';
import * as words from '../prototype/app/frame/words.mjs';
const read = file => readFile(new URL('../prototype/app/'+file,import.meta.url),'utf8');

test('four map views round trip with one public selection and setting', () => {
  for (const [query, mode] of [['?view=map','painted'],['?view=map&layout=list','list'],['?view=map&layout=real','real'],['?view=rituals','village']]) {
    const parsed = route.parse(query+'&place=hill&setting=hill');
    assert.equal(parsed.mode,mode);
    const restored = route.parse(route.address(parsed));
    assert.equal(restored.mode,mode);
    assert.equal(restored.page,'hill');
    assert.equal(restored.setting,'hill');
    assert.equal(new URLSearchParams(route.address(parsed).slice(1)).has('region'),false);
  }
  assert.equal(route.parse('?view=map&layout=unknown').mode,'painted');
  assert.equal(route.parse('?view=water').mode,'real');
  assert.equal(route.parse('?view=water').page,'lake');
  const listed=route.parse('?view=map&layout=list&place=temple');
  for(const mode of ['painted','real','village']) assert.equal(route.parse(route.address({...listed,mode})).mode,mode);
});

test('map frame words exist in all six languages', () => {
  for (const locale of words.LOCALES) for (const key of ['city','virtual','asMap','asList','drawn','river']) assert.ok(words.say(key,locale));
});

test('approved map has all four surfaces, village spots and list destinations', async () => {
  const html = (await read('index.html')).match(/<section class="screen" id="screen-map"[^]*?<section class="screen" id="screen-deeds"/)[0];
  for (const id of ['paintedMap','placeList','embeddedOsmViewport','worldMapSurface','mapLayerRow','spotKind','spotVirtual','openCatalog']) assert.ok(html.includes('id="'+id+'"'),id);
  for (const id of ['east-lake','toronto-crosswalk','amazon-grove','night-corridor','reading-room']) assert.ok(html.includes('data-spot-id="'+id+'"'),id);
  const scenarios = await read('map-scenarios.js');
  for (const country of ['US','JP']) assert.ok(scenarios.includes('country: "'+country+'"'));
  assert.match(await read('app.js'),/Intl.DisplayNames/);
  assert.doesNotMatch(html,/world-journeys-heading|journey-flag|journey-count/);
});

test('map-specific selectors live only in map.css and its stylesheet is last', async () => {
  const pattern = /(?:#screen-map|\.atlas-map|\.atlas-pin|#(?:paintedMap|embeddedOsmViewport|worldMapSurface|waterTiles|waterPin|waterHelp|geoMarkers|spotName|spotText|spotActionBtn|mapLayerRow|openCatalog)\b|\.(?:geographic|spot-detail|place-list|map-modes|region-line|water-frame|water-tools|water-zoom|water-credit|world-journey|embedded-osm|center-pin)[\w-]*|\.map-(?!return)[\w-]*)/;
  for (const file of (await readdir(new URL('../prototype/app/',import.meta.url))).filter(f=>f.endsWith('.css') && f!=='map.css')) {
    const css = (await read(file)).replace(/\/\*[^]*?\*\//g,'');
    assert.doesNotMatch(css,pattern,file);
  }
  const styles = [...(await read('index.html')).matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(styles.at(-1),'map.css');
  assert.ok(!styles.includes('map-journeys.css'));
});

test('every Foobow letter font that the map, menus, wishes, community, Profile and Today name is one the app loads', async () => {
  const files = ['map.css','frame/frame.css','wishes.css','community.css','profile.css','today.css'], css = (await Promise.all(files.map(read))).join('\n');
  const loaded = new Set([...css.matchAll(/@font-face\s*\{[^}]*font-family:\s*"([^"]+)"/g)].map(m => m[1]));
  const named = new Set([...css.matchAll(/"([A-Za-z]+ (?:Han|Kana|Thai|Roman))"/g)].map(m => m[1]));
  assert.deepEqual([...named].filter(name => !loaded.has(name)),[]);
});
