import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { makeActivityFit } from '../fixtures/trail-tools/activity-fit.mjs';
import { timedGpx, timedTcx } from '../fixtures/trail-tools/routes.mjs';

const homePath = '/zh-Hans/';
const toolsPath = '/zh-Hans/tools/';
const fuelingPath = '/zh-Hans/tools/fueling-calculator/';
const wallpaperPath = '/zh-Hans/tools/trail-race-wallpaper/';
const campPath = '/zh-Hans/writing/fuga-trail-camp/';

test('首页统一入口打开越野跑工具目录，训练营和课程入口可用', async ({ page }) => {
  await page.goto(homePath);
  await expect(page.getByText('ITRA 441', { exact: true })).toBeVisible();
  const entry = page.getByRole('link', { name: '越野跑工具', exact: true });
  await expect(entry).toHaveAttribute('href', toolsPath);
  await expect(page.getByRole('link', { name: '打开补给计算器' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: '打开越野赛屏保生成器' })).toHaveCount(0);
  const camp = page.locator('.writing-list .article-card').filter({
    has: page.getByRole('heading', { name: 'FUGA 大坡王训练营', exact: true }),
  });
  await expect(camp.getByRole('link', { name: '阅读', exact: true })).toHaveAttribute('href', campPath);

  await entry.click();
  await expect(page).toHaveURL(toolsPath);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('越野跑工具');
  const tools = page.getByRole('main');
  await expect(tools.locator('.article-card')).toHaveCount(2);
  await expect(tools.getByRole('link', { name: '打开越野赛屏保生成器' })).toHaveAttribute('href', wallpaperPath);
  await tools.getByRole('link', { name: '打开补给计算器' }).click();
  await expect(page).toHaveURL(fuelingPath);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('补给计算器');

  await page.goto(toolsPath);
  await page.getByLabel('语言', { exact: true }).selectOption('ja');
  await expect(page).toHaveURL('/ja/tools/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('トレイルランニングツール');
  await expect(page.getByRole('link', { name: '打开越野赛屏保生成器' })).toHaveAttribute('href', '/ja/tools/trail-race-wallpaper/');

  for (const path of [campPath, `${campPath}courses/nutrition/`, `${campPath}courses/fueling/`]) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: '打开补给计算器' })).toHaveAttribute('href', fuelingPath);
  }

  const sitemap = await (await page.request.get('/sitemap.txt')).text();
  expect(sitemap).toContain(`https://www.mrfung.cn${toolsPath}\n`);
  expect(sitemap).toContain(`https://www.mrfung.cn${fuelingPath}`);
  expect(sitemap).toContain(`https://www.mrfung.cn${wallpaperPath}`);
});

test('屏保用真实 GPX 排跨日过站，换色后下载高清 PNG', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(wallpaperPath);
  await expect(page.locator('.tw-steps [aria-current="step"]')).toHaveCSS('background-color', 'rgb(163, 40, 88)');
  await page.getByLabel('选择 GPX 文件').setInputFiles({
    name: 'local-test.gpx',
    mimeType: 'application/gpx+xml',
    buffer: Buffer.from(timedGpx),
  });
  await expect(page.getByRole('status')).toContainText('已填入 1 个候选中途站');
  await expect(page.getByText('170 m', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '下一步 · 站点和目标' }).click();
  await expect(page.getByLabel('中途站名')).toHaveValue('溪边站');
  await page.getByLabel('组别').fill('体验组');
  await page.getByLabel('目标用时（含停留，分钟）').fill('120');
  await page.getByLabel('首枪起跑').fill('2026-12-12T23:00');
  await page.getByLabel('停留（分）').first().fill('5');
  await page.getByLabel('首枪关门', { exact: true }).first().fill('2026-12-13T00:30');
  await page.getByLabel('首枪关门', { exact: true }).last().fill('2026-12-13T01:00');
  await page.getByRole('button', { name: '添加后续枪次' }).click();
  await page.getByLabel('后续枪次起跑').fill('2026-12-13T00:15');

  await page.getByRole('button', { name: '下一步 · 预览屏保' }).click();
  await expect(page.getByText('移动 115 分 + 停留 5 分 = 2:00。终点压关门，余量 0 分。')).toBeVisible();
  await expect(page.getByText('Maple', { exact: true })).toBeVisible();
  await expect(page.getByText('个人小红书 · 182426224')).toBeVisible();
  const authorCode = page.getByRole('img', { name: 'Maple 的小红书二维码' });
  await expect(authorCode).toBeVisible();
  await expect.poll(() => authorCode.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(247);
  const color = page.getByRole('button', { name: '岩蓝' });
  await color.click();
  await expect(color).toHaveAttribute('aria-pressed', 'true');
  await page.getByText('查看每枪到站、离站和关门').click();
  await expect(page.getByText(/终点 · 到 12\/13 02:15 · 推算关门 12\/13 02:15/)).toBeVisible();

  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: '下载 PNG', exact: true }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toContain('青溪验收赛道');
  const bytes = await readFile(await download.path());
  expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  expect(bytes.readUInt32BE(16)).toBe(1440);
  expect(bytes.readUInt32BE(20)).toBe(3120);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('官方站表可带着不同里程一同使用，重新上传保留手填内容', async ({ page }) => {
  await page.goto(wallpaperPath);
  await page.getByRole('button', { name: '下一步 · 站点和目标' }).click();
  await page.getByLabel('赛事名称').fill('青溪官方组');
  await page.getByLabel('目标用时（含停留，分钟）').fill('90');
  await page.getByText('粘贴站点表').click();
  const stationTable = page.getByLabel('站名、累计公里、停留分钟、首枪关门');
  await stationTable.fill('活动补给站,8,5,\n官方终点,14,0,');
  await page.getByRole('button', { name: '用此表替换站点' }).click();
  await expect(page.getByLabel('终点站名')).toHaveValue('官方终点');
  await stationTable.fill('损坏的第一行,5,0,\n不应替换,10,8,');
  await page.getByRole('button', { name: '用此表替换站点' }).click();
  await expect(page.getByText('终点的停留须为 0 分钟。')).toBeVisible();
  await expect(page.getByLabel('终点站名')).toHaveValue('官方终点');

  await page.getByRole('button', { name: '上一步', exact: true }).click();
  await page.getByLabel('选择 GPX 文件').setInputFiles({
    name: 'race.gpx', mimeType: 'application/gpx+xml', buffer: Buffer.from(timedGpx),
  });
  await expect(page.getByText(/已保留手填站表/)).toBeVisible();
  await page.getByRole('button', { name: '下一步 · 站点和目标' }).click();
  await expect(page.getByLabel('赛事名称')).toHaveValue('青溪官方组');
  await expect(page.getByLabel('目标用时（含停留，分钟）')).toHaveValue('90');
  await expect(page.getByLabel('累计公里', { exact: true }).last()).toHaveValue('14');

  await page.getByRole('button', { name: '下一步 · 预览屏保' }).click();
  await expect(page.getByText(/站表 14\.00 km，GPX 11\.12 km/)).toBeVisible();
  await page.getByText('附加署名与二维码', { exact: true }).click();
  const extraCode = page.getByLabel('附加二维码（可选）');
  const validPng = await page.getByLabel('锁屏高清预览').screenshot();
  await extraCode.setInputFiles({ name: 'local.png', mimeType: 'image/png', buffer: validPng });
  await expect(page.getByText('已读取 local.png。')).toBeVisible();
  await extraCode.setInputFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not a PNG') });
  await expect(page.getByText(/预览保留上一次有效图片/)).toBeVisible();
  await expect(page.getByRole('button', { name: '下载 PNG' })).toBeEnabled();
  await page.getByRole('button', { name: '移除附加二维码' }).click();
  await expect(page.getByText('已移除图片。')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Maple 的小红书二维码' })).toBeVisible();
});

test('补给快算按航点供水状态更新携水，食物可自动搭配并复制', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(fuelingPath);
  await expect(page.locator('[data-total="carbs"]')).toHaveText('180');
  await expect(page.locator('[data-total="fluid"]')).toHaveText('1,500');
  await expect(page.locator('[data-total="sodium"]')).toHaveText('900');

  await page.getByRole('button', { name: '导入 GPX', exact: true }).click();
  await page.getByLabel('选择路线 GPX').setInputFiles({
    name: 'refill.gpx', mimeType: 'application/gpx+xml', buffer: Buffer.from(timedGpx),
  });
  await expect(page.locator('#fuel-track-info')).toContainText('青溪验收赛道');
  await expect(page.locator('#fuel-water-check')).toContainText('需携水 1,500 mL');
  await page.getByLabel('预计到达（分钟）').fill('90');
  await page.getByLabel('供水状态').selectOption('open');
  await expect(page.locator('#fuel-water-check')).toContainText('需携水 750 mL');
  await page.getByLabel('容器容量（mL）').fill('600');
  await expect(page.locator('#fuel-water-check')).toContainText('还差 150 mL');
  await page.getByLabel('供水状态').selectOption('closed');
  await expect(page.locator('#fuel-water-check')).toContainText('需携水 1,500 mL');
  await expect(page.locator('#fuel-legs')).toContainText('起跑 → 溪边站');
  await expect(page.locator('#fuel-legs')).toContainText('溪边站 → 终点');

  await page.getByRole('button', { name: '添加补水点' }).click();
  await page.getByLabel('距起点（km）').last().fill('2');
  await page.getByLabel('预计到达（分钟）').last().fill('140');
  await page.getByLabel('供水状态').last().selectOption('open');
  await expect(page.locator('#fuel-water-check')).toContainText('站点里程与到达时间有冲突');


  await page.getByRole('button', { name: '选补给品', exact: true }).click();
  await page.getByRole('button', { name: '自动组合', exact: true }).click();
  await expect(page.locator('#fuel-food-result')).toContainText('碳水 180 g / 目标 180 g');
  await expect(page.locator('#fuel-food-result')).toContainText('钠 900 mg / 目标 900 mg');
  await expect(page.locator('#fuel-packing')).toContainText('携带');
  await page.getByRole('button', { name: '复制清单' }).click();
  await expect(page.locator('#fuel-copy-status')).toContainText('已复制');
  expect(await page.evaluate(async () => navigator.clipboard.readText())).toContain('1,500 mL');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('历史 GPX、TCX、FIT 保留可用字段并提供同类活动热量参考', async ({ page }) => {
  await page.goto(fuelingPath);
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  const input = page.getByLabel('导入活动文件');
  for (const [name, data, format, elapsed, timer, calories] of [
    ['history.gpx', timedGpx, 'GPX', '180', '', ''],
    ['history.tcx', timedTcx, 'TCX', '175', '170', '1240'],
    ['history.fit', makeActivityFit(), 'FIT', '175', '170', '1350'],
  ] as const) {
    await input.setInputFiles({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(data) });
    await expect(page.locator('#fuel-history-status')).toContainText(format);
    await expect(page.locator('[data-record=elapsedMinutes]')).toHaveValue(elapsed);
    await expect(page.locator('[data-record=timerMinutes]')).toHaveValue(timer);
    await expect(page.locator('[data-record=caloriesKcal]')).toHaveValue(calories);
  }
  await expect(page.locator('[data-record=kind]')).toHaveValue('trail');
  await page.getByLabel('本次距离（km）').fill('24.5');
  await page.getByLabel('本次爬升（m）').fill('1100');
  await page.getByLabel('两次活动强度相近').check();
  await expect(page.locator('#fuel-kcal')).toContainText('1,389 kcal');
  await expect(page.locator('[data-source=elapsedMinutes]')).toHaveText('FIT 设备摘要');
  await page.getByLabel('比对用时').selectOption('timer');
  await expect(page.locator('#fuel-kcal')).toContainText('填写本次预计计时器用时');
  await page.getByLabel('本次预计计时器用时（分钟）').fill('190');
  await expect(page.locator('#fuel-kcal')).toContainText('应在对应的经过用时以内');
  await page.getByLabel('本次预计计时器用时（分钟）').fill('170');
  await expect(page.locator('#fuel-kcal')).toContainText('1,350 kcal（计时器用时）');
  await page.getByLabel('比对用时').selectOption('elapsed');

  await page.getByLabel('确认同一线路').check();
  await page.getByLabel('本次距离（km）').fill('60');
  await expect(page.getByLabel('确认同一线路')).not.toBeChecked();
  await expect(page.locator('#fuel-kcal')).toContainText('暂无可比估算');
  await page.getByLabel('本次活动类型').selectOption('road');
  await expect(page.locator('#fuel-kcal')).toContainText('暂无可比估算');
  await page.reload();
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await expect(page.locator('[data-record=caloriesKcal]')).toHaveValue('1350');
});

test('实测汗率按单次训练称重计算，并保留输入的饮水目标', async ({ page }) => {
  await page.goto(fuelingPath);
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await page.getByText('实测出汗率（可选）', { exact: true }).click();
  await page.getByLabel('运动前体重（kg）').fill('70');
  await page.getByLabel('运动后体重（kg）').fill('69.5');
  await page.getByLabel('喝了多少（mL）').fill('750');
  await page.getByLabel('运动中排尿（mL）').fill('250');
  await page.getByLabel('实测用时（分钟）').fill('120');
  await expect(page.locator('#fuel-sweat-rate')).toContainText('500 mL/h');
  await expect(page.locator('[data-total=fluid]')).toHaveText('1,500');
});

test('从演示切换到实际 GPX 会清除演示数据并保留明确修改的字段', async ({ page }) => {
  await page.goto(wallpaperPath);
  await page.getByRole('button', { name: '载入演示赛道' }).click();
  await page.getByRole('button', { name: '下一步 · 站点和目标' }).click();
  await expect(page.getByLabel('首枪起跑')).toHaveValue('2026-12-12T23:00');
  await page.getByLabel('组别').fill('我的真实组别');
  await page.getByRole('button', { name: '上一步', exact: true }).click();
  await page.getByLabel('选择 GPX 文件').setInputFiles({
    name: 'my-race.gpx', mimeType: 'application/gpx+xml', buffer: Buffer.from(timedGpx),
  });
  await expect(page.locator('#tw-file-status')).toContainText('my-race.gpx');
  await page.getByRole('button', { name: '下一步 · 站点和目标' }).click();
  await expect(page.getByLabel('首枪起跑')).toHaveValue('');
  await expect(page.getByLabel('目标用时（含停留，分钟）')).toHaveValue('');
  await expect(page.getByLabel('地点')).toHaveValue('');
  await expect(page.getByLabel('后续枪次起跑')).toHaveCount(0);
  await expect(page.getByLabel('组别')).toHaveValue('我的真实组别');
  await expect(page.getByLabel('中途站名')).toHaveValue('溪边站');
});

test('快算用小时分钟与运动条件生成参考量，并能直接搭配食物', async ({ page }) => {
  await page.goto(fuelingPath);
  await page.getByLabel('小时', { exact: true }).fill('1');
  await page.getByLabel('分钟', { exact: true }).fill('30');
  await page.getByLabel('运动强度').selectOption('steady');
  await page.getByRole('combobox', { name: '出汗情况', exact: true }).selectOption('warm');
  await expect(page.locator('[data-hourly=carbs]')).toHaveText('45 g/小时');
  await expect(page.locator('[data-hourly=fluid]')).toHaveText('650 mL/小时');
  await expect(page.locator('[data-hourly=sodium]')).toHaveText('390 mg/小时');
  await expect(page.locator('[data-total=carbs]')).toHaveText('67.5');
  await expect(page.locator('[data-total=fluid]')).toHaveText('975');
  await expect(page.locator('[data-total=sodium]')).toHaveText('585');
  await page.getByRole('button', { name: '按目标搭配补给品' }).click();
  await expect(page.getByRole('button', { name: '选补给品', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#fuel-food-result')).toContainText('目标 67.5 g');
  await expect(page.locator('#fuel-packing')).toContainText('携带');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('旧版的手动目标会恢复，自动与手动可反复切换', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'fuga.fueling.v1.goals';
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ minutes: 125, carbs: 48, fluid: 620, sodium: 0 }));
    }
  });
  await page.goto(fuelingPath);
  await expect(page.getByLabel('小时', { exact: true })).toHaveValue('2');
  await expect(page.getByLabel('分钟', { exact: true })).toHaveValue('5');
  const carbs = page.getByLabel('碳水（g/小时）');
  await expect(carbs).toHaveValue('48');
  await carbs.fill('36');
  await expect(page.locator('[data-total=carbs]')).toHaveText('75');
  await page.getByRole('button', { name: '恢复自动估算' }).click();
  await expect(carbs).toBeHidden();
  await expect(page.locator('[data-hourly=carbs]')).toHaveText('45 g/小时');
  await page.reload();
  await page.getByRole('button', { name: '自定义每小时目标' }).click();
  await expect(carbs).toHaveValue('36');
});

test('短训练、空用时和历史回填都在快算里正确显示', async ({ page }) => {
  await page.goto(fuelingPath);
  const hours = page.getByLabel('小时', { exact: true });
  const minutes = page.getByLabel('分钟', { exact: true });
  await hours.fill('0');
  await minutes.fill('45');
  await expect(page.locator('[data-total=carbs]')).toHaveText('0');
  await expect(page.locator('[data-total=sodium]')).toHaveText('0');
  await expect(page.locator('#fuel-guidance')).toContainText('按口渴');
  await minutes.fill('60');
  await expect(page.locator('#fuel-error')).toContainText('分钟应小于 60');
  await expect(page.getByRole('button', { name: '按目标搭配补给品' })).toBeDisabled();
  await hours.fill('');
  await minutes.fill('');
  await expect(page.locator('#fuel-error')).toContainText('请填写大于零的用时');
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await page.getByRole('button', { name: '采用历史经过用时' }).click();
  await expect(hours).toHaveValue('2');
  await expect(minutes).toHaveValue('55');
  await expect(page.locator('[data-total=carbs]')).toHaveText('175');

  await page.getByRole('button', { name: '导入 GPX', exact: true }).click();
  await page.getByLabel('选择路线 GPX').setInputFiles({
    name: 'timed-route.gpx', mimeType: 'application/gpx+xml',
    buffer: Buffer.from(timedGpx.replace('T03:00:00Z', 'T02:45:15Z')),
  });
  await page.getByRole('button', { name: /采用记录用时/ }).click();
  await expect(hours).toHaveValue('2');
  await expect(minutes).toHaveValue('45.25');
  await expect(page.locator('[data-total=carbs]')).toHaveText('165.25');
});
