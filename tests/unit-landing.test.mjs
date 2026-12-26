import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readText, withStaticServer } from './helpers.mjs';
import { SITE } from '../prototype/app/frame/site.mjs';
import { LOCALES, name, say } from '../prototype/app/frame/words.mjs';
import { contentsMarkup, mount } from '../prototype/app/frame/frame.mjs';

async function copy() {
  const context = { window: {} };
  vm.runInNewContext(await readText('prototype/landing.i18n.js'), context);
  return context.window.FOOBOW_LANDING_I18N;
}

test('landing uses only retained word keys, complete in all six languages', async () => {
  const html = await readText('prototype/index.html');
  const script = await readText('prototype/landing.js');
  const i18n = await copy();
  const used = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
  used.push('htmlLang', 'metaTitle', 'metaDescription');
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(i18n.ui[locale]).sort(), [...used].sort(), locale);
    for (const key of used) assert.ok(i18n.ui[locale][key]?.trim(), `${locale}: ${key}`);
    for (const phrase of i18n.phrases) assert.ok(phrase.gloss[locale]?.trim(), locale);
  }
  assert.equal(i18n.gates, undefined);
  assert.equal(i18n.navLinks, undefined);
  assert.doesNotMatch(html + script, /siteNav|langSelect|headerEnter|gateGrid|stepList|quietTitle|quietLantern|meritBody|comingSoon|learnMore|id="(?:worlds|gates|how)"|final-cta/);
});

test('plain-script home copy and koi names equal the shared words', async () => {
  const i18n = await copy();
  const html = await readText('prototype/index.html');
  const keys = [...html.matchAll(/data-home="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(keys.sort(), ['homeTitle', 'homeLine', 'explore', 'now'].sort());
  for (const locale of LOCALES) {
    for (const key of keys) assert.equal(i18n.home[key][locale], say(key, locale));
    for (const id of ['lake', 'koi']) assert.equal(i18n.names[id][locale], name(id, locale));
  }
});

test('landing words have no merit, streak or milestone claims', async () => {
  const i18n = await copy();
  assert.doesNotMatch(JSON.stringify(i18n), /merit|mérite|mérito|streak|milestone|jalons|rachas|hitos|连续记录|里程|連続日数|節目|ความต่อเนื่อง|หมุดหมาย/i);
  assert.equal(i18n.phrases.length, 15);
});

test('home uses the approved stylesheet, shared frame and warm interface colours', async () => {
  const html = await readText('prototype/index.html');
  const css = await readText('prototype/home.css');
  assert.ok(html.indexOf('app/frame/frame.css') < html.indexOf('home.css'));
  assert.doesNotMatch(html, /landing\.css|landscape\.css/);
  assert.match(css, /\.topbar\s*\{\s*background:\s*none/);
  assert.doesNotMatch(css, /#top\b|\bgreen\b|--pine|#(?:183b34|415b50|204d42|11372d|326553)\b/i);
  for (const [token, colour] of [['ink', '#2a2019'], ['paper', '#faf3e4'], ['gold', '#87602a']]) {
    assert.ok(css.includes(`--${token}: ${colour}`));
  }
});

test('landing header and contents reuse the app markup exactly', async () => {
  // The two files are saved with different line endings, which a Linux checkout keeps.
  const markup = async path => (await readText(path)).replaceAll('\r\n', '\n');
  const home = await markup('prototype/index.html');
  const app = await markup('prototype/app/index.html');
  const header = html => html.match(/<header class="topbar">[\s\S]*?<\/header>/)?.[0];
  assert.equal(header(home), header(app));
  const dialog = html => html.match(/<dialog id="contents"[\s\S]*?<\/dialog>/)?.[0];
  assert.equal(dialog(home), dialog(app));
  assert.ok(header(home));
  assert.ok(dialog(home));
});

test('contents links can use the app base without a visitor router', () => {
  const html = contentsMarkup('en', () => '/play/koi-release/?lang=en&from=%2F', '/app/');
  const links = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.ok(links.length > 5);
  assert.ok(links.every(href => href.startsWith('/app/?view=') || href.startsWith('/play/koi-release/')));
  assert.ok(links.includes('/app/?view=today'));
  assert.ok(links.some(href => href.includes('from=%2F')));
  assert.doesNotMatch(html, /waiting|standings/);
});

test('home koi address matches the app builder for every language and protocol', async () => {
  const home = await readText('prototype/landing.js');
  const app = await readText('prototype/app/app.js');
  const extract = text => {
    const fn = text.match(/function koiReleaseAddress\([^]*?\n {0,2}\}/)?.[0];
    assert.ok(fn, 'koiReleaseAddress function exists');
    return fn;
  };
  for (const locale of LOCALES) for (const protocol of ['http:', 'https:', 'file:']) {
    const context = { URLSearchParams, location: { protocol }, state: { language: locale, locale }, normalizeLocale: value => value };
    const run = source => vm.runInNewContext(`(${extract(source)})('lake', '/')`, context);
    assert.equal(run(home), run(app));
    if (protocol !== 'file:') assert.equal(run(home), `/play/koi-release/?lang=${locale}&from=%2F`);
    assert.equal(vm.runInNewContext(`(${extract(home)})('hill', '/')`, context), null);
  }
});

test('ordinary-link frame mounts without visitor and keeps five shared names and current Home in every locale', () => {
  const listeners = new Map();
  const node = () => ({
    dataset: {}, attrs: {}, children: [], textContent: '',
    classList: { toggle() {} },
    setAttribute(key,value) { this.attrs[key] = value; },
    getAttribute(key) { return this.attrs[key]; },
    removeAttribute(key) { delete this.attrs[key]; },
    addEventListener() {}, focus() {},
    querySelector() { return this.span ||= node(); }
  });
  const ids = Object.fromEntries(['topNav','contents','contentsOpen','contentsClose','contentsList','lakeSong','languageSelect','homeKoi'].map(id => [id,node()]));
  ids.homeKoi.attrs.href = '/play/koi-release/?lang=en&from=%2F';
  Object.defineProperty(ids.topNav, 'innerHTML', { set(html) {
    this.children = [...html.matchAll(/<(a|button) ([^>]+)data-target="([^"]+)"/g)].map(m => {
      const child = node(); child.tag = m[1]; child.target = m[3];
      child.attrs.href = m[2].match(/href="([^"]+)"/)?.[1];
      return child;
    });
  } });
  ids.topNav.querySelector = selector => ids.topNav.children.find(child => selector.includes(`"${child.target}"`));
  const globals = ['document','window','location','matchMedia','ResizeObserver'];
  const previous = globals.map(key => Object.getOwnPropertyDescriptor(globalThis,key));
  try {
    globalThis.document = {
      documentElement: { lang:'en', dataset:{}, style:{setProperty(){}} },
      getElementById: id => ids[id] || null,
      querySelector: () => node(),
      addEventListener: (type,fn) => listeners.set(type,fn)
    };
    globalThis.window = { addEventListener() {} };
    globalThis.location = { protocol:'https:' };
    globalThis.matchMedia = () => ({matches:false});
    globalThis.ResizeObserver = class { observe() {} };
    mount({ordinaryLinks:true,baseAddress:'/app/'});
    for (const locale of LOCALES) {
      ids.homeKoi.attrs.href = `/play/koi-release/?lang=${locale}&from=%2F`;
      listeners.get('foobow:home')({detail:{locale}});
      assert.equal(ids.topNav.children.length,5);
      assert.deepEqual(ids.topNav.children.map(child => child.span.textContent), SITE.map(d => name(d.id,locale)));
      for (const [index,child] of ids.topNav.children.entries()) {
        assert.equal(child.tag,'a');
        assert.equal(child.attrs.href, `/app/?view=${SITE[index].id}`);
        assert.equal(child.attrs['aria-current'], index === 0 ? 'page' : undefined);
      }
      assert.ok(ids.contentsList.innerHTML.includes(`lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/morning-lotus/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/planting/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/cushion/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/street/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/woodfish/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/incense/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/breath/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/pebbles/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/wheel/?lang=${locale}&amp;from=%2F`));
      assert.ok(ids.contentsList.innerHTML.includes(`/play/lantern/?lang=${locale}&amp;from=%2F`));
    }
    let prevented = false;
    listeners.get('click')({target:{closest:()=>node()},preventDefault(){prevented=true;}});
    assert.equal(prevented,false);
    assert.equal(document.documentElement.dataset.frameReady,'true');
    globalThis.location.protocol = 'file:';
    listeners.get('foobow:home')({detail:{locale:'en'}});
    assert.ok(!ids.contentsList.innerHTML.includes('/play/morning-lotus/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/planting/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/cushion/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/street/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/woodfish/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/incense/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/breath/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/pebbles/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/wheel/'));
    assert.ok(!ids.contentsList.innerHTML.includes('/play/lantern/'));
  } finally {
    globals.forEach((key,index) => previous[index] ? Object.defineProperty(globalThis,key,previous[index]) : delete globalThis[key]);
  }
});

test('home words, language memory, blessings and music work before modules or DOMContentLoaded', async () => {
  const readMusic = await readText('prototype/app/lake-music.js');
  const i18n = await copy();
  const html = await readText('prototype/index.html');
  const node = () => ({
    dataset:{}, attrs:{}, events:{}, children:[], textContent:'', hidden:true,
    setAttribute(key,value) { this.attrs[key] = value; },
    appendChild(child) { this.children.push(child); },
    append(...children) { this.children.push(...children); },
    replaceChildren() { this.children = []; },
    addEventListener(type,fn) { this.events[type] = fn; }
  });
  const ids = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m => [m[1],node()]));
  const home = [...html.matchAll(/data-home="([^"]+)"/g)].map(m => Object.assign(node(),{dataset:{home:m[1]}}));
  const translated = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => Object.assign(node(),{dataset:{i18n:m[1]}}));
  const rotator = node();
  const saved = new Map();
  const document = {
    readyState:'loading', documentElement:{lang:'en'}, title:'',
    getElementById: id => ids[id], createElement:node,
    querySelector: () => rotator,
    querySelectorAll: selector => selector === '[data-home]' ? home : selector === '[data-i18n]' ? translated : [ids.lakeSong],
    addEventListener() {}, dispatchEvent() {}
  };
  const context = {
    document, window:{FOOBOW_LANDING_I18N:i18n,matchMedia:()=>({matches:true}),addEventListener(){}},
    URLSearchParams, location:{search:'?lang=en',protocol:'https:'}, navigator:{language:'en'},
    localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},
    renderLandscape(){}, CustomEvent:class { constructor(type,init){this.type=type;this.detail=init.detail;} }
  };
  vm.runInNewContext(await readText('prototype/landing.js'),context);
  assert.equal(home.find(n=>n.dataset.home==='homeTitle').textContent,say('homeTitle','en'));
  assert.equal(ids.languageSelect.children.length,6);
  assert.equal(ids.coupletTagline.textContent,'积善德，得福报\n种善因，收福果');
  for (const locale of LOCALES) {
    ids.languageSelect.value = locale;
    ids.languageSelect.events.change();
    for (const n of home) assert.equal(n.textContent,say(n.dataset.home,locale));
    assert.equal(saved.get('foobow.locale.v1'),locale);
    assert.equal(ids.homeKoi.href,`/play/koi-release/?lang=${locale}&from=%2F`);
    assert.equal(ids.koiName.textContent,`${name('lake',locale)} · ${name('koi',locale)}`);
  }
  const before = ids.phraseGloss.textContent;
  ids.offer.events.click();
  assert.equal(rotator.hidden,false);
  assert.notEqual(ids.phraseGloss.textContent,before);
  assert.doesNotThrow(() => vm.runInNewContext(readMusic,context));
  assert.equal(ids.lakeSong.disabled,true);
  assert.equal(ids.lakeSong.attrs['aria-pressed'],'false');
});

test('home styles, modules and every referenced font are served over HTTP', async () => {
  const homeCss = await readText('prototype/home.css');
  const frameCss = await readText('prototype/app/frame/frame.css');
  const fonts = [...homeCss.matchAll(/url\(([^)]+\.woff2)\)/g)].map(m=>m[1]);
  fonts.push(...[...frameCss.matchAll(/url\(([^)]+\.woff2)\)/g)].map(m=>'app/frame/'+m[1]));
  await withStaticServer(async base => {
    const assets = ['home.css','app/frame/frame.css','app/frame/frame.mjs','app/frame/site.mjs','app/frame/route.mjs','app/frame/words.mjs',...new Set(fonts)];
    for (const asset of assets) {
      const response = await fetch(`${base}/${asset}`);
      assert.equal(response.status,200,asset);
      if (asset.endsWith('.mjs')) assert.match(response.headers.get('content-type'),/javascript/);
      if (asset.endsWith('.woff2')) assert.match(response.headers.get('content-type'),/font\/woff2/);
      assert.ok((await response.arrayBuffer()).byteLength > 0,asset);
    }
  });
});
