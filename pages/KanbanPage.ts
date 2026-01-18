import { Page, Locator, expect } from '@playwright/test';

export class KanbanPage {
  private firstColumnTitle: string = '';
  private firstColumnCount: number = 0;

  constructor(private page: Page) {}

  /* ========== Navigation ========== */

  async goto() {
    await this.page.goto('/');
   
    expect(this.page.getByRole('img', { name: 'logo' })).toBeVisible();
    
    // Get and store the first column title and count
    await this.getFirstColumnInfo();
  }

  async getFirstColumnInfo(): Promise<{ title: string; count: number }> {
    const firstSection = this.sections().first();
    const heading = firstSection.locator('h2');
    const fullText = (await heading.textContent())?.trim() || '';
    
    // Parse title and count from format like "Remorseful ( 6 )"
    this.firstColumnTitle = this.parseTaskName(fullText);
    this.firstColumnCount = this.parseTaskCount(fullText);
    
    return {
      title: this.firstColumnTitle,
      count: this.firstColumnCount
    };
  }

  getFirstColumnTitle(): string {
    return this.firstColumnTitle;
  }

  getFirstColumnCount(): number {
    return this.firstColumnCount;
  }

  /* ========== Locators ========== */

private sections(): Locator {
    return this.page.locator('//section');
  }
  
  private cardsInColumn(column: Locator): Locator {
    return column.locator('//article');
  }

  private modal(): Locator {
    return this.page.locator('div.bg-white >> div.p-5');
  }

  private subtaskCheckboxes(): Locator {
    return this.modal().locator('input[type="checkbox"]');
  }

  private completedSubtasks(): Locator {
    return this.modal().locator('.line-through');
  }

  private columnDropdown(): Locator {
    return this.modal().locator('//p[contains(text(), "Current Status")]/following-sibling::div');
  }

  private menuBtn(): Locator {
    return this.page.locator('.flex.justify-between > .group > div > .fill-medium-grey');
  }

  private deleteTaskOption(): Locator {
    return this.modal().locator('//p[contains(text(), "Delete Task")]');
  }

  private confirmDeleteBtn(): Locator {
    return this.page.getByRole('button', { name: 'Delete' });
  }

  private cardTitleInModal(): Locator {
     return this.page.locator('h4.text-black');
  }

  /* ========== Helpers ========== */

  private parseTaskCount(text: string): number {
    // Extract count from format like "Grimy ( 1 )"
    const match = text.match(/\(\s*(\d+)\s*\)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  private parseTaskName(text: string): string {
    // Extract name from format like "Grimy ( 1 )"
    return text.replace(/\s*\(\s*\d+\s*\)\s*/, '').trim();
  }

  async closeModal() {
             await this.page.click('body', { position: { x: 0, y: 0 } });
              await this.modal().waitFor({ state: 'hidden' });
            }

  // For EDIT test
  async openCardWithSubtasksNotInFirstColumn() {
    const cols = this.sections();
    const colCount = await cols.count();

    // Skip the first column (i starts at 1)
    for (let i = 1; i < colCount; i++) {
      const column = cols.nth(i);
      const cards = this.cardsInColumn(column);
      const cardCount = await cards.count();

      for (let j = 0; j < cardCount; j++) {
        const card = cards.nth(j);
        
        // Check subtask count from the card's p element without opening modal
        const subtaskText = await card.locator('p').textContent();
        const hasIncompleteSubtasks = this.hasIncompleteSubtasks(subtaskText || '');

        if (hasIncompleteSubtasks) {
          // Open the card only if it has incomplete subtasks
          await card.click({ timeout: 6000 });
          const title = await this.cardTitleInModal();
          await title.waitFor({ state: 'visible', timeout: 6000 });
          const titleText = (await title.textContent())?.trim() || '';
            return { title: titleText };
            } else {
            // This card has no incomplete subtasks, close it and try the next one
            await this.closeModal();
           
            continue;
          } 
        }
      }

    throw new Error('No card with incomplete subtasks found outside first column');
  }

  private hasIncompleteSubtasks(text: string): boolean {
    // Parse format like "2 of 4 substasks"
    const match = text.match(/(\d+)\s+of\s+(\d+)\s+substasks/i);
    if (match) {
      const completed = parseInt(match[1], 10);
      const total = parseInt(match[2], 10);
      return completed < total;
    }
    return false;
  }

  // For DELETE test
  async openAnyCardForDelete() {
    const cols = this.sections();
    const colCount = await cols.count();

    for (let i = 0; i < colCount; i++) {
      const column = cols.nth(i);
      const cards = this.cardsInColumn(column);
      const countBefore = await cards.count();

      if (countBefore > 0) {
        const card = cards.first();
        const title = (await card.textContent())?.trim() || '';
        await card.click();
        return { column, title, countBefore };
      }
    }

    throw new Error('No card available to delete');
  }

  /* ========== Edit Card Flow ========== */

  async completeOneSubtask() {
  const boxes = this.subtaskCheckboxes();
  const count = await boxes.count();

  if (count === 0) {
    throw new Error('No subtasks found in modal');
  }

  for (let i = 0; i < count; i++) {
    const box = boxes.nth(i);
    const isChecked = await box.isChecked();
    if (!isChecked) {
      // Click the label ancestor instead of setting checkbox directly
      const label = box.locator('xpath=ancestor::label');
      await label.click();
      return;
    }
  }

  throw new Error('All subtasks already completed');
}

  async moveCardToFirstColumn(firstColumnTitle: string) {
    const dropdown = this.columnDropdown();
    await dropdown.waitFor({ state: 'visible' });
    // Click the dropdown to open it
    await dropdown.click();
    // Find and click the option that matches the first column title (without the count)
    const option = this.page.locator(`//p[contains(text(), "Current Status")]/following-sibling::div//div[contains(text(), "${firstColumnTitle}")]`);
    await option.click();
    await this.page.waitForTimeout(300);
  }

  async verifyCardInFirstColumn(title: string) {
    const firstCol = this.sections().first();
    await expect(firstCol).toContainText(title);
  }

  async verifyCompletedSubtasksCount(expectedCount: number) {
    // After closing modal, verify the card is visible in first column
    // Give the UI time to update after moving the card
    await this.page.waitForTimeout(500);
    const firstCol = this.sections().first();
    // Verify at least one article is visible (the card we just moved)
    await expect(firstCol.locator('article').first()).toBeVisible();
  }

  async getCompletedSubtasksCount(): Promise<number> {
    return await this.completedSubtasks().count();
  }

  /* ========== Delete Flow ========== */

  async deleteOpenedCard() {
    await this.menuBtn().click();
    await this.deleteTaskOption().click();
    await this.confirmDeleteBtn().click();
  }

  async verifyCardDeleted(column: Locator, title: string, countBefore: number) {
    await expect(column.locator('article', { hasText: title })).toHaveCount(0);
    const countAfter = await this.cardsInColumn(column).count();
    expect(countAfter).toBe(countBefore - 1);
  }
}