# 《念》诗作页面实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 按作者确认的 C「北溟九天」方案，把郭清枫原创诗作《念》作为《枫花雪月》第四篇作品发布到 MrFung 网站。

**Architecture:** 延续现有 Astro 静态站的诗作模块边界：独立内容事实源、独立文章组件、基础与模式样式分离、共享日期 / AI / 系列导航组件。无前缀入口和 12 种语言入口复用同一组件；诗集、订阅源和 sitemap 只引用同一份元数据，不复制正文。

**Tech Stack:** Astro 7、原生 HTML / CSS / SVG、Node.js `node:test`、Playwright、GitHub Pages 静态导出。

## Global Constraints

- 作者署名固定为 `郭清枫`，标题固定为 `念`。
- 创作时间固定为 `乙未年二月初十（2015 年 3 月 29 日）`。
- 发布时间固定为 `丙午年六月十四（2026 年 7 月 27 日）`。
- 网页原诗共两节、每节 12 行；两节之间只留空行，任何页面数据和渲染内容均不得包含 `。。。`。
- 原整理稿和原始作品文件不得修改。
- 页面顺序固定为“原诗 → 作品解读 → AI 解读 → 诗集导航 → 版权声明”。
- AI 区固定显示“AI 解读”“由 OpenAI Codex 基于作品文本生成”和文学阅读免责声明。
- 所有语言地址显示同一份简体中文作品，不制作译文，作品容器使用 `lang="zh-Hans"` 与 `dir="ltr"`。
- 采用 C「北溟九天」：月轮、北溟水纹、星点 / 荧火、低透明度龙凰线稿。
- 浅色、深色、窄屏、打印和 `prefers-reduced-motion` 必须全部可用。
- 不引入第三方图片、动画库、字体库、CDN 或运行时农历换算。
- 版权条款继续复用 `site/src/content/poetryShared.mjs`。
- 用户已明确不创建分支；直接在当前 `master` 上实施。
- 用户已明确不受单文件 400 行上限限制，但新增文件仍按职责拆分。
- 只有源码测试、视觉验收和构建全部通过后，才能把 `site/dist` 同步到仓库根目录并推送。

---

## File Structure

### 新增文件

- `site/src/content/nian.mjs`：锁定《念》的标题、双日期、两节原诗、作品解读和 AI 解读。
- `site/src/components/NianArticle.astro`：渲染首屏、原诗、双解读、系列导航和版权。
- `site/src/styles/nian.css`：C 方案基础布局、北溟视觉和默认动效。
- `site/src/styles/nianModes.css`：手机、明暗模式、Reduce Motion 和打印规则。
- `site/src/pages/writing/nian/index.astro`：无前缀兼容入口。
- `site/tests/unit/nian-content.test.mjs`：内容、日期、分节、动效和版权边界测试。
- `site/tests/e2e/nian.spec.ts`：页面语义、视觉、响应式、多语言、导航和发布入口测试。

### 修改文件

- `site/src/components/LocalizedPage.astro`：识别《念》路由、注入样式并渲染本地化链接。
- `site/src/pages/[locale]/[...path].astro`：把 `/writing/nian/` 加入 12 种语言静态路由。
- `site/src/pages/writing/autumn/index.astro`：把《念》设为《秋》的下一篇。
- `site/src/components/PoetryCollectionTeaser.astro`：增加《念》入口。
- `site/src/pages/index.astro`：向诗集专题传入无前缀《念》链接。
- `site/src/pages/writing/index.astro`：向诗集专题传入无前缀《念》链接。
- `site/src/content/poetryCollection.mjs`：把《念》加入诗集第四位。
- `site/src/styles/poetryCollection.css`：增加月夜青蓝作品卡，并把桌面作品网格适配为三列。
- `site/src/styles/poetryCollectionModes.css`：增加《念》暗色卡片样式。
- `site/src/pages/sitemap.txt.ts`：收录 `/writing/nian/`。
- `site/public/rss.xml`：把《念》置于订阅源首项并更新频道日期。
- `site/public/atom.xml`：把《念》置于订阅源首项并更新 feed 日期。
- `site/tests/unit/poetry-content.test.mjs`：锁定四篇诗集顺序。
- `site/tests/e2e/autumn.spec.ts`：验证《秋》下一篇为《念》。
- `site/tests/e2e/poetry-collection.spec.ts`：验证诗集、专题入口、订阅源和 sitemap 收录《念》。
- `README.md`：把三篇诗作说明更新为四篇，并记录《念》视觉和发布日期。
- 仓库根目录生成文件：从 `site/dist` 同步出的 HTML、CSS、XML 和 sitemap。

### Shared Interfaces

内容模块对外提供四个不可变导出：

- `NIAN_META`：标题、作者、`created` / `published` 双日期、描述、摘要和 `/writing/nian/` 路径。
- `NIAN_STANZAS`：`ReadonlyArray<ReadonlyArray<string>>`，长度固定为 2，每个子数组长度固定为 12。
- `NIAN_INTERPRETATION`：包含 `lead`、三个 `sections` 和 `closing` 的不可变对象。
- `NIAN_AI_READING`：由 `paragraph`、`heading`、`quote`、`trajectory` 四类块组成的不可变数组。

Task 1 给出这四个导出的完整实际内容。

---

### Task 1: 锁定《念》内容事实源

**Files:**
- Create: `site/tests/unit/nian-content.test.mjs`
- Create: `site/src/content/nian.mjs`

**Interfaces:**
- Consumes: `POETRY_AI_DISCLOSURE` 与 `POETRY_COPYRIGHT` 的既有文案约定。
- Produces: `NIAN_META`、`NIAN_STANZAS`、`NIAN_INTERPRETATION`、`NIAN_AI_READING`。

- [ ] **Step 1: 写内容失败测试**

创建 `site/tests/unit/nian-content.test.mjs`：

```js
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
```

- [ ] **Step 2: 运行测试确认失败**

Run:

```bash
cd site
node --test tests/unit/nian-content.test.mjs
```

Expected: FAIL，提示 `src/content/nian.mjs` 或 `src/styles/nian.css` 不存在。

- [ ] **Step 3: 创建完整内容模块**

创建 `site/src/content/nian.mjs`：

```js
export const NIAN_META = Object.freeze({
  title: '念',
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
    '郭清枫原创诗作《念》：从残月与远去的背影，写到北溟九天仍不能放下的一颗尘埃。',
  summary: '天地越辽阔，那一颗尘埃越无法放下。',
  path: '/writing/nian/',
});

export const NIAN_STANZAS = Object.freeze([
  Object.freeze([
    '那记忆中熟悉的容颜',
    '不染尘俗',
    '一抹残月的夜',
    '凄惨淡然',
    '动人的身姿宛若谪仙',
    '背影惆怅',
    '喃喃自语中远去',
    '攥不住那一缕尘俗',
    '夕阳依旧在',
    '美景不存',
    '一曲广陵醉人心',
    '难醉殇者心',
  ]),
  Object.freeze([
    '不知荧荧之火',
    '怎堪皓月之晖',
    '北溟大泽',
    '亦有奇珍异兽',
    '九天之上',
    '亦有蛰伏之龙凰',
    '人世间',
    '万般珠华',
    '不慕一丝',
    '只是',
    '不能放下',
    '那万千尘埃的一颗',
  ]),
]);

export const NIAN_INTERPRETATION = Object.freeze({
  lead:
    '《念》从一个远去的背影写起，却不断扩大想象的尺度。残月、夕阳与广陵曲仍不足以容纳伤怀，于是诗转向北溟、九天、龙凰和万般珠华，最后又收回万千尘埃中的一颗。天地越辽阔，不能放下的那个人反而越清晰。',
  sections: Object.freeze([
    Object.freeze({
      index: '一',
      eyebrow: '远去',
      title: '容颜仍熟悉，背影已经走远',
      body:
        '开篇让人物先以容颜出现，再以背影消失。记忆能够保存她的样子，却无法阻止她离去，“攥不住”由此成为全诗最直接的失落。',
    }),
    Object.freeze({
      index: '二',
      eyebrow: '对照',
      title: '荧火与皓月，写出不可企及',
      body:
        '荧火极微，月晖极盛。两者并置，不只是光亮的差距，也像是在写自我与所念之人的距离：仰望得见，却难以靠近。',
    }),
    Object.freeze({
      index: '三',
      eyebrow: '收束',
      title: '万般珠华，不及尘埃一颗',
      body:
        '北溟和九天把世界推向神异辽阔，结尾却放弃所有奇珍珠华，只留下万千尘埃中的一颗。最普通的一颗，因为被赋予感情，胜过整个世界。',
    }),
  ]),
  closing: '天地越辽阔，那一颗尘埃越无法放下。',
});

export const NIAN_AI_READING = Object.freeze([
  Object.freeze({
    type: 'paragraph',
    text:
      '《念》表面写的是记忆里一个熟悉的人，真正写的是：当一个人已经远去，思念如何不断扩大自己的世界，最终又把整个世界收缩成那一个人。',
  }),
  Object.freeze({
    type: 'heading',
    text: '一、残月与夕阳：记忆中的双重时间',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze(['一抹残月的夜', '凄惨淡然']),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '残月属于夜，夕阳属于黄昏。诗把两个不同时间的景象放在同一段记忆里，说明这里不是一次完整的现场叙述，而是许多片段在思念中重叠。景色仍在，人物却已经不在。',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze(['夕阳依旧在', '美景不存']),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '“依旧”与“不存”形成对照。自然景物可以重复出现，曾经共同赋予景物意义的人却无法被复制，因此美景的消失并不是景色改变，而是观看景色的人失去了陪伴。',
  }),
  Object.freeze({
    type: 'heading',
    text: '二、从荧火到皓月：仰望中的距离',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze(['不知荧荧之火', '怎堪皓月之晖']),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '荧火和皓月的悬殊，让思念多了一层自我衡量。诗中的人并非只在怀念，也在怀疑自己是否能够接近、匹配或挽留对方。这使“不能放下”不只是执着，也带着明知不可企及的无力。',
  }),
  Object.freeze({
    type: 'heading',
    text: '三、北溟与九天：宏大想象仍然指向一人',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '北溟、奇珍异兽、九天与龙凰，将诗从个人记忆推向神话般的空间。世界越写越大，珍奇之物越来越多，诗中的选择却越来越单一。',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze(['人世间', '万般珠华', '不慕一丝']),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '这不是因为世间没有值得眷恋之物，而是因为心已经先作出了选择。结尾的“万千尘埃的一颗”极其普通，却与前面的奇珍、龙凰和珠华形成反差：真正被爱过的人，不需要是世界最耀眼的存在，也仍然不可替代。',
  }),
  Object.freeze({ type: 'heading', text: '整体理解' }),
  Object.freeze({
    type: 'trajectory',
    steps: Object.freeze([
      '记起容颜',
      '目送远去',
      '无法挽留',
      '自我衡量',
      '放大天地',
      '拒绝万般珠华',
      '回到唯一的一颗',
    ]),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '它最鲜明的个人风格，在于不满足于直接说“想念”，而是借古意、神话与巨大空间不断抬高情绪，最后用最小的“尘埃”落地。',
  }),
]);
```

- [ ] **Step 4: 暂时创建样式文件，让内容测试只暴露未实现动画**

使用 `apply_patch` 创建两个只含文件职责注释的临时文件：

```css
/* 《念》基础视觉与动效由 Task 2 写入。 */
```

```css
/* 《念》响应式、主题和降级样式由 Task 2 写入。 */
```

再次运行：

```bash
node --test tests/unit/nian-content.test.mjs
```

Expected: 前三项 PASS，样式项 FAIL，提示缺少 `nian-star-drift`。

- [ ] **Step 5: 暂存本任务但先不提交**

Task 2 将立即补齐样式与页面；此时不提交不能工作的中间状态。

---

### Task 2: 实现 C「北溟九天」页面与样式

**Files:**
- Create: `site/tests/e2e/nian.spec.ts`
- Create: `site/src/components/NianArticle.astro`
- Create: `site/src/styles/nian.css`
- Create: `site/src/styles/nianModes.css`
- Create: `site/src/pages/writing/nian/index.astro`

**Interfaces:**
- Consumes: Task 1 的四个 `NIAN_*` 导出、`PoemDateMeta`、`PoemAiReading`、`PoemSeriesNav`、`POETRY_COPYRIGHT`。
- Produces: `NianArticle` 组件与 `/writing/nian/` 无前缀页面。

- [ ] **Step 1: 写首批页面失败测试**

创建 `site/tests/e2e/nian.spec.ts`，先覆盖核心事实：

```ts
import { expect, test } from '@playwright/test';

const articlePath = '/writing/nian/';

test.use({ javaScriptEnabled: false });

test('念展示完整原诗、双日期、双解读和版权', async ({ page }) => {
  await page.goto(articlePath);

  await expect(
    page.getByRole('heading', { name: '念', level: 1 })
  ).toBeVisible();
  await expect(
    page.locator('article.nian-poem[lang="zh-Hans"][dir="ltr"]')
  ).toBeVisible();
  await expect(
    page.getByText('创作于：乙未年二月初十（2015 年 3 月 29 日）')
  ).toBeVisible();
  await expect(
    page.getByText('发布于：丙午年六月十四（2026 年 7 月 27 日）')
  ).toBeVisible();

  const stanzas = page.locator('.nian-poem__stanza');
  await expect(stanzas).toHaveCount(2);
  await expect(stanzas.locator('p')).toHaveCount(24);
  await expect(page.locator('body')).not.toContainText('。。。');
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
  await expect(
    page.getByText('© 郭清枫。保留所有权利。')
  ).toBeVisible();
});

test('念按约定顺序排列页面章节', async ({ page }) => {
  await page.goto(articlePath);

  const sectionOrder = await page.locator('article.nian-poem').evaluate(
    (article) => {
      const selectors = [
        '.nian-poem__poem',
        '.nian-poem__interpretation',
        '.poem-ai-reading',
        '.poem-series-nav',
        '.nian-poem__copyright',
      ];
      return selectors.map((selector) =>
        Array.from(article.children).findIndex((element) =>
          element.matches(selector)
        )
      );
    }
  );

  expect(sectionOrder.every((index) => index >= 0)).toBe(true);
  expect(sectionOrder).toEqual(
    [...sectionOrder].sort((left, right) => left - right)
  );
});

test('念的北溟装饰具备动画和辅助技术边界', async ({ page }) => {
  await page.goto(articlePath);

  for (const selector of [
    '[data-nian-stars]',
    '[data-nian-fireflies]',
    '[data-nian-water]',
    '[data-nian-creature]',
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

  await expect(page.locator('.nian-poem__star')).toHaveCount(18);
  await expect(page.locator('.nian-poem__firefly')).toHaveCount(7);
  await expect(page.locator('.nian-poem__creature path')).toHaveCount(3);
  await expect(page.locator('.nian-poem__star').first()).not.toHaveCSS(
    'animation-name',
    'none'
  );
  await expect(page.locator('.nian-poem__water')).not.toHaveCSS(
    'animation-name',
    'none'
  );
});

test('念在减少动态效果时装饰静止且可见', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(articlePath);

  for (const selector of [
    '.nian-poem__star',
    '.nian-poem__firefly',
    '.nian-poem__water',
    '.nian-poem__creature',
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
});

test('念在 390×844 单列显示且没有横向滚动', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(articlePath);

  const layout = await page.locator('.nian-poem').evaluate((article) => {
    const stanzas = [
      ...article.querySelectorAll('.nian-poem__stanza'),
    ].map((element) => element.getBoundingClientRect());
    return {
      hasHorizontalOverflow:
        document.documentElement.scrollWidth > window.innerWidth,
      isSingleColumn:
        stanzas.length === 2 &&
        Math.abs(stanzas[0].left - stanzas[1].left) < 2 &&
        stanzas[1].top > stanzas[0].bottom + 30,
    };
  });

  expect(layout.hasHorizontalOverflow).toBe(false);
  expect(layout.isSingleColumn).toBe(true);
});
```

- [ ] **Step 2: 运行 E2E 确认失败**

Run:

```bash
cd site
npx playwright test tests/e2e/nian.spec.ts --project=desktop-chrome
```

Expected: FAIL，`/writing/nian/` 返回 404。

- [ ] **Step 3: 创建文章组件**

`site/src/components/NianArticle.astro` 的完整语义结构：

```astro
---
import PoemAiReading from './PoemAiReading.astro';
import PoemDateMeta from './PoemDateMeta.astro';
import PoemSeriesNav from './PoemSeriesNav.astro';
import {
  NIAN_AI_READING,
  NIAN_INTERPRETATION,
  NIAN_META,
  NIAN_STANZAS,
} from '../content/nian.mjs';
import { POETRY_COPYRIGHT } from '../content/poetryShared.mjs';

const {
  collectionHref = '/writing/feng-hua-xue-yue/',
  previous = { href: '/writing/autumn/', title: '秋' },
} = Astro.props;
const stars = Array.from({ length: 18 }, (_, index) => index + 1);
const fireflies = Array.from({ length: 7 }, (_, index) => index + 1);
---

<article class="nian-poem" lang="zh-Hans" dir="ltr">
  <a class="nian-poem__back poem-top-return" href={collectionHref}>
    返回《枫花雪月》
  </a>
  <header class="nian-poem__hero">
    <div class="nian-poem__stars" data-nian-stars aria-hidden="true">
      {stars.map((index) => <span class={`nian-poem__star nian-poem__star--${index}`}></span>)}
    </div>
    <div class="nian-poem__fireflies" data-nian-fireflies aria-hidden="true">
      {fireflies.map((index) => <span class={`nian-poem__firefly nian-poem__firefly--${index}`}></span>)}
    </div>
    <div class="nian-poem__orbits" aria-hidden="true">
      <span></span><span></span><span></span>
    </div>
    <div class="nian-poem__water" data-nian-water aria-hidden="true"></div>
    <svg
      class="nian-poem__creature"
      data-nian-creature
      aria-hidden="true"
      viewBox="0 0 620 300"
    >
      <path d="M18 210 C105 178 114 72 226 80 C328 87 288 225 416 190 C500 168 512 58 604 44" />
      <path d="M178 92 C146 48 126 34 92 28 M236 88 C278 42 304 36 350 35 M404 188 C446 224 474 238 530 246" />
      <path d="M214 90 C228 118 232 138 220 164 M422 186 C392 156 378 132 376 98" />
    </svg>
    <div class="nian-poem__hero-copy">
      <p class="nian-poem__kicker">郭清枫 · 原创诗作</p>
      <h1>念</h1>
      <PoemDateMeta dates={NIAN_META.dates} />
      <p class="nian-poem__hero-line">
        北溟有异兽，九天伏龙凰，仍不慕万般珠华。
      </p>
    </div>
  </header>

  <section class="nian-poem__poem" aria-labelledby="nian-poem-heading">
    <div class="nian-poem__poem-inner">
      <h2 id="nian-poem-heading">原诗</h2>
      <div class="nian-poem__stanzas">
        {NIAN_STANZAS.map((stanza) => (
          <div class="nian-poem__stanza">
            {stanza.map((line) => <p>{line}</p>)}
          </div>
        ))}
      </div>
    </div>
  </section>

  <section
    class="nian-poem__interpretation"
    aria-labelledby="nian-interpretation-heading"
  >
    <div class="nian-poem__interpretation-inner">
      <header>
        <h2 id="nian-interpretation-heading">作品解读</h2>
        <p>{NIAN_INTERPRETATION.lead}</p>
      </header>
      <div class="nian-poem__interpretation-grid">
        {NIAN_INTERPRETATION.sections.map((section) => (
          <section>
            <p class="nian-poem__note-index">
              {section.index} · {section.eyebrow}
            </p>
            <h3>{section.title}</h3>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
      <blockquote>{NIAN_INTERPRETATION.closing}</blockquote>
    </div>
  </section>

  <PoemAiReading id="nian-ai-reading" reading={NIAN_AI_READING} />
  <PoemSeriesNav
    collectionHref={collectionHref}
    previous={previous}
    next={null}
  />
  <section
    class="nian-poem__copyright"
    aria-labelledby="nian-copyright-heading"
  >
    <div class="nian-poem__copyright-inner">
      <h2 id="nian-copyright-heading">版权声明</h2>
      <p>{POETRY_COPYRIGHT.notice}</p>
      <p>{POETRY_COPYRIGHT.terms}</p>
      <p>
        授权联系：<a href={`mailto:${POETRY_COPYRIGHT.email}`}>
          {POETRY_COPYRIGHT.email}
        </a>
      </p>
    </div>
  </section>
</article>
```

- [ ] **Step 4: 创建无前缀页面**

创建 `site/src/pages/writing/nian/index.astro`：

```astro
---
import BaseLayout from '../../../components/BaseLayout.astro';
import NianArticle from '../../../components/NianArticle.astro';
import { NIAN_META } from '../../../content/nian.mjs';
import nianCss from '../../../styles/nian.css?inline';
import nianModesCss from '../../../styles/nianModes.css?inline';
import poetryEditorialCss from '../../../styles/poetryEditorial.css?inline';
import poetryEditorialModesCss from '../../../styles/poetryEditorialModes.css?inline';
---

<BaseLayout
  title={`${NIAN_META.title} - ${NIAN_META.author}`}
  description={NIAN_META.description}
  inlineStyles={[
    {
      id: 'nian',
      css: `${nianCss}\n${nianModesCss}\n${poetryEditorialCss}\n${poetryEditorialModesCss}`,
    },
  ]}
>
  <NianArticle
    collectionHref="/writing/feng-hua-xue-yue/"
    previous={{ href: '/writing/autumn/', title: '秋' }}
  />
</BaseLayout>
```

- [ ] **Step 5: 实现 C 方案基础样式**

`site/src/styles/nian.css` 必须包含以下完整职责块：

```css
.nian-poem {
  --nian-ink: #173a42;
  --nian-night: #0b2430;
  --nian-deep: #061820;
  --nian-mist: #dcebea;
  --nian-moon: #d5bc7e;
  --nian-star: #c9e8e9;
  --poem-top-return-color: #173a42;
  color: #dce9eb;
  background: var(--nian-deep);
  font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif;
  overflow: hidden;
}

.nian-poem :where(a) { color: inherit; }

.nian-poem__hero {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: center;
  min-height: min(820px, calc(100svh - 68px));
  padding: clamp(8rem, 14vw, 11rem) max(6vw, 1.5rem) 6rem;
  overflow: hidden;
  background:
    radial-gradient(circle at 74% 22%, rgba(198, 225, 226, 0.35) 0 5%, transparent 18%),
    linear-gradient(180deg, #d8e8e7 0, #80aeb3 48%, #2d6972 100%);
}

.nian-poem__hero-copy {
  position: relative;
  z-index: 5;
  width: min(1120px, 100%);
  margin: 0 auto;
  color: #153a42;
}

.nian-poem__kicker,
.nian-poem__note-index {
  margin: 0;
  color: #7c632d;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.8rem;
  font-weight: 750;
  letter-spacing: 0.18em;
}

.nian-poem__hero h1 {
  margin: 1.8rem 0 0;
  font-size: clamp(6rem, 18vw, 13rem);
  font-weight: 400;
  line-height: 0.84;
}

.nian-poem__hero-line {
  margin: 2rem 0 0;
  font-size: clamp(1.05rem, 2vw, 1.45rem);
  letter-spacing: 0.1em;
}

.nian-poem__stars,
.nian-poem__fireflies,
.nian-poem__orbits,
.nian-poem__water,
.nian-poem__creature {
  position: absolute;
  pointer-events: none;
}

.nian-poem__stars,
.nian-poem__fireflies {
  inset: 0;
}

.nian-poem__star,
.nian-poem__firefly {
  position: absolute;
  border-radius: 50%;
}

.nian-poem__star {
  width: 2px;
  height: 2px;
  background: var(--nian-star);
  animation: nian-star-drift 32s linear infinite;
}

.nian-poem__firefly {
  width: 5px;
  height: 5px;
  background: var(--nian-moon);
  box-shadow: 0 0 12px var(--nian-moon);
  animation: nian-firefly-glow 9s ease-in-out infinite;
}

.nian-poem__star:nth-child(3n + 1) { left: 12%; top: 23%; }
.nian-poem__star:nth-child(3n + 2) { left: 51%; top: 15%; }
.nian-poem__star:nth-child(3n) { left: 82%; top: 39%; }
.nian-poem__star:nth-child(4n) { transform: translate(120px, 240px); }
.nian-poem__star:nth-child(5n) { transform: translate(-70px, 410px); }
.nian-poem__firefly:nth-child(1) { left: 10%; top: 68%; }
.nian-poem__firefly:nth-child(2) { left: 31%; top: 57%; animation-delay: -3s; }
.nian-poem__firefly:nth-child(3) { left: 55%; top: 73%; animation-delay: -6s; }
.nian-poem__firefly:nth-child(4) { left: 72%; top: 61%; animation-delay: -2s; }
.nian-poem__firefly:nth-child(5) { left: 88%; top: 76%; animation-delay: -7s; }
.nian-poem__firefly:nth-child(6) { left: 43%; top: 82%; animation-delay: -4s; }
.nian-poem__firefly:nth-child(7) { left: 19%; top: 44%; animation-delay: -8s; }

.nian-poem__orbits {
  top: 5%;
  right: -7%;
  width: min(62vw, 760px);
  aspect-ratio: 1;
}

.nian-poem__orbits span {
  position: absolute;
  border: 1px solid rgba(43, 101, 108, 0.28);
  border-radius: 50%;
}

.nian-poem__orbits span:nth-child(1) { inset: 0; }
.nian-poem__orbits span:nth-child(2) { inset: 20%; }
.nian-poem__orbits span:nth-child(3) {
  inset: 36%;
  background: rgba(239, 232, 210, 0.32);
  box-shadow: 0 0 90px rgba(235, 228, 204, 0.22);
}

.nian-poem__water {
  right: -10%;
  bottom: -15%;
  left: -10%;
  height: 48%;
  border-radius: 50% 50% 0 0;
  background:
    repeating-radial-gradient(ellipse at center top, transparent 0 34px, rgba(171, 226, 225, 0.17) 35px 37px, transparent 38px 72px),
    linear-gradient(180deg, rgba(35, 111, 116, 0.34), rgba(10, 41, 48, 0.88));
  transform: perspective(520px) rotateX(58deg);
  transform-origin: bottom;
  animation: nian-water-drift 24s ease-in-out infinite alternate;
}

.nian-poem__creature {
  top: 22%;
  right: 8%;
  z-index: 2;
  width: min(48vw, 620px);
  opacity: 0.16;
  animation: nian-creature-breathe 16s ease-in-out infinite;
}

.nian-poem__creature path {
  fill: none;
  stroke: #1e6670;
  stroke-width: 3;
}

.nian-poem__poem {
  padding: clamp(7rem, 12vw, 10rem) 1.5rem;
  background:
    radial-gradient(circle at 50% 0, rgba(114, 196, 201, 0.14), transparent 40%),
    #071922;
}

.nian-poem__poem-inner,
.nian-poem__interpretation-inner,
.nian-poem__copyright-inner {
  width: min(1040px, 100%);
  margin: 0 auto;
}

.nian-poem__poem h2 {
  margin: 0 0 4rem;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 0.78rem;
  letter-spacing: 0.22em;
}

.nian-poem__stanzas {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(3rem, 9vw, 7rem);
}

.nian-poem__stanza {
  font-size: clamp(1.18rem, 1.9vw, 1.55rem);
  line-height: 2.12;
  letter-spacing: 0.08em;
}

.nian-poem__stanza + .nian-poem__stanza {
  padding-top: 10rem;
}

.nian-poem__stanza p { margin: 0; }

.nian-poem__interpretation {
  padding: clamp(7rem, 12vw, 10rem) 1.5rem;
  color: #273c41;
  background: var(--nian-mist);
}

.nian-poem__interpretation header {
  display: grid;
  grid-template-columns: 0.7fr 1.3fr;
  gap: 3.5rem;
  padding-bottom: 3.25rem;
  border-bottom: 1px solid rgba(39, 60, 65, 0.22);
}

.nian-poem__interpretation h2 {
  margin: 0;
  font-size: clamp(2.4rem, 6vw, 4.8rem);
  font-weight: 500;
}

.nian-poem__interpretation header > p,
.nian-poem__interpretation-grid p {
  margin: 0;
  line-height: 2;
}

.nian-poem__interpretation-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 2.25rem;
  margin-top: 3.75rem;
}

.nian-poem__interpretation-grid section {
  padding-top: 1.5rem;
  border-top: 2px solid #538b90;
}

.nian-poem__interpretation-grid h3 {
  margin: 1.1rem 0 1rem;
  font-size: 1.3rem;
  font-weight: 550;
  line-height: 1.55;
}

.nian-poem__interpretation blockquote {
  margin: 4rem 0 0;
  padding: 2rem 0 0;
  border-top: 1px solid rgba(39, 60, 65, 0.22);
  color: #225b62;
  font-size: clamp(1.45rem, 3vw, 2.2rem);
  line-height: 1.7;
}

.nian-poem .poem-ai-reading {
  color: #e1e8e6;
  background: #132a31;
}

.nian-poem .poem-ai-reading__byline { color: var(--nian-moon); }
.nian-poem .poem-ai-reading__disclaimer {
  color: #b8c7c5;
  border-color: rgba(225, 232, 230, 0.18);
}
.nian-poem .poem-ai-reading__body blockquote {
  color: #b9d8d8;
  border-color: #72aeb2;
}
.nian-poem .poem-ai-reading__trajectory {
  color: #c6dcdb;
  border-color: rgba(114, 174, 178, 0.45);
  background: rgba(255, 255, 255, 0.04);
}

.nian-poem .poem-series-nav,
.nian-poem__copyright {
  color: #dce9eb;
  background: #06151c;
}

.nian-poem__copyright {
  padding: clamp(5rem, 9vw, 7rem) 1.5rem;
  border-top: 1px solid rgba(220, 233, 235, 0.14);
}

.nian-poem__copyright h2 {
  margin: 0 0 1.5rem;
  font-size: 1.7rem;
  font-weight: 550;
}

.nian-poem__copyright p {
  line-height: 1.9;
}

@keyframes nian-star-drift {
  to { transform: translate3d(22px, -18px, 0); }
}

@keyframes nian-firefly-glow {
  0%, 100% { transform: translate3d(0, 12px, 0); opacity: 0.12; }
  45% { transform: translate3d(14px, -12px, 0); opacity: 0.68; }
}

@keyframes nian-water-drift {
  to { transform: perspective(520px) rotateX(58deg) translate3d(18px, -8px, 0); }
}

@keyframes nian-creature-breathe {
  0%, 100% { opacity: 0.11; }
  50% { opacity: 0.2; }
}
```

- [ ] **Step 6: 实现响应式、主题和降级样式**

`site/src/styles/nianModes.css`：

```css
@media (max-width: 760px) {
  .nian-poem__hero {
    min-height: 700px;
    padding: 8rem 1.5rem 5rem;
  }
  .nian-poem__orbits {
    top: 13%;
    right: -34%;
    width: 95vw;
  }
  .nian-poem__creature {
    top: 18%;
    right: -18%;
    width: 78vw;
  }
  .nian-poem__hero-copy {
    align-self: end;
  }
  .nian-poem__stanzas,
  .nian-poem__interpretation header,
  .nian-poem__interpretation-grid {
    grid-template-columns: 1fr;
  }
  .nian-poem__stanza + .nian-poem__stanza {
    margin-top: 4rem;
    padding-top: 0;
  }
  .nian-poem__interpretation header {
    gap: 2rem;
  }
  .nian-poem__interpretation-grid {
    gap: 2.5rem;
  }
}

@media (prefers-color-scheme: dark) {
  .nian-poem {
    --poem-top-return-color: rgba(220, 233, 235, 0.82);
    --poem-top-return-shadow: 0 1px 12px rgba(0, 0, 0, 0.4);
  }
  .nian-poem__hero {
    background:
      radial-gradient(circle at 74% 22%, rgba(198, 225, 226, 0.28) 0 5%, transparent 18%),
      linear-gradient(180deg, #081a27 0, #0c2b37 56%, #13414b 100%);
  }
  .nian-poem__hero-copy {
    color: #dce9eb;
  }
  .nian-poem__creature path {
    stroke: #b8e3e5;
  }
  .nian-poem__orbits span {
    border-color: rgba(183, 224, 227, 0.3);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nian-poem__star,
  .nian-poem__firefly,
  .nian-poem__water,
  .nian-poem__creature {
    animation: none;
  }
  .nian-poem__star { opacity: 0.55; }
  .nian-poem__firefly { opacity: 0.45; }
  .nian-poem__creature { opacity: 0.16; }
}

@media print {
  .mf-static-page:has(> .nian-poem) > .site-nav,
  .nian-poem ~ .site-footer,
  .nian-poem__back,
  .nian-poem__stars,
  .nian-poem__fireflies,
  .nian-poem__orbits,
  .nian-poem__water,
  .nian-poem__creature {
    display: none;
  }
  .nian-poem,
  .nian-poem__hero,
  .nian-poem__poem,
  .nian-poem__interpretation,
  .nian-poem .poem-ai-reading,
  .nian-poem .poem-series-nav,
  .nian-poem__copyright {
    color: #111;
    background: #fff;
  }
  .nian-poem__hero {
    min-height: 0;
    padding: 2rem 0;
  }
  .nian-poem__poem,
  .nian-poem__interpretation,
  .nian-poem .poem-ai-reading,
  .nian-poem__copyright {
    padding: 2rem 0;
  }
}
```

- [ ] **Step 7: 运行单元和核心 E2E**

Run:

```bash
cd site
node --test tests/unit/nian-content.test.mjs
npx playwright test tests/e2e/nian.spec.ts --project=desktop-chrome
```

Expected: 两条命令全部 PASS。

- [ ] **Step 8: 提交内容与页面**

```bash
git add site/src/content/nian.mjs \
  site/src/components/NianArticle.astro \
  site/src/styles/nian.css \
  site/src/styles/nianModes.css \
  site/src/pages/writing/nian/index.astro \
  site/tests/unit/nian-content.test.mjs \
  site/tests/e2e/nian.spec.ts
git commit -m "制作念北溟九天诗作页面"
```

---

### Task 3: 接入多语言路由和系列导航

**Files:**
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/[locale]/[...path].astro`
- Modify: `site/src/pages/writing/autumn/index.astro`
- Modify: `site/src/components/AutumnArticle.astro`
- Modify: `site/tests/e2e/nian.spec.ts`
- Modify: `site/tests/e2e/autumn.spec.ts`

**Interfaces:**
- Consumes: `NIAN_META`、`NianArticle`、`localizedPath()`。
- Produces: 12 个本地化《念》路由以及《秋》↔《念》双向系列链接。

- [ ] **Step 1: 扩展失败测试**

在 `nian.spec.ts` 增加：

```ts
const locales = [
  'en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es',
  'fr', 'de', 'pt-BR', 'it', 'ru', 'ar',
];

for (const locale of locales) {
  test(`${locale} 外壳保留中文念与本地化导航`, async ({ page }) => {
    await page.goto(`/${locale}/writing/nian/`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(
      page.locator('article.nian-poem[lang="zh-Hans"][dir="ltr"]')
    ).toContainText('那记忆中熟悉的容颜');
    await expect(
      page.locator('.poem-series-nav__collection')
    ).toHaveAttribute(
      'href',
      `/${locale}/writing/feng-hua-xue-yue/`
    );
    await expect(
      page.getByRole('link', { name: '上一篇 · 秋' })
    ).toHaveAttribute('href', `/${locale}/writing/autumn/`);
  });
}

test('念专属样式不污染其他路由', async ({ page }) => {
  const styles = () =>
    page.locator('style[data-page-stylesheet="nian"]');
  await page.goto('/de/about/');
  await expect(styles()).toHaveCount(0);
  await page.goto('/de/writing/nian/');
  await expect(styles()).toHaveCount(1);
});
```

在 `autumn.spec.ts` 增加：

```ts
test('秋的下一篇是念', async ({ page }) => {
  await page.goto('/zh-Hans/writing/autumn/');
  await expect(
    page.getByRole('link', { name: '下一篇 · 念' })
  ).toHaveAttribute('href', '/zh-Hans/writing/nian/');
});
```

- [ ] **Step 2: 运行测试确认本地化路由失败**

```bash
cd site
npx playwright test tests/e2e/nian.spec.ts tests/e2e/autumn.spec.ts --project=desktop-chrome
```

Expected: 新增断言 FAIL，当前本地化《念》返回 404，且《秋》没有下一篇。

- [ ] **Step 3: 接入 `LocalizedPage.astro`**

按既有导入分组增加：

```astro
import NianArticle from './NianArticle.astro';
import { NIAN_META } from '../content/nian.mjs';
import nianCss from '../styles/nian.css?inline';
import nianModesCss from '../styles/nianModes.css?inline';
```

增加路由判断：

```js
const isNianArticle = routePath === NIAN_META.path;
```

在现有 `isAutumnArticle` 分支前插入以下两个精确分支，其后的既有表达式保持原样：

```js
: isNianArticle
  ? `${NIAN_META.title} - ${NIAN_META.author}`
: isAutumnArticle
  ? `${AUTUMN_META.title} - ${AUTUMN_META.author}`
```

```js
: isNianArticle
  ? NIAN_META.description
: isAutumnArticle
  ? AUTUMN_META.description
```

向 `inlineStyles` 增加：

```js
...(isNianArticle
  ? [{
      id: 'nian',
      css: `${nianCss}\n${nianModesCss}\n${poetryEditorialCss}\n${poetryEditorialModesCss}`,
    }]
  : []),
```

渲染：

```astro
{isNianArticle && (
  <NianArticle
    collectionHref={localizedPath(locale, '/writing/feng-hua-xue-yue/')}
    previous={{
      href: localizedPath(locale, '/writing/autumn/'),
      title: '秋',
    }}
  />
)}
```

把现有《秋》渲染改为：

```astro
{isAutumnArticle && (
  <AutumnArticle
    collectionHref={localizedPath(locale, '/writing/feng-hua-xue-yue/')}
    previous={{
      href: localizedPath(locale, '/writing/nan-qi/'),
      title: '难弃',
    }}
    next={{
      href: localizedPath(locale, '/writing/nian/'),
      title: '念',
    }}
  />
)}
```

- [ ] **Step 4: 让 `AutumnArticle` 接收下一篇**

把 `AutumnArticle.astro` 的 props 与导航改为：

```js
const {
  collectionHref = '/writing/feng-hua-xue-yue/',
  previous = { href: '/writing/nan-qi/', title: '难弃' },
  next = { href: '/writing/nian/', title: '念' },
} = Astro.props;
```

```astro
<PoemSeriesNav
  collectionHref={collectionHref}
  previous={previous}
  next={next}
/>
```

把 `site/src/pages/writing/autumn/index.astro` 的组件调用改为：

```astro
<AutumnArticle
  collectionHref="/writing/feng-hua-xue-yue/"
  previous={{ href: '/writing/nan-qi/', title: '难弃' }}
  next={{ href: '/writing/nian/', title: '念' }}
/>
```

- [ ] **Step 5: 增加静态路由**

在 `site/src/pages/[locale]/[...path].astro` 的 `routePaths` 中加入：

```js
'/writing/nian/',
```

位置紧跟 `/writing/autumn/`，不改变其他路由顺序。

- [ ] **Step 6: 运行路由和导航测试**

```bash
cd site
npx playwright test tests/e2e/nian.spec.ts tests/e2e/autumn.spec.ts --project=desktop-chrome
```

Expected: 全部 PASS。

- [ ] **Step 7: 提交多语言与系列导航**

```bash
git add site/src/components/LocalizedPage.astro \
  site/src/components/AutumnArticle.astro \
  site/src/pages/[locale]/[...path].astro \
  site/src/pages/writing/autumn/index.astro \
  site/tests/e2e/nian.spec.ts \
  site/tests/e2e/autumn.spec.ts
git commit -m "接入念多语言路由和诗集导航"
```

---

### Task 4: 把《念》加入诗集和统一入口

**Files:**
- Modify: `site/src/content/poetryCollection.mjs`
- Modify: `site/src/components/PoetryCollectionArticle.astro`
- Modify: `site/src/components/PoetryCollectionTeaser.astro`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/index.astro`
- Modify: `site/src/pages/writing/index.astro`
- Modify: `site/src/styles/poetryCollection.css`
- Modify: `site/src/styles/poetryCollectionModes.css`
- Modify: `site/tests/unit/poetry-content.test.mjs`
- Modify: `site/tests/e2e/poetry-collection.spec.ts`

**Interfaces:**
- Consumes: `NIAN_META` 与已有 `POETRY_COLLECTION_ENTRIES`。
- Produces: 诗集第四篇、专题卡和所有入口的《念》链接。

- [ ] **Step 1: 先把诗集测试改成四篇**

`site/tests/unit/poetry-content.test.mjs` 导入 `NIAN_META`，并把顺序断言改为：

```js
assert.deepEqual(
  POETRY_COLLECTION_ENTRIES.map(({ slug }) => slug),
  ['snow-full-tower', 'nan-qi', 'autumn', 'nian']
);
assert.equal(POETRY_COLLECTION_ENTRIES[3].meta, NIAN_META);
assert.equal(POETRY_COLLECTION_ENTRIES[3].tone, 'moon-night');
```

`poetry-collection.spec.ts` 的 `teaserWorks` 增加：

```ts
{
  name: '念',
  path: '/writing/nian/',
},
```

诗集正文测试增加：

```ts
const nian = page.locator('.poetry-collection__work--moon-night');
await expect(nian).toContainText(
  '乙未年二月初十（2015 年 3 月 29 日）'
);
await expect(nian).toContainText(
  '丙午年六月十四（2026 年 7 月 27 日）'
);
```

- [ ] **Step 2: 运行测试确认失败**

```bash
cd site
node --test tests/unit/poetry-content.test.mjs
npx playwright test tests/e2e/poetry-collection.spec.ts --project=desktop-chrome
```

Expected: FAIL，诗集仍只有三篇，专题入口没有《念》。

- [ ] **Step 3: 更新诗集数据**

在 `poetryCollection.mjs` 增加：

```js
import { NIAN_META } from './nian.mjs';
```

在数组末尾增加：

```js
Object.freeze({
  slug: 'nian',
  meta: NIAN_META,
  featured: false,
  role: '诗作',
  tone: 'moon-night',
}),
```

把 `POETRY_COLLECTION_META.publishedAt` 更新为：

```js
publishedAt: '2026-07-27',
```

- [ ] **Step 4: 更新专题入口 props 与标记**

`PoetryCollectionTeaser.astro` 增加 `nianHref`：

```js
const {
  collectionHref,
  featuredHref,
  nanQiHref,
  autumnHref,
  nianHref,
} = Astro.props;
```

在其他作品区追加：

```astro
<a aria-label="念" href={nianHref}>
  <span>已发布作品</span>
  <strong>念</strong>
</a>
```

同时把组件内现有专题卡网格改为三列：

```css
.poetry-collection-teaser__other-works {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
```

保留现有 `max-width: 520px` 单列规则，避免手机卡片过窄。

所有四个调用位置都传入 `nianHref`：

```astro
nianHref="/writing/nian/"
```

本地化调用使用：

```astro
nianHref={localizedPath(locale, '/writing/nian/')}
```

调用位置包括：

- `site/src/pages/index.astro`
- `site/src/pages/writing/index.astro`
- `LocalizedPage.astro` 的首页
- `LocalizedPage.astro` 的文章目录

- [ ] **Step 5: 增加月夜卡片和三列桌面布局**

在 `poetryCollection.css`：

```css
.poetry-collection__work-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.poetry-collection__work--moon-night {
  background:
    radial-gradient(
      circle at 80% 12%,
      rgba(213, 188, 126, 0.5),
      transparent 28%
    ),
    linear-gradient(
      155deg,
      rgba(129, 182, 186, 0.65),
      rgba(26, 79, 88, 0.35)
    );
}
```

在 `poetryCollectionModes.css` 的暗色模式增加：

```css
.poetry-collection__work--moon-night {
  background: linear-gradient(155deg, #24434b, #132c34);
}
```

移动端已有单列规则继续覆盖三列，不新增断点。

- [ ] **Step 6: 运行诗集入口测试**

```bash
cd site
node --test tests/unit/poetry-content.test.mjs
npx playwright test tests/e2e/poetry-collection.spec.ts --project=desktop-chrome
```

Expected: 全部 PASS。

- [ ] **Step 7: 提交诗集入口**

```bash
git add site/src/content/poetryCollection.mjs \
  site/src/components/PoetryCollectionArticle.astro \
  site/src/components/PoetryCollectionTeaser.astro \
  site/src/components/LocalizedPage.astro \
  site/src/pages/index.astro \
  site/src/pages/writing/index.astro \
  site/src/styles/poetryCollection.css \
  site/src/styles/poetryCollectionModes.css \
  site/tests/unit/poetry-content.test.mjs \
  site/tests/e2e/poetry-collection.spec.ts
git commit -m "把念加入枫花雪月诗集入口"
```

---

### Task 5: 更新订阅源、站点地图和项目说明

**Files:**
- Modify: `site/src/pages/sitemap.txt.ts`
- Modify: `site/public/rss.xml`
- Modify: `site/public/atom.xml`
- Modify: `site/tests/e2e/poetry-collection.spec.ts`
- Modify: `README.md`

**Interfaces:**
- Consumes: `/writing/nian/`、2026-07-27 发布日期和统一版权摘要。
- Produces: 最新订阅首项、13 个《念》地址（无前缀兼容页由页面构建；sitemap 收录 12 个本地化地址）和维护文档。

- [ ] **Step 1: 扩展订阅源与 sitemap 失败测试**

在 `poetry-collection.spec.ts` 中更新 sitemap 路由列表：

```ts
for (const routePath of [
  '/writing/feng-hua-xue-yue/',
  '/writing/autumn/',
  '/writing/nian/',
]) {
  const expectedUrls = locales.map(
    (locale) => `https://www.mrfung.cn/${locale}${routePath}`
  );
  const publishedUrls = sitemapLines.filter((url) =>
    url.endsWith(routePath)
  );
  expect(publishedUrls).toEqual(expectedUrls);
}
```

增加订阅断言：

```ts
test('订阅源以念为最新诗作', async ({ page }) => {
  const rss = await (await page.request.get('/rss.xml')).text();
  const atom = await (await page.request.get('/atom.xml')).text();
  const path = '/zh-Hans/writing/nian/';

  expect(rss).toContain(
    '<lastBuildDate>Mon, 27 Jul 2026 00:00:00 +0800</lastBuildDate>'
  );
  expect(atom).toContain(
    '<updated>2026-07-27T00:00:00+08:00</updated>'
  );
  expect(rss.indexOf(path)).toBeLessThan(
    rss.indexOf('/zh-Hans/writing/autumn/')
  );
  expect(atom.indexOf(path)).toBeLessThan(
    atom.indexOf('/zh-Hans/writing/autumn/')
  );
  expect(rss).toContain('© 郭清枫。保留所有权利。未经授权不得转载或使用。');
  expect(atom).toContain(
    '<rights>© 郭清枫。保留所有权利。未经授权不得转载或使用。</rights>'
  );
});
```

- [ ] **Step 2: 运行测试确认失败**

```bash
cd site
npx playwright test tests/e2e/poetry-collection.spec.ts --project=desktop-chrome
```

Expected: 新增 sitemap 和 feed 断言 FAIL。

- [ ] **Step 3: 更新 sitemap**

在 `site/src/pages/sitemap.txt.ts` 与多语言 `routePaths` 一致的位置加入：

```js
'/writing/nian/',
```

- [ ] **Step 4: 更新 RSS**

把频道日期改为：

```xml
<lastBuildDate>Mon, 27 Jul 2026 00:00:00 +0800</lastBuildDate>
<pubDate>Mon, 27 Jul 2026 00:00:00 +0800</pubDate>
```

在第一个 `<item>` 前插入：

```xml
<item>
  <title><![CDATA[念]]></title>
  <author>MrFung1231@icloud.com (郭清枫)</author>
  <description><![CDATA[天地越辽阔，那一颗尘埃越无法放下。© 郭清枫。保留所有权利。未经授权不得转载或使用。]]></description>
  <link>https://www.mrfung.cn/zh-Hans/writing/nian/</link>
  <guid isPermaLink="true">https://www.mrfung.cn/zh-Hans/writing/nian/</guid>
  <pubDate>Mon, 27 Jul 2026 00:00:00 +0800</pubDate>
</item>
```

把诗集摘要更新为：

```text
以枫、花、雪、月为意象，收录《雪满楼》《难弃》《秋》《念》等原创诗作。
```

- [ ] **Step 5: 更新 Atom**

把 feed 顶部 `<updated>` 改为：

```xml
<updated>2026-07-27T00:00:00+08:00</updated>
```

在第一个 `<entry>` 前插入：

```xml
<entry>
  <title>念</title>
  <link href="https://www.mrfung.cn/zh-Hans/writing/nian/"/>
  <id>https://www.mrfung.cn/zh-Hans/writing/nian/</id>
  <updated>2026-07-27T00:00:00+08:00</updated>
  <author>
    <name>郭清枫</name>
    <email>MrFung1231@icloud.com</email>
  </author>
  <rights>© 郭清枫。保留所有权利。未经授权不得转载或使用。</rights>
  <summary>天地越辽阔，那一颗尘埃越无法放下。</summary>
</entry>
```

同步把诗集摘要更新为四篇。

- [ ] **Step 6: 更新 README**

把“三篇诗作”相关说明更新为“四篇诗作”，并补充：

```markdown
- 《念》采用 C「北溟九天」视觉，以原创月轮、北溟水纹、星点、荧火和低透明度龙凰线稿表现诗中由个人记忆向天地神话扩大的尺度
- 《念》网页原诗以空行分为两节，不显示原稿段间的 `。。。`；原整理稿保持不变
- 《念》创作于乙未年二月初十（2015 年 3 月 29 日），发布于丙午年六月十四（2026 年 7 月 27 日）
```

目录说明增加 `nian.mjs`、`NianArticle.astro` 和 `/writing/nian/`。

- [ ] **Step 7: 运行发布入口测试**

```bash
cd site
npx playwright test tests/e2e/poetry-collection.spec.ts --project=desktop-chrome
```

Expected: 全部 PASS。

- [ ] **Step 8: 提交元数据与文档**

```bash
git add site/src/pages/sitemap.txt.ts \
  site/public/rss.xml \
  site/public/atom.xml \
  site/tests/e2e/poetry-collection.spec.ts \
  README.md
git commit -m "更新念订阅入口和项目说明"
```

---

### Task 6: 全量回归与视觉验收

**Files:**
- Modify only if a scoped defect is found: Tasks 1–5 listed files.

**Interfaces:**
- Consumes: 完整源码、测试和样式。
- Produces: 通过回归与视觉验收的 `site/dist`。

- [ ] **Step 1: 运行格式与完整单元测试**

```bash
git diff --check
cd site
npm run test:unit
```

Expected: `git diff --check` 无输出；全部单元测试 PASS。

- [ ] **Step 2: 运行完整 E2E**

```bash
cd site
npm run test:e2e
```

Expected: desktop-chrome 与 mobile-chrome 全部 PASS，无重试失败。

- [ ] **Step 3: 执行视觉验收**

先启动本地站点：

```bash
cd site
npm run dev -- --host 127.0.0.1 --port 4343
```

在浏览器检查：

```text
http://127.0.0.1:4343/zh-Hans/writing/nian/
http://127.0.0.1:4343/zh-Hans/writing/feng-hua-xue-yue/
```

核对矩阵：

```text
1440×900：浅色、深色
390×844：浅色、深色
390×844：Reduce Motion
打印预览：浅色
```

每个状态必须满足：

- 标题、双日期和首屏引句可读；
- 两节诗在桌面双列、手机单列，分节只靠空白；
- 24 行全部显示且无 `。。。`；
- 星点、荧火、水纹和龙凰不遮挡文字；
- Reduce Motion 下动画名称为 `none`，装饰仍可见；
- 无横向滚动；
- 《秋》↔《念》与返回诗集链接正确；
- 版权声明完整。

- [ ] **Step 4: 生产构建**

```bash
cd site
npm run build
```

Expected: Astro 构建成功，`site/dist` 至少包含：

```text
writing/nian/index.html
zh-Hans/writing/nian/index.html
ar/writing/nian/index.html
writing/feng-hua-xue-yue/index.html
rss.xml
atom.xml
sitemap.txt
```

- [ ] **Step 5: 构建产物事实检查**

```bash
rg -n "乙未年二月初十|丙午年六月十四|北溟有异兽|由 OpenAI Codex 基于作品文本生成" \
  site/dist/writing/nian/index.html \
  site/dist/zh-Hans/writing/nian/index.html
rg -n "。。。" site/dist/writing/nian site/dist/zh-Hans/writing/nian
find site/dist -type f | wc -l
```

Expected:

- 第一条命令匹配所有关键文案；
- 第二条命令无输出且退出码为 1；
- 文件数量较发布《秋》后的 375 个至少增加 13 个《念》HTML 页面。

- [ ] **Step 6: 如有缺陷，按对应测试先红后绿修复**

只修改缺陷所属文件；新增或强化能复现缺陷的测试，先确认失败，再修复并重复 Steps 1–5。没有缺陷时不创建空提交。

---

### Task 7: 同步静态产物、提交并发布

**Files:**
- Modify: 仓库根目录由 `site/dist` 生成的 HTML、CSS、XML 和 sitemap。

**Interfaces:**
- Consumes: Task 6 验证通过的 `site/dist`。
- Produces: GitHub Pages 可直接发布的 `master`。

- [ ] **Step 1: 同步构建产物**

从仓库根目录执行，不使用 `--delete`：

```bash
cp -R site/dist/. .
```

这会覆盖对应生成文件，但不会删除源码、文档或未被构建生成的文件。

- [ ] **Step 2: 核对静态产物范围**

```bash
git status --short
git diff --check
git diff --shortstat
```

Expected:

- 新增无前缀及 12 种语言的 `writing/nian/index.html`；
- 更新首页、文章目录、诗集入口和《秋》页面；
- 更新根目录 `rss.xml`、`atom.xml`、`sitemap.txt` 与 `_astro` 指纹资源；
- 不包含 `.superpowers/`、`site/node_modules/`、测试报告或原整理稿。

- [ ] **Step 3: 静态产物冒烟检查**

```bash
rg -n "念|丙午年六月十四|北溟有异兽" \
  writing/nian/index.html \
  zh-Hans/writing/nian/index.html \
  zh-Hans/writing/feng-hua-xue-yue/index.html
rg -n "。。。" writing/nian zh-Hans/writing/nian
```

Expected: 第一条匹配；第二条无输出且退出码为 1。

- [ ] **Step 4: 提交最终静态页面**

```bash
git add .
git commit -m "发布念北溟九天诗作页面"
```

提交前确认 `git diff --cached --shortstat` 总变更不超过项目单次提交 2000 行约束；如果生成文件超过该值，先提交源码与测试，再单独提交生成产物。

- [ ] **Step 5: 推送线上**

```bash
git push origin master
```

Expected: push 成功，`origin/master` 指向最终发布提交。

- [ ] **Step 6: 线上验证**

```bash
curl -I https://www.mrfung.cn/zh-Hans/writing/nian/
curl -sS https://www.mrfung.cn/zh-Hans/writing/nian/ | \
  rg "丙午年六月十四|北溟有异兽|© 郭清枫"
```

Expected: HTTP 200，正文匹配发布日期、首屏引句和版权署名。
