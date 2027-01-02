import { expect } from '@playwright/test';

// A busy machine without a graphics card can need many seconds to draw one 3D step.
// These waits end as soon as the step is there, so a fast machine loses nothing.
const DRAWN = { timeout: 45_000 };

export const phase = (page, value) => expect(page.locator('html')).toHaveAttribute('data-phase', value, DRAWN);

// For tests of the flow, not the picture: without WebGL the game shows its still
// pictures at once, so the result does not depend on the machine's graphics.
export const stillPictures = page => page.addInitScript(() => {
  if (!/^\/play\/(koi-release|planting|cushion|woodfish|incense|breath|pebbles|wheel|lantern|street|shore|blossom|birds|bells|listen|letter|ferry|tea|kite|crane)\//.test(location.pathname)) return;
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); };
});

export async function enterKoi(page) {
  // The button gets its words once the page listens; a key pressed earlier is lost.
  await expect(page.locator('#primary')).toHaveText(/\S/, DRAWN);
  await page.locator('#primary').press('Enter');
  if (await page.locator('html').getAttribute('data-phase') === 'approach') await page.locator('#primary').click();
  await phase(page, 'meet');
}

export async function releaseKoi(page) {
  await enterKoi(page);
  await page.locator('#primary').press('Enter');
  await expect(page.locator('#primary')).toContainText('Send it on its way', DRAWN);
  await page.locator('#primary').press('Space');
  if (await page.locator('html').getAttribute('data-phase') === 'release') await page.locator('#primary').click();
  await phase(page, 'choose');
  await expect(page.locator('#primary')).toBeFocused();
}

export async function diveKoi(page) {
  await page.locator('#primary').click();
  if (await page.locator('html').getAttribute('data-phase') === 'dive') await page.locator('#primary').click();
  await phase(page, 'swim');
}

export async function surfaceKoi(page) {
  await page.locator('#back').click();
  if (await page.locator('html').getAttribute('data-phase') === 'rise') await page.locator('#primary').click();
  await phase(page, 'shore');
}
