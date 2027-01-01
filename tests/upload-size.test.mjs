// The heavy originals of the old pictures stay in the project for the phone app and the picture store,
// but are left out of every upload (prototype/.vercelignore). So no page may ask for one of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';

const root = new URL('../prototype/', import.meta.url);
const files = readdirSync(root, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => statSync(new URL(f, root)).isFile());
const rules = readFileSync(new URL('.vercelignore', root), 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#'));
// Vercel counts from the top of the project, so each rule starts with **/. A rule without it removed nothing.
// Only the two shapes this list uses: a folder with every png below it, and one exact file.
const left = f => rules.some(r => r.endsWith('/**/*.png') ? f.startsWith(r.slice(3, -8)) && f.endsWith('.png') : r === '**/' + f);

test('every rule is one this test understands, and leaves something out', () => {
  assert.ok(rules.length);
  for (const r of rules) { assert.match(r, /^\*\*\/[\w./-]+(\/\*\*\/\*)?\.png$/); assert.ok(files.filter(f => left(f)).length > 30, r); assert.ok(files.some(f => r.endsWith('/**/*.png') ? f.startsWith(r.slice(3, -8)) : r === '**/' + f), r); }
});

test('no page, style or script names a picture that is not uploaded', () => {
  const out = files.filter(left), code = files.filter(f => /\.(html|css|m?js)$/.test(f));
  for (const f of code) { const text = readFileSync(new URL(f, root), 'utf8'); for (const p of out) assert.ok(!text.includes(p.split('/').slice(-2).join('/')), `${f} names ${p}`); }
});

test('the light twins exist, and one upload stays below 60 MiB', () => {
  for (const name of ['tab-today-light', 'tab-today-dark', 'tab-community-light', 'tab-community-dark', 'tab-profile-light', 'tab-profile-dark', 'mountain-moon', 'tab-blessings-light', 'tab-blessings-dark', 'ritual-lake']) assert.ok(existsSync(new URL(`assets/foobow/backgrounds/${name}.webp`, root)), name);
  const size = files.filter(f => !left(f)).reduce((n, f) => n + statSync(new URL(f, root)).size, 0) / 1048576;
  assert.ok(size < 60, size.toFixed(1) + ' MiB');
});
