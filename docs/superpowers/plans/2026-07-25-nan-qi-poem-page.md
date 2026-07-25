# 《难弃》作品页实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将郭清枫原创诗作《难弃》按已确认的 A「寒水成冰」方案发布到 MrFung 网站，并提供完整日期、中性作品解读和版权声明。

**Architecture:** 使用独立内容模块作为题名、日期、原诗、解读和版权的唯一事实源；使用独立 Astro 组件与页面专属 CSS 渲染作品；沿用现有 `BaseLayout`、`LocalizedPage`、12 个语言外壳、首页/文章目录、sitemap、RSS 与 Atom 机制。最终运行 Astro 静态构建并将 `site/dist` 同步到仓库根目录，由 GitHub Pages 发布。

**Tech Stack:** Astro 7、原生 HTML/CSS、Node.js Test Runner、Playwright、GitHub Pages

## Global Constraints

- 正式方案固定为 A「寒水成冰」，网站不保留 A/B/C 切换器或方案比较文案。
- 标题固定为《难弃》，作者固定为郭清枫，创作日期固定为 `2013-12-13`，展示为“二〇一三年十二月十三日”。
- 日期依据保留在内容模块中：`依据原始 DOC 创建时间推定`，作品页不额外展示推定说明。
- 所有语言地址均保留同一份简体中文原诗、作品解读和版权声明，不制作译文。
- 作品解读保持中性，不出现“我的理解”“我认为”“在我看来”“我的推荐”。
- 版权声明必须包含禁止未经授权转载、复制、改编、商业使用及 AI 模型训练、语料库或数据集使用的完整条款。
- 页面必须支持移动端、`prefers-reduced-motion` 和打印回退；不引入第三方依赖或远程图片。
- 单个代码文件不超过 400 行，单个函数不超过 50 行。
- 用户已明确要求不创建分支，在当前 `master` 直接实现、提交和推送。

---

## File Structure

- `site/src/content/nanQi.mjs`：作品元数据、原诗、解读和版权唯一事实源。
- `site/src/components/NanQiArticle.astro`：A 方案的首屏、原诗、解读、结语和版权语义结构。
- `site/src/styles/nanQi.css`：A 方案桌面视觉、寒水渐变和冰面动效。
- `site/src/styles/nanQiModes.css`：手机端、深色、减少动态效果与打印适配。
- `site/src/pages/writing/nan-qi/index.astro`：无前缀兼容地址。
- `site/tests/unit/nan-qi-content.test.mjs`：内容、日期、版权、解读语气和样式约束。
- `site/tests/e2e/nan-qi.spec.ts`：作品页、12 个语言地址、入口、订阅源和移动端验证。
- `site/src/components/LocalizedPage.astro`：本地化作品路由、标题、描述和专属样式。
- `site/src/pages/[locale]/[...path].astro`：生成 12 个本地化作品地址。
- `site/src/pages/index.astro`、`site/src/pages/writing/index.astro`：无前缀入口。
- `site/src/pages/sitemap.txt.ts`、`site/public/rss.xml`、`site/public/atom.xml`：发现与订阅。
- `README.md`：项目事实源补充《难弃》发布信息。

### Task 1: 锁定作品内容与样式契约

**Files:**
- Create: `site/tests/unit/nan-qi-content.test.mjs`
- Create: `site/src/content/nanQi.mjs`
- Create: `site/src/styles/nanQi.css`
- Create: `site/src/styles/nanQiModes.css`

**Interfaces:**
- Produces: `NAN_QI_META`、`NAN_QI_STANZAS`、`NAN_QI_INTERPRETATION`、`NAN_QI_COPYRIGHT`
- `NAN_QI_META.path` 固定为 `/writing/nan-qi/`

- [ ] **Step 1: 编写失败的内容与样式测试**

```js
test('锁定难弃题名、完整日期和原诗', () => {
  assert.equal(NAN_QI_META.title, '难弃');
  assert.equal(NAN_QI_META.author, '郭清枫');
  assert.equal(NAN_QI_META.createdAt, '2013-12-13');
  assert.equal(NAN_QI_META.createdAtDisplay, '二〇一三年十二月十三日');
  assert.equal(NAN_QI_META.path, '/writing/nan-qi/');
  assert.deepEqual(NAN_QI_STANZAS.flat(), expectedLines);
});
```

测试同时断言解读不含第一人称判断、版权含书面授权和 AI 数据用途限制、CSS 包含 `@keyframes nan-qi-water-drift`、减少动态效果与打印回退，且不含远程 URL。

- [ ] **Step 2: 运行测试确认 RED**

Run: `cd site && node --test tests/unit/nan-qi-content.test.mjs`

Expected: FAIL，提示 `src/content/nanQi.mjs` 不存在。

- [ ] **Step 3: 实现内容模块与 A 方案样式**

将已确认预览的内容原样迁入 `nanQi.mjs`，补充：

```js
publishedAt: '2026-07-25',
description: '郭清枫原创诗作《难弃》：从人生错过写到情感执着，在寒水成冰之后仍未放弃。',
summary: '从人生错过到寒水成冰，冷透彻骨，仍未放弃。',
path: '/writing/nan-qi/',
```

`nanQi.css` 以 `.nan-qi` 为唯一根作用域，复用确认稿的深蓝水面、由深到浅的原诗背景、单列解读和冰色结语；移除预览工具栏、`data-scheme` 和 B/C 方案规则。

- [ ] **Step 4: 运行测试确认 GREEN**

Run: `cd site && node --test tests/unit/nan-qi-content.test.mjs`

Expected: PASS，4 项通过。

### Task 2: 接入作品页与本地化路由

**Files:**
- Create: `site/tests/e2e/nan-qi.spec.ts`
- Create: `site/src/components/NanQiArticle.astro`
- Create: `site/src/pages/writing/nan-qi/index.astro`
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/[locale]/[...path].astro`

**Interfaces:**
- Produces: `<NanQiArticle />`，根节点为 `article.nan-qi[lang="zh-Hans"]`
- 页面样式标识为 `style[data-page-stylesheet="nan-qi"]`
- 本地化地址为 `/{locale}/writing/nan-qi/`

- [ ] **Step 1: 编写失败的页面、移动端和本地化测试**

```ts
test('难弃作品页展示完整原诗、解读和版权', async ({ page }) => {
  await page.goto('/writing/nan-qi/');
  await expect(page.getByRole('heading', { name: '难弃', level: 1 })).toBeVisible();
  await expect(page.getByText('几十载人生', { exact: true })).toBeVisible();
  await expect(page.getByText('却从未放弃', { exact: true })).toBeVisible();
  await expect(page.getByText('郭清枫 · 二〇一三年十二月十三日')).toBeVisible();
  await expect(page.getByRole('heading', { name: '作品解读' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '版权声明' })).toBeVisible();
});
```

其余用例覆盖冰面视觉、减少动态效果、390×844 无横向滚动、12 个语言外壳和页面专属样式隔离。

- [ ] **Step 2: 运行测试确认 RED**

Run: `cd site && PLAYWRIGHT_PORT=4332 npx playwright test tests/e2e/nan-qi.spec.ts --project=desktop-chrome`

Expected: FAIL，`/writing/nan-qi/` 为 404。

- [ ] **Step 3: 实现 Astro 组件与路由**

`NanQiArticle.astro` 直接渲染内容模块，首屏加入 `aria-hidden="true"` 的冰面视觉层；原诗按四节输出；落款使用 `createdAtDisplay`；解读标题固定为“作品解读”；版权联系使用 `mailto:`。

在 `LocalizedPage.astro` 中：

```js
const isNanQiArticle = routePath === NAN_QI_META.path;
```

将《难弃》纳入标题、描述、内联样式与最终组件分支；在动态路由数组中加入 `/writing/nan-qi/`。

- [ ] **Step 4: 运行页面测试确认 GREEN**

Run: `cd site && PLAYWRIGHT_PORT=4332 npx playwright test tests/e2e/nan-qi.spec.ts --project=desktop-chrome`

Expected: 页面主体、本地化、移动端和动效测试通过。

### Task 3: 接入入口、sitemap 与订阅源

**Files:**
- Modify: `site/src/components/LocalizedPage.astro`
- Modify: `site/src/pages/index.astro`
- Modify: `site/src/pages/writing/index.astro`
- Modify: `site/src/pages/sitemap.txt.ts`
- Modify: `site/public/rss.xml`
- Modify: `site/public/atom.xml`
- Modify: `README.md`
- Modify: `site/tests/e2e/nan-qi.spec.ts`

**Interfaces:**
- 首页和文章目录入口均使用 `NAN_QI_META.path`、`title`、`summary`
- 订阅源首条作品为《难弃》，作者为郭清枫，发布日期为 2026-07-25

- [ ] **Step 1: 编写失败的入口与订阅测试**

测试 `/`、`/writing/`、`/zh-Hans/`、`/zh-Hans/writing/` 都存在《难弃》卡片，并断言 sitemap、RSS、Atom 包含 `/zh-Hans/writing/nan-qi/`、版权和郭清枫署名。

- [ ] **Step 2: 运行测试确认 RED**

Run: `cd site && PLAYWRIGHT_PORT=4332 npx playwright test tests/e2e/nan-qi.spec.ts --project=desktop-chrome --grep "入口|订阅"`

Expected: FAIL，入口或订阅源尚未收录。

- [ ] **Step 3: 更新入口与订阅**

将《难弃》放在《雪满楼》之前作为最新诗作；RSS/Atom 更新构建时间，并新增独立条目；README 增加内容事实源和版权说明。

- [ ] **Step 4: 运行完整测试与构建**

Run:

```bash
cd site
npm run test:unit
npm run test:e2e
npm run build
```

Expected: 全部测试通过，Astro 静态构建成功。

### Task 4: 视觉验收、生成发布产物并上线

**Files:**
- Modify: repository root generated HTML/XML/assets from `site/dist`

- [ ] **Step 1: 启动生产预览并截图验收**

Run: `cd site && npm run preview -- --host 127.0.0.1 --port 4333`

检查 1440×900 与 390×844：标题、日期、冰面、四节原诗、作品解读、结语、版权、无横向滚动和减少动态效果。

- [ ] **Step 2: 同步构建产物到仓库根目录**

复制 `site/dist` 内容到仓库根目录，不删除仓库源码和文档。

- [ ] **Step 3: 检查差异并提交**

Run:

```bash
git diff --check
git diff --shortstat
git status --short
```

只暂存《难弃》源码、测试、文档和构建产物，提交信息：`发布难弃原创诗作`。

- [ ] **Step 4: 推送并验证线上地址**

Run: `git push origin master`

验证：

- `https://www.mrfung.cn/zh-Hans/writing/nan-qi/`
- 页面标题为《难弃》
- 完整日期、原诗、作品解读和版权声明可见
- 首页、文章目录、sitemap、RSS、Atom 均可发现作品
