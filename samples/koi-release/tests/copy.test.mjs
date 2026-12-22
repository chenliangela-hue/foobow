import test from 'node:test';
import assert from 'node:assert/strict';
import { COPY, LOCALES, pickLocale } from '../src/copy.mjs';

test('six languages carry exactly the same lines and none is empty', () => {
  assert.deepEqual(LOCALES, ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja']);
  const keys = Object.keys(COPY['zh-Hans']).sort();
  for (const l of LOCALES) {
    assert.deepEqual(Object.keys(COPY[l]).sort(), keys, l);
    for (const k of keys) assert.ok(String(COPY[l][k]).trim(), `${l}.${k}`);
  }
});

test('approved lines are used as written', () => {
  const zh = COPY['zh-Hans'];
  assert.equal(zh.meet, '轻点水面，让它靠近');
  assert.equal(zh.release, '送它远游');
  assert.equal(zh.choose, '想看看它眼中的湖吗？');
  assert.equal(zh.dive, '进入锦鲤视角');
  assert.equal(zh.stay, '留在岸边');
  assert.equal(zh.look, '拖动环顾 · 方向键转向');
  assert.equal(zh.surface, '返回湖面');
  assert.equal(zh.gone, '它游远了');
});

test('no scores, streaks, countdowns or promises of merit', () => {
  const banned = /\b(score|streak|points|karma|xp|level up|hurry|seconds left)\b|积分|连续|倒计时|功德|得分/i;
  for (const l of LOCALES) for (const [k, s] of Object.entries(COPY[l])) assert.doesNotMatch(s, banned, `${l}.${k}`);
});

test('every language says the release is virtual', () => {
  const word = { 'zh-Hans': /虚拟/, en: /virtual/i, fr: /virtuel/i, es: /virtual/i, th: /เสมือน/, ja: /バーチャル/ };
  for (const l of LOCALES) assert.match(COPY[l].virtual, word[l]);
});

test('unknown languages fall back to Simplified Chinese', () => {
  assert.equal(pickLocale('fr-CA'), 'fr');
  assert.equal(pickLocale('zh-TW'), 'zh-Hans');
  assert.equal(pickLocale('xx'), 'zh-Hans');
  assert.equal(pickLocale(null), 'zh-Hans');
});
