import { expect, test } from '@playwright/test';

const campPath = '/zh-Hans/writing/fuga-trail-camp/';

test('FUGA 专题的正式订阅条目指向中文首页', async ({ page }) => {
  const rss = await (await page.request.get('/rss.xml')).text();
  const atom = await (await page.request.get('/atom.xml')).text();
  const url = `https://www.mrfung.cn${campPath}`;
  const item = rss.match(/<item>[\s\S]*?<\/item>/g)?.find(entry => entry.includes(url));
  const entry = atom.match(/<entry>[\s\S]*?<\/entry>/g)?.find(item => item.includes(url));

  expect(item).toBeDefined();
  expect(entry).toBeDefined();
  expect(item).toContain(`<link>${url}</link>`);
  expect(item).toContain('<pubDate>Mon, 07 Dec 2026 00:00:00 +0800</pubDate>');
  expect(entry).toContain(`<link href="${url}"/>`);
  expect(entry).toContain('<updated>2026-12-07T00:00:00+08:00</updated>');
});

test('FUGA 从中文博客首页的文章卡片直达专题', async ({ page }) => {
  await page.goto('/zh-Hans/');
  const link = page.locator(`a[href="${campPath}"]`);
  const card = page.locator('main .writing-list .article-card').filter({ has: link });

  await expect(card).toHaveCount(1);
  await expect(card.getByRole('heading', { level: 3, name: 'FUGA 大坡王训练营' })).toBeVisible();
  await card.getByRole('link', { name: '阅读' }).click();
  await expect(page).toHaveURL(campPath);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('FUGA 大坡王');
});

test('FUGA 从文章目录进入山野专题并读取课程正文', async ({ page }) => {
  await page.goto('/zh-Hans/writing/');
  const teaser = page.locator(`a[href="${campPath}"]`);
  await expect(teaser).toHaveCount(1);
  await expect(page.locator('.article-card').filter({ has: teaser })).toBeVisible();
  await teaser.click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('FUGA 大坡王');
  await page.getByRole('link', { name: '课程笔记', exact: true }).click();
  await expect(page.locator('main .fuga-entries article')).toHaveCount(11);
  await page.locator('main .fuga-entries article a').first().click();
  await expect(page.locator('main article section h2').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: '课件内容' })).toBeVisible();
  await expect(page.locator('main iframe, main object, main embed, main video, main a[href$=".pdf"], main a[href$=".mp4"]')).toHaveCount(0);
});

test('FUGA 比赛计划与策略支持分段查表和展开课件', async ({ page }) => {
  await page.goto(`${campPath}courses/`);
  const link = page.getByRole('link', { name: '比赛计划与策略', exact: true });
  await expect(link).toHaveAttribute('href', `${campPath}courses/race-strategy/`);
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('比赛计划与策略');
  const outline = page.getByRole('navigation', { name: '课程目录' });
  await outline.getByRole('link', { name: '用折算距离求基础配速' }).click();
  await expect(page.getByRole('table', { name: '云丘山课堂配速表' })).toBeVisible();
  const stations = page.getByRole('table', { name: /云丘山分段计划/ });
  const times = stations.getByRole('cell', { name: /^\d{1,2}:\d{2}:\d{2}$/ });
  await expect(times).toHaveCount(19);
  expect(await times.evaluateAll(cells => cells.every(cell => {
    const range = document.createRange();
    range.selectNodeContents(cell);
    return range.getClientRects().length === 1;
  }))).toBe(true);
  const splits = page.getByRole('table', { name: '温岭课堂简表，分段用时以分钟计' });
  await expect(splits.getByRole('row').last()).toHaveText('总用时300270307');
  await outline.getByRole('link', { name: '课件内容' }).click();
  const slide = page.locator('#course-slides details').filter({ hasText: '温岭黄金海岸' });
  await slide.locator('summary').click();
  await expect(slide.locator('ul')).toContainText('合计 307 分钟');
  await expect(page.locator('main iframe, main object, main embed, main video, main a[href$=".pdf"], main a[href$=".mp4"]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('FUGA 的九张校正版 GIF 可以开始和停止', async ({ page }) => {
  const response = await page.goto(`${campPath}technique/`);
  expect(response?.ok()).toBe(true);
  const figures = page.locator('.fuga-motion');
  await expect(figures).toHaveCount(9);
  const first = figures.first();
  const image = first.locator('img');
  const still = await image.getAttribute('src');
  expect(still).toMatch(/\.webp$/);
  await first.getByRole('button', { name: '播放循环 GIF · 上坡三要点' }).click();
  await expect(image).toHaveAttribute('src', /\.gif$/);
  await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(792);
  await first.getByRole('button', { name: '停止播放 GIF · 上坡三要点' }).click();
  await expect(image).toHaveAttribute('src', still!);
});

test('FUGA 首页聚焦课程和动作，现场照片有独立分区', async ({ page }) => {
  await page.goto(campPath);
  const topics = page.getByRole('region', { name: '课程与动作' });
  await expect(topics.getByRole('link')).toHaveCount(3);
  await expect(topics.getByRole('link', { name: '课程笔记', exact: true })).toBeVisible();
  await expect(topics.getByRole('link', { name: '上下山基本功', exact: true })).toBeVisible();
  const gallery = page.getByRole('region', { name: '训练现场' });
  await expect(gallery.locator('figure')).toHaveCount(14);
  await expect(gallery.getByRole('link', { name: '2026-12-20' })).toHaveAttribute(
    'href', 'https://m.alltuu.com/album/2596e16342ebfac3741b3b2d70d9b969/?from=qrCode&menu=live',
  );
  await expect(gallery.locator('img[src*="/photos/w4-"]')).toHaveCount(6);
  await expect(gallery.locator('#w4-group a')).toHaveAttribute('href', /w4-group-1280\.webp$/);
  await expect(gallery.getByRole('link', { name: '2026-12-13' })).toHaveAttribute(
    'href', 'https://m.alltuu.com/album/65c008627e69e1b4ea1d5ef1ce6ae525/?from=appmessage&menu=live',
  );
  const newPhotos = gallery.locator('img[src*="/photos/w3-"], img[src*="/photos/w4-"]');
  await expect(newPhotos).toHaveCount(10);
  for (const photo of await newPhotos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveAttribute('alt', /.+/);
    await expect.poll(() => photo.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  for (const path of ['journal/', 'journal/week-1/', 'journal/week-2/', 'journal/week-3/', 'fueling/']) {
    expect((await page.request.get(`${campPath}${path}`)).status()).toBe(404);
  }

  const lesson = await page.goto('/ar/writing/fuga-trail-camp/courses/nutrition/');
  expect(lesson?.ok()).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('main')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('main table').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('FUGA 周会与录播分组，四节新课各有正文、表格和可展开的课件', async ({ page }) => {
  for (const [slug, topic, key, slides] of [
    ['weekly-4', '线上周会', '122 人', 11],
    ['weekly-5', '线上周会', '37 分 09 秒', 4],
    ['weekly-6', '线上周会', '138 份', 16],
    ['race-day', '录播课', '154 份', 18],
  ] as const) {
    await page.goto(`${campPath}courses/`);
    const group = page.getByRole('region', { name: topic, exact: true });
    const href = `${campPath}courses/${slug}/`;
    await group.locator(`a[href="${href}"]`).click();
    await expect(page).toHaveURL(href);
    const companion = page.locator('.fuga-article-header a[href*="/courses/"]');
    const related = { 'weekly-4': 'recovery', 'weekly-5': 'race-strategy', 'weekly-6': 'race-day', 'race-day': 'weekly-6' };
    await expect(companion).toHaveAttribute('href', `${campPath}courses/${related[slug]}/`);
    await expect(page.locator('main article')).toContainText(key);
    await expect(page.getByRole('table').first()).toBeVisible();
    await page.getByRole('navigation', { name: '课程目录' }).getByText('课件内容').click();
    const deck = page.locator('#course-slides details');
    await expect(deck).toHaveCount(slides);
    await deck.last().locator('summary').click();
    await expect(deck.last().locator('ul')).toBeVisible();
    await expect(page.locator('main :is(video,iframe,object,embed,a[href$=".pdf"])')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('FUGA 第七次周会可从课程目录跳到四城案例和出站检查表', async ({ page }) => {
  await page.goto(`${campPath}courses/`);
  const weekly = page.getByRole('region', { name: '线上周会', exact: true });
  await expect(weekly.getByRole('article')).toHaveCount(7);
  await expect(page.getByRole('region', { name: '录播课', exact: true }).getByRole('article')).toHaveCount(4);
  await weekly.getByRole('link', { name: /^综合答疑/ }).click();
  await expect(page).toHaveURL(`${campPath}courses/weekly-7/`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('综合答疑');
  const outline = page.getByRole('navigation', { name: '课程目录' });
  await expect(outline.getByRole('link')).toHaveCount(24);
  for (const city of ['上海', '深圳', '广州', '杭州']) {
    const link = outline.getByRole('link', { name: new RegExp(`^${city}`) }).first();
    const target = await link.getAttribute('href');
    await link.click();
    await expect(page.locator(`${target} h2`)).toBeInViewport();
  }
  await outline.getByRole('link', { name: /手指/ }).click();
  await expect(page.getByRole('table', { name: '出站前的三项检查' })).toBeVisible();
  await expect(page.getByRole('table', { name: '三档计划的使用条件' })).toBeVisible();
  await expect(page.locator('main article')).toContainText('9 分多钟');
  await expect(page.locator('main :is(#course-slides,video,iframe,object,embed,a[href$=".pdf"])')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('FUGA 跑前激活目录可直达 13 个动作，图解按顺序展示', async ({ page }) => {
  await page.goto(campPath);
  await page.getByRole('region', { name: '课程与动作' }).getByRole('link', { name: '跑前激活与专项训练' }).click();
  await expect(page).toHaveURL(`${campPath}activation/`);
  const index = page.getByRole('navigation', { name: '动作速查' });
  await expect(index.getByRole('link')).toHaveCount(13);
  await index.getByRole('link', { name: /前倾小碎步/ }).click();
  await expect(page.locator('#drill-13')).toBeInViewport();
  await expect(page.locator('#drill-13')).toContainText('1 至 2 分钟');
  await expect(page.locator('main figure img')).toHaveCount(13);
  for (const img of await page.locator('main figure img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(500);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
