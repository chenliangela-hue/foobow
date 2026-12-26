import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { SITE, GAMES, SETTINGS, everyPage, grouped, shown, destination } from '../src/site.mjs';
import { WORDS, LOCALES, name, group } from '../src/words.mjs';
import { KINDS } from '../src/kinds.mjs';

const here = f => existsSync(new URL('../' + f, import.meta.url));

test('the five approved destinations, in order', () => {
  assert.deepEqual(SITE.map(d => d.id), ['today', 'map', 'wishes', 'community', 'profile']);
});
test('addresses are unique within each menu', () => {
  for (const d of SITE) { const ids = d.pages.map(p => p.id); assert.equal(new Set(ids).size, ids.length, d.id); }
});
test('every destination, page and group is named in all six languages', () => {
  assert.equal(LOCALES.length, 6);
  const ids = new Set([...SITE.map(d => d.id), ...[...everyPage()].map(e => e.page.id)]);
  for (const id of ids) for (const l of LOCALES) assert.ok(name(id, l)?.trim(), `${id} ${l}`);
  for (const d of SITE) for (const g of grouped(d, true)) if (g.id) for (const l of LOCALES) assert.ok(group(g.id, l)?.trim(), `${g.id} ${l}`);
  for (const [k, row] of Object.entries(WORDS)) { assert.equal(row.length, 6, k); row.forEach((w, i) => assert.ok(w.trim(), `${k} ${LOCALES[i]}`)); }
});
test('a visitor never meets an empty destination or a page without a template', () => {
  for (const d of SITE) if (d.pages.length) assert.ok(shown(d.pages, false).length, d.id);
  for (const { page } of everyPage()) assert.ok(KINDS.includes(page.kind), `${page.id}: ${page.kind}`);
});
test('every ready game has a folder and every waiting page says what goes there', () => {
  for (const { page } of everyPage()) {
    if (page.kind === 'game') { assert.ok(GAMES[page.game], page.id); assert.ok(here(GAMES[page.game].folder + 'index.html'), page.id); }
    if (page.status === 'waiting') for (const k of ['gesture', 'effect', 'reuse']) assert.ok(page.brief?.[k], `${page.id} ${k}`);
  }
});
test('every picture named in the list exists', () => {
  for (const d of SITE) if (d.art) assert.ok(here(`assets/art/${d.art}.webp`), d.art);
  for (const { page } of everyPage()) { if (page.art) assert.ok(here(`assets/art/${page.art}.webp`), page.art); if (page.thing) assert.ok(here(`assets/things/${page.thing}.webp`), page.thing); }
});
test('groups keep their order and never split', () => {
  for (const d of SITE) { const g = grouped(d, true).map(x => x.id); assert.equal(new Set(g).size, g.length, d.id); }
  assert.deepEqual(grouped(destination('wishes'), false).map(g => g.id), ['heart', 'reflect']);
});
test('each place has a known setting, and each setting has a place', () => {
  const used = new Set(destination('map').pages.map(p => p.setting)); assert.deepEqual([...used].sort(), [...SETTINGS].sort());
});
