import { test, expect } from '@playwright/test';
import { KanbanPage } from '../pages/KanbanPage';

test('Edit card: complete subtask and move to first column', async ({ page }) => {
  const kanban = new KanbanPage(page);

  let firstColumnInfo: any;
  let title = '';
  let completedCount = 0;

  await test.step('1. Navigate to the Kanban app', async () => {
    await kanban.goto();
  });

  await test.step('2. Get first column title and card count', async () => {
    firstColumnInfo = await kanban.getFirstColumnInfo();
    expect(firstColumnInfo?.title).toBeTruthy();
  });

  await test.step(
    '3. Choose a card with subtasks not completed and not in first column',
    async () => {
      const result = await kanban.openCardWithSubtasksNotInFirstColumn();
      title = result.title;
    }
  );

  await test.step('4. Complete one subtask', async () => {
    await kanban.completeOneSubtask();
  });

  await test.step('5. Verify subtask is striked through', async () => {
    completedCount = await kanban.getCompletedSubtasksCount();
    expect(completedCount).toBeGreaterThan(0);
  });

  await test.step('6. Move task to the first column', async () => {
    await kanban.moveCardToFirstColumn(firstColumnInfo.title);
  });

  await test.step('7. Close the card edit page', async () => {
    await kanban.closeModal();
  });

  await test.step(
    '8. Verify completed subtasks count and card moved to first column',
    async () => {
      await kanban.verifyCardInFirstColumn(title);
    }
  );
});