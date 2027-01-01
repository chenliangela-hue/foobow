import { expect, savedPoints, test } from "./app-fixture.mjs";

// Retune the existing preference without changing the active scene.
async function chooseTheme(page, mode) {
  await page.locator(`#profileTheme [value=${mode}]`).evaluate(input => {
    input.checked = true;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

async function openDisplaySettings(page) {
  await page.locator('.nav-item[data-target="profile"]').click();
  await page.locator('#sub a[href*="page=settings"]').click();
}

test.beforeEach(async ({ page, appBase }) => {
  await page.goto(`${appBase}/app/`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("daily ritual, map, deed, community, and profile flows work", async ({ page }) => {
  await expect(page).toHaveTitle("Foobow \u00b7 \u798f\u62a5");
  const brand = page.getByRole("link", { name: /Foobow home/ });
  await expect(brand).toBeVisible();
  await expect(brand).toHaveAttribute("href", "/");

  await page.getByRole("button", { name: "Heavy" }).click();
  await expect(page.locator("#recommendedDeed")).toHaveText("Anonymous blessing");

  await page.getByRole("button", { name: "Check in", exact: true }).click();
  await expect.poll(() => savedPoints(page)).toBe(4);

  await page.locator("#topNav [data-target=map]").click();
  await expect(page.locator('[data-paint="lake"]')).toBeVisible();
  await page.locator("#placeListMode").click();
  await page.getByRole("button", { name: "Village", exact: true }).click();
  await page.getByLabel(/Toronto crosswalk/).click();
  await expect(page.locator("#spotName")).toHaveText("Toronto crosswalk");

  await page.locator("#placeListMode").click();
  await page.locator("#openCatalog").click();
  await page.locator("#deedList").getByText("Anonymous blessing").first().click();
  await expect(page.locator("#ritualTitle")).toHaveText("Anonymous blessing");
  await expect.poll(() => savedPoints(page)).toBe(4);
  const activity = page.locator('[data-deed-scene="anonymous-blessing"]');
  const record = page.getByRole("button", { name: "Record a symbolic deed" });
  await expect(record).toBeHidden();
  for (let gesture = 0; gesture < 3; gesture += 1) {
    await activity.locator("[data-deed-action]").press("Enter");
  }
  await expect(activity).toHaveAttribute("data-complete", "true");
  await expect.poll(() => savedPoints(page)).toBe(4);
  await expect(record).toBeEnabled();
  await record.click();
  await expect.poll(() => savedPoints(page)).toBe(9);

  // Scope to the bottom nav: a "Community" deed-category filter shares the name.
  await page.locator(".bottom-nav").getByRole("button", { name: "Community" }).click();
  await page.locator("#kindnessWall > summary").click();
  await page.locator("#blessingInput").fill("May your next step feel lighter.");
  await page.getByRole("button", { name: "Send blessing" }).click();
  await expect(page.locator(".blessing p").first()).toHaveText("May your next step feel lighter.");

  await page.locator("button", { hasText: "Report" }).first().click();
  await expect(page.locator("button", { hasText: "Reported for review" }).first()).toBeDisabled();

  await page.getByRole("button", { name: "Profile" }).click();
  await page.locator('#sub a[href*="page=privacy"]').click();
  await expect(page.locator("#exportDataButton")).toBeVisible();
  await expect(page.locator("#deleteDataButton")).toBeVisible();

  await page.locator('#sub a[href*="page=account"]').click();
  await page.getByRole("button", { name: "Donate" }).click();
  await expect(page.locator("#impactDialog")).toHaveJSProperty("open", true);
  await expect(page.locator("#impactDialog")).toContainText("does not buy luck, virtue, or guaranteed karma");
});

test("finishing a chant session and offering support end calmly, without points", async ({ page }) => {
  const faults = [];
  page.on("pageerror", error => faults.push(error.message));
  await openDisplaySettings(page);
  await page.locator("#albumChants").click();
  await page.evaluate(() => { chantMeditationSeconds = 31; });
  await page.locator("#chantsCompleteSessionBtn").click();
  await expect(page.locator("#chantsMeritToast")).toHaveText("Meditation session complete!");
  expect(await page.evaluate(() => [chantMeditationSeconds, window.state.activity[0].kind])).toEqual([0, "deed"]);
  await page.keyboard.press("Escape");

  await page.locator('#sub a[href*="page=account"]').click();
  await page.getByRole("button", { name: "Donate" }).click();
  await page.locator("#submitDonationBtn").click();
  await expect(page.locator("#donationReceiptArea")).toBeVisible();
  expect(faults).toEqual([]);
});

test("a kind act is answered with words, never a number", async ({ page }) => {
  await page.evaluate(() => updateKarma(5, document.querySelector("#beginKindness")));
  await expect(page.locator(".floating-merit")).toHaveText("A quiet joy");
});

test("theme, language, and local persistence work", async ({ page }) => {
  await openDisplaySettings(page);
  await page.locator("#profileTheme [value=dark]").check();
  await expect(page.locator("body")).toHaveClass(/dark/);

  await page.selectOption("#languageSelect", "zh-Hans");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");

  await page.locator('.nav-item[data-target="today"]').click();
  await page.locator("#journalEntry").fill("A private note that should persist.");
  await page.reload();
  await expect(page.locator("#journalEntry")).toHaveValue("A private note that should persist.");
  await expect(page.locator("body")).toHaveClass(/dark/);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
});

test("a backdrop is requested only where it is shown, once, and in a light file", async ({ page }) => {
  const requested = [];
  let heavy = 0;
  page.on("request", request => {
    const filename = new URL(request.url()).pathname.split("/").at(-1);
    if (/^tab-/.test(filename)) requested.push(filename);
  });
  page.on("response", async response => {
    if (/\/tab-/.test(response.url())) heavy = Math.max(heavy, (await response.body()).length);
  });
  await page.evaluate(() => localStorage.setItem("foobow.prototype.state.v1", JSON.stringify({ theme: "dark" })));
  await page.reload();
  // These four pages lie on plain paper.
  for (const screen of ["today", "wishes", "community", "profile"]) {
    await page.locator(`#topNav [data-target=${screen}]`).evaluate(button => button.click());
    await expect(page.locator(`#screen-${screen}`)).toHaveClass(/active/);
  }
  await page.waitForLoadState("networkidle");
  expect(requested).toEqual([]);

  await page.locator(".bottom-nav").getByRole("button", { name: "Map" }).click();
  const darkMap = page.locator(".dark-group .cinematic-backdrop-layer.active[data-tab=map] img");
  await expect(darkMap).toHaveJSProperty("complete", true);
  expect(requested).toEqual(["tab-map-dark.webp"]);

  await chooseTheme(page, "light");
  const lightMap = page.locator(".light-group .cinematic-backdrop-layer.active[data-tab=map] img");
  await expect(lightMap).toHaveJSProperty("complete", true);
  // Away and back again: it is still there.
  await page.locator("#topNav [data-target=today]").evaluate(button => button.click());
  await page.locator("#topNav [data-target=map]").evaluate(button => button.click());
  await expect(lightMap).toBeVisible();
  expect(requested).toEqual(["tab-map-dark.webp", "tab-map-light.webp"]);
  expect(heavy).toBeLessThan(250_000);
});

test("the village painting is fetched by the page that shows it, in a size that fits", async ({ page, appBase }) => {
  const asked = [];
  page.on("request", request => {
    const filename = new URL(request.url()).pathname.split("/").at(-1);
    if (/^village/.test(filename)) asked.push(filename);
  });
  // A slow connection: the browser draws the page before the app has chosen a screen.
  await page.route("**/app/data.js", async route => {
    await new Promise(resolve => setTimeout(resolve, 700));
    await route.continue();
  });
  for (const address of ["?view=map", "?view=wishes", "?view=profile&page=album", "?view=deeds&deed=help-elder"]) {
    await page.goto(`${appBase}/app/${address}`);
    await expect(page.locator("#screen-today")).not.toHaveClass(/active/);
    await page.waitForLoadState("networkidle");
    expect(asked, address).toEqual([]);
  }

  // Walking home from there, and arriving there directly.
  const fits = page.viewportSize().width <= 600 ? "village-small.webp" : "village.webp";
  const painting = page.locator(".day-view img");
  const drawn = () => painting.evaluate(image => image.complete && image.naturalWidth > 0 && image.currentSrc.split("/").at(-1));
  await page.locator("#topNav [data-target=today]").evaluate(button => button.click());
  await expect.poll(drawn).toBe(fits);
  expect(asked).toEqual([fits]);
  asked.length = 0;
  await page.goto(`${appBase}/app/`);
  await expect.poll(drawn).toBe(fits);
  await expect(painting).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(new Set(asked)).toEqual(new Set([fits]));
});

test("a page fetches only the paintings it shows, and only the letters it needs", async ({ page, appBase }) => {
  const paintings = new Set(), letters = new Set();
  page.on("request", request => {
    const { pathname } = new URL(request.url());
    if (/^\/assets\/lake\/[^/]+\.webp$/.test(pathname)) paintings.add(pathname);
    if (pathname.endsWith(".woff2")) letters.add(pathname.split("/").at(-1));
  });
  const shown = () => page.evaluate(() => [...document.querySelectorAll("*")].filter(node => node.getClientRects().length).flatMap(node =>
    [node.currentSrc, ...["", "::before", "::after"].map(part => getComputedStyle(node, part || null).backgroundImage.match(/url\("([^"]+)"\)/)?.[1])]
      .filter(Boolean).map(address => new URL(address, location.href).pathname)));
  for (const address of ["", "?view=map", "?view=wishes", "?view=wishes&page=card", "?view=wishes&page=almanac", "?view=wishes&page=lot", "?view=wishes&page=dream", "?view=wishes&page=bazi", "?view=wishes&page=names", "?view=wishes&page=symbols", "?view=wishes&page=muyu", "?view=community", "?view=community&page=send", "?view=community&page=together", "?view=profile&page=album", "?view=profile&page=settings"]) {
    paintings.clear();
    letters.clear();
    await page.goto(`${appBase}/app/${address}`);
    await page.waitForLoadState("networkidle");
    const visible = await shown();
    expect([...paintings].filter(path => !visible.includes(path)), address || "home").toEqual([]);
    // 福报 in the heading and the names in the language menu have a small file of their own.
    expect([...letters], address || "home").toContain("name-han.woff2");
    expect([...letters].filter(name => /^(han|day-han|kana|day-kana)\./.test(name)), address || "home").toEqual([]);
  }
  await page.goto(`${appBase}/app/?view=map&lang=zh-Hans`);
  await expect.poll(() => letters.has("han.woff2")).toBe(true);
});

test("a corrupt CDN backdrop falls back to the bundled page image", async ({ page, appBase }) => {
  await page.evaluate(() => localStorage.setItem("foobow_cdn_url", "https://cdn.example.test/foobow/"));
  await page.route("https://cdn.example.test/foobow/backgrounds/tab-map-light.webp", route =>
    route.fulfill({ contentType: "image/webp", body: "not a decodable image" }));
  await page.reload();
  const cdnRequest = page.waitForRequest("https://cdn.example.test/foobow/backgrounds/tab-map-light.webp");
  await page.locator(".bottom-nav").getByRole("button", { name: "Map" }).click();
  await cdnRequest;
  const map = page.locator(".light-group .cinematic-backdrop-layer.active[data-tab=map] img");
  await expect(map).toHaveAttribute("src", `${appBase}/assets/foobow/backgrounds/tab-map-light.webp`);
  await expect(map).toHaveJSProperty("complete", true);
});

test("a delayed backdrop does not replace the later selected scene", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("foobow_cdn_url", "https://cdn.example.test/foobow/"));
  await page.route("https://cdn.example.test/**", route => route.abort());
  let finishMapRequest;
  const releaseMap = new Promise(resolve => { finishMapRequest = resolve; });
  const mapUrl = "https://cdn.example.test/foobow/backgrounds/tab-map-light.webp";
  await page.route(mapUrl, async route => {
    await releaseMap;
    await route.abort();
  });
  await page.reload();

  try {
    const mapRequest = page.waitForRequest(mapUrl);
    await page.locator(".bottom-nav").getByRole("button", { name: "Map" }).click();
    await mapRequest;
    await expect(page.locator(".light-group .cinematic-backdrop-layer.active")).toHaveCount(0);
    await page.locator("#placeListMode").click();
    await page.locator("#openCatalog").click();
    await expect(page.locator(".light-group .cinematic-backdrop-layer.active")).toHaveAttribute("data-tab", "deeds");
  } finally {
    finishMapRequest();
  }

  await expect(page.locator(".light-group [data-tab=map] img")).toBeAttached();
  await expect(page.locator(".light-group .cinematic-backdrop-layer.active")).toHaveAttribute("data-tab", "deeds");
});

test("category filters narrow map spots and deed catalog", async ({ page }) => {
  await page.locator("#topNav [data-target=map]").click();
  await page.locator("#placeListMode").click();
  await page.locator("#mapModeGlobalBtn").click();
  await page.locator("#mapLayerRow").getByRole("button", { name: "Elders" }).click();
  await expect(page.locator("#spotName")).toHaveText("Toronto crosswalk");
  await expect(page.locator("#screen-map").getByLabel(/East Lake/)).toBeHidden();
  await expect(page.getByLabel(/Toronto crosswalk/)).toBeVisible();

  await page.locator("#placeListMode").click();
  await page.locator("#openCatalog").click();
  await expect(page.locator("#deedTypeCount")).toHaveText("4 shown");
  await expect(page.getByRole("button", { name: /(?:Help elder cross street|扶老奶奶过马路)/ })).toBeVisible();

  await page.locator("#deedCategoryRow").getByRole("button", { name: "All" }).click();
  await expect(page.locator("#deedTypeCount")).toHaveText("19 shown");
});

test("keyboard users can reach controls and activate deed cards", async ({ page }) => {
  const remaining = new Set(["Language", "Choose water", "Calm", "Heavy"]);
  for (let index = 0; index < 32 && remaining.size > 0; index += 1) {
    await page.keyboard.press("Tab");
    const label = await page.evaluate(() => document.activeElement?.ariaLabel || (document.activeElement?.querySelector("strong") || document.activeElement)?.textContent?.trim());
    remaining.delete(label);
  }
  expect([...remaining]).toEqual([]);

  await page.locator('.nav-item[data-target="profile"]').focus();
  await page.keyboard.press("Enter");
  await page.locator('#sub a[href*="page=settings"]').focus();
  await page.keyboard.press("Enter");
  await page.locator("#profileTheme [value=light]").focus();
  await expect(page.locator("#profileTheme [value=light]")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#profileTheme [value=dark]")).toBeChecked();
  await expect(page.locator("#profileTheme [value=dark]")).toBeFocused();
  await expect(page.locator("body")).toHaveClass(/dark/);

  await page.locator(".nav-item[data-target=map]").click();
  await page.locator("#placeListMode").click();
  await page.locator("#openCatalog").click();
  await page.getByRole("button", { name: /Clean a coastline/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#ritualTitle")).toHaveText("Clean a coastline");
});

test("senior readability mode enlarges type and persists", async ({ page }) => {
  await openDisplaySettings(page);
  const toggle = page.locator("#readingSize [value=large]");
  await expect(toggle).not.toBeChecked();

  await toggle.click();
  await expect(page.locator("body")).toHaveClass(/senior-mode/);
  await expect(toggle).toBeChecked();
  const fontSize = await page.evaluate(() => getComputedStyle(document.body).fontSize);
  expect(Number.parseFloat(fontSize)).toBeGreaterThan(16);

  await page.reload();
  await expect(page.locator("body")).toHaveClass(/senior-mode/);

  await openDisplaySettings(page);
  await page.locator("#readingSize [value=regular]").check();
  await expect(page.locator("body")).not.toHaveClass(/senior-mode/);
});

test("soundscape audio control is opt-in, toggles, and survives retuning", async ({ page }) => {
  await page.locator(".nav-item[data-target=map]").click();
  await page.locator("#placeListMode").click();
  await page.locator("#openCatalog").click();
  const toggle = page.locator("#soundscapeToggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#soundWave")).not.toHaveClass(/playing/);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveText("Stop sound");
  await expect(page.locator("#soundWave")).toHaveClass(/playing/);

  await page.locator("#soundscapeRow").getByRole("button", { name: "Rain" }).click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveText("Play soundscape");
  await expect(page.locator("#soundWave")).not.toHaveClass(/playing/);

  // Reload must never resume audio on its own.
  await page.reload();
  await page.locator(".nav-item[data-target=map]").click();
  await page.locator("#placeListMode").click();
  await page.locator("#openCatalog").click();
  await expect(page.locator("#soundscapeToggle")).toHaveAttribute("aria-pressed", "false");
});

test("Today shows no points or streak, and a check-in is only remembered", async ({ page }) => {
  const today = page.locator("#screen-today");
  await expect(today.locator("#karmaValue, #streakLabel, .karma-ring")).toHaveCount(0);
  for (const language of ["en", "zh-Hans", "fr", "es", "th", "ja"]) {
    await page.locator("#languageSelect").selectOption(language);
    await expect(today.locator(".day-note")).not.toContainText(/\d/);
  }
  await page.locator("#languageSelect").selectOption("en");
  await page.locator("#completeDaily").click();
  await expect(page.locator("#completeDaily")).toBeDisabled();
  expect(await page.evaluate(() => window.state.activity[0].kind)).toBe("checkin");
});

test("profile navigation opens the album and account without retired merit panels", async ({ page }) => {
  await expect(page.locator("#screen-profile")).not.toHaveClass(/active/);
  await page.locator('.nav-item[data-target="profile"]').click();
  await expect(page.locator("#lakeAlbum")).toBeVisible();
  await expect(page.locator(".progress-panel")).toBeHidden();
  await page.locator('#sub a[href*="page=account"]').click();
  await expect(page.locator("#screen-profile")).toHaveClass(/active/);
  await expect(page.locator("#accountCard")).toBeVisible();
  await expect(page.locator("#lakeAlbum")).toBeHidden();
});

test("top navigation switches screens and stays in sync on wide viewports", async ({ page }) => {
  const topNav = page.locator("#topNav");
  if (!(await topNav.isVisible())) {
    test.skip(true, "top nav is hidden on narrow viewports; bottom nav is primary there");
  }
  await topNav.getByText("Community", { exact: true }).click();
  await expect(page.locator("#screen-community")).toHaveClass(/active/);
  await expect(page.locator(".bottom-nav .nav-item.active")).toHaveText("Community");
});

test("app localizes across all six locales, including nav and safety copy", async ({ page }) => {
  const cases = [
    { locale: "en", lang: "en", title: "Do one quiet good deed.", nav: "Home" },
    { locale: "zh-Hans", lang: "zh-Hans", title: "做一件安静的小善事。", nav: "首页" },
    { locale: "fr", lang: "fr", title: "Faites une bonne action, en silence.", nav: "Accueil" },
    { locale: "es", lang: "es", title: "Haz una buena acción, en silencio.", nav: "Inicio" },
    { locale: "th", lang: "th", title: "ทำความดีเงียบๆ สักอย่าง", nav: "หน้าแรก" },
    { locale: "ja", lang: "ja", title: "静かな善いことを、ひとつ。", nav: "ホーム" }
  ];

  for (const testCase of cases) {
    await page.selectOption("#languageSelect", testCase.locale);
    await expect(page.locator("html")).toHaveAttribute("lang", testCase.lang);
    await expect(page.locator("#today-title")).toHaveText(testCase.title);
    // Navigation labels localize too.
    await expect(page.locator('.bottom-nav .nav-item[data-target="today"]')).toHaveText(testCase.nav);
    // The symbolic-comfort disclaimer is never dropped in any locale.
    await expect(page.locator(".safety-note").first()).not.toBeEmpty();
  }

  // Choice persists across reload.
  await page.selectOption("#languageSelect", "th");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "th");
});

test("text stays readable in all four theme combinations", async ({ page }) => {
  // Regression: senior mode once hardcoded a dark ink, which made dark mode
  // unreadable (near-black text on a near-black background).
  const measure = () =>
    page.evaluate(() => {
      const styles = getComputedStyle(document.body);
      const token = (name) => styles.getPropertyValue(name).trim();
      const hexToRgb = (hex) => {
        const n = hex.replace("#", "");
        return [
          Number.parseInt(n.slice(0, 2), 16) / 255,
          Number.parseInt(n.slice(2, 4), 16) / 255,
          Number.parseInt(n.slice(4, 6), 16) / 255
        ];
      };
      const lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      const lum = (hex) => {
        const [r, g, b] = hexToRgb(hex).map(lin);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a, b) => {
        const x = lum(a);
        const y = lum(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      };
      return {
        ink: contrast(token("--ink"), token("--surface")),
        muted: contrast(token("--muted"), token("--surface"))
      };
    });

  await openDisplaySettings(page);
  const dark = page.locator("#profileTheme [value=dark]");
  const senior = page.locator("#readingSize [value=large]");
  await page.locator("#profileTheme [value=light]").check();

  for (const combo of ["light", "light+senior", "dark+senior", "dark"]) {
    if (combo === "light+senior") await senior.click();
    if (combo === "dark+senior") await dark.check();
    if (combo === "dark") await page.locator("#readingSize [value=regular]").check();

    const ratios = await measure();
    expect.soft(ratios.ink, `${combo}: ink on surface`).toBeGreaterThanOrEqual(4.5);
    expect.soft(ratios.muted, `${combo}: muted on surface`).toBeGreaterThanOrEqual(4.5);
  }
});

test("core design tokens meet WCAG contrast thresholds", async ({ page }) => {
  const ratios = await page.evaluate(() => {
    const styles = getComputedStyle(document.body);
    const token = (name) => styles.getPropertyValue(name).trim();
    const hexToRgb = (hex) => {
      const normalized = hex.replace("#", "");
      return [
        Number.parseInt(normalized.slice(0, 2), 16) / 255,
        Number.parseInt(normalized.slice(2, 4), 16) / 255,
        Number.parseInt(normalized.slice(4, 6), 16) / 255
      ];
    };
    const linear = (value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    const luminance = (hex) => {
      const [red, green, blue] = hexToRgb(hex).map(linear);
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const contrast = (foreground, background) => {
      const first = luminance(foreground);
      const second = luminance(background);
      const lighter = Math.max(first, second);
      const darker = Math.min(first, second);
      return (lighter + 0.05) / (darker + 0.05);
    };

    return {
      inkOnSurface: contrast(token("--ink"), token("--surface")),
      mutedOnSurface: contrast(token("--muted"), token("--surface")),
      vermilionOnSurface: contrast(token("--vermilion"), token("--surface")),
      surfaceOnInk: contrast(token("--surface"), token("--ink")),
      coralOnSurface: contrast(token("--coral"), token("--surface"))
    };
  });

  for (const [name, ratio] of Object.entries(ratios)) {
    expect.soft(ratio, `${name} contrast`).toBeGreaterThanOrEqual(4.5);
  }
});

test("illustrated screen callouts keep readable contrast in light and dark themes", async ({ page }) => {
  const contrastFor = async (foregroundSelector, backgroundSelector) =>
    page.evaluate(({ foregroundSelector, backgroundSelector }) => {
      const parse = (value) => {
        if (value.trim().startsWith("#")) {
          const hex = value.trim().slice(1);
          return {
            red: Number.parseInt(hex.slice(0, 2), 16),
            green: Number.parseInt(hex.slice(2, 4), 16),
            blue: Number.parseInt(hex.slice(4, 6), 16),
            alpha: 1
          };
        }
        const match = value.match(/[\d.]+/g)?.map(Number) || [];
        return { red: match[0] || 0, green: match[1] || 0, blue: match[2] || 0, alpha: match[3] ?? 1 };
      };
      const composite = (front, back) => ({
        red: front.red * front.alpha + back.red * (1 - front.alpha),
        green: front.green * front.alpha + back.green * (1 - front.alpha),
        blue: front.blue * front.alpha + back.blue * (1 - front.alpha),
        alpha: 1
      });
      const channel = (value) => {
        const normalized = value / 255;
        return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (color) => 0.2126 * channel(color.red) + 0.7152 * channel(color.green) + 0.0722 * channel(color.blue);
      const bodyBackground = parse(getComputedStyle(document.body).getPropertyValue("--bg") || "rgb(255, 249, 242)");
      const foreground = parse(getComputedStyle(document.querySelector(foregroundSelector)).color);
      const rawBackground = parse(getComputedStyle(document.querySelector(backgroundSelector)).backgroundColor);
      const background = composite(rawBackground, bodyBackground);
      const lighter = Math.max(luminance(foreground), luminance(background));
      const darker = Math.min(luminance(foreground), luminance(background));
      return {
        ratio: (lighter + 0.05) / (darker + 0.05),
        foreground: getComputedStyle(document.querySelector(foregroundSelector)).color,
        background: getComputedStyle(document.querySelector(backgroundSelector)).backgroundColor,
        bodyBackground: getComputedStyle(document.body).getPropertyValue("--bg").trim()
      };
    }, { foregroundSelector, backgroundSelector });

  expect((await contrastFor(".mood[aria-pressed=true]", ".mood[aria-pressed=true]")).ratio, "selected Calm mood").toBeGreaterThanOrEqual(4.5);
  expect((await contrastFor("#dailyThought", ".day-words")).ratio, "daily thought").toBeGreaterThanOrEqual(4.5);
  expect((await contrastFor("#beginKindness", "#beginKindness")).ratio, "way to begin").toBeGreaterThanOrEqual(4.5);

  await page.locator("#topNav [data-target=map]").click();
  await chooseTheme(page, "dark");
  await page.locator(".spot-detail").evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => undefined)))
  );
  const darkMapDetail = await contrastFor(".spot-detail p", ".spot-detail");
  expect(darkMapDetail.ratio, `dark map detail ${JSON.stringify(darkMapDetail)}`).toBeGreaterThanOrEqual(4.5);
});
