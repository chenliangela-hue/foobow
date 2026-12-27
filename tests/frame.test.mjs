import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const modules = async () => ({
  site: await import('../prototype/app/frame/site.mjs'),
  route: await import('../prototype/app/frame/route.mjs'),
  words: await import('../prototype/app/frame/words.mjs')
});

test('approved list keeps order, topics, waiting slots and the last account page', async () => {
  const { site: s } = await modules();
  assert.deepEqual(s.SITE.map(d => d.id), ['today', 'map', 'wishes', 'community', 'profile']);
  assert.deepEqual(s.shown(s.destination('wishes').pages).map(p => p.topic), [0, 1, undefined, 2, 3, 5, 4, 6, 7, undefined, undefined, undefined, undefined, undefined, undefined]);
  assert.deepEqual(s.destination('profile').pages.at(-1), { id: 'account', group: 'account', kind: 'account', status: 'ready' });
  assert.ok([...s.everyPage()].some(({ page }) => page.status === 'waiting'));
  for (const { page } of s.everyPage()) assert.equal('brief' in page, false);
  for (const d of s.SITE) {
    assert.ok(s.shown(d.pages, true).every(p => p.status === 'ready'));
    assert.ok(s.grouped(d, true).flatMap(g => g.pages).every(p => p.status === 'ready'));
  }
});

test('ready page names and frame words exist in all six languages; landing names agree', async () => {
  const { site: s, words: w } = await modules();
  const context = vm.createContext({});
  vm.runInContext(await read('prototype/destinations.js') + '; globalThis.items = destinations;', context);
  assert.equal(w.LOCALES.length, 6);
  assert.deepEqual(w.LOCALES.map(locale=>w.name('account',locale)),['账号','Account','Compte','Cuenta','บัญชี','アカウント']);
  for (const locale of w.LOCALES) {
    for (const d of s.SITE) {
      assert.equal(context.items.find(item => item.screen === d.id).label[locale], w.name(d.id, locale));
      for (const { page } of s.everyPage([d])) if (page.status === 'ready') {
        assert.ok(w.name(page.id, locale));
        assert.doesNotMatch(w.name(page.id,locale),/\?\?|\uFFFD/);
      }
    }
    for (const key of Object.keys(w.WORDS)) assert.ok(w.say(key, locale));
    assert.ok(w.name('account', locale));
  }
});

test('ready pages, map filters and layout round trip without private URL data', async () => {
  const { site: s, route: r } = await modules();
  for (const d of s.SITE) for (const p of s.shown(d.pages)) {
    const next = { view: d.id, page: p.id };
    const parsed = r.parse(r.address(next));
    assert.equal(parsed.view, d.id);
    assert.equal(parsed.page, p.id);
  }
  for (const setting of [null, ...s.SETTINGS]) {
    const next = r.parse(r.address({ view: 'map', setting, list: true }));
    assert.equal(next.setting, setting);
    assert.equal(next.list, true);
  }
  const query = new URL(r.address({ view: 'today', page: 'privacy', setting: 'water', wish: 'private' }), 'https://example.test/app/').searchParams;
  assert.deepEqual([...query.keys()], []);
  assert.equal(r.parse('?view=wishes&page=send&plan').page, 'bless');
  assert.equal(r.parse('?view=profile&page=unknown').page, 'album');
  assert.equal(r.parse('?view=map&place=unknown').page, null);
});

test('old addresses retain every existing screen and unlisted deed', async () => {
  const { route: r } = await modules();
  for (const [old, view] of Object.entries({ home: 'today', today: 'today', water: 'map', rituals: 'map', map: 'map', blessings: 'wishes', wishes: 'wishes', community: 'community', profile: 'profile' })) {
    assert.equal(r.parse('?view=' + old).view, view, old);
  }
  for (const deed of ['help-elder', 'feed-birds', 'unknown-deed']) {
    const parsed = r.parse('?view=deeds&deed=' + deed);
    assert.equal(parsed.view, 'deeds');
    assert.equal(new URLSearchParams(r.address(parsed).slice(1)).get('deed'), deed);
  }
  assert.equal(r.parse('?view=deeds&deed=release-fish&place=lake').page, 'lake');
  assert.equal(r.parse('?view=deeds&deed=plant-tree&place=hill').page, 'hill');
  assert.equal(r.parse('?view=map&place=temple&layout=list').list, true);
  const context = vm.createContext({window:{}});
  vm.runInContext(await read('prototype/app/data.js')+';globalThis.deeds=window.FOOBOW_DATA.deeds;',context);
  for (const deed of context.deeds) {
    const legacy = '?view=deeds&deed=' + encodeURIComponent(deed.id);
    const parsed = r.parse(legacy);
    if (!['release-fish','plant-tree'].includes(deed.id)) {
      assert.equal(parsed.view,'deeds');
      assert.equal(new URL(r.address(parsed),'https://example.test/app/').searchParams.get('deed'),deed.id);
    } else assert.equal(parsed.view,'map');
  }
});

test('every rendered menu uses real ready-page links in all six languages', async () => {
  const { site: s, words: w } = await modules();
  const frame = await import('../prototype/app/frame/frame.mjs');
  for (const locale of w.LOCALES) {
    assert.equal(frame.submenu({view:'today'},locale),'');
    assert.equal(frame.submenu({view:'community',page:'stories'},locale),'');
    for (const view of ['wishes','profile']) {
      const d = s.destination(view), html = frame.submenu({view,page:s.shown(d.pages)[0].id},locale);
      assert.equal((html.match(/<a /g) || []).length,s.shown(d.pages).length);
      assert.equal((html.match(/aria-current="page"/g) || []).length,1);
      assert.ok(!html.includes('<button'));
      for (const {page} of s.everyPage([d])) if (page.status === 'waiting') assert.ok(!html.includes('page=' + page.id));
    }
    const contents = frame.contentsMarkup(locale, game => '/play/' + game + '/?from=album');
    assert.ok(contents.includes('/play/koi/?from=album'));
    assert.ok(contents.includes('/play/lotus/?from=album'));
    assert.ok(contents.includes(w.name('lotus',locale)));
    assert.ok(contents.includes('/play/tree/?from=album'));
    assert.ok(contents.includes(w.name('tree',locale)));
    assert.ok(contents.includes('/play/cushion/?from=album'));
    assert.ok(contents.includes('/play/lamps/?from=album'));
    assert.ok(contents.includes(w.name('lamps',locale)));
    assert.ok(contents.includes(w.name('cushion',locale)));
    assert.ok(contents.includes('/play/muyu/?from=album'));
    assert.ok(contents.includes(w.name('muyu',locale)));
    assert.ok(contents.includes('/play/incense/?from=album'));
    assert.ok(contents.includes(w.name('incense',locale)));
    assert.ok(contents.includes('/play/breath/?from=album'));
    assert.ok(contents.includes(w.name('breath',locale)));
    assert.ok(contents.includes('/play/pebbles/?from=album'));
    assert.ok(contents.includes(w.name('pebbles',locale)));
    assert.ok(contents.includes('/play/wheel/?from=album'));
    assert.ok(contents.includes(w.name('wheel',locale)));
    assert.ok(contents.includes('/play/lantern/?from=album'));
    assert.ok(contents.includes(w.name('lantern',locale)));
    assert.ok(contents.includes('<h3>' + w.group('quiet',locale) + '</h3>'));
    assert.ok(contents.includes(w.name('account',locale)));
    assert.ok(!contents.includes('undefined'));
    for (const {page} of s.everyPage()) if (page.status === 'waiting') assert.ok(!contents.includes('page=' + page.id));
  }
});

test('frame reserves layout before paint and carries unchanged fonts and licenses', async () => {
  const html = await read('prototype/app/index.html');
  assert.ok(html.indexOf('src="visit.js"') >= 0);
  assert.equal((html.match(/src="visit.js"/g) || []).length,1);
  assert.ok(html.indexOf('src="visit.js"') < html.indexOf('rel="stylesheet"'));
  assert.match(html,/<dialog id="contents"/);
  assert.doesNotMatch(html,/id="(?:profileSections|themeToggle|seniorToggle|openChantsHeaderBtn|profileDropdown)"/);
  for (const file of ['han.woff2','kana.woff2','thai.woff2','roman.woff2','OFL-Noto.txt','OFL-Cormorant.txt']) {
    const original = await readFile(new URL('../samples/site-structure/assets/fonts/' + file,import.meta.url));
    const copied = await readFile(new URL('../prototype/app/frame/fonts/' + file,import.meta.url));
    assert.deepEqual(copied,original,file);
  }
});

test('the narrow header can wrap and the sub-menu can shrink without hiding controls', async () => {
  const css=await read('prototype/app/frame/frame.css');
  const narrow=css.slice(css.indexOf('@media(max-width:940px)'));
  assert.match(narrow,/body \.app-shell \.topbar\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap;[^}]*height:\s*auto;/);
  assert.match(css,/#sub\s*\{[^}]*min-width:\s*0;[^}]*max-width:\s*100%;/);
  assert.match(css,/\.topbar \.top-actions\s*\{[^}]*flex-wrap:\s*wrap;/);
  assert.match(css,/\.topbar \.top-actions button\s*\{[^}]*min-height:\s*44px;/);
});

test('wish topics clear private writing while language and display redraws retain it', async () => {
  const nodes = new Map();
  const node = key => { if (!nodes.has(key)) nodes.set(key,{
    textContent:'',value:'',dataset:{},classList:{toggle(){},remove(){}},offsetWidth:440,focus(){}
  }); return nodes.get(key); };
  const room = {querySelector:node};
  const context = vm.createContext({
    document:{getElementById:()=>room},window:{addEventListener(){}},
    I18N:{locales:['en','zh-Hans','fr','es','th','ja']},Intl
  });
  vm.runInContext(await read('prototype/app/wishes.js') + ';globalThis.wishes=createWishes();',context);
  context.wishes.render('en');
  node('textarea').value = 'only for this visit';
  context.wishes.render('fr');
  assert.equal(node('textarea').value,'only for this visit');
  context.wishes.render('fr');
  context.wishes.show(0);
  assert.equal(node('textarea').value,'only for this visit');
  context.wishes.show(3);
  assert.equal(node('textarea').value,'');
  node('textarea').value = 'leave no draft';
  context.wishes.clear();
  assert.equal(node('textarea').value,'');
});

const rgb = hex => hex.slice(1).match(/../g).map(c => parseInt(c, 16));
const luminance = hex => rgb(hex).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
test('approved day and night palette has readable text and no green controls', async () => {
  const css = await read('prototype/app/visit.css');
  for (const selector of ['body', 'body.dark']) {
    const block = css.match(new RegExp('(?:^|\\n)' + selector.replace('.', '\\.') + '\\s*\\{([^}]+)'))?.[1];
    assert.ok(block, selector);
    const values = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/gi)].map(m => [m[1], m[2]]));
    for (const fg of ['ink', 'muted', 'gold']) for (const bg of ['bg', 'surface', 'paper-tint']) assert.ok(contrast(values[fg], values[bg]) >= 4.5, `${selector}: ${fg} on ${bg}`);
    assert.ok(contrast(values.accent, values.bg) >= 4.5);
    for (const value of Object.values(values)) {
      const [r, g, b] = rgb(value);
      assert.ok(!(g > r * 1.15 && g > b * 1.15), value);
    }
  }
});
