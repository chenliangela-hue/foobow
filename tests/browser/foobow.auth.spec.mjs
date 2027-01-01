// Accounts in a real browser: the real pages and the real server function; only Supabase is played (tests/fake-supabase.mjs).
import { test, expect } from "./app-fixture.mjs";
import { ENV, fakeSupabase } from "../fake-supabase.mjs";
import { GET, POST } from "../../prototype/api/account.mjs";

const PAGE = "/app/?view=profile&page=account&lang=en", KOI = { place:"lake", activity:"release-fish", fish:"kohaku", version:1, date:"2026-12-20" }, LOTUS = { place:"lake", activity:"morning-lotus", version:1, date:"2026-12-24" };
const native = globalThis.fetch;
test.afterEach(() => { globalThis.fetch = native; for (const k of Object.keys(ENV)) delete process.env[k]; });
async function site(page, { open = true, base = fakeSupabase() } = {}) {
  if (open) Object.assign(process.env, ENV); globalThis.fetch = (u, o) => String(u).startsWith(ENV.SUPABASE_URL) ? base.fetch(u, o) : native(u, o); const seen = { jar:"", calls:[] };
  await page.route("**/api/account", async route => {
    const r = route.request(), method = r.method(); seen.calls.push(method === "GET" ? "look" : r.postDataJSON().do);
    const a = await (method === "GET" ? GET : POST)(new Request("https://foobow.com/api/account", { method, headers:{ "sec-fetch-site":"same-origin", "x-real-ip":String(Math.random()), ...(seen.jar && { cookie:seen.jar }) }, ...(method === "POST" && { body:r.postData() }) }));
    const c = a.headers.get("set-cookie"); if (c) seen.jar = /Max-Age=0/.test(c) ? "" : c.split(";")[0]; await route.fulfill({ status:a.status, contentType:"application/json", body:await a.text() });
  });
  return Object.assign(seen, { base });
}
async function signIn(page, base, lang = "en") {
  await expect(page.locator("html")).toHaveAttribute("data-phase", "mail"); await page.locator("#email").fill("ana.lotus@example.test"); await page.locator("#age").check({ force:true }); await page.locator("#agree").check({ force:true }); await page.locator("#send").click();
  await expect(page.locator("html")).toHaveAttribute("data-phase", "code"); await expect(page.locator("#code")).toBeFocused(); await page.keyboard.type(base.code);
}
const stored = page => page.evaluate(() => ({ visits:JSON.parse(localStorage.getItem("foobow.visits.v1") ?? "[]").map(v => v.activity), note:localStorage.getItem("foobow.account.v1"), all:JSON.stringify(localStorage) + JSON.stringify(sessionStorage) }));
const faults = []; test.beforeEach(async ({ page }) => { faults.length = 0; page.on("pageerror", e => faults.push(e.message)); await page.emulateMedia({ reducedMotion:"reduce" }); });
test.afterEach(() => expect(faults, "no error on any page").toEqual([]));

test("while accounts are closed the page says so, offers no sign-in and asks for nothing", async ({ page, appBase }) => {
  const seen = await site(page, { open:false }); await page.goto(appBase + PAGE); await expect(page.locator("#accountLine")).toHaveText("Accounts are not open yet"); await expect(page.locator("#accountNote")).toContainText("Everything works without one");
  for (const id of ["#accountEnter", "#accountLeave", "#accountDelete", "#accountCopy"]) await expect(page.locator(id)).toBeHidden(); await expect(page.locator("#accountCard")).not.toContainText(/Google|Apple|sample/i);
  await page.goto(appBase + "/play/welcome/?still&lang=en"); await expect(page.locator("#invite")).toHaveText("Accounts are not open yet."); await expect(page.locator("#email")).toBeHidden(); expect(seen.base.asked).toEqual([]);
});

test("a visitor without an account is never asked for one: other pages do not call the server", async ({ page, appBase }) => {
  const seen = await site(page); for (const p of ["/app/?view=today", "/app/?view=map", "/app/?view=profile&page=privacy"]) { await page.goto(appBase + p); await page.waitForTimeout(400); } expect(seen.calls).toEqual([]);
});

test("sign in by lamplight, take a name, find the album on another device, sign out, delete", async ({ page, appBase, browser }) => {
  const seen = await site(page); await page.goto(appBase + PAGE); await page.evaluate(k => { localStorage.setItem("foobow.visits.v1", JSON.stringify([k])); localStorage.setItem("foobow_user_session", "sample"); }, KOI); await page.reload();
  await expect(page.locator("#accountLine")).toHaveText("Signing in is optional"); await page.locator("#accountEnter").click(); await signIn(page, seen.base);
  await expect(page.locator("html")).toHaveAttribute("data-phase", "name"); const first = await page.locator("#name").textContent(); await page.locator("#next").click(); await expect(page.locator("#name")).not.toHaveText(first); const name = await page.locator("#name").textContent(); await page.locator("#primary").click();
  await expect(page.locator("#hello")).toHaveText("Welcome, " + name); expect(page.url()).not.toMatch(/ana|lotus%40|@/); await page.locator("#album").click();
  await expect(page.locator("#albumPrivacy")).toContainText("in your account"); await expect.poll(() => seen.base.shown("ana.lotus@example.test").visits.length).toBe(1);
  const here = await stored(page); expect(here.all).not.toMatch(/ana\.lotus|271828|foobow_user_session/); expect(JSON.parse(here.note).seen).toEqual(["release-fish 2026-12-20"]);

  const other = await (await browser.newContext({ reducedMotion:"reduce" })).newPage(), there = await site(other, { base:seen.base }); await other.goto(appBase + "/play/welcome/?still&lang=en"); await signIn(other, seen.base);
  await expect(other.locator("#hello")).toHaveText("Good to see you, " + name); await other.evaluate(l => localStorage.setItem("foobow.visits.v1", JSON.stringify([l])), LOTUS); await other.goto(appBase + PAGE); await expect(other.locator("#profile-title")).toHaveText(name); await expect(other.locator("#profileUserEmail")).toHaveText("ana.lotus@example.test");
  await expect.poll(async () => (await stored(other)).visits).toEqual(["morning-lotus", "release-fish"]);
  await other.goto(appBase + "/app/?view=profile&page=album&lang=en"); await expect(other.locator("[data-forget]")).toHaveCount(2); await other.locator("[data-forget]").nth(1).click(); await expect.poll(() => seen.base.shown("ana.lotus@example.test").visits.map(v => v.activity)).toEqual(["morning-lotus"]);

  await page.goto(appBase + PAGE); await expect.poll(async () => (await stored(page)).visits).toEqual(["morning-lotus"]); await page.locator("#accountLeave").click(); await expect(page.locator("#accountSaid")).toContainText("signed out"); const left = await stored(page); expect([left.visits, left.note, seen.jar]).toEqual([[], null, ""]);
  await other.goto(appBase + PAGE); await other.locator("#accountDelete").click(); await expect(other.locator("#accountDelete")).toContainText("cannot be undone"); expect(seen.base.users.size).toBe(1); await other.locator("#accountDelete").click(); await expect(other.locator("#accountSaid")).toContainText("deleted");
  expect([seen.base.users.size, there.jar, (await stored(other)).visits]).toEqual([0, "", ["morning-lotus"]]); await other.context().close();
});

test("wrong numbers, a missing tick and a bad address are said in words, and a new try is always possible", async ({ page, appBase }) => {
  const { base } = await site(page); await page.goto(appBase + "/play/welcome/?still&lang=en"); await page.locator("#email").fill("ana@"); await page.locator("#email").press("Enter"); await expect(page.locator("#mailSaid")).toContainText("incomplete"); await expect(page.locator("#email")).toBeFocused();
  await page.locator("#email").fill("ana@example.test"); await page.locator("#email").press("Enter"); await expect(page.locator("#mailSaid")).toContainText("tick both"); expect(base.asked).toEqual([]); await page.locator("#age").check({ force:true }); await page.locator("#agree").check({ force:true }); await page.locator("#send").click();
  await expect(page.locator("#sent")).toHaveText("Sent to ana@example.test"); await page.keyboard.type("11 11"); await expect(page.locator("#digits b[data-n]")).toHaveCount(4); await page.keyboard.press("Backspace"); await expect(page.locator("#digits b[data-n]")).toHaveCount(3); await page.keyboard.type("111"); await expect(page.locator("#said")).toContainText("do not fit"); await expect(page.locator("#digits b[data-n]")).toHaveCount(0); await expect(page.locator("#code")).toBeFocused();
  await page.keyboard.type(base.code); await expect(page.locator("html")).toHaveAttribute("data-phase", "name"); await page.keyboard.press("ArrowRight"); await expect(page.locator("#said")).toBeEmpty();
});

test("a session that ended keeps the album on the device and says what to do", async ({ page, appBase }) => {
  const seen = await site(page); await page.goto(appBase + "/play/welcome/?still&lang=en"); await signIn(page, seen.base); await expect(page.locator("html")).toHaveAttribute("data-phase", "name"); await page.evaluate(k => localStorage.setItem("foobow.visits.v1", JSON.stringify([k])), KOI); seen.jar = "";
  await page.goto(appBase + PAGE); await expect(page.locator("#accountLine")).toHaveText("Your sign-in has ended"); await expect(page.locator("#accountEnter")).toBeVisible(); expect((await stored(page)).visits).toEqual(["release-fish"]);
});

test("the server is away: the page says so and nothing is lost", async ({ page, appBase }) => {
  const seen = await site(page); seen.base.away = true; seen.jar = "__Host-foobow=" + encodeURIComponent("a." + Buffer.from(JSON.stringify({ email:"a@b.test", exp:1 })).toString("base64url") + ".c~d"); await page.goto(appBase + PAGE); await expect(page.locator("#accountLine")).toHaveText("The account cannot be reached"); seen.base.away = false; seen.jar = ""; await page.locator("#accountAgain").click(); await expect(page.locator("#accountLine")).toHaveText("Signing in is optional");
});
