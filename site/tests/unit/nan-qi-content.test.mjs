import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import {
  NAN_QI_COPYRIGHT,
  NAN_QI_AI_READING,
  NAN_QI_INTERPRETATION,
  NAN_QI_META,
  NAN_QI_STANZAS,
} from '../../src/content/nanQi.mjs';

const expectedLines = [
  '几十载人生',
  '许多错过',
  '似是顺其自然',
  '有时又努力改变',
  '百年逝去',
  '人早已不在',
  '既然心有不甘',
  '又有什么而不敢为',
  '付之一笑不如放手一搏',
  '心早已麻木',
  '人已然颓废',
  '不知是否留有遗憾',
  '而又该不该去弥补',
  '红颜为水',
  '无色无形',
  '让人无法捉摸',
  '而又挥之不去',
  '不知道多少度',
  '才能使水温暖',
  '只是在冰凉的水中瑟瑟发抖',
  '不愿离去',
  '冬天已来',
  '奈何水已成冰',
  '纵然冷透了彻骨',
  '却从未放弃',
];
const stylesheetUrl = new URL(
  '../../src/styles/nanQi.css',
  import.meta.url
);
const modesStylesheetUrl = new URL(
  '../../src/styles/nanQiModes.css',
  import.meta.url
);

test('锁定难弃题名、完整日期和原诗', () => {
  assert.equal(NAN_QI_META.title, '难弃');
  assert.equal(NAN_QI_META.author, '郭清枫');
  assert.equal(NAN_QI_META.createdAt, '2013-12-13');
  assert.equal(
    NAN_QI_META.createdAtDisplay,
    '二〇一三年十二月十三日'
  );
  assert.equal(
    NAN_QI_META.dateBasis,
    '依据原始 DOC 创建时间推定'
  );
  assert.equal(NAN_QI_META.path, '/writing/nan-qi/');
  assert.deepEqual(NAN_QI_META.dates, {
    created: {
      iso: '2013-12-13',
      display: '癸巳年十一月十一（2013 年 12 月 13 日）',
      basis: '依据原始 DOC 创建时间推定',
    },
    published: {
      iso: '2026-07-25',
      display: '丙午年六月十二（2026 年 7 月 25 日）',
    },
  });
  assert.deepEqual(
    NAN_QI_STANZAS.flat(),
    expectedLines
  );
});

test('AI 解读锁定难弃题名说明', () => {
  const copy = JSON.stringify(NAN_QI_AI_READING);

  assert.match(copy, /题目叫《难弃》，因为全诗不断在写“想要放下却无法放下”/);
  assert.doesNotMatch(copy, /题目叫《几十载人生》/);
});

test('作品解读保持中性且结构完整', () => {
  const copy = JSON.stringify(
    NAN_QI_INTERPRETATION
  );

  assert.doesNotMatch(
    copy,
    /我的理解|我认为|在我看来|我的推荐/
  );
  assert.equal(
    NAN_QI_INTERPRETATION.sections.length,
    3
  );
  assert.equal(
    NAN_QI_INTERPRETATION.closing,
    '难弃的不是一段已经结冰的往事，而是其中仍未熄灭的不甘与希望。'
  );
});

test('版权信息锁定作者权利和授权方式', () => {
  assert.equal(
    NAN_QI_COPYRIGHT.notice,
    '© 郭清枫。保留所有权利。'
  );
  assert.match(
    NAN_QI_COPYRIGHT.terms,
    /未经作者事先书面授权/
  );
  assert.match(
    NAN_QI_COPYRIGHT.terms,
    /人工智能模型训练、语料库或数据集/
  );
  assert.equal(
    NAN_QI_COPYRIGHT.email,
    'MrFung1231@icloud.com'
  );
});

test('寒水成冰样式包含动效与静态回退', async () => {
  const stylesheets = await Promise.all([
    readFile(stylesheetUrl, 'utf8'),
    readFile(modesStylesheetUrl, 'utf8'),
  ]);
  const css = stylesheets.join('\n');

  assert.match(css, /@keyframes nan-qi-water-drift/);
  assert.match(
    css,
    /prefers-reduced-motion:\s*reduce/
  );
  assert.match(
    css,
    /\.nan-qi__ice\s*\{[\s\S]*animation:\s*none/
  );
  assert.match(
    css,
    /\.nan-qi__section-label\s*\{[^}]*color:\s*inherit/
  );
  assert.match(css, /@media print/);
  assert.doesNotMatch(css, /https?:\/\//);
  assert.doesNotMatch(css, /data-scheme/);
});
