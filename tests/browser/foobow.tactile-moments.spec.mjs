import { expect, test as base } from '@playwright/test';
import { withStaticServer } from '../helpers.mjs';

const moments = ['koi', 'chime'];
const locales = ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja'];

const test = base.extend({
  site: async ({ page }, use) => {
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('response', response => {
      if (response.url().includes('/play/tactile/') && response.status() >= 400) {
        problems.push(response.status() + ' ' + response.url());
      }
    });
    await withStaticServer(async site => {
      await page.route('**/*', route => {
        const request = route.request();
        const url = new URL(request.url());
        if (!['GET', 'HEAD'].includes(request.method())) {
          problems.push(request.method() + ' ' + url.pathname);
          return route.abort();
        }
        if (url.origin !== site) {
          if (page.url().includes('/play/tactile/')) problems.push('Off-site request: ' + url.origin);
          return route.abort();
        }
        return route.continue();
      });
      await use(site);
      expect(problems).toEqual([]);
    });
  },
});
test.use({ serviceWorkers: 'block' });

async function browserState(page) {
  return {
    ...await page.context().storageState({ indexedDB: true }),
    session: await page.evaluate(() => ({ ...sessionStorage })),
  };
}

async function fits(page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(1);
}

function activate(button, hasTouch) {
  return hasTouch ? button.tap() : button.click();
}

test('the three puzzles stay first; each moment returns to its own localized link', async ({ page, site }) => {
  await page.goto(site + '/app/?view=rituals');
  const puzzles = page.locator('[data-quiet-puzzle]');
  const shelf = page.locator('#tactile-moments');
  await expect(page.locator('#games-gallery-title')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(puzzles.first()).toBeFocused();
  expect(await page.locator('[data-quiet-puzzle], [data-moment-game]').evaluateAll(items =>
    items.map(el => el.dataset.quietPuzzle || el.dataset.momentGame)
  )).toEqual(['stream', 'herbarium', 'mosaic', ...moments]);
  await expect(shelf.locator('[data-quiet-puzzle]')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('#quietPuzzle')).toHaveAttribute('data-game', 'stream');
  await expect(page.locator('#puzzleNext')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(puzzles.first()).toBeFocused();
  for (const target of [puzzles.nth(1), puzzles.nth(2), shelf.locator('[data-moment-game]').first()]) {
    await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
  }

  await page.locator('#languageSelect').selectOption('fr');
  for (const id of moments) {
    const card = shelf.locator('[data-moment-game="' + id + '"]');
    await expect(card).toHaveAccessibleName(/\S/);
    const before = await browserState(page);
    await card.press('Enter');
    await expect(page).toHaveURL(site + '/play/tactile/' + id + '/?lang=fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await page.locator(id === 'koi' ? '#water' : '[data-chime="leaf"]').press('Space');
    await expect(page.getByRole('status')).not.toBeEmpty();
    expect(await browserState(page)).toEqual(before);
    await page.locator('#back').press('Enter');
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
    await expect(page.locator('#languageSelect')).toHaveValue('fr');
    await fits(page);
  }
});

test('koi appear once per touch, click or keystroke; the full pond resets without saving', async ({ page, site, hasTouch }) => {
  await page.goto(site + '/play/tactile/koi/');
  const pond = page.locator('#water');
  const release = page.locator('#release');
  const fish = page.locator('#school .fish');
  await expect(pond).toHaveAttribute('data-count', '0');
  await expect(page.locator('#waiting')).toBeVisible();
  for (let count = 1; count <= 7; count++) {
    if (count === 1) await activate(pond, hasTouch);
    else if (count === 2) await activate(release, hasTouch);
    else if (count % 2) await pond.press('Enter');
    else await release.press('Space');
    await expect(pond).toHaveAttribute('data-count', String(count));
    await expect(fish).toHaveCount(count);
  }
  await expect(page.locator('#waiting')).toBeHidden();
  await expect(fish.first()).toBeVisible();
  await expect(pond).toBeDisabled();
  await expect(release).toBeDisabled();
  await pond.press('Enter');
  await expect(fish).toHaveCount(7);
  await page.locator('#reset').press('Enter');
  await expect(fish).toHaveCount(0);
  await expect(pond).toHaveAttribute('data-count', '0');
  await expect(release).toBeEnabled();
  await pond.press('Space');
  await expect(fish).toHaveCount(1);
  expect(await browserState(page)).toEqual({ cookies: [], origins: [], session: {} });
});

test('each chime reaches its own mark; replay restores a playable scene', async ({ page, site, hasTouch }) => {
  await page.goto(site + '/play/tactile/chime/');
  const scene = page.locator('#scene');
  for (const name of ['moon', 'leaf', 'drop']) {
    const chime = page.locator('[data-chime="' + name + '"]');
    const target = await chime.getAttribute('data-target');
    expect(target).toMatch(/^(low|middle|high)$/);
    const start = await chime.getAttribute('data-height');
    await activate(chime, hasTouch);
    await expect(chime).not.toHaveAttribute('data-height', start);
    await expect(scene).not.toHaveAttribute('data-solved', 'true');
    await chime.press(name === 'leaf' ? 'Space' : 'Enter');
    await expect(chime).toHaveAttribute('data-height', target);
    await expect(chime).toBeDisabled();
  }
  await expect(scene).toHaveAttribute('data-solved', 'true');
  await expect(page.getByRole('status')).not.toBeEmpty();
  await page.locator('#reset').press('Space');
  await expect(scene).not.toHaveAttribute('data-solved', 'true');
  const first = page.locator('[data-chime="moon"]');
  await expect(first).toBeEnabled();
  const start = await first.getAttribute('data-height');
  await first.press('Enter');
  await expect(first).not.toHaveAttribute('data-height', start);
  expect(await browserState(page)).toEqual({ cookies: [], origins: [], session: {} });
});

for (const id of moments) {
  test(id + ' stays operable in all six languages with reduced motion and no canvas', async ({ page, site, hasTouch }) => {
    if (hasTouch) await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    const titles = new Set();
    for (const lang of locales) {
      await page.goto(site + '/play/tactile/' + id + '/?lang=' + lang);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const title = page.getByRole('heading', { level: 1 });
      await expect(title).not.toBeEmpty();
      titles.add(await title.innerText());
      const control = page.locator(id === 'koi' ? '#water' : '[data-chime="moon"]');
      await expect(control).toHaveAccessibleName(/\S/);
      await control.press('Space');
      await expect(page.getByRole('status')).not.toBeEmpty();
      await fits(page);
      await expect.poll(() => page.evaluate(() =>
        document.getAnimations().filter(animation => animation.playState === 'running').length
      )).toBe(0);
      if (hasTouch && id === 'koi') {
        await page.locator('html').evaluate(el => el.style.setProperty('font-size', '200%', 'important'));
        await page.evaluate(() => document.fonts.ready);
        const controls = ['main', 'nav', '#back', '#reset', 'h1', '#hint', '#water', '#status', '#release'];
        await expect.poll(() => page.evaluate(selectors => {
          const width = document.documentElement.clientWidth;
          return selectors.filter(selector => {
            const el = document.querySelector(selector);
            const rect = el?.getBoundingClientRect();
            return !rect || rect.left < -1 || rect.right > width + 1 || el.scrollWidth > el.clientWidth + 1;
          });
        }, controls)).toEqual([]);
        await page.locator('#release').press('Enter');
        await expect(control).toHaveAttribute('data-count', '2');
      }
      const back = new URL(await page.locator('#back').getAttribute('href'), site);
      expect(back.pathname + back.hash).toBe('/app/#tactile-moments');
      expect(back.searchParams.get('view')).toBe('rituals');
      expect(back.searchParams.get('moment')).toBe(id);
      expect(back.searchParams.get('lang')).toBe(lang);
    }
    expect(titles.size).toBe(locales.length);
    // A direct link has no saved app language. Its return URL must still work.
    await page.locator('#back').press('Enter');
    await expect(page.locator('[data-moment-game="' + id + '"]')).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('lang', locales.at(-1));
    await expect(page.locator('#languageSelect')).toHaveValue(locales.at(-1));
    await fits(page);
  });
}
