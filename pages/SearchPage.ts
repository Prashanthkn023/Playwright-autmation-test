import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  readonly searchInput: Locator;
  readonly alertMessage: Locator;
  readonly pageContent: Locator;
  readonly searchUrl = 'https://gctp.in/chennai-home';

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByRole('searchbox')
      .or(page.getByPlaceholder(/search/i))
      .or(page.locator('input[placeholder*="Search" i]'))
      .first();
    this.alertMessage = page.getByRole('alert')
      .or(page.locator('.alert-danger, .error-message, .MuiAlert-message'))
      .first();
    this.pageContent = page.getByRole('document').or(page.locator('body')).first();
  }

  async open(url = this.searchUrl): Promise<void> {
    try {
      await this.navigate(url);
    } catch (error) {
      throw new Error("open search page failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async search(query: string, waitAfterSubmitMs = 0): Promise<void> {
    try {
      await this.searchInput.fill(query);
      await this.searchInput.press('Enter');
      if (waitAfterSubmitMs > 0) {
        await this.page.waitForTimeout(waitAfterSubmitMs);
      }
    } catch (error) {
      throw new Error("search failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getPageContent(): Promise<string> {
    try {
      return (await this.pageContent.textContent()) || '';
    } catch (error) {
      throw new Error("getPageContent failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
