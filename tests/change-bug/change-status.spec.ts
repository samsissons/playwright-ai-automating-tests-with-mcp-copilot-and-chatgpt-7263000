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
  test('should change state from Open to Closed and back from the board', async ({ page }) => {
    const uniqueTitle = `State change ${Date.now()}`;
    const description = 'Verify changing state from Open to Closed and back.';

    await page.goto('/login');
    await page.getByLabel('Username').fill(testUser.username);
    await page.getByLabel('Password').fill(testUser.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/board$/);

    // 1. Use the authenticated board. Create a bug with a unique title, a description, and the default owner.
    await page.getByRole('button', { name: 'New Bug' }).click();
    const createDialog = page.getByRole('dialog', { name: 'Create bug' });
    await createDialog.getByRole('textbox', { name: 'Title' }).fill(uniqueTitle);
    await createDialog.getByRole('textbox', { name: 'Description' }).fill(description);
    await expect(createDialog.getByRole('textbox', { name: 'Owner' })).toHaveValue(testUser.username);
    await createDialog.getByRole('button', { name: 'Save' }).click();

    const bugRow = page.getByRole('button').filter({
      has: page.getByRole('cell', { name: uniqueTitle, exact: true }),
    });
    await expect(bugRow).toBeVisible();

    // 2. Click the bug's row to open the Edit bug modal, change State to Closed, and save.
    await bugRow.click();
    const editDialog = page.getByRole('dialog', { name: /Edit bug #\d+/ });
    await editDialog.getByRole('combobox', { name: 'State' }).selectOption('closed');
    await expect(editDialog.getByRole('combobox', { name: 'State' })).toHaveValue('closed');
    await editDialog.getByRole('button', { name: 'Save' }).click();
    await expect(editDialog).toBeHidden();
    await expect(bugRow).toBeHidden();

    // 3. Select the Closed board filter and locate the bug by its unique title.
    await page.getByRole('button', { name: 'Closed' }).click();
    await expect(bugRow).toBeVisible();

    // 4. Reload the board, select Closed again if needed, and reopen the bug's edit modal.
    await page.reload();
    await page.getByRole('button', { name: 'Closed' }).click();
    await expect(bugRow).toBeVisible();
    await bugRow.click();
    await expect(editDialog.getByRole('textbox', { name: 'Title' })).toHaveValue(uniqueTitle);
    await expect(editDialog.getByRole('combobox', { name: 'State' })).toHaveValue('closed');

    // 5. Change State to Open in the edit modal and save, then select the Open board filter.
    await editDialog.getByRole('combobox', { name: 'State' }).selectOption('open');
    await editDialog.getByRole('button', { name: 'Save' }).click();
    await expect(editDialog).toBeHidden();
    await page.getByRole('button', { name: 'Open' }).click();
    await expect(bugRow).toBeVisible();
    await page.getByRole('button', { name: 'Closed' }).click();
    await expect(bugRow).toBeHidden();
  });
});
