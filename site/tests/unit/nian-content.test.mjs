import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  NIAN_AI_READING,
  NIAN_INTERPRETATION,
  NIAN_META,
  NIAN_STANZAS,
} from '../../src/content/nian.mjs';
import {
  POETRY_AI_DISCLOSURE,
  POETRY_COPYRIGHT,
} from '../../src/content/poetryShared.mjs';

test('锁定念的标题、双日期和路径', () => {
  assert.equal(NIAN_META.title, '念');
  assert.equal(NIAN_META.author, '郭清枫');
  assert.equal(NIAN_META.path, '/writing/nian/');
  assert.deepEqual(NIAN_META.dates, {
    created: {
      iso: '2015-03-29',
      display: '乙未年二月初十（2015 年 3 月 29 日）',
    },
    published: {
      iso: '2026-07-27',
      display: '丙午年六月十四（2026 年 7 月 27 日）',
    },
  });
  assert.equal('basis' in NIAN_META.dates.created, false);
});

test('锁定念的两节二十四行并以空白布局分节', () => {
  assert.equal(NIAN_STANZAS.length, 2);
  assert.deepEqual(NIAN_STANZAS.map((stanza) => stanza.length), [12, 12]);
  assert.equal(NIAN_STANZAS[0][0], '那记忆中熟悉的容颜');
  assert.equal(NIAN_STANZAS[0].at(-1), '难醉殇者心');
  assert.equal(NIAN_STANZAS[1][0], '不知荧荧之火');
  assert.equal(NIAN_STANZAS[1].at(-1), '那万千尘埃的一颗');
  assert.equal(JSON.stringify(NIAN_STANZAS).includes('。。。'), false);
});

test('锁定念的作品解读和 AI 解读', () => {
  assert.equal(NIAN_INTERPRETATION.sections.length, 3);
  assert.equal(
    NIAN_INTERPRETATION.closing,
    '天地越辽阔，那一颗尘埃越无法放下。'
  );
  assert.doesNotMatch(
    JSON.stringify(NIAN_INTERPRETATION),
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

  const interpretationText = JSON.stringify(NIAN_INTERPRETATION);
  assert.match(interpretationText, /荧火与皓月，写出悬殊中的争辉/);
  assert.match(interpretationText, /不肯熄灭、不愿认输/);
  assert.doesNotMatch(interpretationText, /荧火与皓月，写出不可企及/);

  const aiReadingText = JSON.stringify(NIAN_AI_READING);
  assert.match(aiReadingText, /二、从荧火到皓月：悬殊之中的争辉/);
  assert.match(aiReadingText, /仍不肯放弃、不愿屈服/);
  assert.doesNotMatch(
    aiReadingText,
    /仰望中的距离|明知不可企及的无力/
  );

  const trajectory = NIAN_AI_READING.find(
    (block) => block.type === 'trajectory'
  );
  assert.deepEqual(trajectory?.steps, [
    '记起容颜',
    '目送远去',
    '无法挽留',
    '看见悬殊',
    '不肯屈服',
    '放大天地',
    '拒绝万般珠华',
    '回到唯一的一颗',
  ]);

  assert.match(JSON.stringify(NIAN_AI_READING), /北溟与九天/);
  assert.match(JSON.stringify(NIAN_AI_READING), /回到唯一的一颗/);
  assert.match(POETRY_COPYRIGHT.terms, /未经作者事先书面授权/);
});

test('念的样式声明动画和减少动态回退', () => {
  const css = readFileSync(
    new URL('../../src/styles/nian.css', import.meta.url),
    'utf8'
  );
  const modesCss = readFileSync(
    new URL('../../src/styles/nianModes.css', import.meta.url),
    'utf8'
  );

  assert.match(css, /@keyframes nian-star-drift/);
  assert.match(css, /@keyframes nian-firefly-glow/);
  assert.match(css, /@keyframes nian-water-drift/);
  assert.match(css, /@keyframes nian-creature-breathe/);
  assert.match(modesCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(modesCss, /animation:\s*none/);
  assert.match(modesCss, /prefers-color-scheme:\s*dark/);
  assert.match(modesCss, /@media print/);
});
