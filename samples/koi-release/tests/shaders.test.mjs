import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// At an antialiased edge an interpolated value can land just outside 0–1. pow() of a negative number is
// undefined, and bloom turns that one bad pixel into a white spark. This happened to the floating petals.
test('no shader raises an unclamped interpolated value or 1-x to a power', () => {
  const dir = new URL('../src/engine/', import.meta.url), found = [];
  for (const name of readdirSync(dir)) for (const [i, line] of readFileSync(new URL(name, dir), 'utf8').split('\n').entries())
    for (const m of line.matchAll(/pow\((v[A-Z][\w.]*|1\.-(?:nv|c|r|dot)\b)[^)]*\)/g)) if (!/air\.mjs/.test(name) || !m[0].startsWith('pow(1.-r')) found.push(`${name}:${i + 1} ${m[0]}`);
  assert.deepEqual(found, []);
});
