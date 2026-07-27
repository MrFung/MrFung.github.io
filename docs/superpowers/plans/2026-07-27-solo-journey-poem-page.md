# 《一个人的旅行》诗作页面实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将郭清枫原创诗作《一个人的旅行》按 A「错站之后」方案制作成《枫花雪月》第五篇作品，完成测试、静态构建、GitHub Pages 根目录同步并推送上线。

**Architecture:** 使用独立内容模块保存标题、双日期、37 行原诗、作品解读和 AI 解读；使用独立 Astro 组件与两份页面样式渲染“雪夜旧站”作品页；复用现有双日期、AI 解读、诗集导航和版权组件。无前缀入口与 12 种语言入口共用同一内容事实源，最后将 `site/dist` 同步到仓库根目录。

**Tech Stack:** Astro 7、ES Modules、原生 HTML/CSS/SVG、Node.js Test Runner、Playwright、GitHub Pages。

## Global Constraints

- 作者署名固定为 `郭清枫`。
- 创作时间固定为 `乙未年二月初十（2015 年 3 月 29 日）`。
- 发布时间固定为 `丙午年六月十四（2026 年 7 月 27 日）`。
- 网页不得出现“依据原始 DOC 创建时间推定”等日期推定说明。
- 原诗必须保持 37 行原文、连续行序、繁体字“殤”和末尾 `……`，不得增删文字或擅自分节。
- 页面顺序固定为“原诗 → 作品解读 → AI 解读 → 诗集导航 → 版权声明”。
- 诗集作品按创作日期从近到远排列；同日作品按原始来源文件中的先后位置保持稳定顺序，最终顺序固定为《雪满楼》→《秋》→《一个人的旅行》→《念》→《难弃》。
- AI 解读必须显示“由 OpenAI Codex 基于作品文本生成”和统一免责声明。
- 版权内容必须复用 `poetryShared.mjs`，并包含禁止未经授权转载、使用和用于 AI 训练的条款。
- 视觉固定采用 A「错站之后」：三月雪、旧公交站牌、远路与偶尔掠过的车灯。
- 装饰只能使用原创 HTML、CSS 和 SVG，不增加图片、字体、动画库、CDN 或其他依赖。
- 所有装饰元素必须 `aria-hidden="true"` 且 `pointer-events: none`。
- `prefers-reduced-motion: reduce` 下雪花和车灯动画必须停止，但静态构图仍可见。
- 浅色、深色、390×844、1440×900 和打印样式均需可读且无横向滚动。
- 不修改原整理稿或 `随笔.doc`。
- 不创建分支或 worktree，直接在现有 `master` 工作。
- 只有源码测试、视觉验收和构建全部通过后，才能同步 `site/dist` 并推送。

---

## 文件结构

### 新建

- `site/src/content/soloJourney.mjs`：作品元数据、37 行原诗、作品解读、AI 解读。
- `site/src/components/SoloJourneyArticle.astro`：语义结构、旧站牌、道路、雪花与车灯装饰。
- `site/src/styles/soloJourney.css`：由 Task 2 建立最小可编译文件，Task 3 完成基础布局、浅色“雾白清晨”、深色阅读区与默认动效。
- `site/src/styles/soloJourneyModes.css`：由 Task 2 建立最小可编译文件，Task 3 完成移动端、深色模式、Reduce Motion 和打印规则。
- `site/src/pages/writing/solo-journey/index.astro`：无前缀兼容入口。
- `site/tests/unit/solo-journey-content.test.mjs`：锁定作品事实和样式能力。
- `site/tests/e2e/solo-journey.spec.ts`：锁定页面内容、路由、动效、响应式和样式隔离。

### 修改

- `site/src/content/poetryCollection.mjs`：按创作日期从近到远编排五篇作品。
- `site/src/components/SnowFullTowerArticle.astro`、`AutumnArticle.astro`、`NianArticle.astro`、`NanQiArticle.astro`：同步新的系列顺序。
- `site/src/components/PoetryCollectionTeaser.astro`：增加新作品入口。
- `site/src/components/LocalizedPage.astro`：识别新路由并注入组件和专属样式。
- `site/src/pages/index.astro`：为无前缀首页诗集入口传入新链接。
- `site/src/pages/writing/index.astro`：为无前缀文章目录传入新链接。
- `site/src/pages/writing/snow-full-tower/index.astro`、`autumn/index.astro`、`nian/index.astro`、`nan-qi/index.astro`：同步无前缀系列导航。
- `site/src/pages/[locale]/[...path].astro`：生成 12 种语言页面。
- `site/src/pages/sitemap.txt.ts`：生成 12 种语言的作品地址。
- `site/src/styles/poetryCollection.css`：增加雪夜旧站作品卡色调。
- `site/src/styles/poetryCollectionModes.css`：增加新卡片移动端和深色适配。
- `site/public/rss.xml`、`site/public/atom.xml`：增加新作品订阅项。
- `site/tests/unit/poetry-content.test.mjs`：锁定诗集五篇顺序。
- `site/tests/e2e/snow-full-tower.spec.ts`、`autumn.spec.ts`、`nian.spec.ts`、`nan-qi.spec.ts`：锁定按创作日期排列的上一篇/下一篇。
- `site/tests/e2e/poetry-collection.spec.ts`：锁定入口、日期、sitemap 和订阅源。
- `README.md`：更新已发布作品、工程目录和视觉说明。
- 仓库根目录构建产物：由 `site/dist` 生成，不手工编辑。

---

### Task 1：建立作品内容事实源

**Files:**
- Create: `site/tests/unit/solo-journey-content.test.mjs`
- Create: `site/src/content/soloJourney.mjs`

**Interfaces:**
- Produces: `SOLO_JOURNEY_META`、`SOLO_JOURNEY_LINES`、`SOLO_JOURNEY_INTERPRETATION`、`SOLO_JOURNEY_AI_READING`。
- Consumes: `site/src/content/poetryShared.mjs` 中的 AI 标识和版权事实。

- [ ] **Step 1：先写失败的内容测试**

创建 `site/tests/unit/solo-journey-content.test.mjs`：

```js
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
  assert.equal(SOLO_JOURNEY_META.path, '/writing/solo-journey/');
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
  assert.equal('basis' in SOLO_JOURNEY_META.dates.created, false);
});

test('锁定一个人的旅行的连续三十七行原诗', () => {
  assert.equal(SOLO_JOURNEY_LINES.length, 37);
  assert.equal(SOLO_JOURNEY_LINES[0], '本以为是无限的温存');
  assert.equal(SOLO_JOURNEY_LINES[1], '可却是一次沉默的殤');
  assert.equal(SOLO_JOURNEY_LINES[27], '公交站点都换了');
  assert.equal(SOLO_JOURNEY_LINES[28], '我坐过了站');
  assert.equal(SOLO_JOURNEY_LINES.at(-1), '……');
  assert.equal(SOLO_JOURNEY_LINES.some(Array.isArray), false);
});

test('锁定作品解读、AI 标识和版权', () => {
  assert.equal(SOLO_JOURNEY_INTERPRETATION.sections.length, 3);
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
  assert.match(JSON.stringify(SOLO_JOURNEY_AI_READING), /公交站点/);
  assert.match(JSON.stringify(SOLO_JOURNEY_AI_READING), /从“你”到“你们”/);
  assert.match(POETRY_COPYRIGHT.terms, /人工智能模型训练/);
});

test('一个人的旅行的样式声明动效和降级能力', () => {
  const css = readFileSync(
    new URL('../../src/styles/soloJourney.css', import.meta.url),
    'utf8'
  );
  const modesCss = readFileSync(
    new URL('../../src/styles/soloJourneyModes.css', import.meta.url),
    'utf8'
  );

  assert.match(css, /@keyframes solo-journey-snow-fall/);
  assert.match(css, /@keyframes solo-journey-light-pass/);
  assert.match(modesCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(modesCss, /animation:\s*none/);
  assert.match(modesCss, /prefers-color-scheme:\s*dark/);
  assert.match(modesCss, /@media print/);
});
```

- [ ] **Step 2：运行测试并确认因模块不存在而失败**

Run:

```bash
cd site
npm run test:unit -- --test-name-pattern='一个人的旅行'
```

Expected: FAIL，错误包含 `Cannot find module .../soloJourney.mjs`。

- [ ] **Step 3：实现内容模块**

创建 `site/src/content/soloJourney.mjs`，元数据和原诗使用以下精确值：

```js
export const SOLO_JOURNEY_META = Object.freeze({
  title: '一个人的旅行',
  author: '郭清枫',
  dates: Object.freeze({
    created: Object.freeze({
      iso: '2015-03-29',
      display: '乙未年二月初十（2015 年 3 月 29 日）',
    }),
    published: Object.freeze({
      iso: '2026-07-27',
      display: '丙午年六月十四（2026 年 7 月 27 日）',
    }),
  }),
  description:
    '郭清枫原创诗作《一个人的旅行》：一次归来，在沉默、错站与苍老身影之间看见无法补回的时间。',
  summary: '熟悉的路还在，通往过去的那一站却已经消失。',
  path: '/writing/solo-journey/',
});

export const SOLO_JOURNEY_LINES = Object.freeze([
  '本以为是无限的温存',
  '可却是一次沉默的殤',
  '应该说不完的话',
  '却无话可说',
  '那三月纷飞的雪',
  '抵不住思绪的飘零',
  '无念也无想',
  '再一次离开我的世界',
  '也许也并不是我的世界了',
  '想象中的样子',
  '让现实打破',
  '尊重仿佛只是一个笑话',
  '没有什么是属于我的',
  '也许是我年少轻狂',
  '无言的沉默',
  '伤了你',
  '又有谁知道',
  '我的心在滴血',
  '不知道是谁伤了谁',
  '有多少重逢的话语',
  '说不出口',
  '我不想让你难过',
  '也不想自己难过',
  '也许我不该回来',
  '可是真的是想你们了',
  '用一个借口回来了',
  '物是人非景不同',
  '公交站点都换了',
  '我坐过了站',
  '仿佛就是一个悲伤的开始',
  '你们苍老的身体',
  '碎了我的心',
  '你们对我的好',
  '我无法偿还',
  '只是那一个遗憾',
  '终身不会散',
  '……',
]);
```

同一文件继续定义：

```js
export const SOLO_JOURNEY_INTERPRETATION = Object.freeze({
  lead:
    '这首诗写一次怀着期待而归的旅程：原本以为会重逢于温存，却在沉默、陌生的街景与苍老的身体之间，意识到人回来了，时间却没有回来。',
  sections: Object.freeze([
    Object.freeze({
      index: '一',
      eyebrow: '重逢',
      title: '应该有说不完的话，最后却只剩沉默',
      body:
        '开篇把期待与现实直接相撞。不是无话可说，而是感情太多、关系太复杂，所有话都堵在重逢的一刻。',
    }),
    Object.freeze({
      index: '二',
      eyebrow: '错站',
      title: '城市换了站点，人与往事也错开了位置',
      body:
        '“公交站点都换了”和“我坐过了站”把抽象的物是人非落进生活细节，也让一次真实的坐过站成为错过时间与关系的隐喻。',
    }),
    Object.freeze({
      index: '三',
      eyebrow: '归来',
      title: '从一个“你”，最终回到苍老的“你们”',
      body:
        '诗的后半从一段关系扩展到亲人、故人和家。看见“你们苍老的身体”，旅途的悲伤也由个人失落转为无法偿还的亏欠。',
    }),
  ]),
  closing: '人确实回来了，却再也回不到离开以前。',
});
```

`SOLO_JOURNEY_AI_READING` 使用 `PoemAiReading` 已支持的 `paragraph`、`heading` 和 `quote` 节点，按设计规格第 8 节逐段录入；节点顺序固定为：

```js
export const SOLO_JOURNEY_AI_READING = Object.freeze([
  Object.freeze({
    type: 'paragraph',
    text:
      '《一个人的旅行》表面写的是一次回来与离开，真正写的是：一个人重新走进旧日的人和地方，却发现关系、城市与时间都已经改变，只能独自承担没有说出口的话和无法偿还的遗憾。',
  }),
  Object.freeze({
    type: 'heading',
    text: '一、沉默：不是无话，而是感情失去了出口',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze(['应该说不完的话', '却无话可说']),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '“说不完”与“无话可说”构成最直接的矛盾。期待中的重逢应该温暖而亲近，真实相见时却只剩沉默。这里的沉默不是冷漠，更像是积压太久的情绪突然找不到合适的语言。',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '“三月纷飞的雪”也延续了这种错位。三月本应转暖，雪却仍在飘；重逢本应带来温存，现实却留下寒意。季节的反常成为关系失温的外在映照。',
  }),
  Object.freeze({
    type: 'heading',
    text: '二、不知道是谁伤了谁：感情里没有简单的归责',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze([
      '无言的沉默',
      '伤了你',
      '又有谁知道',
      '我的心在滴血',
      '不知道是谁伤了谁',
    ]),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '这一段没有把自己放在单纯受伤的位置。沉默可能伤害了对方，自己也同样在承受痛苦。“不知道是谁伤了谁”让诗从控诉转向自省：彼此都可能有委屈，也都可能在无意中成为伤害对方的人。',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '因此，“无念也无想”并不是真正放下，更像是一种保护自己的麻木。越是反复说不想让彼此难过，越说明这段关系仍然重要。',
  }),
  Object.freeze({
    type: 'heading',
    text: '三、公交站点：最具体的生活细节，也是全诗的转折',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze([
      '物是人非景不同',
      '公交站点都换了',
      '我坐过了站',
    ]),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '诗写到这里，前面的抽象伤感突然落到一个极普通的生活场景。站点改变，说明城市仍在生长；“坐过了站”则把错过变成一个身体真正经历的动作。',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '它也可以被读成更深的隐喻：不只是公交坐过了站，人与人的关系、离家的年月、曾经能够回去的位置，也都在不知不觉中错过了。熟悉的路线还在，通往过去的那一站却已经消失。',
  }),
  Object.freeze({
    type: 'heading',
    text: '四、从“你”到“你们”：旅途最终通向亏欠',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze([
      '你们苍老的身体',
      '碎了我的心',
      '你们对我的好',
      '我无法偿还',
    ]),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '这里的称呼由前面的“你”变成“你们”，让诗的范围突然扩大。它不再只指向一段感情，也指向亲人、故人和故乡中那些等待过自己的人。',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '真正让“我”心碎的，不只是他们老了，而是自己终于看见：离开的年月已经留在他们身上，而许多爱来不及偿还。最后的“那一个遗憾”没有被说明，也因此可以容纳所有未说出口的话、未能修补的关系和无法补回的时间。',
  }),
  Object.freeze({ type: 'heading', text: '整体理解' }),
  Object.freeze({
    type: 'paragraph',
    text:
      '题目中的“一个人”，不只说明旅途无人同行，更说明这段旅程里的思念、自责和亏欠只能由自己承担。别人看见的是一次回来与离开，诗中的人经历的却是一次对过去的重新辨认。',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '全诗最核心的意思可以概括为：人确实回来了，却再也回不到离开以前。',
  }),
]);
```

- [ ] **Step 4：运行内容测试**

Run:

```bash
cd site
npm run test:unit -- --test-name-pattern='一个人的旅行'
```

Expected: 内容相关测试通过；样式测试仍因样式文件未创建而失败。

- [ ] **Step 5：暂不提交，继续 Task 2**

内容模块与页面组件强关联，按项目提交节奏在完整诗页通过测试后统一提交。

---

### Task 2：实现页面语义、路由和系列导航

**Files:**
- Create: `site/src/components/SoloJourneyArticle.astro`
- Create: `site/src/pages/writing/solo-journey/index.astro`
- Create: `site/src/styles/soloJourney.css`
- Create: `site/src/styles/soloJourneyModes.css`
- Create: `site/tests/e2e/solo-journey.spec.ts`
- Modify: `site/src/components/NianArticle.astro`
- Modify: `site/src/components/SnowFullTowerArticle.astro`
- Modify: `site/src/components/AutumnArticle.astro`
- Modify: `site/src/components/NanQiArticle.astro`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/writing/snow-full-tower/index.astro`
- Modify: `site/src/pages/writing/autumn/index.astro`
- Modify: `site/src/pages/writing/nian/index.astro`
- Modify: `site/src/pages/writing/nan-qi/index.astro`
- Modify: `site/src/pages/[locale]/[...path].astro`

**Interfaces:**
- Consumes: Task 1 的四个 `SOLO_JOURNEY_*` 导出。
- Produces: `<SoloJourneyArticle collectionHref previous>`、无前缀与 12 种语言路由。

- [ ] **Step 1：先写失败的页面内容与路由测试**

创建 `site/tests/e2e/solo-journey.spec.ts`，包含：

```ts
import { expect, test } from '@playwright/test';

const articlePath = '/writing/solo-journey/';
const locales = [
  'en',
  'zh-Hans',
  'zh-Hant',
  'ja',
  'ko',
  'es',
  'fr',
  'de',
  'pt-BR',
  'it',
  'ru',
  'ar',
];

test.use({ javaScriptEnabled: false });

test('一个人的旅行展示完整原诗、双日期、双解读和版权', async ({
  page,
}) => {
  await page.goto(articlePath);
  await expect(
    page.getByRole('heading', { name: '一个人的旅行', level: 1 })
  ).toBeVisible();
  await expect(
    page.locator(
      'article.solo-journey-poem[lang="zh-Hans"][dir="ltr"]'
    )
  ).toBeVisible();
  await expect(
    page.getByText('创作于：乙未年二月初十（2015 年 3 月 29 日）')
  ).toBeVisible();
  await expect(
    page.getByText('发布于：丙午年六月十四（2026 年 7 月 27 日）')
  ).toBeVisible();
  await expect(
    page.locator('.solo-journey-poem__lines > p')
  ).toHaveCount(37);
  await expect(
    page.locator('.solo-journey-poem__lines > p').nth(1)
  ).toHaveText('可却是一次沉默的殤');
  await expect(
    page.locator('.solo-journey-poem__lines > p').last()
  ).toHaveText('……');
  await expect(
    page.getByRole('heading', { name: '作品解读' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'AI 解读' })
  ).toBeVisible();
  await expect(
    page.getByText('由 OpenAI Codex 基于作品文本生成')
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: '版权声明' })
  ).toBeVisible();
  await expect(page.locator('body')).not.toContainText(
    '依据原始 DOC 创建时间推定'
  );
});

test('一个人的旅行按约定顺序排列页面章节', async ({ page }) => {
  await page.goto(articlePath);
  const sectionOrder = await page
    .locator('article.solo-journey-poem')
    .evaluate((article) => {
      const selectors = [
        '.solo-journey-poem__poem',
        '.solo-journey-poem__interpretation',
        '.poem-ai-reading',
        '.poem-series-nav',
        '.solo-journey-poem__copyright',
      ];
      return selectors.map((selector) =>
        Array.from(article.children).findIndex((element) =>
          element.matches(selector)
        )
      );
    });
  expect(sectionOrder.every((index) => index >= 0)).toBe(true);
  expect(sectionOrder).toEqual(
    [...sectionOrder].sort((left, right) => left - right)
  );
});

for (const locale of locales) {
  test(`${locale} 外壳保留中文原诗与本地化导航`, async ({ page }) => {
    await page.goto(`/${locale}${articlePath}`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(
      page.locator(
        'article.solo-journey-poem[lang="zh-Hans"][dir="ltr"]'
      )
    ).toContainText('公交站点都换了');
    await expect(
      page.locator('.poem-series-nav__collection')
    ).toHaveAttribute(
      'href',
      `/${locale}/writing/feng-hua-xue-yue/`
    );
    await expect(
      page.getByRole('link', { name: '上一篇 · 秋' })
    ).toHaveAttribute('href', `/${locale}/writing/autumn/`);
    await expect(
      page.getByRole('link', { name: '下一篇 · 念' })
    ).toHaveAttribute('href', `/${locale}/writing/nian/`);
  });
}
```

- [ ] **Step 2：运行 E2E 并确认新路由失败**

Run:

```bash
cd site
npx playwright test tests/e2e/solo-journey.spec.ts --project=desktop-chrome
```

Expected: FAIL，新路由返回 404 或找不到主标题。

- [ ] **Step 3：实现作品组件**

`SoloJourneyArticle.astro` 必须：

- 导入 `PoemAiReading`、`PoemDateMeta`、`PoemSeriesNav`、四个内容导出和 `POETRY_COPYRIGHT`。
- 默认 `collectionHref='/writing/feng-hua-xue-yue/'`。
- 默认 `previous={ href: '/writing/nian/', title: '念' }`。
- 创建 12 个雪花节点，类名为 `solo-journey-poem__snowflake--1` 至 `--12`。
- 创建语义顺序与以下骨架一致：

```astro
<article class="solo-journey-poem" lang="zh-Hans" dir="ltr">
  <a
    class="solo-journey-poem__back poem-top-return"
    href={collectionHref}
  >
    返回《枫花雪月》
  </a>
  <header class="solo-journey-poem__hero">
    <div
      class="solo-journey-poem__snow"
      data-solo-journey-snow
      aria-hidden="true"
    >
      {
        snowflakes.map((index) => (
          <span
            class={`solo-journey-poem__snowflake solo-journey-poem__snowflake--${index}`}
          ></span>
        ))
      }
    </div>
    <div
      class="solo-journey-poem__road"
      data-solo-journey-road
      aria-hidden="true"
    ></div>
    <div
      class="solo-journey-poem__vehicle-light"
      data-solo-journey-light
      aria-hidden="true"
    ></div>
    <div
      class="solo-journey-poem__stop"
      data-solo-journey-stop
      aria-hidden="true"
    >
      <span class="solo-journey-poem__stop-sign">旧站</span>
      <span class="solo-journey-poem__route">
        三月 · 雪<br />此站已更名<br />下一站：归途
      </span>
    </div>
    <div class="solo-journey-poem__hero-copy">
      <p class="solo-journey-poem__kicker">郭清枫 · 原创诗作</p>
      <h1>一个人的<br />旅行</h1>
      <PoemDateMeta dates={SOLO_JOURNEY_META.dates} />
      <p class="solo-journey-poem__hero-line">
        站点已经换了，人也坐过了站；真正错过的，却是再也回不去的时间。
      </p>
    </div>
  </header>
  <section
    class="solo-journey-poem__poem"
    aria-labelledby="solo-journey-poem-heading"
  >
    <div class="solo-journey-poem__poem-inner">
      <h2 id="solo-journey-poem-heading">原诗</h2>
      <div class="solo-journey-poem__lines">
        {SOLO_JOURNEY_LINES.map((line) => <p>{line}</p>)}
      </div>
    </div>
  </section>
</article>
```

在原诗后按固定顺序追加作品解读、`<PoemAiReading id="solo-journey-ai-reading" reading={SOLO_JOURNEY_AI_READING} />`、`<PoemSeriesNav collectionHref={collectionHref} previous={previous} next={next} />` 和复用 `POETRY_COPYRIGHT` 的版权区；各区 DOM 顺序由本任务 Step 1 的 `sectionOrder` 测试锁定。

- [ ] **Step 4：创建无前缀入口**

先建立两个最小可编译样式文件，Task 3 将用完整 A 方案替换其内容：

`site/src/styles/soloJourney.css`

```css
.solo-journey-poem {
  color: #e7eeeb;
  background: #091820;
  font-family:
    "Songti SC",
    "STSong",
    "Noto Serif CJK SC",
    serif;
}
```

`site/src/styles/soloJourneyModes.css`

```css
@media print {
  .solo-journey-poem {
    color: #111;
    background: #fff;
  }
}
```

`site/src/pages/writing/solo-journey/index.astro` 使用：

```astro
---
import BaseLayout from '../../../components/BaseLayout.astro';
import SoloJourneyArticle from '../../../components/SoloJourneyArticle.astro';
import { SOLO_JOURNEY_META } from '../../../content/soloJourney.mjs';
import poetryEditorialCss from '../../../styles/poetryEditorial.css?inline';
import poetryEditorialModesCss from '../../../styles/poetryEditorialModes.css?inline';
import soloJourneyCss from '../../../styles/soloJourney.css?inline';
import soloJourneyModesCss from '../../../styles/soloJourneyModes.css?inline';
---

<BaseLayout
  title={`${SOLO_JOURNEY_META.title} - ${SOLO_JOURNEY_META.author}`}
  description={SOLO_JOURNEY_META.description}
  inlineStyles={[
    {
      id: 'solo-journey',
      css: `${soloJourneyCss}\n${soloJourneyModesCss}\n${poetryEditorialCss}\n${poetryEditorialModesCss}`,
    },
  ]}
>
  <SoloJourneyArticle
    collectionHref="/writing/feng-hua-xue-yue/"
    previous={{ href: '/writing/autumn/', title: '秋' }}
    next={{ href: '/writing/nian/', title: '念' }}
  />
</BaseLayout>
```

- [ ] **Step 5：接入本地化路由并重排全部系列导航**

在 `LocalizedPage.astro` 中加入内容、组件和样式导入，定义：

```js
const isSoloJourneyArticle =
  routePath === SOLO_JOURNEY_META.path;
```

将标题、description、`inlineStyles` 和正文分支接入：

```astro
{
  isSoloJourneyArticle && (
    <SoloJourneyArticle
      collectionHref={localizedPath(
        locale,
        '/writing/feng-hua-xue-yue/'
      )}
      previous={{
        href: localizedPath(locale, '/writing/autumn/'),
        title: '秋',
      }}
      next={{
        href: localizedPath(locale, '/writing/nian/'),
        title: '念',
      }}
    />
  )
}
```

系列导航统一调整为：

```astro
<SnowFullTowerArticle
  previous={null}
  next={{ href: localizedPath(locale, '/writing/autumn/'), title: '秋' }}
/>
<AutumnArticle
  previous={{ href: localizedPath(locale, '/writing/snow-full-tower/'), title: '雪满楼' }}
  next={{ href: localizedPath(locale, '/writing/solo-journey/'), title: '一个人的旅行' }}
/>
<NianArticle
  previous={{ href: localizedPath(locale, '/writing/solo-journey/'), title: '一个人的旅行' }}
  next={{ href: localizedPath(locale, '/writing/nan-qi/'), title: '难弃' }}
/>
<NanQiArticle
  previous={{ href: localizedPath(locale, '/writing/nian/'), title: '念' }}
  next={null}
/>
```

`SoloJourneyArticle.astro` 默认 props 固定为：

```js
const {
  collectionHref = '/writing/feng-hua-xue-yue/',
  previous = { href: '/writing/autumn/', title: '秋' },
  next = { href: '/writing/nian/', title: '念' },
} = Astro.props;
```

同步修改四个已有作品组件的默认 props 和四个无前缀页面调用，值与上方本地化导航一致；所有 `PoemSeriesNav` 均接收最终 `previous` 与 `next`。

在 `site/src/pages/[locale]/[...path].astro` 的 `routePaths` 中加入：

```js
'/writing/solo-journey/'
```

- [ ] **Step 6：运行内容和路由测试**

Run:

```bash
cd site
npm run test:unit
npx playwright test tests/e2e/solo-journey.spec.ts --project=desktop-chrome
```

Expected: 内容与语义测试通过；最小样式保证 Astro 可编译，动画与响应式测试将在 Task 3 完成后通过。

---

### Task 3：实现 A「错站之后」视觉、动效和无障碍降级

**Files:**
- Modify: `site/src/styles/soloJourney.css`
- Modify: `site/src/styles/soloJourneyModes.css`
- Modify: `site/tests/e2e/solo-journey.spec.ts`

**Interfaces:**
- Consumes: Task 2 的 `.solo-journey-poem*` 语义类名和三个 `data-solo-journey-*` 装饰标记。
- Produces: 浅色“雾白清晨”、深色“雪夜旧站”、默认动效、Reduce Motion 和打印回退。

- [ ] **Step 1：补充失败的视觉与响应式测试**

追加以下测试：

```ts
test('雪夜旧站装饰具备动画和辅助技术边界', async ({ page }) => {
  await page.goto(articlePath);
  for (const selector of [
    '[data-solo-journey-snow]',
    '[data-solo-journey-road]',
    '[data-solo-journey-light]',
    '[data-solo-journey-stop]',
  ]) {
    await expect(page.locator(selector)).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    await expect(page.locator(selector)).toHaveCSS(
      'pointer-events',
      'none'
    );
  }
  await expect(
    page.locator('.solo-journey-poem__snowflake')
  ).toHaveCount(12);
  await expect(
    page.locator('.solo-journey-poem__snowflake').first()
  ).not.toHaveCSS('animation-name', 'none');
  await expect(
    page.locator('.solo-journey-poem__vehicle-light')
  ).not.toHaveCSS('animation-name', 'none');
});

test('减少动态效果时雪花和车灯静止且构图可见', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(articlePath);
  for (const selector of [
    '.solo-journey-poem__snowflake',
    '.solo-journey-poem__vehicle-light',
  ]) {
    const elements = page.locator(selector);
    const count = await elements.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      await expect(elements.nth(index)).toHaveCSS(
        'animation-name',
        'none'
      );
    }
  }
  await expect(
    page.locator('.solo-journey-poem__stop')
  ).toBeVisible();
});

test('390×844 保持连续单列且没有横向滚动', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(articlePath);
  const layout = await page
    .locator('.solo-journey-poem')
    .evaluate((article) => ({
      hasHorizontalOverflow:
        document.documentElement.scrollWidth > window.innerWidth,
      poemGridColumns: getComputedStyle(
        article.querySelector('.solo-journey-poem__poem-inner')
      ).gridTemplateColumns,
    }));
  expect(layout.hasHorizontalOverflow).toBe(false);
  expect(layout.poemGridColumns.trim().split(/\s+/)).toHaveLength(1);
});

test('专属样式不污染其他路由', async ({ page }) => {
  const styles = () =>
    page.locator('style[data-page-stylesheet="solo-journey"]');
  await page.goto('/de/about/');
  await expect(styles()).toHaveCount(0);
  await page.goto('/de/writing/solo-journey/');
  await expect(styles()).toHaveCount(1);
});
```

- [ ] **Step 2：运行视觉测试并确认因样式缺失而失败**

Run:

```bash
cd site
npx playwright test tests/e2e/solo-journey.spec.ts --project=desktop-chrome
```

Expected: FAIL，动画名为 `none`、移动端布局或样式注入不满足断言。

- [ ] **Step 3：实现基础视觉和动效**

`soloJourney.css` 使用以下核心变量和动画：

```css
.solo-journey-poem {
  --solo-ink: #20343d;
  --solo-night: #10212a;
  --solo-deep: #091820;
  --solo-mist: #e6e8e3;
  --solo-snow: #edf2ef;
  --solo-signal: #b78b58;
  --poem-top-return-color: #20343d;
  color: #e7eeeb;
  background: var(--solo-deep);
  font-family:
    "Songti SC",
    "STSong",
    "Noto Serif CJK SC",
    serif;
  overflow: hidden;
}

.solo-journey-poem__hero {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: center;
  min-height: min(820px, calc(100svh - 68px));
  padding: clamp(8rem, 14vw, 11rem) max(6vw, 1.5rem) 6rem;
  overflow: hidden;
  background:
    linear-gradient(
      90deg,
      rgba(238, 243, 239, 0.93) 0 43%,
      rgba(187, 202, 204, 0.48) 72%,
      rgba(118, 141, 148, 0.66)
    ),
    linear-gradient(155deg, #edf0eb, #aabdc0 56%, #708b94);
}

.solo-journey-poem__snowflake {
  position: absolute;
  top: -8%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--solo-snow);
  animation: solo-journey-snow-fall 16s linear infinite;
}

.solo-journey-poem__vehicle-light {
  position: absolute;
  right: -14%;
  bottom: 23%;
  width: 28%;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(244, 206, 143, 0.72),
    transparent
  );
  filter: blur(2px);
  animation: solo-journey-light-pass 18s ease-in-out infinite;
  pointer-events: none;
}

@keyframes solo-journey-snow-fall {
  to {
    transform: translate3d(-70px, 112vh, 0);
    opacity: 0.2;
  }
}

@keyframes solo-journey-light-pass {
  0%,
  72%,
  100% {
    transform: translateX(0);
    opacity: 0;
  }

  82% {
    transform: translateX(-128vw);
    opacity: 0.72;
  }
}
```

其余选择器采用以下明确布局：

- `.solo-journey-poem__stop` 位于首屏右侧，站杆、圆形“旧站”牌和路线牌全部由 CSS 盒模型构成。
- `.solo-journey-poem__road` 从首屏右下延伸到远处，使用两个线性渐变表现道路和车道线。
- `.solo-journey-poem__hero-copy` 宽度不超过 1120px，位于装饰上层。
- `h1` 使用 `clamp(4.2rem, 11vw, 8.8rem)`，保持两行标题。
- `.solo-journey-poem__poem-inner` 桌面为 `minmax(150px, .45fr) minmax(300px, 1fr)` 两列，左列仅为“原诗”标签，37 行正文始终是单列。
- `.solo-journey-poem__lines` 使用 `line-height: 2.08`，每行 `margin: 0`，不对任何 `nth-child` 增加段间距。
- 作品解读复用三列编辑布局；AI 解读、系列导航和版权区使用深蓝黑背景。

- [ ] **Step 4：实现模式文件**

`soloJourneyModes.css` 必须包含：

```css
@media (max-width: 760px) {
  .solo-journey-poem__hero {
    min-height: 720px;
    padding: 8rem 1.5rem 5rem;
  }

  .solo-journey-poem__stop {
    right: -4.5rem;
    opacity: 0.46;
  }

  .solo-journey-poem__poem-inner,
  .solo-journey-poem__interpretation header,
  .solo-journey-poem__interpretation-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-color-scheme: dark) {
  .solo-journey-poem {
    --poem-top-return-color: rgba(231, 238, 235, 0.86);
    --poem-top-return-shadow: 0 1px 12px rgba(0, 0, 0, 0.42);
  }

  .solo-journey-poem__hero {
    background:
      linear-gradient(
        90deg,
        rgba(5, 14, 20, 0.94) 0 43%,
        rgba(12, 26, 34, 0.42) 72%,
        rgba(7, 17, 24, 0.7)
      ),
      linear-gradient(155deg, #526976, #293f4a 48%, #111e26);
  }

  .solo-journey-poem__hero-copy {
    color: #edf0ef;
  }
}

@media (prefers-reduced-motion: reduce) {
  .solo-journey-poem__snowflake,
  .solo-journey-poem__vehicle-light {
    animation: none;
  }

  .solo-journey-poem__snowflake {
    opacity: 0.55;
  }

  .solo-journey-poem__vehicle-light {
    opacity: 0.18;
  }
}

@media print {
  .mf-static-page:has(> .solo-journey-poem) > .site-nav,
  .solo-journey-poem ~ .site-footer,
  .solo-journey-poem__back,
  .solo-journey-poem__snow,
  .solo-journey-poem__road,
  .solo-journey-poem__vehicle-light,
  .solo-journey-poem__stop {
    display: none;
  }

  .solo-journey-poem,
  .solo-journey-poem__hero,
  .solo-journey-poem__poem,
  .solo-journey-poem__interpretation,
  .solo-journey-poem .poem-ai-reading,
  .solo-journey-poem .poem-series-nav,
  .solo-journey-poem__copyright {
    color: #111;
    background: #fff;
  }
}
```

- [ ] **Step 5：运行单页完整测试**

Run:

```bash
cd site
npm run test:unit
npx playwright test tests/e2e/solo-journey.spec.ts
```

Expected: 单元测试全通过；《一个人的旅行》桌面与移动 E2E 全通过。

- [ ] **Step 6：提交完整诗页**

```bash
git add \
  site/src/content/soloJourney.mjs \
  site/src/components/SoloJourneyArticle.astro \
  site/src/styles/soloJourney.css \
  site/src/styles/soloJourneyModes.css \
  site/src/pages/writing/solo-journey/index.astro \
  site/src/pages/writing/snow-full-tower/index.astro \
  site/src/pages/writing/autumn/index.astro \
  site/src/pages/writing/nian/index.astro \
  site/src/pages/writing/nan-qi/index.astro \
  site/src/components/SnowFullTowerArticle.astro \
  site/src/components/AutumnArticle.astro \
  site/src/components/NianArticle.astro \
  site/src/components/NanQiArticle.astro \
  site/src/components/LocalizedPage.astro \
  'site/src/pages/[locale]/[...path].astro' \
  site/tests/unit/solo-journey-content.test.mjs \
  site/tests/e2e/solo-journey.spec.ts
git commit -m "制作一个人的旅行诗作页面"
```

---

### Task 4：接入诗集入口、订阅和发现页面

**Files:**
- Modify: `site/src/content/poetryCollection.mjs`
- Modify: `site/src/components/PoetryCollectionTeaser.astro`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/index.astro`
- Modify: `site/src/pages/writing/index.astro`
- Modify: `site/src/pages/sitemap.txt.ts`
- Modify: `site/src/styles/poetryCollection.css`
- Modify: `site/src/styles/poetryCollectionModes.css`
- Modify: `site/public/rss.xml`
- Modify: `site/public/atom.xml`
- Modify: `site/tests/unit/poetry-content.test.mjs`
- Modify: `site/tests/e2e/nian.spec.ts`
- Modify: `site/tests/e2e/poetry-collection.spec.ts`
- Modify: `README.md`

**Interfaces:**
- Consumes: `SOLO_JOURNEY_META` 与 `/writing/solo-journey/`。
- Produces: 诗集第五篇、首页/目录入口、12 种 sitemap 地址、RSS/Atom 订阅项。

- [ ] **Step 1：先更新失败的诗集与发现测试**

把 `poetry-content.test.mjs` 的诗集顺序改为：

```js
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
assert.equal(
  POETRY_COLLECTION_ENTRIES[2].meta,
  SOLO_JOURNEY_META
);
assert.equal(
  POETRY_COLLECTION_ENTRIES[2].tone,
  'snow-stop'
);
```

在 `poetry-collection.spec.ts` 的 `teaserWorks` 增加：

```ts
{
  name: '一个人的旅行',
  path: '/writing/solo-journey/',
}
```

并增加：

```ts
const soloJourney = page.locator(
  '.poetry-collection__work--snow-stop'
);
await expect(soloJourney).toContainText(
  '乙未年二月初十（2015 年 3 月 29 日）'
);
await expect(soloJourney).toContainText(
  '丙午年六月十四（2026 年 7 月 27 日）'
);
await expect(soloJourney).not.toContainText(
  '依据原始 DOC 创建时间推定'
);
```

把 sitemap 测试的路径数组加入 `/writing/solo-journey/`，并把订阅源测试改名为“订阅源以一个人的旅行为最新诗作”，断言该路径位于 `/zh-Hans/writing/nian/` 之前。

四篇既有作品的 12 种语言导航断言统一改为：

```ts
// 雪满楼：下一篇 · 秋
// 秋：上一篇 · 雪满楼；下一篇 · 一个人的旅行
// 念：上一篇 · 一个人的旅行；下一篇 · 难弃
// 难弃：上一篇 · 念；不存在下一篇链接
```

- [ ] **Step 2：运行测试并确认入口、sitemap 和 feed 失败**

Run:

```bash
cd site
npm run test:unit
npx playwright test \
  tests/e2e/nian.spec.ts \
  tests/e2e/poetry-collection.spec.ts \
  --project=desktop-chrome
```

Expected: FAIL，诗集仍为四篇，入口、sitemap 与 feed 未包含新作品。

- [ ] **Step 3：把作品加入诗集数据和入口组件**

在 `poetryCollection.mjs` 导入 `SOLO_JOURNEY_META` 并追加：

```js
Object.freeze({
  slug: 'solo-journey',
  meta: SOLO_JOURNEY_META,
  featured: false,
  role: '诗作',
  tone: 'snow-stop',
}),
```

`PoetryCollectionTeaser.astro` 增加 `soloJourneyHref` prop，并在其他作品区加入：

```astro
<a aria-label="一个人的旅行" href={soloJourneyHref}>
  <span>已发布作品</span>
  <strong>一个人的旅行</strong>
</a>
```

`LocalizedPage.astro` 中的所有 `PoetryCollectionTeaser` 调用传入：

```astro
soloJourneyHref={localizedPath(
  locale,
  '/writing/solo-journey/'
)}
```

无前缀 `site/src/pages/index.astro` 和
`site/src/pages/writing/index.astro` 均传入：

```astro
soloJourneyHref="/writing/solo-journey/"
```

将 teaser 其他作品网格由固定三列改为响应式：

```css
grid-template-columns: repeat(
  auto-fit,
  minmax(min(150px, 100%), 1fr)
);
```

在 `poetryCollection.css` 增加 `.poetry-collection__work--snow-stop` 的雪夜蓝灰渐变；在 `poetryCollectionModes.css` 为深色与移动端设置与其他作品卡一致的高度、文字对比和单列回退。

- [ ] **Step 4：更新 sitemap、RSS 和 Atom**

在 `site/src/pages/sitemap.txt.ts` 的 `routePaths` 中加入：

```js
'/writing/solo-journey/'
```

RSS 在《念》之前加入：

```xml
<item>
  <title><![CDATA[一个人的旅行]]></title>
  <author>MrFung1231@icloud.com (郭清枫)</author>
  <description><![CDATA[熟悉的路还在，通往过去的那一站却已经消失。© 郭清枫。保留所有权利。未经授权不得转载或使用。]]></description>
  <link>https://www.mrfung.cn/zh-Hans/writing/solo-journey/</link>
  <guid isPermaLink="true">https://www.mrfung.cn/zh-Hans/writing/solo-journey/</guid>
  <pubDate>Mon, 27 Jul 2026 00:00:00 +0800</pubDate>
</item>
```

Atom 在《念》之前加入：

```xml
<entry>
  <title>一个人的旅行</title>
  <link href="https://www.mrfung.cn/zh-Hans/writing/solo-journey/"/>
  <id>https://www.mrfung.cn/zh-Hans/writing/solo-journey/</id>
  <updated>2026-07-27T00:00:00+08:00</updated>
  <author>
    <name>郭清枫</name>
    <email>MrFung1231@icloud.com</email>
  </author>
  <rights>© 郭清枫。保留所有权利。未经授权不得转载或使用。</rights>
  <summary>熟悉的路还在，通往过去的那一站却已经消失。</summary>
</entry>
```

频道和 feed 顶层日期保持 2026-07-27；同日作品使用相同正式时间戳，并通过条目顺序将本次新发布作品排在《念》之前。

- [ ] **Step 5：更新 README**

将已发布作品改为五篇；目录列表加入 `soloJourney.mjs`、`SoloJourneyArticle.astro`、`soloJourney.css`、`soloJourneyModes.css`；视觉说明加入“《一个人的旅行》采用含三月雪和远处车灯动画的‘错站之后’视觉”；日期与版权规则保持不变。

- [ ] **Step 6：运行入口和回归测试**

Run:

```bash
cd site
npm run test:unit
npx playwright test \
  tests/e2e/nian.spec.ts \
  tests/e2e/poetry-collection.spec.ts \
  tests/e2e/solo-journey.spec.ts
```

Expected: 单元测试、桌面与移动 E2E 全通过。

- [ ] **Step 7：提交诗集和发现入口**

```bash
git add \
  README.md \
  site/src/content/poetryCollection.mjs \
  site/src/components/PoetryCollectionTeaser.astro \
  site/src/components/LocalizedPage.astro \
  site/src/pages/index.astro \
  site/src/pages/writing/index.astro \
  site/src/pages/sitemap.txt.ts \
  site/src/styles/poetryCollection.css \
  site/src/styles/poetryCollectionModes.css \
  site/public/rss.xml \
  site/public/atom.xml \
  site/tests/unit/poetry-content.test.mjs \
  site/tests/e2e/nian.spec.ts \
  site/tests/e2e/poetry-collection.spec.ts
git commit -m "将一个人的旅行加入枫花雪月诗集"
```

---

### Task 5：完成全量验证和视觉验收

**Files:**
- Verify: `site/src/**`
- Verify: `site/tests/**`
- Generate: `site/dist/**`

**Interfaces:**
- Consumes: Task 1–4 的完整源码和测试。
- Produces: 可以同步发布的 `site/dist`。

- [ ] **Step 1：运行格式和差异检查**

Run:

```bash
git diff --check
git status --short
```

Expected: `git diff --check` 无输出；状态只包含本任务已知文件。

- [ ] **Step 2：运行完整单元测试**

Run:

```bash
cd site
npm run test:unit
```

Expected: 全部单元测试通过。

- [ ] **Step 3：运行完整 E2E**

Run:

```bash
cd site
npm run test:e2e
```

Expected: desktop-chrome 与 mobile-chrome 全部通过，无失败和重试后失败。

- [ ] **Step 4：运行生产构建**

Run:

```bash
cd site
npm run build
```

Expected: Astro 构建成功，生成：

```text
site/dist/writing/solo-journey/index.html
site/dist/zh-Hans/writing/solo-journey/index.html
site/dist/en/writing/solo-journey/index.html
site/dist/ar/writing/solo-journey/index.html
site/dist/rss.xml
site/dist/atom.xml
site/dist/sitemap.txt
```

- [ ] **Step 5：验证构建内容和数量**

Run:

```bash
test -f site/dist/writing/solo-journey/index.html
test -f site/dist/zh-Hans/writing/solo-journey/index.html
rg -n "一个人的旅行|公交站点都换了|不得用于人工智能模型训练" \
  site/dist/writing/solo-journey/index.html \
  site/dist/zh-Hans/writing/solo-journey/index.html
rg -n "solo-journey" \
  site/dist/sitemap.txt \
  site/dist/rss.xml \
  site/dist/atom.xml
find site/dist -type f | wc -l
```

Expected: 两个页面包含标题、原诗和完整版权；三个发现文件包含新路径；文件总数比《念》发布后的 388 个至少增加 13 个本地化/兼容页面。

- [ ] **Step 6：视觉复核**

使用本地预览检查：

- 1440×900 浅色；
- 1440×900 深色；
- 390×844 浅色；
- 390×844 深色；
- 390×844 Reduce Motion。

逐项确认：

- 标题两行但不截断；
- 双日期完整可读；
- 站牌不遮挡标题或日期；
- 37 行原诗连续单列；
- 作品解读、AI 解读和版权没有重叠或横向滚动；
- 默认雪花与车灯缓慢运动；
- Reduce Motion 下装饰静止；
- 浅色和深色正文均达到可读对比。

- [ ] **Step 7：确认没有调试残留**

Run:

```bash
rg -n "console\\.(log|debug)|debugger" \
  site/src/content/soloJourney.mjs \
  site/src/components/SoloJourneyArticle.astro \
  site/src/styles/soloJourney.css \
  site/src/styles/soloJourneyModes.css \
  site/tests/unit/solo-journey-content.test.mjs \
  site/tests/e2e/solo-journey.spec.ts
```

Expected: 无输出。

---

### Task 6：同步静态产物并发布

**Files:**
- Modify: 仓库根目录由 `site/dist` 生成的 HTML、CSS、XML、sitemap 和静态资源。

**Interfaces:**
- Consumes: Task 5 验证通过的 `site/dist`。
- Produces: 与源码一致的 GitHub Pages 根目录和线上页面。

- [ ] **Step 1：同步构建产物**

在仓库根目录运行：

```bash
rsync -a site/dist/ ./
```

Expected: 只覆盖或新增 GitHub Pages 产物，不删除 `.git`、`docs`、`site`、README 或用户文件。

- [ ] **Step 2：核对同步结果**

Run:

```bash
test -f writing/solo-journey/index.html
test -f zh-Hans/writing/solo-journey/index.html
rg -n "solo-journey" sitemap.txt rss.xml atom.xml
git diff --check
git status --short
```

Expected:

- 根目录出现无前缀和 12 种语言作品页；
- 首页、文章目录、诗集入口与五篇作品的系列导航均按创作日期更新；
- 根目录 feed 与 sitemap 包含新作品；
- `git diff --check` 无输出；
- 没有删除源码、设计规格、历史页面或用户文件。

- [ ] **Step 3：提交发布产物**

先用 `git diff --shortstat` 检查单次改动量；如果生成文件使 insertions + deletions 超过 2000，先提交源码与测试，再单独提交构建产物。构建产物提交：

```bash
git add \
  404.html \
  index.html \
  about \
  apps \
  billloopr \
  rosterslate \
  writing \
  en \
  zh-Hans \
  zh-Hant \
  ja \
  ko \
  es \
  fr \
  de \
  pt-BR \
  it \
  ru \
  ar \
  assets \
  _astro \
  atom.xml \
  rss.xml \
  sitemap.txt \
  .nojekyll
git commit -m "发布一个人的旅行诗作页面"
```

- [ ] **Step 4：推送 master**

Run:

```bash
git push origin master
```

Expected: `master -> master` 推送成功。

- [ ] **Step 5：验证线上页面**

Run:

```bash
curl -sS -L \
  https://www.mrfung.cn/zh-Hans/writing/solo-journey/ \
  | rg "一个人的旅行|公交站点都换了|版权声明"
curl -sS -L \
  https://www.mrfung.cn/zh-Hans/writing/feng-hua-xue-yue/ \
  | rg "一个人的旅行"
```

Expected: 作品页返回标题、原诗和版权；诗集入口返回新作品名称。

- [ ] **Step 6：确认最终仓库状态**

Run:

```bash
git status --short --branch
git log -5 --oneline --decorate
```

Expected: `master...origin/master`，工作区干净，最新提交包含《一个人的旅行》的源码、入口和发布产物。

---

## 计划自检

- 规格第 3 节的标题、署名、双日期和 37 行原文由 Task 1 锁定。
- 规格第 4 节的路由、页面顺序和系列导航由 Task 2 锁定。
- 规格第 5–6 节的 A 方案、明暗模式、动效和降级由 Task 3 锁定。
- 规格第 7–8 节的作品解读和 AI 解读由 Task 1–2 锁定。
- 规格第 9 节的工程边界由文件结构和 Task 1–4 锁定。
- 规格第 10–11 节的内容、页面、视觉、构建和线上验收由 Task 5–6 锁定。
- 原整理稿和 `随笔.doc` 不在任何写入、暂存或提交命令中。
- 计划没有引入第三方依赖、图片、Figma、分支或 worktree。
