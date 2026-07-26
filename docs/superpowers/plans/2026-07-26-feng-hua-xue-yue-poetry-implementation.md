# 《枫花雪月》诗集与《秋》发布 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 发布《枫花雪月》诗集入口和《秋》，为《雪满楼》《难弃》《秋》加入双日期、AI 解读、诗集导航与完整版权保护。

**Architecture:** 以独立内容模块保存诗文、日期、解读和诗集编排，以三个共享 Astro 组件渲染双日期、AI 长文和诗集导航；《秋》与诗集入口各自使用独立页面组件和作用域 CSS。继续沿用现有 `BaseLayout`、`LocalizedPage`、12 个语言外壳、静态 sitemap/RSS/Atom 和构建产物同步机制。

**Tech Stack:** Astro 7、ES Modules、原生 HTML/CSS/SVG、Node.js Test Runner、Playwright、GitHub Pages

## Global Constraints

- 设计事实源固定为 `docs/superpowers/specs/2026-07-26-feng-hua-xue-yue-poetry-design.md`。
- 诗集名称固定为《枫花雪月》，作者署名固定为郭清枫。
- 《雪满楼》固定为“卷首代表作”，公开页面不使用“巅峰之作”文案。
- 《雪满楼》《难弃》现有“作品解读”的文字、标题、顺序和结语逐字保持不变。
- 《秋》网页不显示题记“自古多悲秋，时光易逝，往事如烟”，原整理稿不修改。
- 三首诗均按“原诗 → 作品解读 → AI 解读 → 诗集导航 → 版权声明”呈现。
- AI 区固定显示“AI 解读”“由 OpenAI Codex 基于作品文本生成”和文学阅读参考说明。
- 所有语言地址均保留同一份简体中文诗歌、解读和版权内容，不制作译文。
- 创作时间与发布日期必须分开，并以“农历干支日期（公历日期）”显示。
- 页面必须支持移动端、键盘操作、`prefers-reduced-motion` 和打印回退。
- 不引入第三方依赖、远程图片、Figma 资源或运行时农历换算。
- 暂不新增全站一级“诗集”导航。
- 用户已明确不创建分支；在当前 `master` 上按任务提交。
- 构建产物只在全部源码测试和视觉验收通过后从 `site/dist` 同步到仓库根目录。
- 推送线上前必须先让作者检查本地最终页面。

---

## File Structure

### 新增文件

- `site/src/content/poetryShared.mjs`：AI 标识、共享版权、长文 block 类型约定。
- `site/src/content/autumn.mjs`：《秋》的元数据、双日期、原诗、作品解读和 AI 解读。
- `site/src/content/poetryCollection.mjs`：《枫花雪月》元数据和固定作品编排。
- `site/src/components/PoemDateMeta.astro`：创作时间与发布日期两行语义化展示。
- `site/src/components/PoemAiReading.astro`：通用 AI 长文 block 渲染器。
- `site/src/components/PoemSeriesNav.astro`：返回诗集、上一篇和下一篇。
- `site/src/components/PoetryCollectionTeaser.astro`：首页与文章页共用的诗集专题入口。
- `site/src/components/AutumnArticle.astro`：《秋》完整作品页。
- `site/src/components/PoetryCollectionArticle.astro`：“四象长卷”诗集入口页。
- `site/src/styles/poetryEditorial.css`：双日期、AI 长文和诗集导航共享样式。
- `site/src/styles/poetryEditorialModes.css`：共享移动端、减少动态和打印规则。
- `site/src/styles/autumn.css`：《秋》桌面视觉和大雁、落叶动画。
- `site/src/styles/autumnModes.css`：《秋》移动端、减少动态和打印规则。
- `site/src/styles/poetryCollection.css`：诗集“四象长卷”桌面样式。
- `site/src/styles/poetryCollectionModes.css`：诗集移动端、深色和打印规则。
- `site/src/pages/writing/autumn/index.astro`：《秋》无前缀兼容入口。
- `site/src/pages/writing/feng-hua-xue-yue/index.astro`：诗集无前缀兼容入口。
- `site/tests/unit/poetry-content.test.mjs`：共享内容、日期、原诗、AI 和诗集编排契约。
- `site/tests/e2e/autumn.spec.ts`：《秋》内容、动画、响应式和本地化。
- `site/tests/e2e/poetry-collection.spec.ts`：诗集入口、专题入口和作品导航。

### 修改文件

- `site/src/content/snowFullTower.mjs`：增加双日期和完整 AI 解读。
- `site/src/content/nanQi.mjs`：增加双日期和完整 AI 解读。
- `site/src/components/SnowFullTowerArticle.astro`：接入双日期、AI 解读和诗集导航。
- `site/src/components/NanQiArticle.astro`：接入双日期、AI 解读和诗集导航。
- `site/src/pages/writing/snow-full-tower/index.astro`：注入共享编辑样式和导航链接。
- `site/src/pages/writing/nan-qi/index.astro`：注入共享编辑样式和导航链接。
- `site/src/components/LocalizedPage.astro`：接入新路由、样式、诗集专题和本地化链接。
- `site/src/pages/[locale]/[...path].astro`：生成诗集与《秋》的 12 个语言地址。
- `site/src/pages/index.astro`：以诗集专题替换零散诗歌入口。
- `site/src/pages/writing/index.astro`：在文章页顶部加入诗集专区。
- `site/src/pages/sitemap.txt.ts`：收录诗集和《秋》。
- `site/public/rss.xml`：收录诗集专题和《秋》，更新发布时间。
- `site/public/atom.xml`：收录诗集专题和《秋》，更新发布时间。
- `site/tests/unit/snow-full-tower-content.test.mjs`：锁定双日期和 AI 全文。
- `site/tests/unit/nan-qi-content.test.mjs`：锁定双日期和 AI 全文。
- `site/tests/e2e/snow-full-tower.spec.ts`：验证双日期、AI 和诗集导航。
- `site/tests/e2e/nan-qi.spec.ts`：验证双日期、AI 和诗集导航。
- `README.md`：记录《枫花雪月》《秋》、双解读和日期规范。
- 仓库根目录生成文件：从 `site/dist` 同步的 HTML、CSS、XML 与 sitemap。

## Shared Interfaces

内容模块统一使用：

```js
const dates = Object.freeze({
  created: Object.freeze({
    iso: 'YYYY-MM-DD',
    display: '干支年农历月日（YYYY 年 M 月 D 日）',
    basis: undefined,
  }),
  published: Object.freeze({
    iso: 'YYYY-MM-DD',
    display: '干支年农历月日（YYYY 年 M 月 D 日）',
  }),
});

const aiReading = Object.freeze({
  title: '文章内标题',
  blocks: Object.freeze([
    Object.freeze({ type: 'paragraph', text: '段落' }),
    Object.freeze({ type: 'heading', text: '小标题' }),
    Object.freeze({ type: 'quote', lines: Object.freeze(['诗句']) }),
    Object.freeze({ type: 'list', items: Object.freeze(['条目']) }),
    Object.freeze({ type: 'trajectory', text: '阶段 → 阶段' }),
  ]),
});
```

`PoemAiReading.astro` 接口：

```ts
type Props = {
  id: string;
  reading: {
    title: string;
    blocks: Array<
      | { type: 'paragraph'; text: string }
      | { type: 'heading'; text: string }
      | { type: 'quote'; lines: string[] }
      | { type: 'list'; items: string[] }
      | { type: 'trajectory'; text: string }
    >;
  };
};
```

`PoemSeriesNav.astro` 接口：

```ts
type SeriesLink = { href: string; title: string } | null;
type Props = {
  collectionHref: string;
  previous: SeriesLink;
  next: SeriesLink;
};
```

诗集顺序固定为：

```js
['snow-full-tower', 'nan-qi', 'autumn']
```

---

### Task 1: 锁定共享内容、双日期和三篇 AI 解读

**Files:**
- Create: `site/src/content/poetryShared.mjs`
- Create: `site/src/content/autumn.mjs`
- Create: `site/src/content/poetryCollection.mjs`
- Create: `site/tests/unit/poetry-content.test.mjs`
- Modify: `site/src/content/snowFullTower.mjs`
- Modify: `site/src/content/nanQi.mjs`
- Modify: `site/tests/unit/snow-full-tower-content.test.mjs`
- Modify: `site/tests/unit/nan-qi-content.test.mjs`

**Interfaces:**
- Produces: `POETRY_AI_DISCLOSURE`、`POETRY_COPYRIGHT`
- Produces: `AUTUMN_META`、`AUTUMN_STANZAS`、`AUTUMN_INTERPRETATION`、`AUTUMN_AI_READING`
- Produces: `POETRY_COLLECTION_META`、`POETRY_COLLECTION_ENTRIES`
- Extends: `SNOW_FULL_TOWER_META.dates`、`SNOW_FULL_TOWER_AI_READING`
- Extends: `NAN_QI_META.dates`、`NAN_QI_AI_READING`

- [ ] **Step 1: 编写失败的日期与内容测试**

在 `poetry-content.test.mjs` 中锁定新内容：

```js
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
  assert.equal(AUTUMN_STANZAS.flat().includes('自古多悲秋，时光易逝，往事如烟'), false);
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
    ['snow-full-tower', 'nan-qi', 'autumn']
  );
  assert.equal(POETRY_COLLECTION_ENTRIES[0].featured, true);
  assert.equal(POETRY_COLLECTION_ENTRIES[0].role, '卷首代表作');
});
```

扩展现有两份测试：

```js
assert.deepEqual(SNOW_FULL_TOWER_META.dates, {
  created: {
    iso: '2016-12-07',
    display: '丙申年十一月初九（2016 年 12 月 7 日）',
  },
  published: {
    iso: '2026-07-25',
    display: '丙午年六月十二（2026 年 7 月 25 日）',
  },
});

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
```

分别断言：

```js
assert.match(
  JSON.stringify(SNOW_FULL_TOWER_AI_READING),
  /这种完整的转变，也是我认为它在这些诗里完成度最高的原因/
);
assert.match(
  JSON.stringify(NAN_QI_AI_READING),
  /题目叫《难弃》，因为全诗不断在写“想要放下却无法放下”/
);
assert.doesNotMatch(
  JSON.stringify(NAN_QI_AI_READING),
  /题目叫《几十载人生》/
);
```

- [ ] **Step 2: 运行测试确认 RED**

Run:

```bash
cd site
node --test tests/unit/poetry-content.test.mjs tests/unit/snow-full-tower-content.test.mjs tests/unit/nan-qi-content.test.mjs
```

Expected: FAIL，提示 `autumn.mjs`、`poetryCollection.mjs` 或新导出不存在。

- [ ] **Step 3: 实现共享内容契约**

`poetryShared.mjs`：

```js
export const POETRY_AI_DISCLOSURE = Object.freeze({
  heading: 'AI 解读',
  byline: '由 OpenAI Codex 基于作品文本生成',
  disclaimer:
    '以下内容为 AI 基于作品文本生成的文学阅读参考，不代表作者对作品的唯一解释。',
});

export const POETRY_COPYRIGHT = Object.freeze({
  notice: '© 郭清枫。保留所有权利。',
  terms:
    '本作品为郭清枫原创。除法律法规另有规定外，未经作者事先书面授权，任何个人或机构不得转载、复制、摘编、改编、翻译、汇编、发行、通过信息网络传播、用于商业用途，亦不得用于人工智能模型训练、语料库或数据集。经授权使用时，须完整保留作者署名、作品名称、原文链接和本版权声明。',
  email: 'MrFung1231@icloud.com',
});
```

在 `autumn.mjs` 中按设计规格 §8、§9、§10.2 逐段录入原诗、作品解读和完整 AI 解读。网页内容模块不导出题记。元数据：

```js
export const AUTUMN_META = Object.freeze({
  title: '秋',
  author: '郭清枫',
  dates: Object.freeze({
    created: Object.freeze({
      iso: '2015-12-17',
      display: '乙未年十一月初七（2015 年 12 月 17 日）',
    }),
    published: Object.freeze({
      iso: '2026-07-26',
      display: '丙午年六月十三（2026 年 7 月 26 日）',
    }),
  }),
  description: '郭清枫原创诗作《秋》：从风起、回首到日暮归途。',
  summary: '回首的一刻，时间已经走远。',
  path: '/writing/autumn/',
});
```

在《雪满楼》《难弃》内容模块加入 `dates`，再把设计规格 §11.3、§11.4 原文映射为 `paragraph`、`heading`、`quote`、`list`、`trajectory` blocks。不要修改原有 `*_INTERPRETATION` 对象。

`poetryCollection.mjs` 导入三篇 `META` 并固定编排：

```js
export const POETRY_COLLECTION_META = Object.freeze({
  title: '枫花雪月',
  author: '郭清枫',
  path: '/writing/feng-hua-xue-yue/',
  publishedAt: '2026-07-26',
  summary: '以枫、花、雪、月为意象，收录写于不同年月的诗。',
});

export const POETRY_COLLECTION_ENTRIES = Object.freeze([
  Object.freeze({
    slug: 'snow-full-tower',
    meta: SNOW_FULL_TOWER_META,
    featured: true,
    role: '卷首代表作',
    tone: 'snow',
  }),
  Object.freeze({
    slug: 'nan-qi',
    meta: NAN_QI_META,
    featured: false,
    role: '诗作',
    tone: 'water',
  }),
  Object.freeze({
    slug: 'autumn',
    meta: AUTUMN_META,
    featured: false,
    role: '诗作',
    tone: 'autumn',
  }),
]);
```

- [ ] **Step 4: 运行单元测试确认 GREEN**

Run:

```bash
cd site
node --test tests/unit/poetry-content.test.mjs tests/unit/snow-full-tower-content.test.mjs tests/unit/nan-qi-content.test.mjs
```

Expected: 所有内容、日期、版权、原诗和 AI 文本测试通过。

- [ ] **Step 5: 提交内容事实源**

```bash
git add site/src/content site/tests/unit/poetry-content.test.mjs site/tests/unit/snow-full-tower-content.test.mjs site/tests/unit/nan-qi-content.test.mjs
git commit -m "feat: 锁定枫花雪月诗集内容"
```

---

### Task 2: 创建共享编辑组件并升级《雪满楼》《难弃》

**Files:**
- Create: `site/src/components/PoemDateMeta.astro`
- Create: `site/src/components/PoemAiReading.astro`
- Create: `site/src/components/PoemSeriesNav.astro`
- Create: `site/src/styles/poetryEditorial.css`
- Create: `site/src/styles/poetryEditorialModes.css`
- Modify: `site/src/components/SnowFullTowerArticle.astro`
- Modify: `site/src/components/NanQiArticle.astro`
- Modify: `site/src/pages/writing/snow-full-tower/index.astro`
- Modify: `site/src/pages/writing/nan-qi/index.astro`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/tests/e2e/snow-full-tower.spec.ts`
- Modify: `site/tests/e2e/nan-qi.spec.ts`

**Interfaces:**
- Consumes: `META.dates`、`*_AI_READING`、`POETRY_AI_DISCLOSURE`
- Produces: `.poem-date-meta`、`.poem-ai-reading`、`.poem-series-nav`
- Article props: `collectionHref`、`previous`、`next`

- [ ] **Step 1: 将现有 E2E 测试改为精确作用域并添加失败断言**

《雪满楼》新增：

```ts
await expect(
  page.getByText('创作于：丙申年十一月初九（2016 年 12 月 7 日）')
).toBeVisible();
await expect(
  page.getByText('发布于：丙午年六月十二（2026 年 7 月 25 日）')
).toBeVisible();
await expect(
  page.getByRole('heading', { name: 'AI 解读' })
).toBeVisible();
await expect(
  page.getByText('由 OpenAI Codex 基于作品文本生成')
).toBeVisible();
await expect(
  page.locator('.snow-full-tower__interpretation')
).not.toContainText(forbiddenInterpretationCopy);
await expect(
  page.locator('.poem-ai-reading')
).toContainText('我理解的《雪满楼》');
await expect(
  page.getByRole('link', { name: '返回《枫花雪月》' })
).toHaveAttribute('href', '/writing/feng-hua-xue-yue/');
```

删除原先针对整个 `body` 的第一人称禁用断言，因为第一人称现在只允许出现在明确标注的 AI 解读中。

《难弃》新增：

```ts
await expect(
  page.getByText('创作于：癸巳年十一月十一（2013 年 12 月 13 日）')
).toBeVisible();
await expect(
  page.getByText('发布于：丙午年六月十二（2026 年 7 月 25 日）')
).toBeVisible();
await expect(
  page.getByText('依据原始 DOC 创建时间推定')
).toBeVisible();
await expect(
  page.locator('.nan-qi__interpretation')
).not.toContainText(forbiddenInterpretationCopy);
await expect(
  page.locator('.poem-ai-reading')
).toContainText('《难弃》从“几十载人生”起笔');
await expect(
  page.locator('.poem-ai-reading')
).not.toContainText('题目叫《几十载人生》');
```

- [ ] **Step 2: 运行两篇页面测试确认 RED**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4332 npx playwright test tests/e2e/snow-full-tower.spec.ts tests/e2e/nan-qi.spec.ts --project=desktop-chrome --grep "作品页展示"
```

Expected: FAIL，页面尚无双日期、AI 解读和诗集导航。

- [ ] **Step 3: 实现共享组件**

`PoemDateMeta.astro`：

```astro
---
const { dates } = Astro.props;
---
<dl class="poem-date-meta">
  <div>
    <dt>创作于：</dt>
    <dd>{dates.created.display}</dd>
    {dates.created.basis && (
      <dd class="poem-date-meta__basis">{dates.created.basis}</dd>
    )}
  </div>
  <div>
    <dt>发布于：</dt>
    <dd>{dates.published.display}</dd>
  </div>
</dl>
```

`PoemAiReading.astro` 使用 `switch` 或互斥条件逐类渲染，不使用 `set:html`：

```astro
---
import { POETRY_AI_DISCLOSURE } from '../content/poetryShared.mjs';
const { id, reading } = Astro.props;
---
<section class="poem-ai-reading" aria-labelledby={id}>
  <div class="poem-ai-reading__inner">
    <header>
      <p>{POETRY_AI_DISCLOSURE.byline}</p>
      <h2 id={id}>{POETRY_AI_DISCLOSURE.heading}</h2>
      <p>{POETRY_AI_DISCLOSURE.disclaimer}</p>
      <h3>{reading.title}</h3>
    </header>
    <div class="poem-ai-reading__body">
      {reading.blocks.map((block) => (
        block.type === 'paragraph' ? <p>{block.text}</p>
          : block.type === 'heading' ? <h3>{block.text}</h3>
          : block.type === 'quote' ? <blockquote>{block.lines.map((line) => <p>{line}</p>)}</blockquote>
          : block.type === 'list' ? <ul>{block.items.map((item) => <li>{item}</li>)}</ul>
          : <p class="poem-ai-reading__trajectory">{block.text}</p>
      ))}
    </div>
  </div>
</section>
```

`PoemSeriesNav.astro`：

```astro
---
const { collectionHref, previous, next } = Astro.props;
---
<nav class="poem-series-nav" aria-label="《枫花雪月》诗集导航">
  <a class="poem-series-nav__collection" href={collectionHref}>
    返回《枫花雪月》
  </a>
  <div class="poem-series-nav__siblings">
    {previous && <a href={previous.href}>上一篇 · {previous.title}</a>}
    {next && <a href={next.href}>下一篇 · {next.title}</a>}
  </div>
</nav>
```

- [ ] **Step 4: 接入现有两篇作品**

两个文章组件接收链接 props：

```astro
const {
  collectionHref = '/writing/feng-hua-xue-yue/',
  previous = null,
  next = null,
} = Astro.props;
```

首屏标题后渲染 `<PoemDateMeta dates={META.dates} />`；原作品解读与结语之后渲染 `<PoemAiReading />`；版权之前渲染 `<PoemSeriesNav />`。

直达页使用：

```astro
<SnowFullTowerArticle
  collectionHref="/writing/feng-hua-xue-yue/"
  previous={null}
  next={{ href: '/writing/nan-qi/', title: '难弃' }}
/>
```

```astro
<NanQiArticle
  collectionHref="/writing/feng-hua-xue-yue/"
  previous={{ href: '/writing/snow-full-tower/', title: '雪满楼' }}
  next={{ href: '/writing/autumn/', title: '秋' }}
/>
```

在 `LocalizedPage.astro` 中使用 `localizedPath(locale, path)` 生成同语言链接。

两份直达页和 `LocalizedPage.astro` 的诗歌样式数组追加：

```js
css: `${pageCss}\n${pageModesCss}\n${poetryEditorialCss}\n${poetryEditorialModesCss}`
```

- [ ] **Step 5: 运行两篇完整 E2E 测试**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4332 npx playwright test tests/e2e/snow-full-tower.spec.ts tests/e2e/nan-qi.spec.ts --project=desktop-chrome
```

Expected: 两篇原有作品测试继续通过，新双日期、AI、导航断言通过；作品解读作用域内仍无第一人称判断。

- [ ] **Step 6: 提交共享编辑结构**

```bash
git add site/src/components site/src/styles/poetryEditorial.css site/src/styles/poetryEditorialModes.css site/src/pages/writing/snow-full-tower/index.astro site/src/pages/writing/nan-qi/index.astro site/tests/e2e/snow-full-tower.spec.ts site/tests/e2e/nan-qi.spec.ts
git commit -m "feat: 为已发布诗作加入AI解读和双日期"
```

---

### Task 3: 实现《秋》“晚秋归途”页面与动画

**Files:**
- Create: `site/src/components/AutumnArticle.astro`
- Create: `site/src/styles/autumn.css`
- Create: `site/src/styles/autumnModes.css`
- Create: `site/src/pages/writing/autumn/index.astro`
- Create: `site/tests/e2e/autumn.spec.ts`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/[locale]/[...path].astro`

**Interfaces:**
- Consumes: Task 1 的 `AUTUMN_*` 内容
- Consumes: Task 2 的三个共享组件
- Produces: `article.autumn-poem[lang="zh-Hans"]`
- Produces: `[data-autumn-geese]`、`[data-autumn-leaves]`

- [ ] **Step 1: 编写失败的《秋》页面测试**

```ts
import { expect, test } from '@playwright/test';

const articlePath = '/writing/autumn/';
const locales = [
  'en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es',
  'fr', 'de', 'pt-BR', 'it', 'ru', 'ar',
];

test.use({ javaScriptEnabled: false });

test('秋展示原诗、双日期、双解读和版权', async ({ page }) => {
  await page.goto(articlePath);
  await expect(page.getByRole('heading', { name: '秋', level: 1 })).toBeVisible();
  await expect(page.getByText('风轻轻吹过', { exact: true })).toBeVisible();
  await expect(page.getByText('踏上归途', { exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText('自古多悲秋，时光易逝，往事如烟');
  await expect(
    page.getByText('创作于：乙未年十一月初七（2015 年 12 月 17 日）')
  ).toBeVisible();
  await expect(
    page.getByText('发布于：丙午年六月十三（2026 年 7 月 26 日）')
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: '作品解读' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'AI 解读' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '版权声明' })).toBeVisible();
});

test('秋的雁阵和落叶支持减少动态效果', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(articlePath);
  await expect(page.locator('[data-autumn-geese]')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('[data-autumn-leaves]')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('.autumn-poem__geese-group').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.autumn-poem__leaf').first()).toHaveCSS('animation-name', 'none');
});
```

增加 390×844 无横向滚动、12 个语言外壳保留中文原文、直达地址语言跳转、样式隔离和系列导航测试。

- [ ] **Step 2: 运行测试确认 RED**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4333 npx playwright test tests/e2e/autumn.spec.ts --project=desktop-chrome
```

Expected: FAIL，`/writing/autumn/` 为 404。

- [ ] **Step 3: 实现语义结构和 SVG 景象**

`AutumnArticle.astro` 的固定顺序和完整数据绑定：

```astro
---
import PoemAiReading from './PoemAiReading.astro';
import PoemDateMeta from './PoemDateMeta.astro';
import PoemSeriesNav from './PoemSeriesNav.astro';
import {
  AUTUMN_AI_READING,
  AUTUMN_INTERPRETATION,
  AUTUMN_META,
  AUTUMN_STANZAS,
} from '../content/autumn.mjs';
import { POETRY_COPYRIGHT } from '../content/poetryShared.mjs';

const {
  collectionHref = '/writing/feng-hua-xue-yue/',
  previous = { href: '/writing/nan-qi/', title: '难弃' },
} = Astro.props;
const gooseGroups = [
  { className: 'autumn-poem__geese-group autumn-poem__geese-group--one', y: 42 },
  { className: 'autumn-poem__geese-group autumn-poem__geese-group--two', y: 88 },
];
const leaves = Array.from({ length: 10 }, (_, index) => index + 1);
---
<article class="autumn-poem" lang="zh-Hans">
  <a class="autumn-poem__back" href={collectionHref}>返回《枫花雪月》</a>
  <header class="autumn-poem__hero">
    <svg
      class="autumn-poem__geese"
      data-autumn-geese
      aria-hidden="true"
      viewBox="0 0 320 140"
      preserveAspectRatio="none"
    >
      {gooseGroups.map((group) => (
        <g class={group.className} transform={`translate(0 ${group.y})`}>
          <path d="M0 7 Q8 0 16 7 Q24 0 32 7" />
          <path d="M22 19 Q30 12 38 19 Q46 12 54 19" />
          <path d="M48 4 Q56 -3 64 4 Q72 -3 80 4" />
        </g>
      ))}
    </svg>
    <div
      class="autumn-poem__leaves"
      data-autumn-leaves
      aria-hidden="true"
    >
      {leaves.map((index) => (
        <span
          class={`autumn-poem__leaf autumn-poem__leaf--${index}`}
        >◆</span>
      ))}
    </div>
    <div class="autumn-poem__hero-copy">
      <p>郭清枫 · 原创诗作</p>
      <h1>秋</h1>
      <PoemDateMeta dates={AUTUMN_META.dates} />
    </div>
  </header>
  <section
    class="autumn-poem__poem"
    aria-labelledby="autumn-poem-heading"
  >
    <h2 id="autumn-poem-heading">原诗</h2>
    {AUTUMN_STANZAS.map((stanza) => (
      <div class="autumn-poem__stanza">
        {stanza.map((line) => <p>{line}</p>)}
      </div>
    ))}
  </section>
  <section
    class="autumn-poem__interpretation"
    aria-labelledby="autumn-interpretation-heading"
  >
    <header>
      <h2 id="autumn-interpretation-heading">作品解读</h2>
      <p>{AUTUMN_INTERPRETATION.lead}</p>
    </header>
    <div class="autumn-poem__interpretation-grid">
      {AUTUMN_INTERPRETATION.sections.map((section) => (
        <section>
          <p>{section.index} · {section.eyebrow}</p>
          <h3>{section.title}</h3>
          <p>{section.body}</p>
        </section>
      ))}
    </div>
    <blockquote>{AUTUMN_INTERPRETATION.closing}</blockquote>
  </section>
  <PoemAiReading id="autumn-ai-reading" reading={AUTUMN_AI_READING} />
  <PoemSeriesNav
    collectionHref={collectionHref}
    previous={previous}
    next={null}
  />
  <section
    class="autumn-poem__copyright"
    aria-labelledby="autumn-copyright-heading"
  >
    <h2 id="autumn-copyright-heading">版权声明</h2>
    <p>{POETRY_COPYRIGHT.notice}</p>
    <p>{POETRY_COPYRIGHT.terms}</p>
    <p>
      授权联系：<a href={`mailto:${POETRY_COPYRIGHT.email}`}>
        {POETRY_COPYRIGHT.email}
      </a>
    </p>
  </section>
</article>
```

SVG 雁阵只使用 `<path>`，叶片使用 8–12 个内联 `<span class="autumn-poem__leaf">` 或 `<svg>`，不加载外部图片。

- [ ] **Step 4: 实现动画与回退样式**

`autumn.css` 必须包含：

```css
@keyframes autumn-geese-flight {
  0% { opacity: 0; transform: translate3d(-18vw, 2vh, 0) scale(.72); }
  12% { opacity: .62; }
  84% { opacity: .5; }
  100% { opacity: 0; transform: translate3d(118vw, -8vh, 0) scale(.96); }
}

@keyframes autumn-leaf-drift-a {
  0% { opacity: 0; transform: translate3d(-6vw, -12vh, 0) rotate(0deg); }
  15% { opacity: .62; }
  100% { opacity: 0; transform: translate3d(26vw, 108vh, 0) rotate(420deg); }
}
```

每组雁阵持续 28–40 秒并设置不同负延迟；落叶使用两至三条轨迹、14–28 秒时长和低透明度。正文层 `position` 和 `z-index` 必须高于装饰层。

`autumnModes.css`：

```css
@media (prefers-reduced-motion: reduce) {
  .autumn-poem__geese-group,
  .autumn-poem__leaf {
    animation: none;
  }
}

@media print {
  [data-autumn-geese],
  [data-autumn-leaves] {
    display: none;
  }
}
```

- [ ] **Step 5: 接入直达与本地化路由**

直达页导入《秋》、共享编辑样式和 modes。`LocalizedPage.astro` 增加 `isAutumnArticle`、标题、描述、样式和组件分支；动态路由数组加入 `/writing/autumn/`。

系列链接：

```js
previous: {
  href: localizedPath(locale, '/writing/nan-qi/'),
  title: '难弃',
}
```

- [ ] **Step 6: 运行《秋》单元与 E2E 测试**

Run:

```bash
cd site
node --test tests/unit/poetry-content.test.mjs
PLAYWRIGHT_PORT=4333 npx playwright test tests/e2e/autumn.spec.ts
```

Expected: 桌面与移动项目全部通过；无题记、无横向滚动，动画与 reduced-motion 均符合断言。

- [ ] **Step 7: 提交《秋》页面**

```bash
git add site/src/components/AutumnArticle.astro site/src/styles/autumn.css site/src/styles/autumnModes.css site/src/pages/writing/autumn/index.astro site/src/components/LocalizedPage.astro 'site/src/pages/[locale]/[...path].astro' site/tests/e2e/autumn.spec.ts
git commit -m "feat: 制作秋的晚秋归途作品页"
```

---

### Task 4: 实现《枫花雪月》“四象长卷”统一入口

**Files:**
- Create: `site/src/components/PoetryCollectionArticle.astro`
- Create: `site/src/styles/poetryCollection.css`
- Create: `site/src/styles/poetryCollectionModes.css`
- Create: `site/src/pages/writing/feng-hua-xue-yue/index.astro`
- Create: `site/tests/e2e/poetry-collection.spec.ts`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/[locale]/[...path].astro`

**Interfaces:**
- Consumes: `POETRY_COLLECTION_META`、`POETRY_COLLECTION_ENTRIES`
- Produces: `article.poetry-collection[lang="zh-Hans"]`
- Prop: `hrefFor(path: string): string`

- [ ] **Step 1: 编写失败的诗集入口测试**

```ts
test('枫花雪月突出雪满楼并列出已发布作品', async ({ page }) => {
  await page.goto('/writing/feng-hua-xue-yue/');
  await expect(
    page.getByRole('heading', { name: '枫花雪月', level: 1 })
  ).toBeVisible();
  const featured = page.locator('[data-featured-poem]');
  await expect(featured).toContainText('卷首代表作');
  await expect(featured).toContainText('雪满楼');
  await expect(featured).toContainText('丙申年十一月初九');
  await expect(featured).toContainText('丙午年六月十二');
  await expect(page.getByRole('link', { name: /难弃/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /秋/ })).toBeVisible();
  await expect(page.getByText('这部诗集仍在生长')).toBeVisible();
  await expect(page.getByText('© 郭清枫。保留所有权利。')).toBeVisible();
});
```

增加 12 个语言外壳、移动端无横向滚动、键盘链接和样式隔离测试。

- [ ] **Step 2: 运行测试确认 RED**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4334 npx playwright test tests/e2e/poetry-collection.spec.ts --project=desktop-chrome --grep "突出雪满楼"
```

Expected: FAIL，诗集路由尚不存在。

- [ ] **Step 3: 实现“四象长卷”结构**

`PoetryCollectionArticle.astro`：

```astro
---
import {
  POETRY_COLLECTION_ENTRIES,
  POETRY_COLLECTION_META,
} from '../content/poetryCollection.mjs';
import { POETRY_COPYRIGHT } from '../content/poetryShared.mjs';

const { hrefFor = (path) => path } = Astro.props;
const featured = POETRY_COLLECTION_ENTRIES.find((entry) => entry.featured);
const others = POETRY_COLLECTION_ENTRIES.filter((entry) => !entry.featured);
const preface =
  '以枫、花、雪、月为意象，收录写于不同年月的诗。每一首保留自己的景象与情绪，也共同组成一条可以回望的创作路径。这部诗集仍在生长，旧稿与新作将陆续整理发布。';
---
<article class="poetry-collection" lang="zh-Hans">
  <header class="poetry-collection__hero">
    <div aria-hidden="true" class="poetry-collection__four-scenes">
      <span>枫</span><span>花</span><span>雪</span><span>月</span>
    </div>
    <p>郭清枫 · 原创诗集</p>
    <h1>{POETRY_COLLECTION_META.title}</h1>
    <p>诗在岁月中生长，逐篇发布</p>
    <a href={hrefFor(featured.meta.path)}>开始阅读</a>
  </header>
  <section
    class="poetry-collection__preface"
    aria-labelledby="poetry-collection-preface-heading"
  >
    <h2 id="poetry-collection-preface-heading">诗集短序</h2>
    <p>{preface}</p>
  </section>
  <a
    class="poetry-collection__featured"
    data-featured-poem
    href={hrefFor(featured.meta.path)}
  >
    <span>{featured.role}</span>
    <strong>{featured.meta.title}</strong>
    <p>天地辽阔，仍不及一缕思念。</p>
    <dl>
      <div>
        <dt>创作于</dt>
        <dd>{featured.meta.dates.created.display}</dd>
      </div>
      <div>
        <dt>发布于</dt>
        <dd>{featured.meta.dates.published.display}</dd>
      </div>
    </dl>
  </a>
  <section
    class="poetry-collection__works"
    aria-labelledby="poetry-collection-works-heading"
  >
    <h2 id="poetry-collection-works-heading">已发布作品</h2>
    <div>
      {others.map((entry) => (
        <a
          class={`poetry-collection__work poetry-collection__work--${entry.tone}`}
          href={hrefFor(entry.meta.path)}
        >
          <span>{entry.role}</span>
          <strong>{entry.meta.title}</strong>
          <p>{entry.meta.summary}</p>
          <dl>
            <div>
              <dt>创作于</dt>
              <dd>{entry.meta.dates.created.display}</dd>
            </div>
            <div>
              <dt>发布于</dt>
              <dd>{entry.meta.dates.published.display}</dd>
            </div>
          </dl>
        </a>
      ))}
    </div>
  </section>
  <section class="poetry-collection__ongoing">
    <h2>这部诗集仍在生长</h2>
    <p>新作与旧稿会逐步整理发布。</p>
  </section>
  <section
    class="poetry-collection__copyright"
    aria-labelledby="poetry-collection-copyright-heading"
  >
    <h2 id="poetry-collection-copyright-heading">版权声明</h2>
    <p>{POETRY_COPYRIGHT.notice}</p>
    <p>{POETRY_COPYRIGHT.terms}</p>
    <p>
      授权联系：<a href={`mailto:${POETRY_COPYRIGHT.email}`}>
        {POETRY_COPYRIGHT.email}
      </a>
    </p>
  </section>
</article>
```

前言使用设计规格 §6.2 的确认文案；每张卡片同时显示 `meta.dates.created.display` 和 `meta.dates.published.display`。

- [ ] **Step 4: 实现“四象长卷”视觉**

`poetryCollection.css` 只在 `.poetry-collection` 下定义：

- 首屏冷青、枫红、雪灰、月白的叠加渐变；
- 四个淡化大字；
- 《雪满楼》横向重点卡；
- 《难弃》《秋》独立小卡；
- 版权深色结尾。

不复制《雪满楼》的雪花动画；诗集入口保持轻量静态视觉。

`poetryCollectionModes.css` 覆盖 720px 手机布局、暗色对比、打印时去背景并保留日期和版权。

- [ ] **Step 5: 接入直达与本地化路由**

直达页：

```astro
<PoetryCollectionArticle />
```

本地化页：

```astro
<PoetryCollectionArticle
  hrefFor={(path) => localizedPath(locale, path)}
/>
```

`LocalizedPage.astro` 增加 `isPoetryCollection`、专属标题/描述/样式；动态路由数组加入 `/writing/feng-hua-xue-yue/`。

- [ ] **Step 6: 运行诗集入口测试**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4334 npx playwright test tests/e2e/poetry-collection.spec.ts
```

Expected: 桌面、移动、12 个语言外壳、突出作品、日期和版权全部通过。

- [ ] **Step 7: 提交诗集入口**

```bash
git add site/src/components/PoetryCollectionArticle.astro site/src/styles/poetryCollection.css site/src/styles/poetryCollectionModes.css site/src/pages/writing/feng-hua-xue-yue/index.astro site/src/components/LocalizedPage.astro 'site/src/pages/[locale]/[...path].astro' site/tests/e2e/poetry-collection.spec.ts
git commit -m "feat: 新增枫花雪月诗集入口"
```

---

### Task 5: 用诗集专题整合首页与文章页入口

**Files:**
- Create: `site/src/components/PoetryCollectionTeaser.astro`
- Modify: `site/src/pages/index.astro`
- Modify: `site/src/pages/writing/index.astro`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/tests/e2e/poetry-collection.spec.ts`
- Modify: `site/tests/e2e/snow-full-tower.spec.ts`
- Modify: `site/tests/e2e/nan-qi.spec.ts`

**Interfaces:**
- Props: `collectionHref`、`featuredHref`、`nanQiHref`、`autumnHref`
- Produces: `.poetry-collection-teaser`

- [ ] **Step 1: 编写失败的统一入口测试**

```ts
for (const entry of [
  { pagePath: '/', collectionHref: '/writing/feng-hua-xue-yue/' },
  { pagePath: '/writing/', collectionHref: '/writing/feng-hua-xue-yue/' },
  { pagePath: '/zh-Hans/', collectionHref: '/zh-Hans/writing/feng-hua-xue-yue/' },
  { pagePath: '/zh-Hans/writing/', collectionHref: '/zh-Hans/writing/feng-hua-xue-yue/' },
]) {
  await page.goto(entry.pagePath);
  const teaser = page.locator('.poetry-collection-teaser');
  await expect(teaser).toBeVisible();
  await expect(teaser).toContainText('枫花雪月');
  await expect(teaser).toContainText('卷首代表作');
  await expect(teaser).toContainText('雪满楼');
  await expect(
    teaser.getByRole('link', { name: /进入诗集/ })
  ).toHaveAttribute('href', entry.collectionHref);
}
```

更新《雪满楼》《难弃》旧入口测试：不再要求独立 `.article-card`，改为在 `.poetry-collection-teaser` 内验证作品链接。

- [ ] **Step 2: 运行入口测试确认 RED**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4335 npx playwright test tests/e2e/poetry-collection.spec.ts tests/e2e/snow-full-tower.spec.ts tests/e2e/nan-qi.spec.ts --project=desktop-chrome --grep "入口|首页|文章目录"
```

Expected: FAIL，首页和文章页仍是零散诗歌卡片。

- [ ] **Step 3: 实现专题组件**

`PoetryCollectionTeaser.astro`：

```astro
---
const {
  collectionHref,
  featuredHref,
  nanQiHref,
  autumnHref,
} = Astro.props;
---
<section class="poetry-collection-teaser" lang="zh-Hans">
  <div>
    <p>郭清枫 · 原创诗集</p>
    <h2>枫花雪月</h2>
    <p>诗在岁月中生长，逐篇发布。</p>
    <a href={collectionHref}>进入诗集</a>
  </div>
  <div class="poetry-collection-teaser__works">
    <a href={featuredHref}><span>卷首代表作</span><strong>雪满楼</strong></a>
    <a href={nanQiHref}>难弃</a>
    <a href={autumnHref}>秋</a>
  </div>
</section>
```

使用 Astro scoped `<style>`，保证该专题组件不修改全站 `article-card`。

- [ ] **Step 4: 替换四处零散入口**

在无前缀首页、无前缀文章页、本地化首页、本地化文章页使用同一组件。删除原有《雪满楼》《难弃》独立卡，并且不新增《秋》独立卡；其他技术、设计和个人文章卡保持原顺序。

本地化 props 一律通过 `localizedPath(locale, path)` 生成。

- [ ] **Step 5: 运行入口与现有首页测试**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4335 npx playwright test tests/e2e/home.spec.ts tests/e2e/poetry-collection.spec.ts tests/e2e/snow-full-tower.spec.ts tests/e2e/nan-qi.spec.ts --project=desktop-chrome
```

Expected: 现有语言首页行为不变；四处诗集专题和三个作品链接正确。

- [ ] **Step 6: 提交专题入口**

```bash
git add site/src/components/PoetryCollectionTeaser.astro site/src/pages/index.astro site/src/pages/writing/index.astro site/src/components/LocalizedPage.astro site/tests/e2e/poetry-collection.spec.ts site/tests/e2e/snow-full-tower.spec.ts site/tests/e2e/nan-qi.spec.ts
git commit -m "feat: 整合枫花雪月全站入口"
```

---

### Task 6: 更新 sitemap、订阅源和项目说明

**Files:**
- Modify: `site/src/pages/sitemap.txt.ts`
- Modify: `site/public/rss.xml`
- Modify: `site/public/atom.xml`
- Modify: `site/tests/e2e/poetry-collection.spec.ts`
- Modify: `site/tests/e2e/autumn.spec.ts`
- Modify: `README.md`

**Interfaces:**
- Sitemap 收录 12 个诗集地址和 12 个《秋》地址。
- RSS/Atom 以 2026-07-26 为最新更新时间。
- RSS/Atom 同时收录《秋》和《枫花雪月》专题。

- [ ] **Step 1: 编写失败的发现与订阅测试**

```ts
const sitemap = await (await page.request.get('/sitemap.txt')).text();
const rss = await (await page.request.get('/rss.xml')).text();
const atom = await (await page.request.get('/atom.xml')).text();

for (const path of [
  '/en/writing/feng-hua-xue-yue/',
  '/zh-Hans/writing/feng-hua-xue-yue/',
  '/ar/writing/feng-hua-xue-yue/',
  '/en/writing/autumn/',
  '/zh-Hans/writing/autumn/',
  '/ar/writing/autumn/',
]) {
  expect(sitemap).toContain(path);
}
expect(rss).toContain('/zh-Hans/writing/autumn/');
expect(rss).toContain('/zh-Hans/writing/feng-hua-xue-yue/');
expect(rss).toContain('Sun, 26 Jul 2026 00:00:00 +0800');
expect(atom).toContain('/zh-Hans/writing/autumn/');
expect(atom).toContain('/zh-Hans/writing/feng-hua-xue-yue/');
expect(atom).toContain('2026-07-26T00:00:00+08:00');
expect(atom).toContain('<name>郭清枫</name>');
```

- [ ] **Step 2: 运行测试确认 RED**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4336 npx playwright test tests/e2e/poetry-collection.spec.ts tests/e2e/autumn.spec.ts --project=desktop-chrome --grep "sitemap|订阅"
```

Expected: FAIL，新地址和 2026-07-26 订阅条目尚不存在。

- [ ] **Step 3: 更新 sitemap 和订阅源**

在两个 `routePaths` 数组中加入：

```js
'/writing/feng-hua-xue-yue/',
'/writing/autumn/',
```

RSS 更新：

```xml
<lastBuildDate>Sun, 26 Jul 2026 00:00:00 +0800</lastBuildDate>
<pubDate>Sun, 26 Jul 2026 00:00:00 +0800</pubDate>
```

在现有诗歌项目前新增《秋》和《枫花雪月》专题条目；Atom 同步新增两个 `<entry>`，作者均为郭清枫，`updated` 为 `2026-07-26T00:00:00+08:00`，并保留版权简述。

- [ ] **Step 4: 更新 README**

补充：

- 《枫花雪月》是诗集统一入口；
- 《雪满楼》为卷首代表作；
- 《秋》采用“晚秋归途”视觉并含大雁、落叶动画；
- 三篇均包含作品解读和明确标注的 AI 解读；
- 创作时间与发布日期分开，农历干支和公历同时展示；
- 新内容模块和页面文件位置。

- [ ] **Step 5: 运行发现测试和单元测试**

Run:

```bash
cd site
node --test tests/unit/*.test.mjs
PLAYWRIGHT_PORT=4336 npx playwright test tests/e2e/poetry-collection.spec.ts tests/e2e/autumn.spec.ts --project=desktop-chrome --grep "sitemap|订阅"
```

Expected: 全部通过。

- [ ] **Step 6: 提交发现与文档**

```bash
git add site/src/pages/sitemap.txt.ts site/public/rss.xml site/public/atom.xml site/tests/e2e/poetry-collection.spec.ts site/tests/e2e/autumn.spec.ts README.md
git commit -m "docs: 补充枫花雪月发现与版权入口"
```

---

### Task 7: 全量回归、视觉验收和构建

**Files:**
- Modify only if verification finds a scoped defect: files already listed in Tasks 1–6

**Interfaces:**
- Consumes: 全部源码、样式与测试
- Produces: 通过测试的 `site/dist`

- [ ] **Step 1: 运行格式与全量单元测试**

Run:

```bash
git diff --check
cd site
npm run test:unit
```

Expected: `git diff --check` 无输出；所有 Node 单元测试通过。

- [ ] **Step 2: 运行全量桌面与移动 E2E**

Run:

```bash
cd site
PLAYWRIGHT_PORT=4337 npm run test:e2e
```

Expected: Playwright 的 `desktop-chrome` 和 `mobile-chrome` 项目全部通过，没有失败截图或 trace。

- [ ] **Step 3: 运行生产构建**

Run:

```bash
cd site
npm run build
```

Expected: Astro 构建成功，`site/dist` 包含：

```text
writing/autumn/index.html
writing/feng-hua-xue-yue/index.html
zh-Hans/writing/autumn/index.html
zh-Hans/writing/feng-hua-xue-yue/index.html
rss.xml
atom.xml
sitemap.txt
```

- [ ] **Step 4: 启动生产预览并完成视觉检查**

Run:

```bash
cd site
npm run preview -- --host 127.0.0.1 --port 4338
```

检查以下页面：

- `http://127.0.0.1:4338/zh-Hans/writing/feng-hua-xue-yue/`
- `http://127.0.0.1:4338/zh-Hans/writing/autumn/`
- `http://127.0.0.1:4338/zh-Hans/writing/snow-full-tower/`
- `http://127.0.0.1:4338/zh-Hans/writing/nan-qi/`
- `http://127.0.0.1:4338/zh-Hans/`
- `http://127.0.0.1:4338/zh-Hans/writing/`

分别在 1440×900、390×844、`prefers-reduced-motion: reduce` 和打印预览中检查：双日期完整、解读顺序正确、动画不遮字、无横向滚动、版权可读、《雪满楼》足够突出。

- [ ] **Step 5: 修复验收中发现的明确问题并复测**

只修改造成失败的作用域文件；每次修改后重跑对应单测/E2E，再重跑：

```bash
cd site
npm run test
npm run build
```

Expected: 全量测试和构建再次通过。

- [ ] **Step 6: 提交验收修正（仅在有修正时）**

```bash
git add site/src site/tests
git commit -m "fix: 完善枫花雪月响应式与动效"
```

如果没有修正，不创建空提交。

---

### Task 8: 同步静态产物并交给作者最终确认

**Files:**
- Modify: 仓库根目录由 `site/dist` 生成的 HTML、CSS、XML、sitemap 和静态资源

**Interfaces:**
- Consumes: Task 7 验证通过的 `site/dist`
- Produces: GitHub Pages 可直接发布的仓库根目录

- [ ] **Step 1: 同步构建产物**

从仓库根目录执行，不使用 `--delete`：

```bash
cp -R site/dist/. .
```

这会覆盖对应生成文件，但不会删除源码、文档或未被构建生成的仓库文件。

- [ ] **Step 2: 核对生成产物范围**

Run:

```bash
git diff --check
git status --short
git diff --shortstat
```

Expected:

- 新增 12 个语言外壳下的《秋》和诗集目录；
- 更新 12 个语言首页、文章页；
- 更新三首诗页面；
- 更新根目录 `rss.xml`、`atom.xml`、`sitemap.txt`；
- 不包含 `.superpowers/`、`site/node_modules/`、测试报告或原整理稿。

- [ ] **Step 3: 运行构建产物冒烟检查**

Run:

```bash
rg -n "丙午年六月十三|卷首代表作|由 OpenAI Codex 基于作品文本生成" \
  writing/autumn/index.html \
  writing/feng-hua-xue-yue/index.html \
  zh-Hans/writing/snow-full-tower/index.html \
  zh-Hans/writing/nan-qi/index.html
```

Expected: 四类关键文案都能在对应静态页面找到。

- [ ] **Step 4: 提交源码与生成产物**

只暂存计划中列出的源码、测试、文档和构建产物：

```bash
git add README.md site assets about apps ar de en es fr it ja ko pt-BR ru zh-Hans zh-Hant writing index.html 404.html atom.xml rss.xml sitemap.txt _astro .nojekyll
git commit -m "发布枫花雪月诗集与秋"
```

- [ ] **Step 5: 向作者提供本地最终页面**

提供 `http://127.0.0.1:4338/zh-Hans/writing/feng-hua-xue-yue/` 和
`http://127.0.0.1:4338/zh-Hans/writing/autumn/`，等待作者确认。

- [ ] **Step 6: 作者确认后推送并验证线上地址**

Run:

```bash
git push origin master
```

验证：

- `https://www.mrfung.cn/zh-Hans/writing/feng-hua-xue-yue/`
- `https://www.mrfung.cn/zh-Hans/writing/autumn/`
- `https://www.mrfung.cn/zh-Hans/writing/snow-full-tower/`
- `https://www.mrfung.cn/zh-Hans/writing/nan-qi/`
- 首页、文章页、sitemap、RSS、Atom 均能发现新入口；
- 线上日期、动画、AI 标识和版权声明与本地一致。
