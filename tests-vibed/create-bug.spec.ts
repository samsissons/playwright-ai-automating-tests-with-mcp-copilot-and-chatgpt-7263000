import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

interface UserAccount {
  username: string;
  password: string;
}

const userAccounts: UserAccount[] = JSON.parse(
  readFileSync(new URL('../users.json', import.meta.url), 'utf8')
);
const testUser = userAccounts[0];

if (!testUser) {
  throw new Error('users.json must contain an account for the Playwright test.');
}

test('login and create bug', async ({ page }) => {
  const title = `Playwright test bug ${Date.now()}`;
  const description = 'Bug created by the Playwright end-to-end test.';

  await page.goto('/login');
  await page.getByLabel('Username').fill(testUser.username);
  await page.getByLabel('Password').fill(testUser.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/board$/);

  await page.getByRole('button', { name: 'New Bug' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  await dialog.getByLabel('Title').fill(title);
  await dialog.getByLabel('Severity').selectOption('high');
  await dialog.getByLabel('Owner').fill(testUser.username);
  await dialog.getByLabel('Description').fill(description);
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.locator('tbody tr').filter({ hasText: title })).toBeVisible();
});
