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

test('change a bug severity from the board', async ({ page, request }) => {
  const title = `Playwright severity setup ${Date.now()}`;

  await expect
    .poll(async () => {
      const response = await request.get('http://localhost:3000/api/health');
      return response.ok();
    })
    .toBe(true);

  const setupResponse = await request.post('http://localhost:3000/api/bugs', {
    data: {
      title,
      severity: 'low',
      owner: testUser.username,
      description: 'Bug created as setup for the severity-change test.',
    },
  });
  expect(setupResponse.status()).toBe(201);

  await page.goto('/login');
  await page.getByLabel('Username').fill(testUser.username);
  await page.getByLabel('Password').fill(testUser.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/board$/);

  const bugRow = page.locator('tbody tr').filter({ hasText: title });
  await expect(bugRow).toBeVisible();
  await bugRow.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Severity').selectOption('high');
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(dialog).toBeHidden();
  await expect(bugRow.locator('[data-severity="HIGH"]')).toBeVisible();
});
