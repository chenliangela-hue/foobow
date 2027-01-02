// The good deeds that live at a place on the map: one list, its names, its links and the way back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import * as site from '../prototype/app/frame/site.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import * as words from '../prototype/app/frame/words.mjs';
import { contentsMarkup } from '../prototype/app/frame/frame.mjs';
import { ROOMS } from '../prototype/play/street/src/doors.mjs';

const read = path => readFile(new URL('../prototype/app/' + path, import.meta.url), 'utf8');
const appSource = await read('app.js'), visitSource = await read('visit.js');
const load = async (path, extra = {}) => { const context = vm.createContext({ window:{}, ...extra }); vm.runInContext(await read(path), context); return context; };
const data = (await load('data.js')).window.FOOBOW_DATA;
const at = place => site.shown(site.child(site.destination('map'), place).pages).filter(p => p.kind === 'deed').map(p => p.id);
// The owner's table, samples/site-structure/HANDOFF.md.
const HOMES = { lake:['coastline-cleanup','litter-five','winter-birds'], temple:['anonymous-blessing'] };

test('the lake and the temple hold the deeds of the approved table', () => {
  for (const place of ['lake','hill','temple','street','river']) assert.deepEqual(at(place), HOMES[place] || [], place);
});

test('every deed of the site has exactly one home', () => {
  const homes = [...Object.values(HOMES).flat(), ...ROOMS.flatMap(r => r.deeds), 'release-fish', 'plant-tree'];
  assert.equal(new Set(homes).size, homes.length);
  assert.deepEqual([...homes].sort(), [...data.deeds.map(d => d.id)].sort());
});

test('a place, the contents page and the deed itself use one name in six languages', async () => {
  const context = vm.createContext({ window:{} });
  vm.runInContext(await read('i18n.js') , context);
  for (const locale of words.LOCALES) for (const id of Object.values(HOMES).flat()) {
    assert.equal(words.name(id, locale), context.window.FOOBOW_APP_I18N.ui[locale]['deed_title_' + id.replaceAll('-', '_')], locale + ' ' + id);
  }
});

test('an address keeps the place of a deed, and refuses a place that does not exist', () => {
  for (const [place, deeds] of Object.entries(HOMES)) for (const item of deeds) {
    const address = route.address({ view:'deeds', page:place, item });
    assert.deepEqual([...new URLSearchParams(address.slice(1))], [['view','deeds'],['place',place],['deed',item]]);
    assert.deepEqual(route.parse(address), { view:'deeds', page:place, item });
    // The address each deed always had still leads to it.
    assert.deepEqual(route.parse('?view=deeds&deed=' + item), { view:'deeds', page:null, item });
  }
  assert.equal(route.parse('?view=deeds&deed=winter-birds&place=nowhere').page, null);
});

test('the contents page lists them under their place, on the app and on the landing page', () => {
  for (const locale of words.LOCALES) for (const base of ['', '/app/']) {
    const html = contentsMarkup(locale, () => null, base);
    for (const [place, deeds] of Object.entries(HOMES)) {
      const from = html.indexOf('place=' + place + '"'), part = html.slice(from, html.indexOf('</ul>', from));
      for (const id of deeds) assert.ok(part.includes(`href="${base}?view=deeds&amp;place=${place}&amp;deed=${id}">${words.name(id, locale)}<`), locale + ' ' + id);
    }
  }
});

function element(tag = 'div') {
  return { tag, children:[], dataset:{}, attributes:{}, hidden:false, textContent:'', className:'', focused:0,
    append(...n){ this.children.push(...n); }, replaceChildren(...n){ this.children = n; }, setAttribute(k, v){ this.attributes[k] = v; },
    getClientRects(){ return this.seen === false ? [] : [1]; }, focus(){ this.focused++; }, scrollIntoView(){} };
}
const declaration = name => appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'))?.[0] ?? assert.fail(name + ' exists');
const every = (n, tag) => [...(n.tag === tag ? [n] : []), ...n.children.flatMap(c => every(c, tag))];

test('a place card shows its deeds as real links, and leaves them alone while nothing changes', () => {
  const visitor = { deedsAt: id => at(id).map(deed => ({ id:deed, name:words.name(deed, context.state.language), address:route.address({ view:'deeds', page:id, item:deed }) })) };
  const context = vm.createContext({ visitor, state:{ language:'fr' }, normalizeLocale:v => v, dictionary:() => ({ deedsTitle:'Bonnes actions' }), deedMotif:() => element('svg'), document:{ createElement:element } });
  vm.runInContext(declaration('showPlaceDeeds'), context);
  const box = element();
  context.showPlaceDeeds(box, { id:'lake' });
  assert.equal(box.hidden, false);
  assert.equal(every(box, 'h4')[0].textContent, 'Bonnes actions');
  const links = every(box, 'a');
  assert.deepEqual(links.map(a => a.dataset.deedHere), HOMES.lake);
  assert.deepEqual(links.map(a => a.href), HOMES.lake.map(id => `?view=deeds&place=lake&deed=${id}`));
  assert.ok(links.every(a => 'frameGo' in a.dataset));
  context.showPlaceDeeds(box, { id:'lake' });
  assert.equal(every(box, 'a')[0], links[0], 'the link that has the focus is still there');
  context.state.language = 'ja'; context.showPlaceDeeds(box, { id:'lake' });
  assert.equal(every(box, 'span')[0].textContent, '海岸の清掃');
  for (const place of [{ id:'hill' }, { id:'street' }, null]) { context.showPlaceDeeds(box, place); assert.equal(box.hidden, true); assert.equal(box.children.length, 0); }
});

test('coming back puts the focus on the deed that was left, or on the button of the place', () => {
  const hidden = Object.assign(element('a'), { dataset:{ deedHere:'winter-birds' }, seen:false }), link = Object.assign(element('a'), { dataset:{ deedHere:'winter-birds' } }), button = element('button');
  const context = vm.createContext({ document:{ querySelectorAll:() => [hidden, link], getElementById:() => button } });
  vm.runInContext(declaration('focusPlace'), context);
  context.focusPlace('winter-birds'); assert.deepEqual([hidden.focused, link.focused, button.focused], [0, 1, 0]);
  context.focusPlace('call-elder'); assert.equal(button.focused, 1);
  context.focusPlace('"] , *'); assert.equal(button.focused, 2);
});

test('a deed opened by way of its place remembers it; the old address opens the deed as before', () => {
  for (const [search, home] of [['?view=deeds&place=lake&deed=winter-birds','lake'],['?view=deeds&place=temple&deed=anonymous-blessing','temple'],['?view=deeds&deed=winter-birds',null],['?view=deeds&place=hill&deed=winter-birds',null],['?view=deeds&place=street&deed=call-elder',null]]) {
    const opened = [], chosen = [], url = new URL('https://example.test/app/' + search), node = () => ({ dataset:{}, classList:{ contains:() => false }, querySelector:node, lastElementChild:{}, focus(){}, close(){}, addEventListener(){} });
    const place = id => ({ id, name:['East Lake','东湖'], deed:id === 'lake' ? 'release-fish' : undefined });
    const context = vm.createContext({ URL, URLSearchParams, CustomEvent:class{}, destinations:[], data, state:{ language:'en', lamps:[] }, I18N:{ locales:['en','zh-Hans','fr','es','th','ja'] }, normalizeLocale:v => v,
      location:{ href:url.href, search:url.search, protocol:'https:' }, history:{ replaceState(){}, pushState(){} }, window:{ addEventListener(){}, scrollTo(){} },
      document:{ documentElement:{ dataset:{} }, getElementById:node, querySelector:() => ({ id:'screen-deeds' }), querySelectorAll:() => [], dispatchEvent(){} },
      waterMode:true, waterMap:{ valid:true, selection:null, findPlace:id => id && place(id), choosePlace:p => chosen.push(p.id) }, showWaters(){}, renderAll(){}, focusPlace(){}, mapReturn:() => '', shoreAddress:() => null, craneAddress:() => null, kiteAddress:() => null, teaAddress:() => null, blossomAddress:() => null, birdsAddress:() => null, bellsAddress:() => null, ferryAddress:() => null, listenAddress:() => null,
      openMatchingDeed:(id, origin) => opened.push([id, origin]) });
    vm.runInContext(visitSource + ';globalThis.visitor = visitor;', context);
    context.visitor.start({ site, route, words });
    assert.equal(opened.length, 1); assert.equal(opened[0][0], url.searchParams.get('deed'));
    assert.deepEqual(chosen, home ? [home] : [], search);
    if (!home) { assert.ok(!opened[0][1], search); continue; }
    const origin = opened[0][1];
    assert.equal(origin.id, opened[0][0]); assert.equal(origin.water.place.id, home); assert.equal(origin.name, 'East Lake');
    context.state.language = 'zh-Hans'; assert.equal(origin.name, '东湖', 'the name of the place follows the language');
  }
});
