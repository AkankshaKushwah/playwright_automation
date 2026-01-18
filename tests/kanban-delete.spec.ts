import { test, expect } from '@playwright/test';
import { KanbanPage } from '../pages/KanbanPage';

test('Delete a Kanban card', async ({ page }) => {
  const kanban = new KanbanPage(page);

  let column: any;
  let title = '';
  let countBefore = 0;

  await test.step('1. Open the Kanban app', async () => {
    await kanban.goto();
  });

  await test.step('2. Delete a Kanban card', async () => {
    const result = await kanban.openAnyCardForDelete();
    column = result.column;
    title = result.title;
    countBefore = result.countBefore;

    await kanban.deleteOpenedCard();
  });

  await test.step('3. Verify that the card is no longer present', async () => {
    await expect(column.locator('article', { hasText: title })).toHaveCount(0);
  });

  await test.step(
    '4. Verify that the number of cards in the relevant column is updated',
    async () => {
      const countAfter = await column.locator('article').count();
      expect(countAfter).toBe(countBefore - 1);
    }
  );
});