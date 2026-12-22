// Plays the visit in a real browser. Usage: node tests/play.browser.mjs [scenario ...]
// DISCRETE=1 uses the separate graphics card on a laptop that has two.
// Scenarios: mouse keyboard reduced still lost words sizes speed   (default: all but speed)
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { serve } from '../tools/serve.mjs';

const server = await serve(0), home = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', ...(process.env.DISCRETE ? ['--force_high_performance_gpu'] : [])] });
const phase = (p, name, ms = 15000) => p.waitForFunction(n => document.documentElement.dataset.phase === n, name, { timeout: ms });
async function open(query = '', options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN', ...options }), p = await context.newPage(), bad = [];
  p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text().slice(0, 300)));
  await p.goto(home + query); await p.waitForFunction(() => document.documentElement.classList.contains('awake') || !document.getElementById('notice').hidden, null, { timeout: 30000 });
  return { p, bad, close: async () => { assert.deepEqual(bad, []); await context.close(); } };
}
const text = (p, id) => p.locator(id).innerText();

const scenarios = {
  async mouse() {
    const { p, close } = await open();
    await p.click('#primary'); await phase(p, 'meet');
    await p.mouse.click(720, 470); await p.waitForFunction(() => document.getElementById('line').textContent.includes('它来了'), null, { timeout: 20000 });
    await p.click('#primary'); await phase(p, 'release'); await phase(p, 'choose');
    assert.ok(await p.isVisible('#second')); await p.click('#primary'); await phase(p, 'dive'); await phase(p, 'swim');
    await p.mouse.move(500, 400); await p.mouse.down(); await p.mouse.move(700, 420, { steps: 6 }); await p.mouse.up();
    const b = await p.locator('#primary').boundingBox(); await p.mouse.move(b.x + 20, b.y + 20); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
    assert.equal(await p.evaluate(() => document.documentElement.dataset.phase), 'swim');
    await p.click('#pause'); assert.match(await text(p, '#line').then(async t => { await p.waitForTimeout(400); return text(p, '#line'); }), /静/); await p.click('#pause');
    await p.click('#back'); await phase(p, 'rise'); await phase(p, 'shore');
    await p.click('#keep'); await p.click('#keep', { force: true, timeout: 1000 }).catch(() => {});
    const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('foobow.visits.v1'))); assert.equal(saved.length, 1); assert.equal(saved[0].activity, 'release-fish');
    await p.click('#card'); await p.waitForFunction(() => document.getElementById('cardImage').naturalWidth > 400); await p.keyboard.press('Escape');
    await p.click('#again'); await phase(p, 'arrive'); await close();
  },
  async keyboard() {
    const { p, close } = await open();
    const press = async id => { for (let i = 0; i < 12; i++) { if (await p.evaluate(x => document.activeElement?.id === x, id)) return p.keyboard.press('Enter'); await p.keyboard.press('Tab'); } throw new Error(`cannot tab to ${id}`); };
    await press('primary'); await phase(p, 'meet'); await press('primary'); await p.waitForFunction(() => document.getElementById('line').textContent.includes('它来了'), null, { timeout: 20000 });
    await press('primary'); await phase(p, 'choose'); await press('primary'); await phase(p, 'swim');
    await p.keyboard.down('ArrowRight'); await p.waitForTimeout(500); await p.keyboard.up('ArrowRight');
    await p.keyboard.press('Escape'); await phase(p, 'shore'); await press('again'); await phase(p, 'arrive'); await close();
  },
  async reduced() {
    const { p, close } = await open('', { reducedMotion: 'reduce' });
    await p.click('#primary'); await phase(p, 'meet', 1500); await p.click('#primary'); await p.click('#primary'); await phase(p, 'choose', 1500);
    await p.click('#primary'); await phase(p, 'swim', 1500); await p.click('#back'); await phase(p, 'shore', 1500); await close();
  },
  async still() {
    const { p, close } = await open('?still');
    for (const [id, to] of [['#primary', 'meet'], ['#primary', 'meet'], ['#primary', 'choose'], ['#primary', 'swim'], ['#back', 'shore']]) {
      await p.click(id); await phase(p, to, 2000); await p.waitForFunction(() => { const i = document.getElementById('still'); return i.complete && i.naturalWidth > 0; }, null, { timeout: 4000 });
    }
    await close();
  },
  async lost() {
    const { p, close } = await open('?debug'); await p.click('#primary'); await phase(p, 'meet');
    await p.evaluate(() => document.getElementById('lake').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await p.waitForSelector('#notice:not([hidden])'); await p.click('#primary'); await p.click('#primary'); await phase(p, 'choose', 3000); await close();
  },
  async words() {
    for (const lang of ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja']) await fits(`?debug&hold&lang=${lang}`, { width: 390, height: 844 }, lang);
  },
  async sizes() { for (const [width, height] of [[1440, 900], [1280, 680], [820, 1180], [360, 640], [844, 390]]) await fits('?debug&hold&lang=fr', { width, height }, `${width}x${height}`); },
  async speed() {
    const t0 = Date.now(), { p, close } = await open('?debug'), rows = []; console.log('first live picture after', Date.now() - t0, 'ms ·', await p.evaluate(() => { const g = document.getElementById('lake').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
    const sample = async (name, ms) => rows.push(await p.evaluate(([name, ms]) => new Promise(done => { const d = []; let last = performance.now(); const end = last + ms; requestAnimationFrame(function f(now) { d.push(now - last); last = now; if (now < end) requestAnimationFrame(f); else { d.shift(); d.sort((a, b) => a - b); done({ name, frames: d.length, p50: +d[d.length >> 1].toFixed(1), p95: +d[d.length * .95 | 0].toFixed(1), under20: +(d.filter(x => x < 20).length / d.length * 100).toFixed(1), level: window.__lake.governor.level }); } }); }), [name, ms]));
    await sample('arrive', 4000); await p.click('#primary'); await phase(p, 'meet'); await p.mouse.click(720, 470); await sample('meet', 6000);
    await p.waitForFunction(() => window.__lake.visit.bond === 'near', null, { timeout: 20000 }); await p.click('#primary'); await sample('release', 3000); await phase(p, 'choose'); await p.click('#primary'); await sample('dive', 1700); await phase(p, 'swim'); await sample('swim', 6000);
    await p.click('#back'); await phase(p, 'shore'); await sample('shore', 4000); console.table(rows);
    const net = await p.evaluate(() => performance.getEntriesByType('resource').map(r => [r.name.split('/').pop(), r.encodedBodySize])); console.log('transfer KB', (net.reduce((a, r) => a + r[1], 0) / 1024).toFixed(0), 'music requested:', net.some(r => /mp3/.test(r[0]))); await close();
  }
};
// Every visible button stays on screen, is at least 44 px tall and is not covered by another
async function fits(query, viewport, name) {
  const { p, close } = await open(query, { viewport });
  for (const [ph, bond] of [['arrive'], ['meet'], ['meet', 'near'], ['choose'], ['swim'], ['shore']]) {
    await p.evaluate(([phase, bond]) => { window.__lake.visit = { phase, bond: bond || 'waiting', t: 0 }; }, [ph, bond]); await p.waitForTimeout(320);
    const faults = await p.evaluate(() => {
      const out = [], all = [...document.querySelectorAll('button,select')].filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(e => ({ id: e.id, r: e.getBoundingClientRect() }));
      for (const { id, r } of all) { if (r.left < 0 || r.right > innerWidth + .5 || r.top < 0 || r.bottom > innerHeight + .5) out.push(`${id} off screen`); if (r.height < 43.5) out.push(`${id} only ${r.height | 0}px tall`); }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i].r, b = all[j].r; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`${all[i].id} overlaps ${all[j].id}`); }
      for (const e of document.querySelectorAll('#line,#title,#gone,#welcome p')) { const r = e.getBoundingClientRect(); if (r.width && e.checkVisibility({ opacityProperty: true }) && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1)) out.push(`${e.id || 'invite'} cut off`); }
      if (document.documentElement.scrollWidth > innerWidth) out.push('page scrolls sideways'); return out;
    });
    assert.deepEqual(faults, [], `${name} ${ph}${bond ? '/' + bond : ''}`);
  }
  await close();
}
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scenarios).filter(n => n !== 'speed'); let failed = 0;
for (const name of wanted) { const t0 = Date.now(); try { await scenarios[name](); console.log(`ok   ${name}  ${Date.now() - t0} ms`); } catch (e) { failed++; console.log(`FAIL ${name}  ${e.message.split('\n').slice(0, 14).join('\n     ')}`); } }
await browser.close(); server.close(); process.exitCode = failed ? 1 : 0;
