import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  SOLO_JOURNEY_AI_READING,
  SOLO_JOURNEY_INTERPRETATION,
  SOLO_JOURNEY_LINES,
  SOLO_JOURNEY_META,
} from '../../src/content/soloJourney.mjs';
import {
  POETRY_AI_DISCLOSURE,
  POETRY_COPYRIGHT,
} from '../../src/content/poetryShared.mjs';

test('锁定一个人的旅行的标题、双日期和路径', () => {
  assert.equal(SOLO_JOURNEY_META.title, '一个人的旅行');
  assert.equal(SOLO_JOURNEY_META.author, '郭清枫');
  assert.equal(
    SOLO_JOURNEY_META.path,
    '/writing/solo-journey/'
  );
  assert.deepEqual(SOLO_JOURNEY_META.dates, {
    created: {
      iso: '2015-03-29',
      display: '乙未年二月初十（2015 年 3 月 29 日）',
    },
    published: {
      iso: '2026-07-27',
      display: '丙午年六月十四（2026 年 7 月 27 日）',
    },
  });
  assert.equal(
    'basis' in SOLO_JOURNEY_META.dates.created,
    false
  );
});

test('锁定一个人的旅行的连续三十七行原诗', () => {
  assert.equal(SOLO_JOURNEY_LINES.length, 37);
  assert.equal(
    SOLO_JOURNEY_LINES[0],
    '本以为是无限的温存'
  );
  assert.equal(
    SOLO_JOURNEY_LINES[1],
    '可却是一次沉默的殤'
  );
  assert.equal(
    SOLO_JOURNEY_LINES[27],
    '公交站点都换了'
  );
  assert.equal(SOLO_JOURNEY_LINES[28], '我坐过了站');
  assert.equal(SOLO_JOURNEY_LINES.at(-1), '……');
  assert.equal(SOLO_JOURNEY_LINES.some(Array.isArray), false);
});

test('锁定作品解读、AI 标识和版权', () => {
  assert.equal(
    SOLO_JOURNEY_INTERPRETATION.sections.length,
    3
  );
  assert.equal(
    SOLO_JOURNEY_INTERPRETATION.closing,
    '人确实回来了，却再也回不到离开以前。'
  );
  assert.doesNotMatch(
    JSON.stringify(SOLO_JOURNEY_INTERPRETATION),
    /我的理解|我认为|在我看来|我的推荐/
  );
  assert.equal(POETRY_AI_DISCLOSURE.heading, 'AI 解读');
  assert.equal(
    POETRY_AI_DISCLOSURE.byline,
    '由 OpenAI Codex 基于作品文本生成'
  );
  assert.match(
    POETRY_AI_DISCLOSURE.disclaimer,
    /不代表作者对作品的唯一解释/
  );
  assert.match(
    JSON.stringify(SOLO_JOURNEY_AI_READING),
    /公交站点/
  );
  assert.match(
    JSON.stringify(SOLO_JOURNEY_AI_READING),
    /从“你”到“你们”/
  );
  assert.match(
    POETRY_COPYRIGHT.terms,
    /人工智能模型训练/
  );
});

test('一个人的旅行的样式声明动效和降级能力', () => {
  const css = readFileSync(
    new URL(
      '../../src/styles/soloJourney.css',
      import.meta.url
    ),
    'utf8'
  );
  const modesCss = readFileSync(
    new URL(
      '../../src/styles/soloJourneyModes.css',
      import.meta.url
    ),
    'utf8'
  );

  assert.match(
    css,
    /@keyframes solo-journey-snow-fall/
  );
  assert.match(
    css,
    /@keyframes solo-journey-light-pass/
  );
  assert.match(
    modesCss,
    /prefers-reduced-motion:\s*reduce/
  );
  assert.match(modesCss, /animation:\s*none/);
  assert.match(
    modesCss,
    /prefers-color-scheme:\s*dark/
  );
  assert.match(modesCss, /@media print/);
});
