import { expect, test } from "./app-fixture.mjs";
import { name, say } from "../../prototype/app/frame/words.mjs";
import { withStaticServer } from "../helpers.mjs";

test.beforeEach(async ({ page, appBase }) => {
  await page.goto(appBase);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator(".hero").waitFor();
  await expect(page.locator("html")).toHaveAttribute("data-frame-ready", "true");
});

test("landing shows brand, tagline, a blessing couplet, and shared menus", async ({ page }) => {
  await expect(page).toHaveTitle(/Foobow/);
  await expect(page.locator(".app-brand")).toContainText("Foobow");
  await expect(page.locator("#coupletTagline")).toContainText("积善德");
  await expect(page.locator("#phraseZh")).not.toBeEmpty();
  await expect(page.locator("#phraseGloss")).not.toBeEmpty();

  await expect(page.locator("#topNav a")).toHaveCount(5);
  await expect(page.locator("#topNav [aria-current=page]")).toHaveText("Home");
  await expect(page.locator(".phrase-chip")).toHaveCount(15);
});

test("koi link carries the current language and returns to the front page", async ({ page }) => {
  for (const locale of ["en", "zh-Hans", "fr", "es", "th", "ja"]) {
    await page.selectOption("#languageSelect", locale);
    await expect(page.locator("#homeKoi")).toHaveAttribute("href", `/play/koi-release/?lang=${locale}&from=%2F`);
    await expect(page.locator("#koiName")).toHaveText(`${name("lake",locale)} · ${name("koi",locale)}`);
  }
});

test("homepage exposes a localized direct path to map deeds", async ({ page }) => {
  await expect(page.locator("[data-home=homeTitle]")).toHaveText(say("homeTitle","en"));
  await expect(page.locator("#quietMomentsCta")).toHaveAttribute("href", "/app/?view=map");

  await page.selectOption("#languageSelect", "zh-Hans");
  await expect(page.locator("[data-home=homeTitle]")).toHaveText(say("homeTitle","zh-Hans"));
  await expect(page.locator("#quietMomentsCta")).toHaveText(say("explore","zh-Hans"));
});

test("localized landing header fits a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["en", "zh-Hans", "fr", "es", "th", "ja"]) {
    await page.selectOption("#languageSelect", locale);
    await expect(page.locator("#lakeSong")).toBeInViewport();
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits, locale).toBe(true);
  }
});

test("home fits 200% text across both primary languages", async ({page}) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  for (const lang of ["zh-Hans","en"]) {
    await page.selectOption("#languageSelect",lang);
    await expect(page.locator("#quietMomentsCta")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),lang).toBe(true);
  }
});

test("language switcher flips html lang and visible copy across all six locales", async ({ page }) => {
  const cases = ["ja", "fr", "es", "th", "zh-Hans", "en"];

  for (const testCase of cases) {
    await page.selectOption("#languageSelect", testCase);
    await expect(page.locator("html")).toHaveAttribute("lang", testCase);
    await expect(page.locator("[data-home=homeTitle]")).toHaveText(say("homeTitle",testCase));
    await expect(page.locator("#topNav a span")).toHaveText(["today","map","wishes","community","profile"].map(id => name(id,testCase)));
  }

  // Choice persists across reload.
  await page.selectOption("#languageSelect", "ja");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
});

test("landing body tokens meet WCAG contrast thresholds", async ({ page }) => {
  const ratios = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    const token = (name) => styles.getPropertyValue(name).trim();
    const hexToRgb = (hex) => {
      const normalized = hex.replace("#", "");
      return [
        Number.parseInt(normalized.slice(0, 2), 16) / 255,
        Number.parseInt(normalized.slice(2, 4), 16) / 255,
        Number.parseInt(normalized.slice(4, 6), 16) / 255
      ];
    };
    const linear = (value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    const luminance = (hex) => {
      const [red, green, blue] = hexToRgb(hex).map(linear);
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const contrast = (foreground, background) => {
      const first = luminance(foreground);
      const second = luminance(background);
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
    };
    return {
      inkOnSurface: contrast(token("--ink"), token("--paper")),
      mutedOnSurface: contrast(token("--soft"), token("--paper")),
      vermilionOnSurface: contrast(token("--seal"), token("--paper"))
    };
  });

  for (const [name, ratio] of Object.entries(ratios)) {
    expect.soft(ratio, `${name} contrast`).toBeGreaterThanOrEqual(4.5);
  }
});

test("landing respects reduced motion", async ({ page, appBase }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(appBase);
  const orbDuration = await page.evaluate(() => getComputedStyle(document.querySelector("#offer svg")).animationDuration);
  // The finished lotus control is static; reduced motion also skips the flower.
  expect(Number.parseFloat(orbDuration)).toBeLessThan(0.01);
  await page.locator("#offer").click();
  await expect(page.locator(".phrase-rotator")).toBeVisible();
  await expect(page.locator("#lakeScene canvas")).toHaveCount(0);
});

for (const mode of ["reduced", "no GPU"]) {
  test(`a lotus offers another blessing with ${mode}`, async ({ page }) => {
    await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
    if (mode === "reduced") await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await withStaticServer(async base => {
      await page.goto(base);
      expect(await page.locator(".hero .lake").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      const phrase = page.locator("#phraseGloss");
      const before = await phrase.textContent();
      const float = page.getByRole("button", { name: "Float a lotus" });
      await float.press("Enter");
      await expect(phrase).not.toHaveText(before);
      await expect(phrase).toBeVisible();
      await expect(float).toBeFocused();
      await expect(page.locator(".hero canvas")).toHaveCount(0);
      await page.locator("#quietMomentsCta").click();
      await expect(page.locator("#map-title")).toBeVisible();
    });
  });
}
