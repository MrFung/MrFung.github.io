# 《念》“荧火争辉”解读修订实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将《念》网页中“荧火与皓月”的作品解读、AI 解读和情绪轨迹统一修订为“看见悬殊仍欲争辉”的作者确认含义。

**Architecture:** 保持页面组件、样式和原诗完全不变，只修改 `site/src/content/nian.mjs` 的结构化文案。先在内容单元测试和页面浏览器测试中加入精确语义断言，再修改内容源；正式构建后同步 `site/dist/` 到仓库发布根目录。

**Tech Stack:** Astro 7、原生 ESM 内容模块、Node.js Test Runner、Playwright、静态 GitHub Pages 构建。

## Global Constraints

- 采用已确认的“克制中带不屈”写法：既保留荧火与皓月的巨大悬殊，也明确不肯熄灭、不愿认输和仍欲争辉。
- 只修改作品解读第二节、AI 解读第二节与 AI 情绪轨迹。
- 不修改《念》原诗、原始作品文件、整理稿、其他解读、日期、导航、版权、页面结构、视觉或动效。
- 网页中不得继续出现“荧火与皓月，写出不可企及”“仰望中的距离”或“明知不可企及的无力”。
- 不增加依赖，不创建分支；在当前 `master` 上实施。
- 完成后运行内容单元测试、《念》桌面与移动端浏览器测试、全量单元测试和正式构建。

---

## File Structure

- Modify: `site/tests/unit/nian-content.test.mjs` — 锁定确认后的解读标题、核心语义、情绪轨迹和旧表述删除。
- Modify: `site/tests/e2e/nian.spec.ts` — 验证网页实际渲染确认后的作品解读与 AI 解读。
- Modify: `site/src/content/nian.mjs` — 《念》网页唯一结构化内容源。
- Generated: `site/dist/**` — Astro 正式构建产物，不直接手改。
- Generated: `writing/nian/index.html`、`{locale}/writing/nian/index.html` — 从 `site/dist/` 同步到发布根目录的静态页面。

### Task 1: 用测试锁定“悬殊中仍欲争辉”的解读

**Files:**
- Modify: `site/tests/unit/nian-content.test.mjs`
- Modify: `site/tests/e2e/nian.spec.ts`
- Test: `site/tests/unit/nian-content.test.mjs`
- Test: `site/tests/e2e/nian.spec.ts`

**Interfaces:**
- Consumes: `NIAN_INTERPRETATION`、`NIAN_AI_READING` from `site/src/content/nian.mjs`
- Produces: 对确认文案与旧错误表述的精确回归保护

- [ ] **Step 1: 在内容单元测试中加入新语义和旧表述排除断言**

在 `锁定念的作品解读和 AI 解读` 测试中加入：

```js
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
```

- [ ] **Step 2: 在浏览器测试中加入页面级文案断言**

在 `念展示完整原诗、双日期、双解读和版权` 之后新增：

```ts
test('念将荧火与皓月解读为悬殊中仍欲争辉', async ({ page }) => {
  await page.goto(articlePath);

  await expect(
    page.getByRole('heading', {
      name: '荧火与皓月，写出悬殊中的争辉',
    })
  ).toBeVisible();
  await expect(
    page.getByText(/不肯熄灭、不愿认输的意志/)
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: '二、从荧火到皓月：悬殊之中的争辉',
    })
  ).toBeVisible();
  await expect(
    page.getByText(/仍不肯放弃、不愿屈服的倔强/)
  ).toBeVisible();
  await expect(page.locator('.poem-ai-reading__trajectory')).toContainText(
    '看见悬殊 → 不肯屈服'
  );
  await expect(page.locator('article.nian-poem')).not.toContainText(
    '明知不可企及的无力'
  );
});
```

- [ ] **Step 3: 运行定向测试并确认红灯**

Run:

```bash
cd site
node --test tests/unit/nian-content.test.mjs
npx playwright test tests/e2e/nian.spec.ts --project=desktop-chrome -g "悬殊中仍欲争辉"
```

Expected:

- 单元测试因缺少“悬殊中的争辉”而失败。
- 浏览器测试因找不到新标题而失败。

### Task 2: 修改唯一内容源并让测试转绿

**Files:**
- Modify: `site/src/content/nian.mjs`
- Test: `site/tests/unit/nian-content.test.mjs`
- Test: `site/tests/e2e/nian.spec.ts`

**Interfaces:**
- Consumes: Task 1 的精确语义断言
- Produces: `NianArticle.astro` 自动渲染的确认版结构化文案

- [ ] **Step 1: 修改作品解读第二节**

将第二节改为：

```js
    Object.freeze({
      index: '二',
      eyebrow: '对照',
      title: '荧火与皓月，写出悬殊中的争辉',
      body:
        '荧火极微，月晖极盛。两者并置，首先写出光亮与力量的巨大悬殊，也像是在写自我与所念之人的距离。但“怎堪”并不只是退却的自问：明知微光难敌皓月，仍在追问如何靠近，甚至如何以荧火之微与皓月争辉。这里既有清醒的自知，也有不肯熄灭、不愿认输的意志。',
    }),
```

- [ ] **Step 2: 修改 AI 解读第二节**

将标题和原单段正文替换为标题与两段正文：

```js
  Object.freeze({
    type: 'heading',
    text: '二、从荧火到皓月：悬殊之中的争辉',
  }),
  Object.freeze({
    type: 'quote',
    lines: Object.freeze(['不知荧荧之火', '怎堪皓月之晖']),
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '荧火和皓月的悬殊，让思念多了一层自我衡量。诗中的人清楚自己微小，也知道皓月之辉近乎不可企及；然而这种自知并没有导向退缩。',
  }),
  Object.freeze({
    type: 'paragraph',
    text:
      '“怎堪”既是追问，也是迎难而上的起点：即使只能发出微弱的光，也要寻找靠近、匹配乃至与皓月争辉的可能。因此，“不能放下”不只是执着，还包含明知差距巨大仍不肯放弃、不愿屈服的倔强。',
  }),
```

- [ ] **Step 3: 修改情绪轨迹**

```js
    steps: Object.freeze([
      '记起容颜',
      '目送远去',
      '无法挽留',
      '看见悬殊',
      '不肯屈服',
      '放大天地',
      '拒绝万般珠华',
      '回到唯一的一颗',
    ]),
```

- [ ] **Step 4: 运行定向测试并确认绿灯**

Run:

```bash
cd site
node --test tests/unit/nian-content.test.mjs
npx playwright test tests/e2e/nian.spec.ts --project=desktop-chrome -g "悬殊中仍欲争辉"
```

Expected: 所有定向测试通过。

- [ ] **Step 5: 运行《念》桌面与移动端回归及全量单元测试**

Run:

```bash
cd site
npm run test:unit
npx playwright test tests/e2e/nian.spec.ts
```

Expected:

- 全量单元测试 0 failures。
- 《念》桌面与移动端测试 0 failures。

- [ ] **Step 6: 检查差异并提交内容源与测试**

Run:

```bash
git diff --check
git status --short
git add site/src/content/nian.mjs site/tests/unit/nian-content.test.mjs site/tests/e2e/nian.spec.ts
git commit -m "修正念荧火与皓月解读"
```

Expected: 独立提交只包含内容源和两份测试。

### Task 3: 构建、同步并核验线上页面

**Files:**
- Generated: `site/dist/**`
- Generated: `writing/nian/index.html`
- Generated: `en/writing/nian/index.html`
- Generated: `zh-Hans/writing/nian/index.html`
- Generated: `zh-Hant/writing/nian/index.html`
- Generated: `ja/writing/nian/index.html`
- Generated: `ko/writing/nian/index.html`
- Generated: `es/writing/nian/index.html`
- Generated: `fr/writing/nian/index.html`
- Generated: `de/writing/nian/index.html`
- Generated: `pt-BR/writing/nian/index.html`
- Generated: `it/writing/nian/index.html`
- Generated: `ru/writing/nian/index.html`
- Generated: `ar/writing/nian/index.html`

**Interfaces:**
- Consumes: Task 2 通过测试的 `site/src/content/nian.mjs`
- Produces: GitHub Pages 可直接发布的确认版静态页面

- [ ] **Step 1: 运行正式构建**

Run:

```bash
cd site
npm run build
```

Expected: Astro build 成功，`/writing/nian/` 及 12 个本地化地址全部生成。

- [ ] **Step 2: 同步构建产物并抽查静态页面**

Run:

```bash
rsync -a site/dist/ ./
rg -n "悬殊中的争辉|不肯熄灭、不愿认输|悬殊之中的争辉|仍不肯放弃、不愿屈服|看见悬殊.*不肯屈服" zh-Hans/writing/nian/index.html
```

Expected: 五个确认语义均出现在静态页面中。

- [ ] **Step 3: 提交静态发布文件**

Run:

```bash
git diff --check
git add writing/nian en/writing/nian zh-Hans/writing/nian zh-Hant/writing/nian ja/writing/nian ko/writing/nian es/writing/nian fr/writing/nian de/writing/nian pt-BR/writing/nian it/writing/nian ru/writing/nian ar/writing/nian
git commit -m "发布念荧火争辉解读修订"
```

Expected: 只提交构建生成的《念》各语言静态页面。

- [ ] **Step 4: 推送并核验线上内容**

Run:

```bash
git push origin master
curl -sS -L https://www.mrfung.cn/zh-Hans/writing/nian/ | rg -o "悬殊中的争辉|不肯熄灭、不愿认输|悬殊之中的争辉|仍不肯放弃、不愿屈服|看见悬殊|不肯屈服" | sort -u
```

Expected: 推送成功，线上页面返回全部确认关键词。

- [ ] **Step 5: 最终状态检查**

Run:

```bash
git status --porcelain
git rev-parse --short HEAD
```

Expected: 工作区干净，并记录最终提交号。
