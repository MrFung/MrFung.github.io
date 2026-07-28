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

test('念的深色阅读区保持高对比文字', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(articlePath);

  for (const selector of [
    '.nian-poem__stanza p',
    '.poem-ai-reading__body p',
    '.nian-poem__copyright p',
  ]) {
    await expect(page.locator(selector).first()).toHaveCSS(
      'color',
      'rgb(220, 233, 235)'
    );
  }

  await expect(page.locator('.nian-poem__hero-line')).toHaveCSS(
    'color',
    'rgb(21, 58, 66)'
  );
  await expect(
    page.locator('.poem-ai-reading__body blockquote p').first()
  ).toHaveCSS('color', 'rgb(185, 216, 216)');
});

const locales = [
  'en',
  'zh-Hans',
  'zh-Hant',
  'ja',
  'ko',
  'es',
  'fr',
  'de',
  'pt-BR',
  'it',
  'ru',
  'ar',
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
      page.getByRole('link', {
        name: '上一篇 · 一个人的旅行',
      })
    ).toHaveAttribute(
      'href',
      `/${locale}/writing/solo-journey/`
    );
    await expect(
      page.getByRole('link', {
        name: '下一篇 · 难弃',
      })
    ).toHaveAttribute(
      'href',
      `/${locale}/writing/nan-qi/`
    );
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
