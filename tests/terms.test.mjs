// What people agree to: complete in six languages, the same day everywhere, honest about being a draft, and nobody's private data in the public code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { TEXT, DAY, RESPONSIBLE, COUNTRY } from '../prototype/terms/words.mjs';
import { TERMS } from '../prototype/api/account.mjs';
import { LOCALES } from '../prototype/play/welcome/src/copy.mjs';
const read = f => readFile(new URL('../' + f, import.meta.url), 'utf8');
test('the day a person agrees to is the day of the text they can read', () => assert.equal(TERMS, DAY));
test('eleven parts in each language, with the same open places', () => {
  const holes = t => JSON.stringify(t).match(/\{\w+\}/g).sort(); assert.deepEqual(Object.keys(TEXT).sort(), [...LOCALES].sort());
  for (const l of LOCALES) { const t = TEXT[l]; assert.equal(t.parts.length, 11); assert.deepEqual(t.parts.map(p => p[1].length), TEXT.en.parts.map(p => p[1].length), l); assert.deepEqual(holes(t), holes(TEXT.en), l); assert.ok(t.parts.flat(2).every(s => s.trim())); assert.match(JSON.stringify(t), /16/); assert.match(JSON.stringify(t), /60/); assert.match(JSON.stringify(t), /Supabase, Resend, Vercel/); }
});
test('no address of a person stands in the public files', async () => { for (const f of ['prototype/terms/words.mjs', 'prototype/api/account.mjs', 'docs/email/sign-in-code.html']) assert.doesNotMatch(await read(f), /[\w.]+@[\w-]+\.\w/); assert.equal(typeof RESPONSIBLE + typeof COUNTRY, 'stringstring'); });
test('the email: six languages, the numbers once, no links, no pictures', async () => {
  const mail = (await read('docs/email/sign-in-code.html')).replace(/<!--[^]*?-->/, ''); assert.equal(mail.match(/\{\{ \.Token \}\}/g).length, 1); assert.doesNotMatch(mail, /<img|<a |https?:|url\(|<script/i); for (const l of LOCALES.filter(l => l !== 'en')) assert.equal(mail.split(`eq .Data.lang "${l}"`).length - 1, 3, l);
  assert.equal(mail.match(/\{\{ if /g).length, mail.match(/\{\{ end \}\}/g).length);
});
