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

test.describe('Changing bug severity or state', () => {
  test('should change severity from the board and retain the new value', async ({ page }) => {
    const uniqueTitle = `Severity change ${Date.now()}`;
    const description = 'Verify changing severity to HIGH persists after reload.';

    await page.goto('/login');
    await page.getByLabel('Username').fill(testUser.username);
    await page.getByLabel('Password').fill(testUser.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/board$/);

    // 1. Use the authenticated board. Create a bug with a unique title, a description, and the default owner; leave its initial severity as MID.
    await page.getByRole('button', { name: 'New Bug' }).click();
    const createDialog = page.getByRole('dialog', { name: 'Create bug' });
    await createDialog.getByRole('textbox', { name: 'Title' }).fill(uniqueTitle);
    await createDialog.getByRole('textbox', { name: 'Description' }).fill(description);
    await expect(createDialog.getByRole('combobox', { name: 'Severity' })).toHaveValue('mid');
    await expect(createDialog.getByRole('textbox', { name: 'Owner' })).toHaveValue(testUser.username);
    await createDialog.getByRole('button', { name: 'Save' }).click();

    const bugRow = page.getByRole('button').filter({
      has: page.getByRole('cell', { name: uniqueTitle, exact: true }),
    });
    await expect(bugRow.getByRole('cell', { name: 'MID', exact: true })).toBeVisible();

    // 2. Click the bug's board row to open its Edit bug modal, then change Severity to HIGH.
    await bugRow.click();
    const editDialog = page.getByRole('dialog', { name: /Edit bug #\d+/ });
    await expect(editDialog.getByRole('textbox', { name: 'Title' })).toHaveValue(uniqueTitle);
    await editDialog.getByRole('combobox', { name: 'Severity' }).selectOption('high');
    await expect(editDialog.getByRole('combobox', { name: 'Severity' })).toHaveValue('high');

    // 3. Save the edit.
    await editDialog.getByRole('button', { name: 'Save' }).click();
    await expect(editDialog).toBeHidden();
    await expect(bugRow.getByRole('cell', { name: 'HIGH', exact: true })).toBeVisible();

    // 4. Reload the board, locate the bug by its unique title, and reopen its edit modal.
    await page.reload();
    await expect(bugRow.getByRole('cell', { name: 'HIGH', exact: true })).toBeVisible();
    await bugRow.click();
    await expect(editDialog.getByRole('textbox', { name: 'Title' })).toHaveValue(uniqueTitle);
    await expect(editDialog.getByRole('combobox', { name: 'Severity' })).toHaveValue('high');
  });
});
