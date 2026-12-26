import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const site = path.resolve(import.meta.dirname, "../prototype");
const files = (await readdir(site, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => path.relative(site, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"));
const source = new Map(await Promise.all(files
  .filter(file => /\.(html|js|mjs|css)$/.test(file))
  .map(async file => [file, await readFile(path.join(site, file), "utf8")])));

// Deed scenes name their artwork in data attributes and add the folder and ending while running.
// The landscape collections and the stories do the same with a short name in quotes.
const named = ["appearance.js", "app/stories.js"];
const isUsed = file => {
  const name = path.posix.basename(file);
  const id = name.replace(/\.\w+$/, "");
  return [...source].some(([other, text]) => other !== file
    && (text.includes(name) || text.includes(`data-sprite="${id}"`) || text.includes(`data-backdrop="${id}"`)
      || (file.startsWith("assets/lake/") && file.endsWith(".webp") && named.includes(other) && text.includes(`"${id}"`))));
};

test("every app script and style is loaded by a page or another file", () => {
  const code = files.filter(file => /^(app\/)?[^/]+\.(js|mjs|css)$/.test(file));
  assert.ok(code.length > 20);
  assert.deepEqual(code.filter(file => !isUsed(file)), []);
});

test("every scene picture is shown somewhere", () => {
  const pictures = files.filter(file => /^assets\/(lake|foobow\/\w+\/storybook)\/[^/]+\.(webp|png|svg)$/.test(file));
  assert.ok(pictures.length > 10);
  assert.deepEqual(pictures.filter(file => !isUsed(file)), []);
});
