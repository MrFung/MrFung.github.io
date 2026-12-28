# MrFung GitHub Pages

这是 `www.mrfung.cn` 的 GitHub Pages 站点。

## 技术栈

- Astro 7
- 静态导出
- GitHub Pages
- 自动跟随系统浅色 / 深色模式
- 固定文案支持 12 种语言，一次只展示当前语言
- 首次访问跟随浏览器语言，支持全站手动切换并记住选择
- 文章创作内容保持发布时原文；现有自我介绍保留中英双语原文
- 设计文章《怪兽小太阳驿站设计》以中文原文发布，并在各语言站点中保留原文
- 《怪兽小太阳驿站设计》是确定设计的持续展示页，不保留方案比选、选定过程等过程性文案
- 最终设计文章完整展示 A-01 至 A-13 正式图册与 13 张最终效果图，后续修订沿用现有页面地址
- KMP 三端性能技术白皮书以中文原文发布，公开真机数据、工程边界和选型结论
- 《枫花雪月》作为郭清枫原创诗集的统一入口，以《雪满楼》为卷首代表作，并按创作日期从近到远排列《雪满楼》《秋》《一个人的旅行》《念》《难弃》
- 五篇诗作均以中文原文发布，依次展示作品解读和明确标注“由 OpenAI Codex 基于作品文本生成”的 AI 解读
- 五篇诗作分别展示创作时间与发布日期，并同时标明农历干支日期和公历日期
- 《雪满楼》采用原创矢量雪景，《秋》采用含大雁、落叶动画的“晚秋归途”视觉，《一个人的旅行》采用含三月雪、旧站牌与远处车灯动画的“错站之后”视觉，《念》采用含星点、荧光、水面与龙凰剪影动画的“北溟九天”视觉，《难弃》采用“寒水成冰”视觉，均兼容减少动态效果
- 《念》网页原诗以空行分为两节，不显示原稿段间的 `。。。`；原整理稿保持不变
- 《念》创作于乙未年二月初十（2015 年 3 月 29 日），发布于丙午年六月十四（2026 年 7 月 27 日）
- 《一个人的旅行》创作于乙未年二月初十（2015 年 3 月 29 日），发布于丙午年六月十四（2026 年 7 月 27 日）；原诗保持连续 37 行并保留末尾 `……`
- 原创作品未经郭清枫事先书面授权不得转载、复制、改编、商业使用或用于人工智能模型训练、语料库和数据集
- 技术文章的图表使用原生 HTML/CSS 与内联数据，不依赖第三方图表库或 CDN
- 设计文章按 640 / 1200 / 1800 像素生成响应式 WebP；首屏仅立即加载总览图，其余图片按滚动位置延迟加载，点击可查看大图
- BillLoopr 与 RosterSlate 可直接打开与 App 设置一致的语言页面
- BillLoopr 的 12 种语言产品页首屏、页尾和应用目录提供 App Store 下载入口，下载可用性依 Apple 账户的商店地区而定，简体中文和繁体中文页面明确说明中国大陆区暂未上架。产品介绍随 App Store 已发布版本更新。

## 目录

- `site/`：Astro 源码项目
- `site/src/pages/`：页面源码
- `site/src/content/poetryCollection.mjs`：锁定《枫花雪月》元数据和五篇诗作按创作日期排列的诗集编排
- `site/src/content/autumn.mjs`、`site/src/content/soloJourney.mjs`、`site/src/content/snowFullTower.mjs`、`site/src/content/nanQi.mjs`、`site/src/content/nian.mjs`：锁定五篇诗作的原诗、双日期、作品解读和 AI 解读
- `site/src/content/poetryShared.mjs`：集中维护 AI 标识和郭清枫完整版权信息
- `site/src/components/PoetryCollectionArticle.astro`、`site/src/components/AutumnArticle.astro`、`site/src/components/SoloJourneyArticle.astro`、`site/src/components/NianArticle.astro`：渲染诗集入口及《秋》《一个人的旅行》《念》的沉浸式作品页
- `site/src/components/PoemDateMeta.astro`、`site/src/components/PoemAiReading.astro`、`site/src/components/PoemSeriesNav.astro`：渲染双日期、AI 解读和诗集导航
- `site/src/components/PoetryCollectionTeaser.astro`：渲染首页与文章目录共用的诗集专题入口
- `site/src/pages/writing/feng-hua-xue-yue/index.astro`、`site/src/pages/writing/autumn/index.astro`、`site/src/pages/writing/nian/index.astro`：无前缀兼容入口
- `site/src/pages/[locale]/[...path].astro`：生成诗集与诗作的 12 种语言页面地址
- `site/public/`：构建时复制到发布目录的静态资源
- `site/public/assets/img/monster-sun-station-design/`：怪兽小太阳驿站设计文章图纸与现场图片
- `site/scripts/buildMonsterSunAssets.mjs`：从最终设计总包生成网站响应式图片资源
- 根目录 HTML/CSS/XML：`npm run build` 后从 `site/dist` 复制出来的发布产物

## 常用命令

```bash
cd site
npm install
npm run assets:monster-sun
npm run build
npm run test:unit
npm run test:e2e
```

构建完成后，将 `site/dist` 内容复制到仓库根目录并提交。
