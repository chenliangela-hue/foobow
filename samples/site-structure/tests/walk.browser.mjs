// Walks the site in a real browser. Usage: node tests/walk.browser.mjs [scenario ...]
// Scenarios: menus keyboard plan wishes koi blocked fits
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { serve } from '../tools/serve.mjs';
import { SITE, shown } from '../src/site.mjs';
import { address } from '../src/route.mjs';
import { LOCALES } from '../src/words.mjs';

const server = await serve(0), home = `http://127.0.0.1:${server.address().port}/site-structure/`, browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function open(query = '', options = {}, before) {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US', ...options }), p = await c.newPage(), faults = [];
  p.on('pageerror', e => faults.push(e.message)); p.on('console', m => m.type() === 'error' && faults.push(m.text())); p.on('response', r => r.status() > 399 && faults.push(r.status() + ' ' + r.url()));
  if (before) await p.addInitScript(before); await p.goto(home + query); await p.waitForSelector('#page h1');
  return { p, close: async () => { assert.deepEqual(faults, []); await c.close(); } };
}
const h1 = p => p.locator('#page h1').innerText(), current = (p, nav) => p.locator(`${nav} [aria-current]`).allInnerTexts();
const pages = plan => SITE.flatMap(d => d.pages.length ? shown(d.pages, plan).flatMap(g => [address({ view: d.id, page: g.id, plan }), ...shown(g.pages || [], plan).filter(x => x.kind === 'slot').map(x => address({ view: d.id, page: g.id, item: x.id, plan }))]) : [plan ? '?plan' : '']);

const scenarios = {
  async menus() {
    const { p, close } = await open();
    for (const [label, title, sub] of [['Map', 'East Lake', 'All'], ['Wishes', 'Light a lamp for someone', 'A blessing'], ['Community', 'Stories', null], ['Profile', 'My visits', 'My visits'], ['Home', 'A moment by the lake', null]]) {
      await p.click(`#menu >> text="${label}"`); await p.waitForFunction(t => document.querySelector('#page h1')?.innerText.startsWith(t), title); assert.deepEqual(await current(p, '#menu'), [label]);
      if (sub) assert.deepEqual(await current(p, '#sub'), [sub]); else assert.equal(await p.isVisible('#sub'), false);
      assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1');
    }
    await p.click('#menu >> text="Wishes"'); await p.click('#sub >> text="Draw a lot"'); await p.waitForFunction(() => document.querySelector('#page h1').innerText === 'Draw a lot'); assert.match(p.url(), /view=wishes&page=lot$/); assert.match(await p.title(), /^Draw a lot/);
    await p.goBack(); await p.waitForFunction(() => document.querySelector('#page h1').innerText.startsWith('Light')); await p.goForward(); await p.waitForFunction(() => document.querySelector('#page h1').innerText === 'Draw a lot');
    await p.reload(); assert.equal(await h1(p), 'Draw a lot');
    await p.click('#menu >> text="Community"'); await p.click('text="The dry half of the bench"'); await p.click('#back a'); await p.waitForFunction(() => document.querySelector('.shelf')); await close();
  },
  async keyboard() {
    const { p, close } = await open('?view=map'); await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.id), 'skip');
    for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.innerText), 'Wishes'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.practice'));
    await p.focus('#contentsOpen'); await p.keyboard.press('Enter'); assert.ok(await p.isVisible('#contents')); await p.keyboard.press('Escape'); assert.equal(await p.isVisible('#contents'), false); assert.equal(await p.evaluate(() => document.activeElement.id), 'contentsOpen'); await close();
  },
  async plan() {
    const { p, close } = await open('?view=map&place=hill'); assert.equal(await p.locator('.row').count(), 0); assert.equal(await p.isVisible('#plan'), false); await p.click('#contentsOpen'); assert.equal(await p.locator('#contents .open').count(), 0); await p.keyboard.press('Escape');
    await p.goto(home + '?view=map&place=hill&plan'); await p.click('.row'); await p.waitForSelector('.brief'); await p.click('#menu >> text="Wishes"'); await p.waitForSelector('.practice'); assert.match(p.url(), /plan$/); assert.ok(await p.isVisible('#sub >> text="Wooden fish"'));
    await p.click('#planOff'); await p.waitForSelector('.practice'); assert.equal(await p.isVisible('#sub >> text="Wooden fish"'), false); await close();
  },
  async wishes() {
    const { p, close } = await open('?view=wishes'); await p.fill('#wish', 'a very private wish'); await p.click('.practice .press'); assert.match(await p.locator('.said').innerText(), /lamp is lit/); assert.ok(await p.locator('.practice.lit').count());
    assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + location.href + JSON.stringify(history.state))).includes('private wish')); await p.click('#menu >> text="Home"'); await p.waitForSelector('.home'); await p.goBack(); await p.waitForSelector('.practice'); assert.equal(await p.inputValue('#wish'), ''); await close();
  },
  async koi() {   // the approved game opens from the map, comes back to the same place, and leaves its visit in the album
    const { p, close } = await open('?view=map&place=lake'); await p.click('.about .press'); await p.waitForURL(/koi-release/); await p.waitForFunction(() => document.documentElement.dataset.phase === 'arrive'); assert.equal(await p.evaluate(() => document.documentElement.lang), 'en');
    await p.waitForTimeout(800); await p.click('#back'); await p.waitForURL(/view=map&place=lake$/); assert.equal(await h1(p), 'East Lake');
    await p.evaluate(() => localStorage.setItem('foobow.visits.v1', JSON.stringify([{ place: 'lake', fish: 'kohaku', activity: 'release-fish', version: 1, date: '2026-12-22' }, { place: '<b>', date: 'x' }]))); await p.goto(home + '?view=profile'); assert.equal(await p.locator('.album li').count(), 1); await p.click('[data-remove]'); assert.equal(await p.locator('.album li').count(), 0); await close();
  },
  async blocked() {   // storage refused, reduced motion
    const { p, close } = await open('?view=profile&page=settings', { reducedMotion: 'reduce' }, () => { for (const k of ['getItem', 'setItem', 'removeItem']) Storage.prototype[k] = () => { throw new Error('blocked'); }; });
    await p.selectOption('#language', 'ja'); await p.waitForFunction(() => document.documentElement.lang === 'ja'); await p.click('#menu a:nth-child(3)'); await p.waitForSelector('.practice'); await close();
    const b = await open('?view=profile&page=settings'); await b.p.click('text="Night"'); assert.equal(await b.p.evaluate(() => document.documentElement.dataset.light), 'night'); await b.p.click('text="Large"'); await b.p.reload(); assert.equal(await b.p.evaluate(() => document.documentElement.dataset.light + document.documentElement.dataset.text), 'nightlarge'); await b.close();
  },
  async fits() {      // every page, every language, six widths: nothing overflows, hides or shrinks
    const wrong = [];
    await Promise.all([[1440, 900], [1280, 680], [1000, 760], [820, 1180], [390, 844], [360, 640]].map(async ([width, height]) => {
      const { p, close } = await open('', { viewport: { width, height }, reducedMotion: 'reduce' });
      for (const l of LOCALES) for (const q of pages(width === 1440 || width === 390)) {
        await p.goto(home + q + (q ? '&' : '?') + 'lang=' + l, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#page h1', { state: 'attached' }); await p.evaluate(() => document.fonts.ready);
        for (const f of await p.evaluate(() => {
          const out = [], W = innerWidth; if (document.documentElement.scrollWidth > W + 1) out.push('page is ' + document.documentElement.scrollWidth + ' wide');
          for (const e of document.querySelectorAll('a, button, select, .pick span')) {
            const r = e.getBoundingClientRect(); if (!r.width || e.id === 'skip' || !e.checkVisibility()) continue; const n = (e.id || e.innerText).trim().replace(/\s+/g, ' ').slice(0, 24);
            if (r.height < 43.5) out.push(`${n} is ${r.height.toFixed(0)} tall`); if (!e.closest('#sub') && (r.left < -1 || r.right > W + 1)) out.push(`${n} leaves the screen`);
            const x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < innerHeight - 90 && y > 0 && x > 0 && x < W - 40) { const t = document.elementFromPoint(x, y); if (t && !e.contains(t) && !t.contains(e) && !t.closest('#plan') && !(t.closest('label')?.contains(e))) out.push(`${n} is covered by ${t.id || t.className || t.tagName}`); }
          }
          const nav = [...document.querySelectorAll('#top > *')].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()); for (let i = 1; i < nav.length; i++) if (nav[i].left < nav[i - 1].right - 1) out.push('header parts overlap');
          return out;
        })) wrong.push(`${width} ${l} ${q || 'home'}: ${f}`);
      }
      await close();
    }));
    assert.deepEqual([...new Set(wrong)].slice(0, 40), []);
  }
};
let failed = 0; const pick = process.argv.slice(2);
for (const name of pick.length ? pick : Object.keys(scenarios)) { const t = Date.now(); try { await scenarios[name](); console.log('ok  ', name, Date.now() - t, 'ms'); } catch (e) { failed++; console.log('FAIL', name, e.message.slice(0, 2600)); } }
await browser.close(); server.close(); process.exit(failed ? 1 : 0);
