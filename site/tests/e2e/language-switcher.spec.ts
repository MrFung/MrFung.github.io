import { expect, test } from '@playwright/test';

const themes = [
  { colorScheme: 'light', text: 'rgb(32, 35, 31)', background: 'rgb(247, 244, 238)' },
  { colorScheme: 'dark', text: 'rgb(245, 248, 255)', background: 'rgb(5, 8, 20)' },
] as const;

for (const { colorScheme, text, background } of themes) {
  test(`language button stays transparent and native choices remain readable in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/zh-Hans/tools/fueling-calculator/');

    const select = page.getByRole('combobox', { name: '语言', exact: true });
    const options = select.locator('option');
    await expect(select).toBeVisible();
    await expect(select).toHaveValue('zh-Hans');
    await expect(options).toHaveCount(12);
    await expect(options.first()).toHaveText('English');
    await expect(options.last()).toHaveText('العربية');

    await expect(select).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(select).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(select).toHaveCSS('border-top-width', '0px');
    await expect(select).toHaveCSS('color-scheme', colorScheme);
    await expect(options.first()).toHaveCSS('color', text);
    await expect(options.first()).toHaveCSS('background-color', background);
  });
}
