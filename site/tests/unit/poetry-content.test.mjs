import assert from 'node:assert/strict';
import test from 'node:test';

import {
  AUTUMN_AI_READING,
  AUTUMN_INTERPRETATION,
  AUTUMN_META,
  AUTUMN_STANZAS,
} from '../../src/content/autumn.mjs';
import {
  POETRY_COLLECTION_ENTRIES,
  POETRY_COLLECTION_META,
} from '../../src/content/poetryCollection.mjs';
import { NIAN_META } from '../../src/content/nian.mjs';
import { SOLO_JOURNEY_META } from '../../src/content/soloJourney.mjs';
import {
  POETRY_AI_DISCLOSURE,
  POETRY_COPYRIGHT,
} from '../../src/content/poetryShared.mjs';

test('锁定秋的原诗、双日期和网页题记边界', () => {
  assert.equal(AUTUMN_META.title, '秋');
  assert.equal(AUTUMN_META.author, '郭清枫');
  assert.equal(AUTUMN_META.path, '/writing/autumn/');
  assert.deepEqual(AUTUMN_META.dates, {
    created: {
      iso: '2015-12-17',
      display: '乙未年十一月初七（2015 年 12 月 17 日）',
    },
    published: {
      iso: '2026-07-26',
      display: '丙午年六月十三（2026 年 7 月 26 日）',
    },
  });
  assert.equal(AUTUMN_STANZAS.flat()[0], '风轻轻吹过');
  assert.equal(AUTUMN_STANZAS.flat().at(-1), '踏上归途');
  assert.equal(
    AUTUMN_STANZAS.flat().includes('自古多悲秋，时光易逝，往事如烟'),
    false
  );
});

test('锁定作品解读、AI 标识和版权', () => {
  assert.equal(AUTUMN_INTERPRETATION.sections.length, 3);
  assert.equal(
    AUTUMN_INTERPRETATION.closing,
    '秋真正写的不是落叶，而是回头时才发现，许多事情已经晚了。'
  );
  assert.equal(POETRY_AI_DISCLOSURE.heading, 'AI 解读');
  assert.equal(
    POETRY_AI_DISCLOSURE.byline,
    '由 OpenAI Codex 基于作品文本生成'
  );
  assert.match(POETRY_AI_DISCLOSURE.disclaimer, /不代表作者对作品的唯一解释/);
  assert.match(JSON.stringify(AUTUMN_AI_READING), /终究是晚了/);
  assert.match(POETRY_COPYRIGHT.terms, /未经作者事先书面授权/);
});

test('枫花雪月固定雪满楼为卷首代表作', () => {
  assert.equal(POETRY_COLLECTION_META.title, '枫花雪月');
  assert.equal(POETRY_COLLECTION_META.path, '/writing/feng-hua-xue-yue/');
  assert.deepEqual(
    POETRY_COLLECTION_ENTRIES.map(({ slug }) => slug),
    [
      'snow-full-tower',
      'autumn',
      'solo-journey',
      'nian',
      'nan-qi',
    ]
  );
  assert.equal(POETRY_COLLECTION_ENTRIES[0].featured, true);
  assert.equal(POETRY_COLLECTION_ENTRIES[0].role, '卷首代表作');
  assert.equal(
    POETRY_COLLECTION_ENTRIES[2].meta,
    SOLO_JOURNEY_META
  );
  assert.equal(
    POETRY_COLLECTION_ENTRIES[2].tone,
    'snow-stop'
  );
  assert.equal(POETRY_COLLECTION_ENTRIES[3].meta, NIAN_META);
  assert.equal(POETRY_COLLECTION_ENTRIES[3].tone, 'moon-night');
});
