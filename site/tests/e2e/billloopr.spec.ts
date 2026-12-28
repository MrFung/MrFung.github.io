import { expect, test } from '@playwright/test';
import { SUPPORTED_LOCALES } from '../../src/i18n/languages.mjs';
import { getMessages } from '../../src/i18n/messages/index.mjs';

const appStoreUrl = 'https://apps.apple.com/app/id6790748632';

for (const locale of SUPPORTED_LOCALES) {
  test(`BillLoopr download link and availability in ${locale}`, async ({ page }) => {
    const { store } = getMessages(locale).billloopr.product;
    await page.goto(`/${locale}/billloopr/`);

    const actions = page.locator('header .mf-actions');
    const download = actions.getByRole('link', { name: store.action, exact: true });
    await expect(actions.getByRole('link').first()).toHaveAttribute('href', appStoreUrl);
    await expect(download).toHaveClass('button primary');
    await expect(download).toBeInViewport();
    await expect(download).toHaveAccessibleDescription(store.availability);
    await expect(page.locator('#billloopr-store-availability')).toBeVisible();
    await expect(actions.locator(`a[href="/${locale}/billloopr/support/"]`)).toBeVisible();
    await expect(actions.locator(`a[href="/${locale}/billloopr/privacy/"]`)).toBeVisible();
    const footerDownload = page.locator('main').getByRole('link', { name: store.action, exact: true });
    await expect(footerDownload).toHaveAttribute('href', appStoreUrl);
    await expect(footerDownload).toHaveAccessibleDescription(store.availability);
    await footerDownload.scrollIntoViewIfNeeded();
    await expect(footerDownload).toBeInViewport();

    if (locale === 'zh-Hans' || locale === 'zh-Hant') {
      await expect(page.locator('#billloopr-store-availability')).toContainText(/中国大陆区暂未上架|尚未在中國大陸區上架/);
      await expect(page.locator('#billloopr-store-footer-availability')).toContainText(/中国大陆区暂未上架|尚未在中國大陸區上架/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    await page.goto(`/${locale}/apps/`);
    const directoryDownload = page.getByRole('link', { name: store.action, exact: true });
    await expect(directoryDownload).toHaveAttribute('href', appStoreUrl);
    await expect(directoryDownload).toHaveAccessibleDescription(store.availability);
    await expect(directoryDownload).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
