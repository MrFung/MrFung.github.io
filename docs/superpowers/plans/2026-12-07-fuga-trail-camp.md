# FUGA 大坡王训练营杭州站专题实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付可阅读、可跟练的杭州站训练营本地网页预览，并保存精选高清原片。

**Architecture:** 在 `/writing/fuga-trail-camp/` 下生成首页、课程目录、十一节课程、上下山基本功和跑前激活图解页面。Astro 读取按主题分开的中文资料，套用现有 `BaseLayout`。图片使用响应式 WebP，动作使用校正版 GIF。

**Tech Stack:** 现有 Astro 7、原生 HTML/CSS、Playwright、GitHub Pages。

## 全局约束

- 首页按已选的「山野专题」继续细化。专题正文以中文呈现，导航接入站点十二种语言。
- 把讲课整理和课件内容转成可索引、可复制的网页正文。进入站点的图片使用集体照或郭清枫侧身、背身照。
- 九个动作使用原校正版 GIF，页面可播放和停止，未启动时展示静态图。
- 高清原片保存在训练营资料目录。使用现有 Astro 构建流程生成本地预览，用户确认样式后进入上传阶段。个人正面照单独获得许可后才可纳入。

## 1. 资料和照片

**文件** `site/src/content/fugaCamp/` 和 `site/public/assets/img/fuga-trail-camp/`。

- [x] 从十一套讲课资料转出讲义章节和课件要点，把 20 页动作手册编为网页结构化数据。
- [x] 核对四本喔图相册与本地日期、画面和原片尺寸，精选后保留原片，网页使用 640 与 1280 像素版。
- [x] 从动作校正版 ZIP 提取 9 个可循环 GIF 及静态首帧。检查文件名编号和讲义的动作对应关系。

## 2. 网页和路由

**文件** `site/src/content/fugaCamp.mjs`、`site/src/components/fuga/`、`site/src/styles/fugaCamp*.css`、两组专题 Astro 路由、文章目录和站点地图。

- [x] 先运行 `npm run test:e2e -- --grep "FUGA"`，确认专题入口及正文测试在原站点失败。
- [x] 复用 `BaseLayout` 和 `localizedPath` 生成无前缀及 12 种语言路径。课程页面用段落、列表、表格和原课件提要。动作页面用同页文字和动图，图库按课次引用。
- [x] 更新文章入口、站点地图和订阅源。专题订阅条目的发布日期为 2026 年 12 月 7 日。

## 3. 核对和本地交付

- [x] 运行构建、现有单测和专题 Playwright 测试。核验专题各页、图片、9 个 GIF、窄屏深浅色和从文章目录进入的路径。
- [x] 审查源码及生成产物，核对专题素材清单。在本机打开完整专题，把本地地址和高清照片目录交给用户确认。

## 4. 本地选稿修订

- [x] 首页设「课程笔记」「上下山基本功」和「跑前激活与专项训练」三个资料入口，训练照片单独分区。
- [x] 从静态路由、编译数据、站点地图及预览产物中撤下个人复盘与个人五小时补给页。保留课程讲义中的相关主题。
- [x] 核对桌面、手机和旧 URL 的响应。把新版作为干净的本地选稿分支交给用户确认。
