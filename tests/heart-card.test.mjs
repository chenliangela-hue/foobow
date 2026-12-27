import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { COPY, LOCALES } from "../prototype/app/card/words.mjs";
import { SCENES, pictureOf } from "../prototype/app/card/scenes.mjs";
import { MOST, allowed, columns, lines, pieces } from "../prototype/app/card/paint.mjs";
import * as site from "../prototype/app/frame/site.mjs";
import { name } from "../prototype/app/frame/words.mjs";

const at = file => fileURLToPath(new URL("../prototype/app/" + file, import.meta.url));
const read = file => readFileSync(at(file), "utf8");
const code = readdirSync(at("card")).filter(f => f.endsWith(".mjs")).map(f => read("card/" + f)).join("\n");

test("the card page is open in its place under Wishes, with a name in six languages", () => {
  const page = site.child(site.destination("wishes"), "card");
  assert.equal(page.status, "ready"); assert.equal(page.group, "heart");
  assert.equal(new Set(LOCALES.map(l => name("card", l))).size, 6);
});
test("every word is there in six languages, and every borrowed line fits a card", () => {
  const keys = Object.keys(COPY.en);
  for (const l of LOCALES) { assert.deepEqual(Object.keys(COPY[l]), keys); for (const k of keys) assert.ok(COPY[l][k].length, l + k); assert.equal(COPY[l].lines.length, 5); for (const line of COPY[l].lines) assert.ok(allowed(line, l), line); }
});
test("each view is a picture of ours that exists and has a name", () => {
  assert.equal(new Set(SCENES.map(s => s.id)).size, SCENES.length);
  for (const s of SCENES) { assert.ok(existsSync(fileURLToPath(pictureOf(s))), s.src); for (const l of LOCALES) assert.ok(name(s.id, l), s.id + l); }
  assert.match(read("card/card.css"), new RegExp(`/ ${SCENES.length - 1} \\* 100%\\) 0 / ${SCENES.length}00% 100%`), "the strip holds as many pictures as the list");
});
test("a line is short and carries no way to reach anybody", () => {
  assert.ok(allowed("愿".repeat(MOST), "zh-Hans")); assert.ok(!allowed("愿".repeat(MOST + 1), "zh-Hans"));
  for (const bad of ["me@home.org", "see https://a.b", "www.a.b", "call 138 0000 0000", "(+33) 6-12-34-56-78"]) assert.ok(!allowed(bad, "en"), bad);
  assert.ok(allowed("See you at 7, on 12 May.", "en")); assert.equal(pieces("ที่", "th").length, 1);
});
test("short Chinese and Japanese lines stand upright and rest where the voice rests", () => {
  assert.deepEqual(columns("不急，慢慢来，春天会等你。"), ["不急，", "慢慢来，", "春天会等你。"]);
  assert.deepEqual(columns("愿你今日安好。"), ["愿你今日安好。"]);
  assert.equal(columns("May today be gentle."), null); assert.equal(columns("愿".repeat(60)), null);
  for (const c of columns("今日があなたにやさしい日でありますように。")) assert.doesNotMatch(c, /^[，。、！？]/);
});
test("lines keep every word, fit the card, and never begin with a closing sign", () => {
  const measure = t => [...t].length * 10;
  for (const [l, text] of [["en", "May today be gentle with you, and may the evening bring you home."], ["zh-Hans", "山高水长，我们慢慢走，路上的风景都会记得你来过。"], ["th", COPY.th.lines[1]], ["en", "W".repeat(70)]]) {
    const out = lines(text, measure, 200, l);
    assert.equal(out.join("").replace(/\s/g, ""), text.replace(/\s/g, "")); for (const line of out) { assert.ok(measure(line) <= 210, line); assert.doesNotMatch(line, /^[，。、,.!?]/); }
  }
});
test("nothing typed is stored, sent or put in an address", () => {
  assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|cookie|fetch\(|sendBeacon|XMLHttp|history\.|location|innerHTML\s*=(?!\s*`)/);
  assert.match(code, /clear\(\) \{[^}]*field\.value = ''/); assert.match(read("wishes.js"), /card\?\.then\(page => page\.clear\(\)\)/);
});
test("the page is only fetched when opened, stays light, and is not green", () => {
  assert.match(read("wishes.js"), /import\("\.\/card\/page\.mjs"\)/); assert.doesNotMatch(read("index.html"), /card\/page\.mjs"/);
  const size = readdirSync(at("card")).reduce((n, f) => n + statSync(at("card/" + f)).size, 0); assert.ok(size < 120 * 1024, String(size));
  for (const [, r, g, b] of read("card/card.css").matchAll(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})\b/gi)) assert.ok(!(parseInt(g, 16) > parseInt(r, 16) + 8 && parseInt(g, 16) > parseInt(b, 16) + 8));
  assert.match(code, /prefers-reduced-motion/);
});
