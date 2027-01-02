import { test as base, expect } from '@playwright/test';

const bugData = [
  { title: 'Login page crashes on empty password', severity: 'HIGH', owner: 'buggy', description: 'App crashes when submitting an empty password on login.' },
  { title: 'Login page redirect fails after auth', severity: 'MID', owner: 'buggy', description: 'User is not redirected to board after successful login.' },
  { title: 'Login page error message not shown', severity: 'LOW', owner: 'buggy', description: 'No error message appears for invalid credentials.' },
  { title: 'Login page enter key stops working', severity: 'MID', owner: 'buggy', description: 'Enter key does not submit the login form.' },
  { title: 'Board page fails to load', severity: 'HIGH', owner: 'buggy', description: 'The bug board is empty even when bugs exist in the database.' },
  { title: 'Search field disappears on page resize', severity: 'LOW', owner: 'buggy', description: 'The search input is not visible after resizing the window.' },
  { title: 'Severity dropdown missing on create page', severity: 'MID', owner: 'buggy', description: 'The severity dropdown does not render in the create bug modal.' },
  { title: 'Create page modal does not close on cancel', severity: 'LOW', owner: 'buggy', description: 'The create bug modal stays open after clicking Cancel.' },
  { title: 'Title bar logo missing on page load', severity: 'LOW', owner: 'buggy', description: 'The logo image does not appear in the title bar.' },
  { title: 'Sort resets on page refresh', severity: 'MID', owner: 'buggy', description: 'Sorting order is lost when the page is refreshed.' },
];

const test = base.extend<{ searchBugTitles: string[] }>({
  searchBugTitles: async ({ page, request }, use, testInfo) => {
    const suffix = `${Date.now()}-${testInfo.parallelIndex}`;
    const bugs = bugData.map((bug) => ({
      ...bug,
      title: `${bug.title} ${suffix}`,
    }));
    const createdBugIds: number[] = [];

    try {
      await page.goto('/login');
      await page.getByLabel('Username').fill('buggy');
      await page.getByLabel('Password').fill('1970beetle');
      await page.getByRole('button', { name: 'Login' }).click();
      await expect(page).toHaveURL(/\/board$/);

      for (const bug of bugs) {
        const response = await request.post('/api/bugs', { data: bug });
        if (!response.ok()) {
          throw new Error(`Failed to create search test bug: ${bug.title}`);
        }
        const body = (await response.json()) as { id: number };
        createdBugIds.push(body.id);
      }

      await page.reload();
      await use(bugs.map(({ title }) => title));
    } finally {
      for (const id of createdBugIds) {
        const response = await request.delete(`/api/bugs/${id}`);
        if (!response.ok()) {
          throw new Error(`Failed to delete search test bug ${id}.`);
        }
      }
    }
  },
});

test.describe('Search Bug', () => {
  test('shows all bugs matching a broad title search', async ({ page, searchBugTitles }) => {
    const searchInput = page.getByRole('search', { name: 'Search bugs by title' });

    // Search for "page" and verify all ten matching bug titles are displayed.
    await searchInput.fill('page');
    for (const title of searchBugTitles) {
      await expect(page.getByRole('cell', { name: title, exact: true })).toBeVisible();
    }
  });

  test('filters bugs by matching title text', async ({ page, searchBugTitles }) => {
    const searchInput = page.getByRole('search', { name: 'Search bugs by title' });
    const matchingTitles = searchBugTitles.filter((title) => title.startsWith('Login'));
    const nonMatchingTitles = searchBugTitles.filter((title) => !title.startsWith('Login'));

    // Search for "login" and verify only titles containing the term are displayed.
    await searchInput.fill('login');
    for (const title of matchingTitles) {
      await expect(page.getByRole('cell', { name: title, exact: true })).toBeVisible();
    }
    for (const title of nonMatchingTitles) {
      await expect(page.getByRole('cell', { name: title, exact: true })).not.toBeVisible();
    }
  });

  test('shows a no-results message for an unmatched search', async ({ page, searchBugTitles }) => {
    const searchInput = page.getByRole('search', { name: 'Search bugs by title' });

    // Search for text that is absent from every bug title.
    await searchInput.fill('xyzzy');
    await expect(page.getByRole('cell', { name: 'No bugs matched.', exact: true })).toBeVisible();
    for (const title of searchBugTitles) {
      await expect(page.getByRole('cell', { name: title, exact: true })).not.toBeVisible();
    }
  });
});
