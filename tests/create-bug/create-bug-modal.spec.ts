import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

interface UserAccount {
  username: string;
  password: string;
}

const userAccounts: UserAccount[] = JSON.parse(
  readFileSync(new URL('../../users.json', import.meta.url), 'utf8')
);
const testUser = userAccounts[0];

if (!testUser) {
  throw new Error('users.json must contain an account for the Playwright test.');
}

test.describe('Create bug', () => {
  test('should open the create bug dialog with defaults and required controls', async ({ page }) => {
    // Seed setup: authenticate as the first configured user.
    await page.goto('/login');
    await page.getByLabel('Username').fill(testUser.username);
    await page.getByLabel('Password').fill(testUser.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/board$/);

    // 1. Start from the authenticated board and click New Bug.
    await page.getByRole('button', { name: 'New Bug' }).click();
    const dialog = page.getByRole('dialog', { name: 'Create bug' });
    await expect(dialog).toBeVisible();

    // 2. Inspect the Title, Severity, Owner, and Description controls and the Save and Cancel buttons.
    await expect(dialog.getByRole('textbox', { name: 'Title' })).toBeVisible();
    const severity = dialog.getByRole('combobox', { name: 'Severity' });
    await expect(severity).toBeVisible();
    await expect(severity.locator('option')).toHaveText(['HIGH', 'MID', 'LOW']);
    await expect(severity).toHaveValue('mid');
    await expect(dialog.getByRole('textbox', { name: 'Owner' })).toHaveValue(testUser.username);
    await expect(dialog.getByRole('textbox', { name: 'Description' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Save' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible();
  });
});
