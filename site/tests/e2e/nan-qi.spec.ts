import { expect, test } from '@playwright/test';

const articlePath = '/writing/nan-qi/';
const forbiddenInterpretationCopy =
  /我的理解|我认为|在我看来|我的推荐/;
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
  '难弃作品页展示完整原诗、解读和版权',
  async ({ page }) => {
    await page.goto(articlePath);

    await expect(
      page.getByRole('heading', {
        name: '难弃',
        level: 1,
      })
    ).toBeVisible();
    await expect(
      page.locator('article.nan-qi[lang="zh-Hans"]')
    ).toBeVisible();
    await expect(
      page
        .locator('.nan-qi__poem')
        .getByText('几十载人生', { exact: true })
    ).toBeVisible();
    await expect(
      page
        .locator('.nan-qi__poem')
        .getByText('却从未放弃', { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText(
        '郭清枫 · 二〇一三年十二月十三日'
      )
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: '作品解读',
      })
    ).toBeVisible();
    await expect(
      page.getByText(
        '创作于：癸巳年十一月十一（2013 年 12 月 13 日）'
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        '发布于：丙午年六月十二（2026 年 7 月 25 日）'
      )
    ).toBeVisible();
    await expect(
      page.getByText('依据原始 DOC 创建时间推定')
    ).toHaveCount(0);
    await expect(
      page.locator('.nan-qi__interpretation')
    ).not.toContainText(forbiddenInterpretationCopy);
    await expect(
      page.locator('.poem-ai-reading')
    ).toContainText('《难弃》从“几十载人生”起笔');
    await expect(
      page.locator('.poem-ai-reading')
    ).not.toContainText('题目叫《几十载人生》');
    await expect(
      page.getByRole('heading', {
        name: '版权声明',
      })
    ).toBeVisible();
    await expect(
      page.getByText('© 郭清枫。保留所有权利。')
    ).toBeVisible();
    await expect(
      page.getByRole('link', {
        name: 'MrFung1231@icloud.com',
      })
    ).toHaveAttribute(
      'href',
      'mailto:MrFung1231@icloud.com'
    );
  }
);

test(
  '寒水冰面具备无障碍和减少动态效果',
  async ({ page }) => {
    await page.emulateMedia({
      reducedMotion: 'reduce',
    });
    await page.goto(articlePath);

    await expect(
      page.locator('[data-ice]')
    ).toBeVisible();
    await expect(
      page.locator('[data-ice]')
    ).toHaveAttribute('aria-hidden', 'true');
    await expect(
      page.locator('.nan-qi__ice')
    ).toHaveCSS('animation-name', 'none');
  }
);

test(
  '难弃顶部返回在 hero 前可见且可键盘访问',
  async ({ page }) => {
    await page.goto(articlePath);

    const article = page.locator('article.nan-qi');
    const topReturn = article.locator(
      ':scope > a.poem-top-return'
    );

    await expect(topReturn).toBeVisible();
    await expect(topReturn).toHaveAttribute(
      'href',
      '/writing/feng-hua-xue-yue/'
    );
    await topReturn.focus();
    await expect(topReturn).toBeFocused();
    expect(
      await article.evaluate((element) => [
        element.firstElementChild?.matches(
          'a.poem-top-return'
        ),
        element.firstElementChild?.nextElementSibling?.matches(
          'header.nan-qi__hero'
        ),
      ])
    ).toEqual([true, true]);
  }
);

test(
  '难弃打印时隐藏导航与水纹并保留日期正文双解读和版权',
  async ({ page }) => {
    await page.emulateMedia({
      media: 'print',
    });
    await page.goto(articlePath);

    await expect(page.locator('.site-nav')).toBeHidden();
    await expect(page.locator('.site-footer')).toBeHidden();
    await expect(
      page.locator('.poem-series-nav')
    ).toBeHidden();
    await expect(
      page.locator('[data-ice]')
    ).toBeHidden();

    const heroDecorations = await page
      .locator('.nan-qi__hero')
      .evaluate((hero) =>
        ['::before', '::after'].map((pseudoElement) => {
          const style = getComputedStyle(
            hero,
            pseudoElement
          );

          return {
            display: style.display,
            animationName: style.animationName,
          };
        })
      );

    expect(heroDecorations).toEqual([
      {
        display: 'none',
        animationName: 'none',
      },
      {
        display: 'none',
        animationName: 'none',
      },
    ]);
    await expect(
      page.locator('.poem-date-meta > div')
    ).toHaveCount(2);
    await expect(
      page.locator('.poem-date-meta')
    ).toBeVisible();
    await expect(
      page.locator('.nan-qi__poem')
    ).toBeVisible();
    await expect(
      page.locator('.nan-qi__interpretation')
    ).toBeVisible();
    await expect(
      page.locator('.poem-ai-reading')
    ).toBeVisible();
    await expect(
      page.locator('.nan-qi__copyright')
    ).toBeVisible();
  }
);

test(
  '难弃页面在移动端没有横向滚动',
  async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });
    await page.goto(articlePath);

    const hasHorizontalOverflow =
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          window.innerWidth
      );

    expect(hasHorizontalOverflow).toBe(false);
  }
);

test(
  '移动端语言标签和首屏引诗不发生视觉挤压',
  async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });
    await page.goto('/zh-Hans/writing/nan-qi/');

    const [
      heroBox,
      heroLineBox,
      languageLabelBox,
    ] = await Promise.all([
      page.locator('.nan-qi__hero').boundingBox(),
      page
        .locator('.nan-qi__hero-line')
        .boundingBox(),
      page
        .getByText('语言', { exact: true })
        .boundingBox(),
    ]);

    expect(heroBox).not.toBeNull();
    expect(heroLineBox).not.toBeNull();
    expect(languageLabelBox).not.toBeNull();
    expect(languageLabelBox!.height).toBeLessThan(30);
    expect(
      heroLineBox!.y + heroLineBox!.height
    ).toBeLessThan(
      heroBox!.y + heroBox!.height * 0.8
    );
  }
);

for (const locale of locales) {
  test(
    `${locale} 外壳保留难弃中文原文和本地化系列链接`,
    async ({ page }) => {
      await page.goto(`/${locale}${articlePath}`);

      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        locale
      );
      await expect(
        page.locator('article[lang="zh-Hans"]')
      ).toContainText('几十载人生');
      await expect(
        page.getByRole('heading', {
          name: '作品解读',
        })
      ).toBeVisible();
      const seriesNav = page.locator(
        '.poem-series-nav'
      );
      const article = page.locator('article.nan-qi');
      const topReturn = article.locator(
        ':scope > a.poem-top-return'
      );
      await expect(topReturn).toBeVisible();
      await expect(topReturn).toHaveAttribute(
        'href',
        `/${locale}/writing/feng-hua-xue-yue/`
      );
      expect(
        await article.evaluate((element) => [
          element.firstElementChild?.matches(
            'a.poem-top-return'
          ),
          element.firstElementChild?.nextElementSibling?.matches(
            'header.nan-qi__hero'
          ),
        ])
      ).toEqual([true, true]);
      await expect(
        seriesNav.getByRole('link', {
          name: '返回《枫花雪月》',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/feng-hua-xue-yue/`
      );
      await expect(
        seriesNav.getByRole('link', {
          name: '上一篇 · 雪满楼',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/snow-full-tower/`
      );
      await expect(
        seriesNav.getByRole('link', {
          name: '下一篇 · 秋',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/autumn/`
      );
    }
  );
}

test(
  '无前缀作品地址沿用浏览器语言跳转',
  async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: true,
      locale: 'zh-CN',
    });
    const page = await context.newPage();

    await page.goto(articlePath);
    await expect(page).toHaveURL(
      '/zh-Hans/writing/nan-qi/'
    );
    await context.close();
  }
);

test(
  '难弃专属样式不污染关于页',
  async ({ page }) => {
    const articleStyles = () =>
      page.locator(
        'style[data-page-stylesheet="nan-qi"]'
      );

    await page.goto('/de/about/');
    await expect(articleStyles()).toHaveCount(0);

    await page.goto('/de/writing/nan-qi/');
    await expect(articleStyles()).toHaveCount(1);
  }
);

test(
  '首页和文章目录发布难弃入口',
  async ({ page }) => {
    const entries = [
      {
        pagePath: '/zh-Hans/',
        articleHref:
          '/zh-Hans/writing/nan-qi/',
      },
      {
        pagePath: '/zh-Hans/writing/',
        articleHref:
          '/zh-Hans/writing/nan-qi/',
      },
      {
        pagePath: '/',
        articleHref: articlePath,
      },
      {
        pagePath: '/writing/',
        articleHref: articlePath,
      },
    ];

    for (const entry of entries) {
      await page.goto(entry.pagePath);
      const teaser = page.locator(
        '.poetry-collection-teaser'
      );

      await expect(teaser).toBeVisible();
      await expect(
        teaser.getByRole('link', {
          name: '难弃',
          exact: true,
        })
      ).toHaveAttribute('href', entry.articleHref);
      await expect(
        page
          .locator('.article-card')
          .filter({ hasText: '难弃' })
      ).toHaveCount(0);
    }
  }
);

test(
  'sitemap 与订阅源收录难弃和版权提示',
  async ({ page }) => {
    const sitemap = await (
      await page.request.get('/sitemap.txt')
    ).text();
    const rss = await (
      await page.request.get('/rss.xml')
    ).text();
    const atom = await (
      await page.request.get('/atom.xml')
    ).text();

    expect(sitemap).toContain(
      '/en/writing/nan-qi/'
    );
    expect(sitemap).toContain(
      '/zh-Hans/writing/nan-qi/'
    );
    expect(sitemap).toContain(
      '/ar/writing/nan-qi/'
    );
    expect(rss).toContain(
      '/zh-Hans/writing/nan-qi/'
    );
    expect(rss).toContain(
      '© 郭清枫。保留所有权利。'
    );
    expect(atom).toContain(
      '/zh-Hans/writing/nan-qi/'
    );
    expect(atom).toContain('<name>郭清枫</name>');
  }
);
