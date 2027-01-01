import { expect, test } from "./app-fixture.mjs";

// Skipped cases exercise the retired web game lineup.
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function resetPrototype(page, appBase) {
  await page.clock.install({ time: new Date("2026-10-12T12:00:00-04:00") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${appBase}/app/`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator(".app-shell").waitFor();
}

test("landing hero visual baseline", async ({ page, appBase }) => {
  // Compare the same monthly landscape even when the calendar changes.
  await page.clock.setFixedTime(new Date("2026-12-21T12:00:00Z"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(appBase);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator(".hero").waitFor();
  // The blessing rotator content changes daily, so mask it for a stable baseline.
  // Hosted Windows uses a different glyph rasterizer than local Windows. Keep
  // enough tolerance for those edge pixels while preserving layout detection.
  await expect(page.locator(".hero")).toHaveScreenshot("landing-hero.png", {
    animations: "disabled",
    mask: [page.locator(".phrase-rotator")],
    maxDiffPixelRatio: 0.015
  });
});

test.skip("Wish Lamp workshop visual baseline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const workshopUrl = pathToFileURL(path.resolve(__dirname, "../../prototype/play/lamp/index.html")).toString();
  await page.goto(workshopUrl);
  await page.getByRole("button", { name: "Place the wick" }).press("Enter");
  await page.getByRole("button", { name: "Fit the paper shade" }).press("Enter");
  await page.getByRole("button", { name: "Light the wick" }).press("Enter");
  await expect(page.locator(".workshop")).toHaveScreenshot("wish-lamp-workshop.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

test.skip("Incense Courtyard smoke-free scene visual baseline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const courtyardUrl = pathToFileURL(path.resolve(__dirname, "../../prototype/play/courtyard/index.html")).toString();
  await page.goto(courtyardUrl);
  await page.getByRole("button", { name: "Wind chime" }).press("Enter");
  await expect(page.locator(".courtyard")).toHaveScreenshot("incense-courtyard.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

test.describe("app screens", () => {
  test.beforeEach(async ({ page, appBase }) => {
    await resetPrototype(page, appBase);
  });

test("today screen visual baseline", async ({ page }) => {
  await expect(page.locator(".app-shell")).toHaveScreenshot("today-screen.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.006
  });
});

test("map exploration visual baseline", async ({ page }) => {
  await page.locator("#topNav [data-target=map]").click();
  await page.locator("#placeListMode").click();
  await page.locator("#mapModeGlobalBtn").click();
  await page.locator("#mapLayerRow").getByRole("button", { name: "Environment" }).click();
  await frameScreen(page, "#screen-map");
  await expect(page.locator("#screen-map")).toHaveScreenshot("map-environment-screen.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.006
  });
});

// A long region screenshot can capture the sticky toolbar halfway through a
// card while the previous click scrolls into view. Preserve the tested width,
// fit the whole panel and assert it clears both navigation bars.
async function frameScreen(page, selector) {
  const panel = page.locator(selector);
  const {width} = page.viewportSize();
  await page.evaluate(() => document.fonts.ready);
  const height = Math.ceil((await panel.boundingBox()).height + 320);
  await page.setViewportSize({width,height});
  await page.mouse.move(0,0);
  await page.evaluate(() => window.scrollTo({top:0,behavior:"instant"}));
  const box = await panel.boundingBox();
  const header = await page.locator(".topbar").boundingBox();
  const nav = await page.locator("#topNav").boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(box.y + box.height).toBeLessThanOrEqual(nav.y > box.y ? nav.y : height);
}

// At phone width the entire panel is taller than the space between the two
// fixed navigation bars. Capture it at the same width with room for both bars.
async function frameMapPanel(page, selector) {
  const panel = page.locator(selector);
  const {width} = page.viewportSize();
  if (width < 640) {
    await page.setViewportSize({width, height: 1120});
    await panel.evaluate(el => el.scrollIntoView({block:"center",behavior:"instant"}));
    const rect = await panel.boundingBox();
    const bar = await page.locator(".topbar").boundingBox();
    const nav = await page.locator("#topNav").boundingBox();
    expect(rect.y).toBeGreaterThanOrEqual(bar.y + bar.height);
    expect(rect.y + rect.height).toBeLessThanOrEqual(nav.y);
  }
  return panel;
}

test("real-world journey picker visual baseline", async ({ page }) => {
  await page.locator('.bottom-nav .nav-item[data-target="map"]').click();
  await page.locator("#placeListMode").click();
  await expect(await frameMapPanel(page, ".farther")).toHaveScreenshot("map-world-journeys.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.006
  });
});

test("deed map visual baseline", async ({ page }) => {
  await page.locator(".nav-item[data-target=map]").click();
  await page.locator("#placeListMode").click();
  await page.locator("#mapModeGlobalBtn").click();
  await frameScreen(page, "#screen-map");
  await expect(page.locator(".atlas-map")).toHaveScreenshot("deed-map.png", {
    animations: "disabled", maxDiffPixelRatio: 0.006
  });
});

test.skip("storybook wooden fish ritual visual baseline", async ({ page }) => {
  await page.evaluate(() => window.navigateTo('blessings'));
  await page.locator('.games-gallery [data-play-ritual="muyu"]').click();
  await expect(page.locator("#ritualFocusDialog")).toHaveScreenshot("storybook-wooden-fish.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

const storybookQuietRituals = [
  ["incense", "incense", "storybook-incense.png"],
  ["wheel", "prayer wheel", "storybook-prayer-wheel.png"],
  ["breathe", "mindful breath", "storybook-mindful-breath.png"]
];

for (const [ritual, label, snapshot] of storybookQuietRituals) {
  test(`storybook ${label} ritual visual baseline`, async ({ page }) => {
    await page.evaluate(() => window.navigateTo('blessings'));
    await page.locator(`.quiet-game[data-play-ritual="${ritual}"]`).evaluate(button => button.click());
    await page.waitForTimeout(600);
    await expect(page.locator("#ritualFocusDialog")).toHaveScreenshot(snapshot, {
      animations: "disabled",
      maxDiffPixelRatio: 0.008
    });
  });
}

test.skip("gratitude pebble garden visual baseline", async ({ page }) => {
  await page.evaluate(() => window.navigateTo('blessings'));
  await page.locator('.games-gallery [data-play-ritual="gratitudeGarden"]').click();
  await page.locator("#gratitudeMoment1").fill("Warm tea before sunrise");
  await page.locator("#gratitudeMoment2").fill("A kind message from a friend");
  await page.locator("#gratitudeMoment3").fill("Rain on the garden");
  await page.locator("#settleGratitudeBtn").click();
  await page.locator("#gratitudePond").evaluate((pond) => pond.classList.remove("celebrating"));
  await expect(page.locator("#ritualFocusDialog")).toHaveScreenshot("gratitude-pebble-garden.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

test.skip("kindness quest visual baseline", async ({ page }) => {
  await seedSanctuaryRandom(page);
  await page.evaluate(() => window.navigateTo('blessings'));
  await page.locator('#quietMomentsHub [data-play-ritual="kindnessQuest"]').evaluate(button => button.click());
  await page.locator("#drawKindnessQuest").click();
  await page.locator("#kindnessMissionCard").evaluate((card) => card.classList.remove("revealing"));
  await expect(page.locator("#ritualFocusDialog")).toHaveScreenshot("kindness-quest.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

test.skip("five senses grounding garden visual baseline", async ({ page }) => {
  await page.evaluate(() => window.navigateTo('blessings'));
  await page.locator('#quietMomentsHub [data-play-ritual="fiveSenses"]').evaluate(button => button.click());
  await page.locator("#noticeSenseBtn").click();
  await expect(page.locator("#ritualFocusDialog")).toHaveScreenshot("five-senses-garden.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

test.skip("loving-kindness lantern journey visual baseline", async ({ page }) => {
  await page.evaluate(() => window.navigateTo('blessings'));
  await page.locator('#quietMomentsHub [data-play-ritual="lantern"]').evaluate(button => button.click());
  await page.locator("#offerLanternWish").click();
  await page.locator("#offerLanternWish").click();
  await expect(page.locator("#ritualFocusDialog")).toHaveScreenshot("loving-kindness-lantern.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.008
  });
});

// The approved pages, one screen each, as a visitor first sees them.
const approvedPages = [
  ["painted-map", "?view=map&place=lake"],
  ["wishes", "?view=wishes"],
  ["heart-card", "?view=wishes&page=card"],
  ["turning-year", "?view=wishes&page=almanac"],
  ["draw-a-lot", "?view=wishes&page=lot"],
  ["dream-reflection", "?view=wishes&page=dream"],
  ["eight-characters", "?view=wishes&page=bazi"],
  ["baby-names", "?view=wishes&page=names"],
  ["symbols", "?view=wishes&page=symbols"],
  ["wooden-fish", "?view=wishes&page=muyu"],
  ["incense", "?view=wishes&page=incense"],
  ["breath", "?view=wishes&page=breath"],
  ["pebbles", "?view=wishes&page=pebbles"],
  ["prayer-wheel", "?view=wishes&page=wheel"],
  ["sky-lantern", "?view=wishes&page=lantern"],
  ["story-shelf", "?view=community"],
  ["story-page", "?view=community&page=stories&item=bowls"],
  ["send-a-blessing", "?view=community&page=send"],
  ["quiet-together", "?view=community&page=together"],
  ["my-visits", "?view=profile&page=album"],
  ["sound-and-display", "?view=profile&page=settings"],
  ["privacy", "?view=profile&page=privacy"]
];
for (const [name, address] of approvedPages) {
  test(`${name} page visual baseline`, async ({ page, appBase }) => {
    await page.goto(`${appBase}/app/${address}&lang=en`);
    if (name === "my-visits") {
      await page.evaluate(() => localStorage.setItem("foobow.visits.v1", JSON.stringify([
        { place: "lake", activity: "morning-lotus", version: 1, date: "2026-10-11" },
        { place: "lake", activity: "release-fish", fish: "kohaku", version: 1, date: "2026-10-10" }
      ])));
      await page.reload();
    }
    await page.waitForFunction(() => document.documentElement.dataset.frameReady);
    if (name === "turning-year") await page.waitForFunction(() => document.querySelector(".year-shore")?.complete && document.querySelector(".year-shore").naturalWidth);
    // The mist moves, so the valley is compared as it stands for somebody who wants no motion.
    if (name === "dream-reflection") { await page.emulateMedia({ reducedMotion: "reduce" }); await page.reload(); await page.waitForLoadState("networkidle"); }
    // The lanterns show the present, so the clock is held still for the picture.
    if (name === "eight-characters") { await page.emulateMedia({ reducedMotion: "reduce" }); await page.clock.setFixedTime(new Date("2026-04-20T10:00:00")); await page.reload(); await page.waitForLoadState("networkidle"); }
    // The branch is compared as it hangs for somebody who wants no motion.
    if (name === "baby-names") { await page.emulateMedia({ reducedMotion: "reduce" }); await page.reload(); await page.waitForLoadState("networkidle"); }
    // The rainy study is compared as it stands for somebody who wants no motion.
    if (name === "wishes") { await page.emulateMedia({ reducedMotion: "reduce" }); await page.reload(); await page.waitForLoadState("networkidle"); }
    // The sand is compared as it lies for somebody who wants no motion, with two lines drawn.
    if (name === "symbols") { await page.emulateMedia({ reducedMotion: "reduce" }); await page.reload(); await page.waitForLoadState("networkidle"); await page.locator("[data-sand='1']").click(); await page.locator("[data-sand='0']").click(); }
    if (name === "draw-a-lot") await expect(page.locator(".lot-tube")).toHaveClass(/comes/);
    if (name === "heart-card") await expect(page.locator("[data-do=press]")).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot(`page-${name}.png`, { animations: "disabled", maxDiffPixelRatio: 0.02 });
  });
}

// Moving water differs from one graphics chip to the next, so the games are compared in their still pictures.
for (const game of ["koi-release", "morning-lotus", "planting", "cushion", "woodfish", "incense", "breath", "pebbles", "wheel", "lantern", "street", "shore", "blossom", "birds", "bells", "listen", "letter", "ferry", "together"]) {
  test(`${game} still picture visual baseline`, async ({ page, appBase }) => {
    await page.addInitScript(() => {
      const native = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
        return /webgl/.test(kind) ? null : native.call(this, kind, ...rest);
      };
    });
    await page.goto(`${appBase}/play/${game}/?lang=en`);
    await page.waitForFunction(() => document.documentElement.classList.contains("awake") || document.getElementById("primary")?.textContent.trim());
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot(`game-${game}.png`, { animations: "disabled", maxDiffPixelRatio: 0.02 });
  });
}

test("dark community visual baseline", async ({ page }) => {
  await page.locator('.nav-item[data-target="profile"]').click();
  await page.locator('#sub a[href*="page=settings"]').click();
  await page.locator("#profileTheme [value=dark]").check();
  await page.getByRole("button", { name: "Community" }).click();
  await page.locator("#kindnessWall > summary").click();
  await page.locator("#blessingInput").fill("May your next step feel lighter.");
  await page.getByRole("button", { name: "Send blessing" }).click();

  // The community screen now hosts the feed; wait for it to settle so the
  // shot is not raced by its first render.
  await page.locator("#feedList").waitFor();
  await expect(page.locator(".feed-empty")).toBeVisible();
  await frameScreen(page, "#screen-community");

  // This screen is the most text-dense (feed composer + filters + wall), so
  // cross-machine font antialiasing (local win32 vs the CI windows runner)
  // scatters ~2% of pixels along glyph edges. A wider ratio absorbs that
  // while still catching real regressions (a palette or layout change moves
  // far more than 3% of pixels).
  await expect(page.locator("#screen-community")).toHaveScreenshot("community-dark-screen.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.03
  });
});
});
