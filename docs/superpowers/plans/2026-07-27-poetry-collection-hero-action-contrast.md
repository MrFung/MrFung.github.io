# 《枫花雪月》“开始阅读”按钮对比度修复实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复《枫花雪月》首屏“开始阅读”按钮在浅色模式下文字与背景近乎同色的问题，同时保持现有版式、主题和交互不变。

**Architecture:** 保留诗集组件与主题结构，只把诗集通用链接选择器改为低优先级的 `:where(a)` 写法，让按钮已有的米白文字声明正常生效。使用 Playwright 先锁定当前失败的实际计算颜色，再运行完整测试、构建并同步静态发布文件。

**Tech Stack:** Astro 7、CSS、Playwright、Node.js、GitHub Pages 静态输出

## Global Constraints

- 采用作者已确认的 A 方案。
- 浅色模式保持深青按钮背景，文字恢复为 `#fffaf0`。
- 暗色模式、悬停枫红背景、键盘聚焦轮廓均保持现有样式。
- 不改变按钮尺寸、位置、圆角、字重、间距、文案或链接目标。
- 不改变诗集卡片、版权链接和其他链接的既有颜色。
- 打印样式继续隐藏首屏按钮。
- 不修改诗集原整理稿。
- 不自动推送线上；完成本地验证后先交由作者确认。

---

## 文件职责与变更范围

- `site/tests/e2e/poetry-collection.spec.ts`
  - 新增“开始阅读”按钮在浅色、暗色、悬停和聚焦状态下保持米白文字的回归测试。
- `site/src/styles/poetryCollection.css`
  - 将诗集通用链接规则从 `.poetry-collection a` 改为 `.poetry-collection :where(a)`。
- 以下构建产物由 Astro 重新生成并从 `site/dist` 同步，不手工编辑：
  - `writing/feng-hua-xue-yue/index.html`
  - `en/writing/feng-hua-xue-yue/index.html`
  - `zh-Hans/writing/feng-hua-xue-yue/index.html`
  - `zh-Hant/writing/feng-hua-xue-yue/index.html`
  - `ja/writing/feng-hua-xue-yue/index.html`
  - `ko/writing/feng-hua-xue-yue/index.html`
  - `es/writing/feng-hua-xue-yue/index.html`
  - `fr/writing/feng-hua-xue-yue/index.html`
  - `de/writing/feng-hua-xue-yue/index.html`
  - `pt-BR/writing/feng-hua-xue-yue/index.html`
  - `it/writing/feng-hua-xue-yue/index.html`
  - `ru/writing/feng-hua-xue-yue/index.html`
  - `ar/writing/feng-hua-xue-yue/index.html`

### Task 1: 测试驱动修复按钮文字对比度

**Files:**
- Modify: `site/tests/e2e/poetry-collection.spec.ts`
- Modify: `site/src/styles/poetryCollection.css:19`
- Generate: `site/dist/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/en/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/zh-Hans/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/zh-Hant/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/ja/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/ko/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/es/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/fr/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/de/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/pt-BR/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/it/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/ru/writing/feng-hua-xue-yue/index.html`
- Generate: `site/dist/ar/writing/feng-hua-xue-yue/index.html`
- Sync: 仓库根目录对应的 13 个 `writing/feng-hua-xue-yue/index.html`

**Interfaces:**
- Consumes: `.poetry-collection__hero-action` 现有链接结构及 `#fffaf0` 文字声明。
- Produces: 通用链接低优先级规则 `.poetry-collection :where(a)`；按钮在浅色和暗色模式中的计算文字颜色均为 `rgb(255, 250, 240)`。

- [ ] **Step 1: 新增按钮颜色回归测试**

在 `site/tests/e2e/poetry-collection.spec.ts` 的“诗集入口保持静态轻量且只有一个主标题”测试之后加入：

```ts
test(
  '开始阅读按钮在明暗模式和交互状态保持米白文字',
  async ({ page }) => {
    const expectedTextColor = 'rgb(255, 250, 240)';

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(collectionPath);

      const action = page.locator(
        '.poetry-collection__hero-action'
      );

      await expect(action).toHaveAttribute(
        'href',
        '/writing/snow-full-tower/'
      );
      await expect(action).toHaveCSS(
        'color',
        expectedTextColor
      );

      await action.hover();
      await expect(action).toHaveCSS(
        'color',
        expectedTextColor
      );

      await action.focus();
      await expect(action).toBeFocused();
      await expect(action).toHaveCSS(
        'color',
        expectedTextColor
      );
    }
  }
);
```

- [ ] **Step 2: 运行目标测试并确认它因当前颜色覆盖而失败**

Run:

```bash
cd site
npx playwright test tests/e2e/poetry-collection.spec.ts \
  --project=desktop-chrome \
  -g "开始阅读按钮"
```

Expected: FAIL；浅色模式实际得到 `rgb(36, 52, 58)`，而不是 `rgb(255, 250, 240)`。

- [ ] **Step 3: 实施最小生产代码修复**

在 `site/src/styles/poetryCollection.css` 中仅替换通用链接选择器：

```css
.poetry-collection :where(a) {
  color: inherit;
}
```

不修改 `.poetry-collection__hero-action` 的背景、颜色、尺寸或交互样式。

- [ ] **Step 4: 运行目标测试并确认通过**

Run:

```bash
cd site
npx playwright test tests/e2e/poetry-collection.spec.ts \
  --project=desktop-chrome \
  -g "开始阅读按钮"
```

Expected: `1 passed`。

- [ ] **Step 5: 运行完整测试**

Run:

```bash
cd site
npm run test
```

Expected:

- 单元测试 `29 passed`；
- Playwright 端到端测试 `260 passed`；
- 无失败、错误或新增警告。

- [ ] **Step 6: 正式构建网站**

Run:

```bash
cd site
npm run build
```

Expected: Astro 构建成功，输出 `222 page(s) built`。

- [ ] **Step 7: 同步静态发布文件**

从仓库根目录运行：

```bash
rsync -a site/dist/ ./
```

该命令只覆盖或新增构建产物，不删除源码、文档或其他仓库文件。

- [ ] **Step 8: 核对构建目录与发布目录**

从仓库根目录运行：

```bash
mismatchCount=0
fileCount=0
while IFS= read -r -d '' sourceFile; do
  relativePath=${sourceFile#site/dist/}
  fileCount=$((fileCount + 1))
  if [ ! -f "$relativePath" ] ||
    ! cmp -s "$sourceFile" "$relativePath"; then
    echo "MISMATCH $relativePath"
    mismatchCount=$((mismatchCount + 1))
  fi
done < <(find site/dist -type f -print0)
echo "DIST_FILES=$fileCount MISMATCHES=$mismatchCount"
```

Expected: `DIST_FILES=375 MISMATCHES=0`。

- [ ] **Step 9: 进行明暗模式视觉检查**

启动构建预览：

```bash
cd site
npm run preview -- --host 127.0.0.1 --port 4342
```

使用 Playwright 分别以以下配置打开
`http://127.0.0.1:4342/zh-Hans/writing/feng-hua-xue-yue/`：

- 桌面浅色：`1440 × 900`
- 桌面暗色：`1440 × 900`
- 移动浅色：`390 × 844`
- 移动暗色：`390 × 844`

保存首屏截图到：

```text
/tmp/poetry-collection-action-desktop-light.png
/tmp/poetry-collection-action-desktop-dark.png
/tmp/poetry-collection-action-mobile-light.png
/tmp/poetry-collection-action-mobile-dark.png
```

逐张确认：

- “开始阅读”为深青或暗色背景上的米白文字；
- 悬停后为枫红背景上的米白文字；
- 标题、背景四字和按钮位置无变化；
- 移动端没有横向溢出。

- [ ] **Step 10: 检查差异与格式**

Run:

```bash
git diff --check
git status -sb
git diff --stat
git diff -- site/src/styles/poetryCollection.css \
  site/tests/e2e/poetry-collection.spec.ts
```

Expected:

- `git diff --check` 无输出；
- 源码仅有一处选择器变化和一项回归测试；
- 构建产物只反映同一选择器变化；
- 不包含诗歌内容、日期、解读或版权改动。

- [ ] **Step 11: 提交修复**

```bash
git add \
  site/src/styles/poetryCollection.css \
  site/tests/e2e/poetry-collection.spec.ts \
  writing/feng-hua-xue-yue/index.html \
  en/writing/feng-hua-xue-yue/index.html \
  zh-Hans/writing/feng-hua-xue-yue/index.html \
  zh-Hant/writing/feng-hua-xue-yue/index.html \
  ja/writing/feng-hua-xue-yue/index.html \
  ko/writing/feng-hua-xue-yue/index.html \
  es/writing/feng-hua-xue-yue/index.html \
  fr/writing/feng-hua-xue-yue/index.html \
  de/writing/feng-hua-xue-yue/index.html \
  pt-BR/writing/feng-hua-xue-yue/index.html \
  it/writing/feng-hua-xue-yue/index.html \
  ru/writing/feng-hua-xue-yue/index.html \
  ar/writing/feng-hua-xue-yue/index.html
git commit -m "修复诗集开始阅读按钮对比度"
```

- [ ] **Step 12: 提交后复核并交由作者确认**

Run:

```bash
git status -sb
git log -2 --oneline
```

Expected: 工作区干净；`master` 仅领先远端本次设计文档和按钮修复提交。

向作者提供本地预览地址和四张明暗模式截图。未收到明确“发布”确认前，不运行 `git push`。

## 计划自审

- 规格覆盖：问题根因、A 方案、明暗模式、悬停、聚焦、链接目标、打印边界、静态同步和发布门禁均有对应步骤。
- 范围控制：只修改一个 CSS 选择器和一项回归测试；构建产物由 Astro 生成。
- 类型一致：测试使用现有 `collectionPath` 和 `.poetry-collection__hero-action`，不新增运行时接口。
- 占位符检查：没有 `TBD`、`TODO`、待定实现或未定义方法。
