import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = path => readFile(new URL('../prototype/app/' + path, import.meta.url), 'utf8');
const rules = css => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(match => ({ selector: match[1].trim(), body: match[2] }));
const green = hex => {
  const [r, g, b] = hex.slice(1, 7).match(/../g).map(value => parseInt(value, 16));
  return g > r && g > b && g - Math.min(r, b) > 8;
};
const luminance = hex => hex.slice(1).match(/../g)
  .map(value => parseInt(value, 16) / 255)
  .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
const bareRules = css => rules(css.replace(/\/\*[\s\S]*?\*\//g, ''));
const declaration = (body, key) => body.match(new RegExp('(?:^|;)\\s*' + key + ':\\s*([^;]+)'))?.[1].trim();
const hexColor = channels => '#' + channels.map(value => Math.round(value).toString(16).padStart(2, '0')).join('');
const channels = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16));
const resolveColor = (value, palette) => value?.replace(/var\(--([\w-]+)\)/g, (_, key) => palette[key]);
const composite = (value, background, palette) => {
  value = resolveColor(value, palette);
  if (!value || value === 'transparent') return background;
  if (value.startsWith('#')) return value;
  const rgba = value.match(/^rgba?\(([^)]+)\)$/);
  assert.ok(rgba, value);
  const [r, g, b, alpha = 1] = rgba[1].split(',').map(Number);
  return hexColor([r, g, b].map((channel, i) => channel * alpha + channels(background)[i] * (1 - alpha)));
};

test('remaining interface green accents are replaced throughout the shared stylesheet', async () => {
  const css = await source('styles.css');
  assert.equal(/rgba\(\s*(?:46\s*,\s*125\s*,\s*107|112\s*,\s*214\s*,\s*176)\s*,|#(?:2e7d6b|70d6b0|3eb489)\b/i.test(css), false);
});

test('account status and affected tinted text maintain 4.5 contrast in each theme', async () => {
  const stylesheet = bareRules(await source('styles.css'));
  const profileRules = bareRules(await source('profile.css'));
  const paletteRules = bareRules(await source('visit.css'));
  const targets = ['.karma-delta-pill', '.mini-ctrl-btn', '.ritual-meta-chip.guided', '.deed-group-icon'];
  for (const theme of ['day', 'night']) {
    const paletteBody = paletteRules.find(rule => rule.selector === (theme === 'day' ? 'body' : 'body.dark')).body;
    const palette = Object.fromEntries([...paletteBody.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/gi)].map(match => [match[1], match[2]]));
    for (const selector of [':is(#accountStatusLabel, #accountSyncPill)', '.keep-said']) {
      const rule = profileRules.find(rule => rule.selector === selector);
      assert.ok(rule, selector);
      const color = resolveColor(declaration(rule.body, 'color').replace(/\s*!important$/, ''), palette);
      assert.ok(contrast(color, palette.bg) >= 4.5, `${theme} ${selector}: ${color} on ${palette.bg}`);
    }
    for (const selector of [...targets, '.mini-ctrl-btn:hover']) {
      const plainSelector = selector.replace(':hover', '');
      const base = stylesheet.filter(rule => rule.selector === plainSelector || (selector.includes(':hover') && rule.selector === selector)).map(rule => rule.body).join(';');
      const themed = theme === 'night' ? stylesheet.filter(rule => rule.selector === 'body.dark ' + plainSelector || (selector.includes(':hover') && rule.selector === 'body.dark ' + selector)).map(rule => rule.body).join(';') : '';
      const properties = Object.fromEntries([...(`${base};${themed}`).matchAll(/(?:^|;)\s*(color|background):\s*([^;]+)/g)].map(match => [match[1], match[2].trim()]));
      const bg = composite(properties.background, palette.card, palette);
      const color = resolveColor(properties.color, palette);
      assert.ok(contrast(color, bg) >= 4.5, `${theme} ${selector}: ${color} on ${bg}`);
    }
  }
});

test('deed action text remains neutral and readable in both scene themes', async () => {
  const scene = bareRules(await source('deed-scenes.css')).find(rule => rule.selector === '.deed-actions [data-deed-action]');
  assert.equal(declaration(scene.body, 'color'), 'var(--bg)');
  const studio = bareRules(await source('deed-studio.css'));
  const day = studio.find(rule => rule.selector === '#deedRitualPreview').body;
  const night = studio.find(rule => rule.selector === '.dark #deedRitualPreview').body;
  for (const style of [day, night]) {
    const fg = declaration(style, '--bg');
    const bg = declaration(style, '--accent') || declaration(day, '--accent');
    assert.equal(green(fg), false);
    assert.ok(contrast(fg, bg) >= 4.5, `${fg} on ${bg}`);
  }
});

test('map detail, garden labels and deed control colors use the approved neutral interface palette', async () => {
  const css = await source('styles.css');
  const map=bareRules(await source('map.css'));
  assert.equal(declaration(map.find(rule=>rule.selector==='.spot-detail').body,'background'),'var(--raised)');
  assert.equal(declaration(map.find(rule=>rule.selector==='.atlas-map').body,'--raised'),'var(--card)');
  assert.equal(/#4f655e\b|rgba\(53,\s*101,\s*72/i.test(css), false);
  const deed = await source('deed-studio.css');
  assert.equal(/#558173\b|--bg:\s*#(?:14382f|0d2b27)\b/i.test(deed), false);
});

test('home hero and account heading expose the shared page background', async () => {
  const today = bareRules(await source('today.css'));
  for (const selector of ['.day','.day-open','.day-words']) {
    const part = today.find(rule => rule.selector === selector);
    assert.ok(part, selector);
    assert.ok([undefined, 'transparent'].includes(declaration(part.body, 'background')));
  }
  const profile = bareRules(await source('profile.css'));
  for (const selector of ['.keep','.keep-who']) {
    const heading = profile.find(rule => rule.selector === selector);
    assert.ok(heading, selector);
    assert.ok([undefined, 'transparent'].includes(declaration(heading.body, 'background')));
    assert.ok([undefined, 'none'].includes(declaration(heading.body, 'backdrop-filter')));
    assert.ok([undefined, 'none'].includes(declaration(heading.body, '-webkit-backdrop-filter')));
  }
});

test('village controls, markers and water credit use neutral frame colors', async () => {
  const controls = rules(await source('today.css') + await source('atlas.css') + await source('map.css')).filter(rule =>
    /\.day-pins|\.village-map (?!img)|#geoMarkers|\.water-credit|#waterPin|#waterTiles:focus/.test(rule.selector));
  assert.ok(controls.length >= 10);
  for (const rule of controls) for (const hex of rule.body.match(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi) || []) {
    assert.equal(green(hex), false, `${rule.selector}: ${hex}`);
  }
});

test('account, thought and mosaic text lose green literals and strong night surface', async () => {
  const css = await source('styles.css');
  assert.equal(/--surface-strong:\s*#073436/i.test(css), false);
  assert.equal(/\.topbar|#topNav|\.top-actions|\.profile-menu|\.profile-trigger|\.profile-dropdown|\.bottom-nav|\.nav-item/.test(css), false);
  for (const rule of rules(css + await source('profile.css') + await source('today.css')).filter(rule => /day-|keep-press|keep-text|keep-doors|dailyThought|mosaic-detail-card/.test(rule.selector))) {
    for (const hex of rule.body.match(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi) || []) {
      assert.equal(green(hex), false, `${rule.selector}: ${hex}`);
    }
    assert.equal(/rgba\(46,\s*125,\s*107/i.test(rule.body), false, rule.selector);
  }
});

test('content surface layer has no retired header rules or green journey colors', async () => {
  const css = await source('experience.css');
  assert.equal(/\.topbar|#topNav|\.top-actions|\.profile-menu|\.profile-trigger|\.profile-dropdown/.test(css), false);
  for (const rule of rules(css).filter(rule => /world-journey/.test(rule.selector))) {
    for (const hex of rule.body.match(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi) || []) {
      assert.equal(green(hex), false, `${rule.selector}: ${hex}`);
    }
  }
});

test('removing retired navigation CSS keeps following senior display rules active', async () => {
  const css = await source('styles.css');
  const comments = [...css.matchAll(/\/\*[\s\S]*?\*\//g)].map(match => match[0]);
  for (const comment of comments) assert.equal(comment.slice(2).includes('/*'), false, 'CSS comments must not swallow the following comment');
  const activeRules = rules(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  for (const selector of ['body.senior-mode button', 'body.senior-mode h1', 'body.senior-mode h2']) {
    assert.ok(activeRules.some(rule => rule.selector === selector), `${selector} must remain an active CSS rule`);
  }
});

test('journey notes and card copy retain readable neutral colors in both themes', async () => {
  const mapRules=bareRules(await source('map.css'));
  const copyRules=mapRules.filter(rule=>/\.far(?: |$)|\.farther|\.journey-sources|\.atlas-map \.small/.test(rule.selector));
  assert.ok(copyRules.length>=6);
  for (const rule of copyRules) for (const hex of rule.body.match(/#[\da-f]{6}(?:[\da-f]{2})?\b/gi) || []) assert.equal(green(hex),false,rule.selector);
  const palettes=bareRules(await source('visit.css'));
  for (const selector of ['body','body.dark']) {
    const palette=Object.fromEntries([...palettes.find(rule=>rule.selector===selector).body.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/gi)].map(m=>[m[1],m[2]]));
    assert.ok(contrast(palette.muted,palette.bg)>=4.5);
    assert.ok(contrast(palette.ink,palette.bg)>=4.5);
    for (const target of ['.far small','.journey-sources a','.atlas-map .small']) assert.equal(declaration(copyRules.find(rule=>rule.selector===target).body,'color'),'var(--soft)');
    assert.equal(declaration(mapRules.find(rule=>rule.selector==='.atlas-map').body,'--soft'),'var(--muted)');
  }
});
