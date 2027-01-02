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

test('log in as the first user', { tag: '@seed'}, async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(testUser.username);
  await page.getByLabel('Password').fill(testUser.password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/board$/);
});
