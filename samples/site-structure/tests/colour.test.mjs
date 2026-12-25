import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../src/site.css', import.meta.url), 'utf8');
const block = start => Object.fromEntries([...css.slice(css.indexOf(start), css.indexOf('}', css.indexOf(start))).matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]));
const day = block(':root {'), night = { ...day, ...block(':root[data-light=night] {') };
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [.2126, .7152, .0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
test('every text colour is readable on every surface, day and night', () => {
  for (const [name, t] of [['day', day], ['night', night]]) {
    for (const ink of ['ink', 'soft', 'gold']) for (const on of ['paper', 'raised']) assert.ok(ratio(t[ink], t[on]) >= 4.5, `${name} ${ink} on ${on}: ${ratio(t[ink], t[on]).toFixed(2)}`);
    assert.ok(ratio(t['press-ink'], t.press) >= 7, name);
  }
});
test('no green in buttons, menus or text', () => {
  for (const t of [day, night]) for (const k of ['ink', 'soft', 'gold', 'seal', 'press', 'press-ink', 'press-line']) { const [r, g, b] = [1, 3, 5].map(i => parseInt(t[k].slice(i, i + 2), 16)); assert.ok(!(g > r && g > b), k); }
});
