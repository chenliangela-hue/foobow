import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readText } from "./helpers.mjs";

const POINTS = /[+＋]\d+\s*(?:karma|merit|m[ée]rit[eo]|功[德徳]|善[缘縁]|福报|กุศล|บุญ|[)）]["'<（]?$)|[(（][+＋]\d|(?<!state\.)(?:karma|merit|m[ée]rit[eo]|功[德徳]|善[缘縁]|福报|善念|กุศล|บุญ)\s*[+＋]\s?["'\d]/i;

test("no message in any language gives points for a kind act", async () => {
  const window = {};
  vm.runInNewContext(await readText("prototype/app/i18n.js"), { window, globalThis: window });
  const found = [], look = (value, path) => {
    if (typeof value === "string") { if (POINTS.test(value) || /%\{(?:karma|streak)\}/.test(value)) found.push(`${path}: ${value}`); }
    else if (value && typeof value === "object") for (const key of Object.keys(value)) look(value[key], `${path}.${key}`);
  };
  look(window, "words");
  assert.ok(Object.keys(window).length, "the words were not read");
  assert.deepEqual(found, []);
});

test("the pages and their scripts show no points either", async () => {
  for (const file of ["index.html", "app.js", "community.js", "peace-games.js", "peace-garden.js"]) {
    const lines = (await readText(`prototype/app/${file}`)).split(/\r?\n/).filter(line => POINTS.test(line));
    assert.deepEqual(lines, [], file);
  }
});

test("a donation still says plainly that it buys no karma", async () => {
  assert.match(await readText("prototype/app/i18n.js"), /does not buy luck, virtue, or guaranteed karma/);
  assert.match(await readText("prototype/app/i18n.js"), /0 karma points awarded/);
});

test("finishing a chant session calls only functions that exist", async () => {
  const app = await readText("prototype/app/app.js");
  assert.doesNotMatch(app, /(?<!\.)\bpushActivity\(/);
});
