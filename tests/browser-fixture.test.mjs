import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const specs = ["foobow.auth", "foobow.pa", "paqa", "foobow.blessings", "foobow.community", "foobow.deeds", "foobow.ritual-hub", "foobow.visual"];
const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("app browser specs share an HTTP fixture so ES modules load", async () => {
  const fixture = await read("./browser/app-fixture.mjs");
  assert.match(fixture, /withStaticServer/);
  assert.match(fixture, /appBase:/);
  for (const spec of specs) {
    const source = await read(`./browser/${spec}.spec.mjs`);
    assert.match(source, /from ["']\.\/app-fixture\.mjs["']/, spec);
    assert.doesNotMatch(source, /base\.extend\(/, `${spec} must use the shared fixture`);
    assert.doesNotMatch(source, /pathToFileURL[^;]*prototype\/app\/index\.html/s, `${spec} must load app modules over HTTP`);
    assert.match(source, /appBase/, spec);
  }
});
