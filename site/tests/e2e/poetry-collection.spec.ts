import {
  expect,
  test,
  type Page,
} from '@playwright/test';

const collectionPath = '/writing/feng-hua-xue-yue/';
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
const teaserWorks = [
  {
    name: '卷首代表作 雪满楼',
    path: '/writing/snow-full-tower/',
  },
  {
    name: '秋',
    path: '/writing/autumn/',
  },
  {
    name: '一个人的旅行',
    path: '/writing/solo-journey/',
  },
  {
    name: '念',
    path: '/writing/nian/',
  },
  {
    name: '难弃',
    path: '/writing/nan-qi/',
  },
];

test.use({ javaScriptEnabled: false });

async function expectPoetryCollectionTeaser(
  page: Page,
  localePrefix = ''
) {
  const teaser = page.locator(
    '.poetry-collection-teaser'
  );

  await expect(teaser).toBeVisible();
  await expect(teaser).toHaveAttribute(
    'lang',
    'zh-Hans'
  );
  await expect(teaser).toHaveAttribute('dir', 'ltr');
  await expect(teaser).toContainText(
    '郭清枫 · 原创诗集'
  );
  await expect(teaser).toContainText('枫花雪月');
  await expect(teaser).toContainText(
    '诗在岁月中生长，逐篇发布'
  );
  await expect(teaser).toContainText('卷首代表作');
  await expect(
    teaser.getByRole('link', {
      name: '进入诗集',
    })
  ).toHaveAttribute(
    'href',
    `${localePrefix}${collectionPath}`
  );

  for (const work of teaserWorks) {
    await expect(
      teaser.getByRole('link', {
        name: work.name,
        exact: true,
      })
    ).toHaveAttribute(
      'href',
      `${localePrefix}${work.path}`
    );
  }

  await expect(
    teaser.locator(
      '.poetry-collection-teaser__other-works strong'
    )
  ).toHaveText([
    '秋',
    '一个人的旅行',
    '念',
    '难弃',
  ]);

  await expect(
    page
      .locator('.article-card')
      .filter({
        hasText: /雪满楼|难弃|秋|念|一个人的旅行/,
      })
  ).toHaveCount(0);
}

test(
  '首页和文章目录展示统一诗集入口',
  async ({ page }) => {
    const entries = [
      {
        pagePath: '/',
        articleTitles: [
          'FUGA 大坡王训练营',
          '怪兽小太阳驿站设计',
          '自我介绍：把工程、AICoding 和耐力运动放在一起',
        ],
      },
      {
        pagePath: '/writing/',
        articleTitles: [
          'FUGA 大坡王训练营',
          'Kotlin Multiplatform 三端高频数据 Core：iOS、Android 与 HarmonyOS 的性能实测与工程选型',
          '怪兽小太阳驿站设计',
          '自我介绍：把工程、AICoding 和耐力运动放在一起',
        ],
      },
    ];

    for (const entry of entries) {
      await page.goto(entry.pagePath);
      await expectPoetryCollectionTeaser(page);

      await expect(
        page.locator('.writing-list .article-card').getByRole('heading')
      ).toHaveText(entry.articleTitles);
    }
  }
);

for (const locale of locales) {
  test(
    `${locale} 首页和文章目录使用本地化诗集入口`,
    async ({ page }) => {
      const localePrefix = `/${locale}`;

      for (const pagePath of ['/', '/writing/']) {
        await page.goto(`${localePrefix}${pagePath}`);
        await expectPoetryCollectionTeaser(
          page,
          localePrefix
        );
      }
    }
  );
}

test(
  '诗集专题入口在移动端、键盘和暗色模式可用',
  async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });
    await page.emulateMedia({
      colorScheme: 'dark',
    });
    await page.goto('/ar/');

    const teaser = page.locator(
      '.poetry-collection-teaser'
    );
    const teaserBounds = await teaser.boundingBox();
    const teaserColors = await teaser.evaluate(
      (element) => {
        const style = getComputedStyle(element);
        return {
          backgroundImage: style.backgroundImage,
          color: style.color,
        };
      }
    );

    expect(teaserBounds).not.toBeNull();
    expect(teaserBounds!.x).toBeGreaterThanOrEqual(-1);
    expect(
      teaserBounds!.x + teaserBounds!.width
    ).toBeLessThanOrEqual(391);
    expect(teaserColors.backgroundImage).not.toBe(
      'none'
    );
    expect(teaserColors.color).not.toBe('');

    const featured = teaser.getByRole('link', {
      name: '卷首代表作 雪满楼',
    });
    await featured.focus();
    await expect(featured).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(
      '/ar/writing/snow-full-tower/'
    );
  }
);

test(
  '枫花雪月突出雪满楼并列出已发布作品',
  async ({ page }) => {
    await page.goto(collectionPath);

    await expect(
      page.getByRole('heading', {
        name: '枫花雪月',
        level: 1,
      })
    ).toBeVisible();
    await expect(
      page.locator(
        'article.poetry-collection[lang="zh-Hans"]'
      )
    ).toBeVisible();
    await expect(
      page.getByText('郭清枫 · 原创诗集')
    ).toBeVisible();

    const featured = page.locator(
      '[data-featured-poem]'
    );
    await expect(featured).toContainText('卷首代表作');
    await expect(featured).toContainText('雪满楼');
    await expect(featured).toContainText(
      '丙申年十一月初九'
    );
    await expect(featured).toContainText(
      '丙午年六月十二'
    );
    await expect(
      page.getByRole('link', { name: /难弃/ })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /秋/ })
    ).toBeVisible();
    await expect(
      page.getByRole('link', {
        name: /一个人的旅行/,
      })
    ).toBeVisible();
    await expect(
      page.locator(
        '.poetry-collection__work-grid h3'
      )
    ).toHaveText([
      '秋',
      '一个人的旅行',
      '念',
      '难弃',
    ]);
    await expect(
      page.getByText('这部诗集仍在生长', {
        exact: true,
      })
    ).toBeVisible();
    await expect(
      page.getByText('© 郭清枫。保留所有权利。')
    ).toBeVisible();
  }
);

test(
  '诗集短序、作品日期和完整授权信息准确',
  async ({ page }) => {
    await page.goto(collectionPath);

    await expect(
      page.getByRole('heading', {
        name: '诗集短序',
      })
    ).toBeVisible();
    await expect(
      page.getByText(
        '以枫、花、雪、月为意象，收录写于不同年月的诗。每一首保留自己的景象与情绪，也共同组成一条可以回望的创作路径。这部诗集仍在生长，旧稿与新作将陆续整理发布。',
        { exact: true }
      )
    ).toBeVisible();

    const nanQi = page.locator(
      '.poetry-collection__work--water'
    );
    await expect(nanQi).toContainText(
      '癸巳年十一月十一（2013 年 12 月 13 日）'
    );
    await expect(nanQi).toContainText(
      '丙午年六月十二（2026 年 7 月 25 日）'
    );
    await expect(nanQi).not.toContainText(
      '依据原始 DOC 创建时间推定'
    );

    const autumn = page.locator(
      '.poetry-collection__work--autumn'
    );
    await expect(autumn).toContainText(
      '乙未年十一月初七（2015 年 12 月 17 日）'
    );
    await expect(autumn).toContainText(
      '丙午年六月十三（2026 年 7 月 26 日）'
    );

    const nian = page.locator(
      '.poetry-collection__work--moon-night'
    );
    await expect(nian).toContainText(
      '乙未年二月初十（2015 年 3 月 29 日）'
    );
    await expect(nian).toContainText(
      '丙午年六月十四（2026 年 7 月 27 日）'
    );

    const soloJourney = page.locator(
      '.poetry-collection__work--snow-stop'
    );
    await expect(soloJourney).toContainText(
      '乙未年二月初十（2015 年 3 月 29 日）'
    );
    await expect(soloJourney).toContainText(
      '丙午年六月十四（2026 年 7 月 27 日）'
    );
    await expect(soloJourney).toContainText(
      '熟悉的路还在，通往过去的那一站却已经消失。'
    );
    await expect(soloJourney).not.toContainText(
      '依据原始 DOC 创建时间推定'
    );

    const copyright = page.locator(
      '.poetry-collection__copyright'
    );
    await expect(
      copyright.locator('h2 + p')
    ).toHaveCSS('color', 'rgb(231, 238, 238)');
    await expect(copyright).toContainText(
      '本作品为郭清枫原创。除法律法规另有规定外，未经作者事先书面授权'
    );
    await expect(copyright).toContainText(
      '不得用于人工智能模型训练、语料库或数据集'
    );
    await expect(
      copyright.getByRole('link', {
        name: 'MrFung1231@icloud.com',
      })
    ).toHaveAttribute(
      'href',
      'mailto:MrFung1231@icloud.com'
    );
    await expect(page.locator('body')).not.toContainText(
      '巅峰之作'
    );
  }
);

test(
  '诗集入口保持静态轻量且只有一个主标题',
  async ({ page }) => {
    await page.goto(collectionPath);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(
      page.locator(
        '.poetry-collection__four-scenes'
      )
    ).toHaveAttribute('aria-hidden', 'true');
    await expect(
      page.locator(
        '.poetry-collection__four-scenes span'
      )
    ).toHaveCount(4);
    await expect(
      page
        .locator(
          '.poetry-collection__four-scenes span'
        )
        .first()
    ).toHaveCSS('animation-name', 'none');
    await expect(
      page.locator(
        'article.poetry-collection img, article.poetry-collection video, article.poetry-collection canvas'
      )
    ).toHaveCount(0);
  }
);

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

test(
  '诗集入口在 390×844 没有横向滚动',
  async ({ page }) => {
    await page.setViewportSize({
      width: 390,
      height: 844,
    });
    await page.goto(collectionPath);

    const hasHorizontalOverflow =
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          window.innerWidth
      );

    expect(hasHorizontalOverflow).toBe(false);

    const keyRegionBounds = await page
      .locator(
        [
          '.poetry-collection__hero h1',
          '.poetry-collection__featured',
          '.poetry-collection__work',
          '.poetry-collection__copyright',
        ].join(', ')
      )
      .evaluateAll((elements) =>
        elements.map((element) => {
          const bounds =
            element.getBoundingClientRect();
          return {
            left: bounds.left,
            right: bounds.right,
            viewportWidth: window.innerWidth,
          };
        })
      );

    expect(
      keyRegionBounds.every(
        ({ left, right, viewportWidth }) =>
          left >= -1 && right <= viewportWidth + 1
      )
    ).toBe(true);
  }
);

test(
  '诗集作品卡可以通过键盘进入作品页',
  async ({ page }) => {
    await page.goto('/zh-Hans' + collectionPath);

    const featured = page.locator(
      '[data-featured-poem]'
    );
    await featured.focus();
    await expect(featured).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(
      '/zh-Hans/writing/snow-full-tower/'
    );
  }
);

test(
  '诗集入口支持暗色模式和打印阅读',
  async ({ page }) => {
    await page.emulateMedia({
      colorScheme: 'dark',
    });
    await page.goto(collectionPath);

    const darkColors = await page
      .locator('.poetry-collection')
      .evaluate((article) => {
        const style = getComputedStyle(article);
        return {
          backgroundColor: style.backgroundColor,
          color: style.color,
        };
      });
    expect(darkColors.backgroundColor).not.toBe(
      darkColors.color
    );
    await expect(
      page.locator(
        '.poetry-collection__copyright'
      )
    ).toBeVisible();

    await page.emulateMedia({
      colorScheme: 'light',
      media: 'print',
    });
    await expect(
      page.locator(
        '.poetry-collection__four-scenes'
      )
    ).toBeHidden();
    await expect(
      page.locator('.site-nav')
    ).toBeHidden();
    await expect(
      page.locator('.site-footer')
    ).toBeHidden();
    await expect(
      page.locator(
        '.poetry-collection__copyright'
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        '乙未年十一月初七（2015 年 12 月 17 日）'
      )
    ).toBeVisible();
  }
);

for (const locale of locales) {
  test(
    `${locale} 外壳保留简体中文诗集和本地化作品链接`,
    async ({ page }) => {
      await page.goto(`/${locale}${collectionPath}`);

      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        locale
      );
      await expect(
        page.locator(
          'article.poetry-collection[lang="zh-Hans"]'
        )
      ).toContainText('枫花雪月');
      await expect(
        page.locator(
          '.poetry-collection__hero-action'
        )
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/snow-full-tower/`
      );
      await expect(
        page.locator('[data-featured-poem]')
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/snow-full-tower/`
      );
      await expect(
        page.locator(
          '.poetry-collection__work--water'
        )
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/nan-qi/`
      );
      await expect(
        page.locator(
          '.poetry-collection__work--autumn'
        )
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/autumn/`
      );
    }
  );
}

test(
  '阿拉伯语外壳保持中文诗集从左到右排版',
  async ({ page }) => {
    await page.goto(`/ar${collectionPath}`);

    await expect(
      page.locator('article.poetry-collection')
    ).toHaveAttribute('dir', 'ltr');
  }
);

test(
  '诗集专属样式只在本路由注入',
  async ({ page }) => {
    const collectionStyles = () =>
      page.locator(
        'style[data-page-stylesheet="poetry-collection"]'
      );

    await page.goto('/fr/about/');
    await expect(collectionStyles()).toHaveCount(0);

    await page.goto(
      '/fr/writing/feng-hua-xue-yue/'
    );
    await expect(collectionStyles()).toHaveCount(1);
  }
);

test(
  'sitemap 完整收录诗集和新增诗作的十二种语言地址且没有重复',
  async ({ page }) => {
    const sitemap = await (
      await page.request.get('/sitemap.txt')
    ).text();
    const sitemapLines = sitemap.trim().split('\n');

    expect(new Set(sitemapLines).size).toBe(
      sitemapLines.length
    );

    for (const routePath of [
      '/writing/feng-hua-xue-yue/',
      '/writing/autumn/',
      '/writing/solo-journey/',
      '/writing/nian/',
    ]) {
      const expectedUrls = locales.map(
        (locale) =>
          `https://www.mrfung.cn/${locale}${routePath}`
      );
      const publishedUrls = sitemapLines.filter((url) =>
        url.endsWith(routePath)
      );

      expect(publishedUrls).toEqual(expectedUrls);
    }
  }
);

test('订阅源以一个人的旅行为最新诗作', async ({
  page,
}) => {
  const rss = await (await page.request.get('/rss.xml')).text();
  const atom = await (await page.request.get('/atom.xml')).text();
  const path = '/zh-Hans/writing/solo-journey/';
  const poemRss = rss.match(/<item>[\s\S]*?<\/item>/g)?.find(item => item.includes(path));
  const poemAtom = atom.match(/<entry>[\s\S]*?<\/entry>/g)?.find(entry => entry.includes(path));

  expect(poemRss).toContain(
    '<pubDate>Mon, 27 Jul 2026 00:00:00 +0800</pubDate>'
  );
  expect(poemAtom).toContain(
    '<updated>2026-07-27T00:00:00+08:00</updated>'
  );
  expect(rss).toContain(path);
  expect(atom).toContain(path);
  expect(rss.indexOf(path)).toBeLessThan(
    rss.indexOf('/zh-Hans/writing/nian/')
  );
  expect(atom.indexOf(path)).toBeLessThan(
    atom.indexOf('/zh-Hans/writing/nian/')
  );
  expect(poemRss).toContain(
    '© 郭清枫。保留所有权利。未经授权不得转载或使用。'
  );
  expect(poemAtom).toContain(
    '<rights>© 郭清枫。保留所有权利。未经授权不得转载或使用。</rights>'
  );
});
