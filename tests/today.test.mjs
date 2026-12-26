import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readdir } from 'node:fs/promises';
import { readText } from './helpers.mjs';

const app = file => readText('prototype/app/' + file);
const page = async () => {
  const html = await app('index.html'), at = html.indexOf('id="screen-today"');
  return html.slice(at, html.indexOf('<section class="screen', at));
};

test('the Today page has one stylesheet and nothing is left of the old one', async () => {
  const old = /#screen-today|#(?:invitation|beginKindness|recommendedDeed|dailyThought|today-title|homeExplore|moodGrid|completeDaily)\b|\.(?:hero-panel|hero-copy|village|village-map|invitation|mood|mood-grid|daily-thought|experience-feature)(?![\w-])|\.(?:almanac|mini-world)-/;
  for (const file of (await readdir(new URL('../prototype/app/', import.meta.url))).filter(f => f.endsWith('.css') && f !== 'today.css')) {
    assert.doesNotMatch((await app(file)).replace(/\/\*[^]*?\*\//g, ''), old, file);
  }
  assert.equal((await app('index.html')).match(/href="today\.css"/g).length, 1);
});

test('every word on the Today page exists in six languages', async () => {
  const window = {};
  vm.runInNewContext(await app('i18n.js'), { window });
  const { ui } = window.FOOBOW_APP_I18N;
  const keys = [...(await page()).matchAll(/data-i18n(?:-placeholder)?="(\w+)"/g)].map(m => m[1]);
  assert.ok(keys.length > 14);
  for (const language of ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja']) {
    for (const key of [...keys, 'almanacVerse', 'checkedIn']) assert.ok(ui[language][key]?.trim(), `${language} ${key}`);
  }
  for (const key of ['almanacSuits', 'almanacAside', 'journalTitle']) assert.doesNotMatch(ui.fr[key], / [?!:;]/, key);
});

test('every way on from the Today page is still there', async () => {
  const html = await page();
  for (const id of ['homeExplore', 'moodGrid', 'recommendedDeed', 'beginKindness', 'completeDaily', 'exploreMapCta', 'almanacDate', 'almanacVerse', 'journalEntry']) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  assert.equal(html.match(/data-place="/g).length, 4);
  assert.match(html, /href="\?view=water"/);
});
