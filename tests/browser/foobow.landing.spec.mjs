import { expect, test } from "@playwright/test";
import { withStaticServer } from "../helpers.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const landingUrl = pathToFileURL(`${path.resolve(__dirname, "../../prototype/index.html")}`).toString();

test.beforeEach(async ({ page }) => {
  await page.goto(landingUrl);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator(".hero").waitFor();
});

test("landing shows brand, tagline, a blessing couplet, and gates", async ({ page }) => {
  await expect(page).toHaveTitle(/Foobow/);
  await expect(page.locator(".brand-word")).toContainText("Foobow");
  await expect(page.locator("#coupletTagline")).toContainText("积善德");
  await expect(page.locator("#phraseZh")).not.toBeEmpty();
  await expect(page.locator("#phraseGloss")).not.toBeEmpty();

  // Five gates render with localized names.
  await expect(page.locator(".gate-card")).toHaveCount(5);
  await expect(page.locator(".phrase-chip")).toHaveCount(15);
});

test("Enter CTA links into the app at /app/", async ({ page }) => {
  const href = await page.locator("#enterCta").getAttribute("href");
  expect(href).toBe("/app/");
});

test("homepage exposes a localized direct path to map deeds", async ({ page }) => {
  await expect(page.locator("#quietPreviewTitle")).toHaveText("Map of kindness");
  await expect(page.locator(".quiet-preview-rituals")).toBeVisible();
  await expect(page.locator("#quietMomentsCta")).toHaveAttribute("href", "/app/?view=map");

  await page.selectOption("#langSelect", "zh-Hans");
  await expect(page.locator("#quietPreviewTitle")).toHaveText("善行地图");
  await expect(page.locator("#quietMomentsCta")).toContainText("探索地图");
});

test("localized landing header fits a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ["en", "zh-Hans", "fr", "es", "th", "ja"]) {
    await page.selectOption("#langSelect", locale);
    await expect(page.locator("#headerEnter")).toBeInViewport();
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits, locale).toBe(true);
  }
});

test("home fits 200% text across both primary languages", async ({page}) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  for (const lang of ["zh-Hans","en"]) {
    await page.selectOption("#langSelect",lang);
    await expect(page.locator("#quietMomentsCta")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),lang).toBe(true);
  }
});

test("language switcher flips html lang and visible copy across all six locales", async ({ page }) => {
  const cases = [
    { value: "ja", lang: "ja", enter: "Foobow に入る" },
    { value: "fr", lang: "fr", enter: "Entrer dans Foobow" },
    { value: "es", lang: "es", enter: "Entrar en Foobow" },
    { value: "th", lang: "th", enter: "เข้าสู่ Foobow" },
    { value: "zh-Hans", lang: "zh-Hans", enter: "进入 Foobow" },
    { value: "en", lang: "en", enter: "Enter Foobow" }
  ];

  for (const testCase of cases) {
    await page.selectOption("#langSelect", testCase.value);
    await expect(page.locator("html")).toHaveAttribute("lang", testCase.lang);
    await expect(page.locator("#enterCta")).toHaveText(testCase.enter);
  }

  // Choice persists across reload.
  await page.selectOption("#langSelect", "ja");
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
      inkOnSurface: contrast(token("--ink"), token("--surface")),
      mutedOnSurface: contrast(token("--muted"), token("--surface")),
      vermilionOnSurface: contrast(token("--vermilion"), token("--surface"))
    };
  });

  for (const [name, ratio] of Object.entries(ratios)) {
    expect.soft(ratio, `${name} contrast`).toBeGreaterThanOrEqual(4.5);
  }
});

test("landing respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(landingUrl);
  const orbDuration = await page.evaluate(() => getComputedStyle(document.querySelector(".orb")).animationDuration);
  // Reduced-motion rule collapses animation duration to ~0.
  expect(Number.parseFloat(orbDuration)).toBeLessThan(0.01);
});

for (const mode of ["reduced", "no GPU"]) {
  test(`a lotus offers another blessing with ${mode}`, async ({ page }) => {
    await page.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => route.abort());
    if (mode === "reduced") await page.emulateMedia({ reducedMotion: "reduce" });
    else await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await withStaticServer(async base => {
      await page.goto(base);
      expect(await page.locator(".brand img").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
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
