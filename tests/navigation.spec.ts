import { expect, test } from '@playwright/test';

const features = [
  ['BeforePay', '/before-pay'],
  ['ParkFree', '/park-free'],
  ['NoScam', '/no-scam'],
  ['FreeInstead', '/free-instead'],
] as const;

test('desktop sidebar and home cards reach all four tools', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.getByRole('navigation', { name: 'Main navigation' });
  const main = page.getByRole('main');
  await expect(sidebar.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

  for (const [name, path] of features) {
    await expect(sidebar.getByRole('link', { name })).toHaveAttribute('href', path);
    await main.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await expect(main.getByRole('heading', { name, level: 1 })).toBeVisible();
    await expect(sidebar.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    await main.getByRole('button', { name: 'Back' }).click();
    await expect(main.getByRole('heading', { name: 'Never pay more than you need to.' })).toBeVisible();
  }
});

test('all eight routes load directly and survive refresh', async ({ page }) => {
  const runtimeErrors: string[] = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  const pages = [
    ['Never pay more than you need to.', '/'], ['Explore', '/explore'],
    ['Saved', '/saved'], ['Settings', '/settings'], ...features,
  ];

  for (const [name, path] of pages) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.reload();
    await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link')).toHaveCount(8);
  }
  expect(runtimeErrors).toEqual([]);
});

test('compact navigation works by keyboard and browser history', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link')).toHaveCount(4);

  const explore = nav.getByRole('link', { name: 'Explore' });
  await explore.focus();
  await expect(explore).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Explore', level: 1 })).toBeVisible();
  await expect(explore).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Saved' }).click();
  await expect(page.getByRole('heading', { name: 'Nothing saved yet' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Explore', level: 1 })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'FreeInstead' }).click();
  await expect(page).toHaveURL(/\/free-instead$/);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/explore$/);
});

test('feature opened directly returns to Explore', async ({ page }) => {
  await page.goto('/no-scam');
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/explore$/);
});

test('theme follows the system and manual choices last for the session', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/settings');
  const appearance = page.getByRole('group', { name: 'Theme' });
  const system = appearance.getByRole('button', { name: 'System' });
  const heading = page.getByRole('heading', { level: 1 });
  await expect(system).toHaveAttribute('aria-pressed', 'true');
  await expect(heading).toHaveCSS('color', 'rgb(241, 248, 243)');

  await appearance.getByRole('button', { name: 'Light' }).press('Space');
  await expect(heading).toHaveCSS('color', 'rgb(20, 42, 35)');
  await appearance.getByRole('button', { name: 'Dark' }).click();
  await expect(heading).toHaveCSS('color', 'rgb(241, 248, 243)');

  const nav = page.getByRole('navigation');
  await nav.getByRole('link', { name: 'Saved' }).click();
  await nav.getByRole('link', { name: 'Settings' }).click();
  await expect(appearance.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(system).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(heading).toHaveCSS('color', 'rgb(20, 42, 35)');
});
