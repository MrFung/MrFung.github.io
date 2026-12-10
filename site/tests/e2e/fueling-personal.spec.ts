import { expect, test } from '@playwright/test';

const fuelingPath = '/zh-Hans/tools/fueling-calculator/';

test('个人资料与历史吃喝分开保存，相近训练的实际用量能引用到快算', async ({ page }) => {
  await page.goto(fuelingPath);
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await page.getByText('个人资料（可选）', { exact: true }).click({ timeout: 5_000 });
  await page.getByLabel('身高（cm）', { exact: true }).fill('172');
  await page.getByLabel('当前体重（kg）', { exact: true }).fill('70');
  await page.getByRole('combobox', { name: '性别（可选）', exact: true }).selectOption('male');

  await page.getByRole('button', { name: '新增手动记录' }).click();
  await page.getByLabel('活动名称', { exact: true }).fill('山路长课');
  await page.getByRole('combobox', { name: '历史活动类型', exact: true }).selectOption('trail');
  await page.locator('[data-record=distanceKm]').fill('18');
  await page.locator('[data-record=ascentM]').fill('600');
  await page.locator('[data-record=elapsedMinutes]').fill('120');
  await page.getByText('实际补给与体感', { exact: true }).click();
  await page.getByLabel('当次体重（kg）', { exact: true }).fill('68.5');
  await page.getByLabel('实际碳水（g）', { exact: true }).fill('100');
  await page.getByLabel('实际饮水（mL）', { exact: true }).fill('800');
  await page.getByLabel('实际钠（mg）', { exact: true }).fill('400');
  await page.getByRole('combobox', { name: '后半程体力', exact: true }).selectOption('steady');
  await page.getByRole('combobox', { name: '肠胃感受', exact: true }).selectOption('comfortable');

  await expect(page.locator('#fuel-body-mass-compare')).toContainText('当前 70 kg · 当次 68.5 kg');
  await expect(page.locator('[data-intake-rate=carbs]')).toHaveText('50 g/小时');
  await expect(page.locator('[data-intake-rate=fluid]')).toHaveText('400 mL/小时');
  await expect(page.locator('[data-intake-rate=sodium]')).toHaveText('200 mg/小时');
  await page.locator('[data-record=elapsedMinutes]').fill('');
  await expect(page.locator('#fuel-actual-rates')).toBeHidden();
  await expect(page.locator('#fuel-actual-concentration')).toContainText('500 mg 钠');
  await expect(page.getByRole('button', { name: '引用到本次补给计划' })).toBeDisabled();
  await page.locator('[data-record=elapsedMinutes]').fill('120');
  await expect(page.locator('#fuel-actual-feeling')).toContainText('体力稳定');
  const apply = page.getByRole('button', { name: '引用到本次补给计划' });
  await expect(apply).toBeDisabled();
  const similarEffort = page.getByLabel('两次活动强度相近');
  const similarWeather = page.getByLabel('天气和出汗情况相近');
  await similarEffort.check();
  await similarWeather.check();
  const effort = page.getByRole('combobox', { name: '运动强度', exact: true });
  await effort.selectOption('hard');
  await expect(similarEffort).not.toBeChecked();
  await expect(similarWeather).not.toBeChecked();
  await expect(apply).toBeDisabled();
  await effort.selectOption('steady');

  await similarEffort.check();
  await page.getByLabel('小时', { exact: true }).fill('');
  await apply.click();
  await expect(page.locator('[data-total=carbs]')).toHaveText('—');
  await expect(page.locator('#fuel-plan-reference')).toContainText('碳水参考「山路长课」');
  await page.reload();
  await expect(page.locator('[data-total=carbs]')).toHaveText('150');
  await expect(page.locator('[data-total=fluid]')).toHaveText('1,500');
  await expect(page.locator('#fuel-plan-reference')).toContainText('碳水参考「山路长课」');

  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await similarEffort.check();
  await similarWeather.check();
  await apply.click();
  await expect(page.locator('[data-total=fluid]')).toHaveText('1,200');
  await expect(page.locator('[data-total=sodium]')).toHaveText('600');
  await expect(page.locator('#fuel-plan-reference')).toContainText('饮水参考「山路长课」');
  await page.getByLabel('碳水（g/小时）', { exact: true }).fill('');
  await page.getByRole('button', { name: '恢复自动估算' }).click();
  await page.reload();
  await page.getByRole('button', { name: '自定义每小时目标' }).click();
  await expect(page.getByLabel('碳水（g/小时）', { exact: true })).toHaveValue('50');
  await expect(page.locator('#fuel-plan-reference')).toContainText('碳水参考「山路长课」');
  await page.getByLabel('饮水（mL/小时）', { exact: true }).fill('450');
  await expect(page.locator('#fuel-plan-reference')).not.toContainText('饮水参考');
  await expect(page.locator('#fuel-plan-reference')).toContainText('碳水参考「山路长课」');

  await page.reload();
  await expect(page.locator('[data-total=fluid]')).toHaveText('1,350');
  await expect(page.locator('#fuel-plan-reference')).toContainText('碳水参考「山路长课」');
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await page.getByText('个人资料（可选）', { exact: true }).click();
  await expect(page.getByLabel('当前体重（kg）', { exact: true })).toHaveValue('70');
  await expect(page.getByRole('combobox', { name: '性别（可选）', exact: true })).toHaveValue('male');
  await page.getByText('实际补给与体感', { exact: true }).click();
  await expect(page.getByLabel('实际饮水（mL）', { exact: true })).toHaveValue('800');
  await expect(page.getByRole('combobox', { name: '肠胃感受', exact: true })).toHaveValue('comfortable');
});

test('汗率保存到选中的历史记录，并能切换查看', async ({ page }) => {
  await page.goto(fuelingPath);
  await page.getByRole('button', { name: '参考历史', exact: true }).click();
  await page.getByRole('button', { name: '新增手动记录' }).click();
  await page.getByLabel('活动名称', { exact: true }).fill('湿热训练');
  await page.getByText('实测出汗率（可选）', { exact: true }).click();
  await page.getByLabel('运动前体重（kg）').fill('70');
  await page.getByLabel('运动后体重（kg）').fill('69.5');
  await page.getByLabel('喝了多少（mL）').fill('750');
  await page.getByLabel('运动中排尿（mL）').fill('250');
  await page.getByLabel('实测用时（分钟）').fill('120');
  await expect(page.locator('#fuel-sweat-rate')).toContainText('500 mL/h');
  await page.getByRole('button', { name: '保存汗率到此活动' }).click({ timeout: 5_000 });
  await expect(page.locator('#fuel-sweat-status')).toContainText('湿热训练');
  await page.getByLabel('本机历史').selectOption('0');
  await expect(page.getByLabel('运动前体重（kg）')).toHaveValue('');
  await page.getByLabel('本机历史').selectOption('1');
  await expect(page.getByLabel('运动前体重（kg）')).toHaveValue('70');
  await expect(page.locator('#fuel-sweat-rate')).toContainText('500 mL/h');
  await expect(page.locator('[data-total=fluid]')).toHaveText('1,500');
});
