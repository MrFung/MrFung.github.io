import { expect, test } from '@playwright/test';

const articlePath = '/writing/autumn/';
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

function xmlBlockContaining(
  xml: string,
  tagName: string,
  marker: string
) {
  const blocks = [
    ...xml.matchAll(
      new RegExp(
        `<${tagName}>[\\s\\S]*?</${tagName}>`,
        'g'
      )
    ),
  ].map(([block]) => block);

  return blocks.find((block) => block.includes(marker));
}

function xmlMetadataBeforeFirst(
  xml: string,
  entryTagName: string
) {
  const firstEntryIndex = xml.indexOf(
    `<${entryTagName}>`
  );

  expect(firstEntryIndex).toBeGreaterThanOrEqual(0);
  return xml.slice(0, firstEntryIndex);
}

test.use({ javaScriptEnabled: false });

test(
  '秋展示原诗、双日期、双解读和版权',
  async ({ page }) => {
    await page.goto(articlePath);

    await expect(
      page.getByRole('heading', {
        name: '秋',
        level: 1,
      })
    ).toBeVisible();
    await expect(
      page.locator(
        'article.autumn-poem[lang="zh-Hans"]'
      )
    ).toBeVisible();
    await expect(
      page
        .locator('.autumn-poem__poem')
        .getByText('风轻轻吹过', {
          exact: true,
        })
    ).toBeVisible();
    await expect(
      page
        .locator('.autumn-poem__poem')
        .getByText('缓缓的走着', {
          exact: true,
        })
    ).toBeVisible();
    await expect(
      page
        .locator('.autumn-poem__poem')
        .getByText('踏上归途', {
          exact: true,
        })
    ).toBeVisible();
    await expect(page.locator('body')).not.toContainText(
      '自古多悲秋，时光易逝，往事如烟'
    );
    await expect(
      page.getByText(
        '创作于：乙未年十一月初七（2015 年 12 月 17 日）'
      )
    ).toBeVisible();
    await expect(
      page.getByText(
        '发布于：丙午年六月十三（2026 年 7 月 26 日）'
      )
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: '作品解读',
      })
    ).toBeVisible();
    await expect(
      page.locator('.autumn-poem__interpretation')
    ).not.toContainText(forbiddenInterpretationCopy);
    await expect(
      page.getByRole('heading', {
        name: 'AI 解读',
      })
    ).toBeVisible();
    await expect(
      page.getByText(
        '由 OpenAI Codex 基于作品文本生成'
      )
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: '版权声明',
      })
    ).toBeVisible();
    await expect(
      page.getByText('© 郭清枫。保留所有权利。')
    ).toBeVisible();
  }
);

test('秋按创作日期连接雪满楼和一个人的旅行', async ({
  page,
}) => {
  await page.goto('/zh-Hans/writing/autumn/');
  await expect(
    page.getByRole('link', {
      name: '上一篇 · 雪满楼',
    })
  ).toHaveAttribute(
    'href',
    '/zh-Hans/writing/snow-full-tower/'
  );
  await expect(
    page.getByRole('link', {
      name: '下一篇 · 一个人的旅行',
    })
  ).toHaveAttribute(
    'href',
    '/zh-Hans/writing/solo-journey/'
  );
});

test(
  '秋的 AI 解读按顺序完整展示情绪轨迹',
  async ({ page }) => {
    await page.goto(articlePath);

    const aiReading = page.locator(
      '.poem-ai-reading'
    );
    const trajectories = aiReading.locator(
      '.poem-ai-reading__trajectory'
    );

    await expect(trajectories).toHaveCount(1);
    await expect(trajectories).toHaveText(
      '风起 → 行走 → 落叶碎 → 停步 → 回首 → 日暮 → 归途'
    );
    expect(
      await trajectories.evaluateAll((elements) =>
        elements.every((element) =>
          Boolean(element.textContent?.trim())
        )
      )
    ).toBe(true);
  }
);

test(
  '秋的 hero 只展示约定的署名、标题和双日期',
  async ({ page }) => {
    await page.goto(articlePath);

    const heroCopy = page.locator(
      '.autumn-poem__hero-copy'
    );
    await expect(heroCopy).not.toContainText(
      '在雁声与日暮之间，重新踏上归途。'
    );
    await expect(heroCopy).toHaveText(
      [
        '郭清枫 · 原创诗作',
        '秋',
        '创作于：',
        '乙未年十一月初七（2015 年 12 月 17 日）',
        '发布于：',
        '丙午年六月十三（2026 年 7 月 26 日）',
      ].join('')
    );
  }
);

test(
  '秋按原诗、作品解读、AI 解读、系列导航和版权排列',
  async ({ page }) => {
    await page.goto(articlePath);

    const sectionOrder = await page
      .locator('article.autumn-poem')
      .evaluate((article) => {
        const selectors = [
          '.autumn-poem__poem',
          '.autumn-poem__interpretation',
          '.poem-ai-reading',
          '.poem-series-nav',
          '.autumn-poem__copyright',
        ];

        return selectors.map((selector) =>
          Array.from(article.children).findIndex(
            (element) => element.matches(selector)
          )
        );
      });

    expect(sectionOrder).toEqual(
      [...sectionOrder].sort((left, right) => left - right)
    );
    expect(sectionOrder.every((index) => index >= 0)).toBe(
      true
    );
  }
);

test(
  '秋的雁阵和落叶具备正常动画与装饰边界',
  async ({ page }) => {
    await page.goto(articlePath);

    const geese = page.locator('[data-autumn-geese]');
    const leaves = page.locator('[data-autumn-leaves]');

    await expect(geese).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    await expect(leaves).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    await expect(
      geese.locator('path')
    ).toHaveCount(6);
    await expect(
      geese.locator('image')
    ).toHaveCount(0);
    await expect(
      page.locator('.autumn-poem__leaf')
    ).toHaveCount(10);
    await expect(geese).toHaveCSS(
      'pointer-events',
      'none'
    );
    await expect(leaves).toHaveCSS(
      'pointer-events',
      'none'
    );
    await expect(
      page
        .locator('.autumn-poem__geese-group')
        .first()
    ).not.toHaveCSS('animation-name', 'none');
    const gooseFrame = await page
      .locator('.autumn-poem__geese-group')
      .first()
      .evaluate((group) => {
        const groupBox = group.getBoundingClientRect();
        const heroBox = group
          .closest('.autumn-poem__hero')!
          .getBoundingClientRect();

        return {
          isInVisibleHeroBand:
            groupBox.width > 10 &&
            groupBox.height > 3 &&
            groupBox.left > heroBox.left &&
            groupBox.right < heroBox.right &&
            groupBox.top >
              heroBox.top + heroBox.height * 0.1 &&
            groupBox.bottom <
              heroBox.bottom - heroBox.height * 0.1,
          opacity: Number.parseFloat(
            getComputedStyle(group).opacity
          ),
        };
      });

    expect(gooseFrame.isInVisibleHeroBand).toBe(true);
    expect(gooseFrame.opacity).toBeGreaterThan(0.15);
    await expect(
      page.locator('.autumn-poem__leaf').first()
    ).not.toHaveCSS('animation-name', 'none');
  }
);

test(
  '秋的雁阵和落叶在减少动态效果时静止且可见',
  async ({ page }) => {
    await page.emulateMedia({
      reducedMotion: 'reduce',
    });
    await page.goto(articlePath);

    await expect(
      page.locator('[data-autumn-geese]')
    ).toHaveAttribute('aria-hidden', 'true');
    await expect(
      page.locator('[data-autumn-leaves]')
    ).toHaveAttribute('aria-hidden', 'true');
    const reducedDecorations = await page
      .locator('.autumn-poem__hero')
      .evaluate((hero) => {
        const heroBox = hero.getBoundingClientRect();
        const readState = (selector: string) =>
          [...hero.querySelectorAll(selector)].map(
            (element) => {
              const box =
                element.getBoundingClientRect();
              const style = getComputedStyle(element);

              return {
                animationName: style.animationName,
                opacity: Number.parseFloat(style.opacity),
                isVisibleInHero:
                  style.display !== 'none' &&
                  box.width > 0 &&
                  box.height > 0 &&
                  box.top >= heroBox.top &&
                  box.bottom <= heroBox.bottom,
              };
            }
          );

        return {
          geese: readState(
            '.autumn-poem__geese-group'
          ),
          leaves: readState('.autumn-poem__leaf'),
        };
      });

    expect(
      reducedDecorations.geese.every(
        ({ animationName, opacity, isVisibleInHero }) =>
          animationName === 'none' &&
          opacity > 0.15 &&
          isVisibleInHero
      )
    ).toBe(true);
    expect(
      reducedDecorations.leaves.every(
        ({ animationName }) => animationName === 'none'
      )
    ).toBe(true);
    expect(
      reducedDecorations.leaves.filter(
        ({ opacity, isVisibleInHero }) =>
          opacity > 0 && isVisibleInHero
      ).length
    ).toBeGreaterThanOrEqual(3);
  }
);

test(
  '秋的打印样式隐藏导航与装饰并保留正文日期和版权',
  async ({ page }) => {
    await page.emulateMedia({
      media: 'print',
      reducedMotion: 'reduce',
    });
    await page.goto(articlePath);

    await expect(page.locator('.site-nav')).toBeHidden();
    await expect(page.locator('.site-footer')).toBeHidden();
    await expect(
      page.locator('.autumn-poem__back')
    ).toBeHidden();
    await expect(
      page.locator('.poem-series-nav')
    ).toBeHidden();
    await expect(
      page.locator('[data-autumn-geese]')
    ).toBeHidden();
    await expect(
      page.locator('[data-autumn-leaves]')
    ).toBeHidden();
    await expect(
      page.locator('.poem-date-meta > div')
    ).toHaveCount(2);
    await expect(
      page.locator('.poem-date-meta')
    ).toBeVisible();
    await expect(
      page.locator('.autumn-poem__poem')
    ).toBeVisible();
    await expect(
      page.locator('.autumn-poem__interpretation')
    ).toBeVisible();
    await expect(
      page.locator('.poem-ai-reading')
    ).toBeVisible();
    await expect(
      page.locator('.autumn-poem__copyright')
    ).toBeVisible();
  }
);

test(
  '秋页面在 390×844 没有横向滚动',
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
  'Arabic 外壳中的秋正文保持从左到右排版',
  async ({ page }) => {
    await page.goto(`/ar${articlePath}`);

    const article = page.locator(
      'article.autumn-poem[lang="zh-Hans"]'
    );
    await expect(article).toHaveAttribute('dir', 'ltr');

    const directions = await article.evaluate((element) =>
      [
        element,
        element.querySelector('.autumn-poem__poem'),
        element.querySelector('.poem-ai-reading'),
      ].map((target) =>
        target ? getComputedStyle(target).direction : null
      )
    );

    expect(directions).toEqual(['ltr', 'ltr', 'ltr']);
  }
);

for (const locale of locales) {
  test(
    `${locale} 外壳保留秋中文原文和本地化系列链接`,
    async ({ page }) => {
      await page.goto(`/${locale}${articlePath}`);

      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        locale
      );
      await expect(
        page.locator('article[lang="zh-Hans"]')
      ).toContainText('风轻轻吹过');
      await expect(
        page
          .locator('.poem-series-nav')
          .getByRole('link', {
            name: '返回《枫花雪月》',
          })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/feng-hua-xue-yue/`
      );
      await expect(
        page.getByRole('link', {
          name: '上一篇 · 雪满楼',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/snow-full-tower/`
      );
      await expect(
        page.getByRole('link', {
          name: '下一篇 · 一个人的旅行',
        })
      ).toHaveAttribute(
        'href',
        `/${locale}/writing/solo-journey/`
      );
    }
  );
}

test(
  '无前缀秋地址沿用浏览器语言跳转',
  async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: true,
      locale: 'zh-CN',
    });
    const page = await context.newPage();

    await page.goto(articlePath);
    await expect(page).toHaveURL(
      '/zh-Hans/writing/autumn/'
    );
    await context.close();
  }
);

test(
  '秋专属样式不污染关于页',
  async ({ page }) => {
    const articleStyles = () =>
      page.locator(
        'style[data-page-stylesheet="autumn"]'
      );

    await page.goto('/de/about/');
    await expect(articleStyles()).toHaveCount(0);

    await page.goto('/de/writing/autumn/');
    await expect(articleStyles()).toHaveCount(1);
  }
);

test(
  '订阅源按发布日期收录秋与枫花雪月并保留既有诗作日期',
  async ({ page }) => {
    const rss = await (
      await page.request.get('/rss.xml')
    ).text();
    const atom = await (
      await page.request.get('/atom.xml')
    ).text();
    const collectionRssDate =
      'Mon, 27 Jul 2026 00:00:00 +0800';
    const collectionAtomDate =
      '2026-07-27T00:00:00+08:00';
    const publishedEntries = [
      {
        path: '/zh-Hans/writing/autumn/',
        rssDate: 'Sun, 26 Jul 2026 00:00:00 +0800',
        atomDate: '2026-07-26T00:00:00+08:00',
      },
      {
        path: '/zh-Hans/writing/feng-hua-xue-yue/',
        rssDate: collectionRssDate,
        atomDate: collectionAtomDate,
      },
    ];
    const publicationOrder = [
      '/zh-Hans/writing/nian/',
      ...publishedEntries.map(({ path }) => path),
      '/zh-Hans/writing/nan-qi/',
      '/zh-Hans/writing/snow-full-tower/',
    ];
    const rssMetadata = xmlMetadataBeforeFirst(
      rss,
      'item'
    );
    const atomMetadata = xmlMetadataBeforeFirst(
      atom,
      'entry'
    );
    const latestRssItem = rss.match(/<item>[\s\S]*?<\/item>/)?.[0];
    const latestAtomEntry = atom.match(/<entry>[\s\S]*?<\/entry>/)?.[0];
    const latestRssDate = latestRssItem?.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1];
    const latestAtomDate = latestAtomEntry?.match(/<updated>([^<]+)<\/updated>/)?.[1];

    expect(latestRssDate).toBeDefined();
    expect(latestAtomDate).toBeDefined();
    expect(rssMetadata).toContain(
      `<lastBuildDate>${latestRssDate}</lastBuildDate>`
    );
    expect(rssMetadata).toContain(
      `<pubDate>${latestRssDate}</pubDate>`
    );
    expect(atomMetadata).toContain(
      `<updated>${latestAtomDate}</updated>`
    );

    for (const { path, rssDate, atomDate } of publishedEntries) {
      const canonicalUrl = `https://www.mrfung.cn${path}`;
      const rssItem = xmlBlockContaining(
        rss,
        'item',
        `<link>${canonicalUrl}</link>`
      );
      const atomEntry = xmlBlockContaining(
        atom,
        'entry',
        `<link href="${canonicalUrl}"/>`
      );

      expect(rssItem).toBeDefined();
      expect(rssItem).toContain(
        '<author>MrFung1231@icloud.com (郭清枫)</author>'
      );
      expect(rssItem).toContain(
        `<pubDate>${rssDate}</pubDate>`
      );
      expect(rssItem).toContain(
        '© 郭清枫。保留所有权利。未经授权不得转载或使用。'
      );

      expect(atomEntry).toBeDefined();
      expect(atomEntry).toContain(
        '<name>郭清枫</name>'
      );
      expect(atomEntry).toContain(
        `<updated>${atomDate}</updated>`
      );
      expect(atomEntry).toContain(
        '<rights>© 郭清枫。保留所有权利。未经授权不得转载或使用。</rights>'
      );
    }

    for (const feed of [rss, atom]) {
      const positions = publicationOrder.map((path) =>
        feed.indexOf(path)
      );

      expect(positions.every((index) => index >= 0)).toBe(
        true
      );
      expect(positions).toEqual(
        [...positions].sort((left, right) => left - right)
      );
    }

    for (const path of [
      '/zh-Hans/writing/nan-qi/',
      '/zh-Hans/writing/snow-full-tower/',
    ]) {
      const canonicalUrl = `https://www.mrfung.cn${path}`;
      const rssItem = xmlBlockContaining(
        rss,
        'item',
        `<link>${canonicalUrl}</link>`
      );
      const atomEntry = xmlBlockContaining(
        atom,
        'entry',
        `<link href="${canonicalUrl}"/>`
      );

      expect(rssItem).toContain(
        '<pubDate>Sat, 25 Jul 2026 00:00:00 +0800</pubDate>'
      );
      expect(atomEntry).toContain(
        '<updated>2026-07-25T00:00:00+08:00</updated>'
      );
    }
  }
);
