import { expect, test } from '@playwright/test';

const articlePath = '/writing/solo-journey/';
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

test.use({ javaScriptEnabled: false });

test(
  '一个人的旅行展示完整原诗、双日期、双解读和版权',
  async ({ page }) => {
    await page.goto(articlePath);

    await expect(
      page.getByRole('heading', {
        name: '一个人的旅行',
        level: 1,
      })
    ).toBeVisible();
    await expect(
      page.locator(
        'article.solo-journey-poem[lang="zh-Hans"][dir="ltr"]'
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        '创作于：乙未年二月初十（2015 年 3 月 29 日）'
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        '发布于：丙午年六月十四（2026 年 7 月 27 日）'
      )
    ).toBeVisible();

    const lines = page.locator(
      '.solo-journey-poem__lines > p'
    );
    await expect(lines).toHaveCount(37);
    await expect(lines.nth(1)).toHaveText(
      '可却是一次沉默的殤'
    );
    await expect(lines.nth(27)).toHaveText(
      '公交站点都换了'
    );
    await expect(lines.nth(28)).toHaveText('我坐过了站');
    await expect(lines.last()).toHaveText('……');

    await expect(
      page.getByRole('heading', { name: '作品解读' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'AI 解读' })
    ).toBeVisible();
    await expect(
      page.getByText(
        '由 OpenAI Codex 基于作品文本生成'
      )
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '版权声明' })
    ).toBeVisible();
    await expect(
      page.getByText('© 郭清枫。保留所有权利。')
    ).toBeVisible();
    await expect(page.locator('body')).not.toContainText(
      '依据原始 DOC 创建时间推定'
    );
  }
);

test(
  '一个人的旅行按约定顺序排列页面章节',
  async ({ page }) => {
    await page.goto(articlePath);

    const sectionOrder = await page
      .locator('article.solo-journey-poem')
      .evaluate((article) => {
        const selectors = [
          '.solo-journey-poem__poem',
          '.solo-journey-poem__interpretation',
          '.poem-ai-reading',
          '.poem-series-nav',
          '.solo-journey-poem__copyright',
        ];
        return selectors.map((selector) =>
          Array.from(article.children).findIndex(
            (element) => element.matches(selector)
          )
        );
      });

    expect(
      sectionOrder.every((index) => index >= 0)
    ).toBe(true);
    expect(sectionOrder).toEqual(
      [...sectionOrder].sort(
        (left, right) => left - right
      )
    );
  }
);

test(
  '雪夜旧站装饰具备动画和辅助技术边界',
  async ({ page }) => {
    await page.goto(articlePath);

    for (const selector of [
      '[data-solo-journey-snow]',
      '[data-solo-journey-road]',
      '[data-solo-journey-light]',
      '[data-solo-journey-stop]',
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

    await expect(
      page.locator('.solo-journey-poem__snowflake')
    ).toHaveCount(12);
    await expect(
      page.locator(
        '.solo-journey-poem__snowflake'
      ).first()
    ).not.toHaveCSS('animation-name', 'none');
    await expect(
      page.locator(
        '.solo-journey-poem__vehicle-light'
      )
    ).not.toHaveCSS('animation-name', 'none');
  }
);

test(
  '减少动态效果时雪花和车灯静止且构图可见',
  async ({ page }) => {
    await page.emulateMedia({
      reducedMotion: 'reduce',
    });
    await page.goto(articlePath);

    for (const selector of [
      '.solo-journey-poem__snowflake',
      '.solo-journey-poem__vehicle-light',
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
    await expect(
      page.locator('.solo-journey-poem__stop')
    ).toBeVisible();
  }
);

test(
  '390×844 保持连续单列且没有横向滚动',
  async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });
    await page.goto(articlePath);

    const layout = await page
      .locator('.solo-journey-poem')
      .evaluate((article) => {
        const poemInner = article.querySelector(
          '.solo-journey-poem__poem-inner'
        );
        return {
          hasHorizontalOverflow:
            document.documentElement.scrollWidth >
            window.innerWidth,
          poemGridColumns: poemInner
            ? getComputedStyle(poemInner)
                .gridTemplateColumns
            : '',
        };
      });

    expect(layout.hasHorizontalOverflow).toBe(false);
    expect(
      layout.poemGridColumns.trim().split(/\s+/)
    ).toHaveLength(1);
  }
);

test(
  '浅色和深色模式保留旧站构图与可读文字',
  async ({ page }) => {
    for (const colorScheme of [
      'light',
      'dark',
    ] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(articlePath);

      await expect(
        page.locator('.solo-journey-poem__hero')
      ).not.toHaveCSS('background-image', 'none');
      await expect(
        page.locator('.solo-journey-poem__stop')
      ).toBeVisible();
      await expect(
        page.locator('.solo-journey-poem__lines p').first()
      ).toHaveCSS('color', 'rgb(231, 238, 235)');
    }
  }
);

for (const locale of locales) {
  test(
    `${locale} 外壳保留中文原诗与按创作日期排列的导航`,
    async ({ page }) => {
      await page.goto(`/${locale}${articlePath}`);
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        locale
      );
      await expect(
        page.locator(
          'article.solo-journey-poem[lang="zh-Hans"][dir="ltr"]'
        )
      ).toContainText('公交站点都换了');
      await expect(
        page.locator('.poem-series-nav__collection')
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/feng-hua-xue-yue/`
      );
      await expect(
        page.getByRole('link', {
          name: '上一篇 · 秋',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/autumn/`
      );
      await expect(
        page.getByRole('link', {
          name: '下一篇 · 念',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/nian/`
      );
    }
  );
}

test('专属样式不污染其他路由', async ({ page }) => {
  const styles = () =>
    page.locator(
      'style[data-page-stylesheet="solo-journey"]'
    );

  await page.goto('/de/about/');
  await expect(styles()).toHaveCount(0);
  await page.goto('/de/writing/solo-journey/');
  await expect(styles()).toHaveCount(1);
});
