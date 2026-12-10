# 越野补给与锁屏路书 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [x]) syntax for tracking.

**目标** 实现两款独立工具，交付真实文件可用的本地验收版。

**架构** Astro 构建独立静态路由。两款工具在浏览器端共享 GPX 路线测量模块，各自维护输入状态。屏保预览使用与导出相同的画布，补给记录与常用补给品可在当前浏览器保存。

**技术** Astro 7、ES 模块、原生表单、Canvas、Node 单测、Playwright。

## 全局约束

中文工具正文配站点现有十二语言导航。路线和用户历史不发往服务器。未确定的字段显示缺失，原始来源标签保留。只交付本地。

### Task 1: 共用轨迹解析和活动摘要

**Files:** site/src/lib/trail-tools/track.mjs、site/src/lib/trail-tools/activity.mjs、site/tests/unit/trail-track.test.mjs。

**Interfaces:** parseGpx(text) 返回 name、points、waypoints、distanceKm、ascentM、descentM、elapsedMinutes、heartRateBpm。points 中每项为 lat、lon、distanceKm、elevationM、timeMs、segment。无数据的单值为 null。waypoints 含 name、distanceKm、offsetMeters、ambiguous。trackLeg(track, startKm, endKm) 返回 distanceKm、ascentM、descentM。parseActivityFile(file) 返回 format、title、kind、distanceKm、ascentM、elapsedMinutes、timerMinutes、caloriesKcal、heartRateBpm、timeBasis、caloriesBasis。

- [x] 用分成两段的三点路线锁定距离不跨段连线、爬升和总时长：

    assert.equal(track.elapsedMinutes, 60);
    assert.equal(track.ascentM, 120);

- [x] 使用 DOMParser 解析 GPX/TCX。在浏览器动态加载 MIT 许可的 FIT 解码器。取活动摘要中的字段，保留出发到结束时间、计时器时间，以及设备卡路里口径。
- [x] 运行 npm run test:unit 和两个新页面的导入测试。

### Task 2: 越野赛屏保

**Files:** site/src/components/trail-tools/TrailWallpaper.astro、site/src/lib/trail-tools/wallpaper/、site/tests/unit/trail-wallpaper.test.mjs。

**Interfaces:** 消费任务 1 的 parseGpx、trackLeg。导出 createRacePlan(input) 和画布绘制入口。TrailWallpaper 为无参数页面正文组件，组件负责三个步骤和事件。

- [x] 用真实规则断言总移动与停留之和、离站关门、跨午夜后枪及终点零余量：

    assert.equal(plan.stations.at(-1).arriveMinute, 180);
    assert.equal(plan.stations.at(-1).departureMargin, 0);

- [x] 参照 trail-race-wallpaper 技能的 planning、layout、universal 和 production。确认点位顺序和关门。先按权重分配并取整，再验证或调整各段，始终守住总用时。
- [x] 按分步向导实现导入、站点/时间、预览。记录未覆盖的锁屏字段以便用户补充。使用同一绘图函数渲染预览和高清 PNG。
- [x] 单测通过后提供代码供独立复核。

### Task 3: 补给计算器

**Files:** site/src/components/trail-tools/FuelingCalculator.astro、site/src/lib/trail-tools/fueling/、site/tests/unit/trail-fueling.test.mjs。

**Interfaces:** 消费任务 1 的 parseGpx、trackLeg、parseActivityFile。FuelingCalculator 为无参数页面正文组件。纯模块负责全程/分段目标、历史比对、选品核对和组合。

- [x] 用课程演算的 180 分钟、60 g/h、500 mL/h、600 mg/L 锁定 180 g、1,500 mL、900 mg。补水点不可用时最长无水段必须合并。
- [x] 用活动热量缺失和路跑对当前越野的案例验证保留缺项和估算条件。对合适案例用 1,350 × 180 ÷ 175 的活动参考。
- [x] 实现食物标签和份量编辑。自动组合使用已经选择并填好标签的候选、可实际拆分的份量，输出摄入、携带和差额。未填营养不得被视为 0。
- [x] 把快算、GPX、历史和选品接入已选的视觉。用本地存储记住常用目标、补给品、历史摘要。
- [x] 单测通过后提供代码供独立复核。

### Task 4: 站内入口与本地打包

**Files:** site/src/content/trailTools.mjs、site/src/components/trail-tools/TrailToolPage.astro、site/src/components/trail-tools/TrailToolLinks.astro、site/src/pages/tools/[tool].astro、site/src/pages/[locale]/tools/[tool].astro、站点首页及训练营入口、site/tests/e2e/trail-tools.spec.ts。

- [x] 从首页核对两条地址。课程入口仅出现在营养和补给课。使用现有 BaseLayout、localizedPath 和文章卡片样式。
- [x] 自动浏览器测试上传 GPX、导入实际活动格式、计算补给组合、复制清单、预览跨日和下载 PNG。检查 1440 × 3120 PNG 的标头和尺寸。
- [x] 运行全站单测和浏览器回归，检查桌面与手机。静态构建复制到本地验收目录，并把通过验收检查的源代码保存到本地隔离分支。

## 2026-12-10 本地核验

- 静态构建 378 页，单测 64 项。使用同一份静态预览另行验证两个工具的 14 项桌面和手机端场景。
- 轨迹与图片在浏览器处理。补给页只保存设置、标签和活动摘要。实测汗率输入和屏保编辑内容保留在打开的页面。
- 验收版在本机 4388 端口查看，待用户确认后发布。

### 本地验收反馈的快算调整

- [x] 先测试小时分钟的合并和拆分、参考量的区间边界，以及旧目标的兼容。在 `quick-plan.mjs` 加入默认值和本机数据兼容逻辑。
- [x] 用 `FuelQuickPlan.astro` 和 `quick-panel.mjs` 接入既有 Astro 页面以及历史、路线和选品结果。首屏显示参考量，手动填写为可选操作。
- [x] 以桌面和窄屏验证从填写体育参数到搭配、导入用时回填、旧自定义保留和错误态。更新同一本地地址。

快算版静态构建 378 页，69 项单测和两款工具的 20 项桌面与手机回归通过。桌面、390 px 和 320 px 宽度已检查。

### 个人资料、历史实测和语言菜单

- [x] 用测试锁定按经过用时换算每小时摄入、钠浓度与缺失字段，以及同类、同天气条件判定。
- [x] 在参考历史接入可选资料、实际补给和体感、可保存的汗率与体重对照。将可用的历史量引用到快算，存储明示来源。
- [x] 验证语言菜单浅色、深色的对比和本地切换，验证每条历史及目标来源的持久化，更新本地验收地址。

本轮静态构建 378 页，75 项单测与 28 项静态预览用例通过。已核对本地地址上的浅色、深色和 320 px 至桌面宽度。

### 屏保生成器配色与小红书页脚

- [x] 用旧屏保可编辑源核对名称、账号和原码，用画布测试验证跨枪次与站点分页后的每张图均绘制完整署名。浏览器测试核对编辑器配色、署名原码和实际 PNG 下载。
- [x] 在编辑器应用「炭黑玫粉」的明暗配色。原码由站内静态资源提供，使用同一画布生成预览和下载图。在说明后绘制左署名、右原码，无论站点密度均预留底部空间。
- [x] 核对桌面和手机预览、密集站点、多枪分页、原码哈希与下载图。更新本地验收分支和预览地址。

静态构建 378 页，76 项单测和 24 项桌面与手机浏览器用例通过。以 320、390、760 和 1180 px 宽度核对明暗布局。下载的 1440 × 3120 演示 PNG 经离线识别，二维码内容与原码一致。

### 首页合并越野跑工具入口

- [x] 更新浏览器用例，核对首页单一入口、工具目录、两款工具和训练营文章入口。
- [x] 将两张原工具卡片移到 `/tools/` 目录。首页按钮组接入目录，生成各语言地址与站点地图。
- [x] 在桌面和手机核对入口、两款工具、课程直达链接及语言切换，更新本地验收版。

静态构建 391 页，76 项单测和 48 项桌面与手机浏览器用例通过。核对各语言首页显示 ITRA 441，工具目录能打开对应语言的两款工具。
