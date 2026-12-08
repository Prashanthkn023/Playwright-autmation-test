import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CommonPage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    // Wait for page to load
    async waitForPageLoad() {
      try {
          await this.page.waitForLoadState('domcontentloaded');
      } catch (error) {
        throw new Error("waitForPageLoad failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Wait for an element
    async waitForElement(locator: Locator) {
      try {
          await locator.waitFor({ state: 'visible' });
      } catch (error) {
        throw new Error("waitForElement failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Verify text
    async verifyText(locator: Locator, expectedText: string) {
      try {
          await expect(locator).toHaveText(expectedText);
      } catch (error) {
        throw new Error("verifyText failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Verify element contains text
    async verifyContainsText(locator: Locator, expectedText: string) {
      try {
          await expect(locator).toContainText(expectedText);
      } catch (error) {
        throw new Error("verifyContainsText failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Verify success message
    async verifySuccessMessage(message: string) {
      try {
          await expect(this.page.getByText(message)).toBeVisible();
      } catch (error) {
        throw new Error("verifySuccessMessage failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Accept alert
    async acceptAlert() {
      try {
          this.page.on('dialog', async dialog => {
              console.log(dialog.message());
              await dialog.accept();
          });
      } catch (error) {
        throw new Error("acceptAlert failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Dismiss alert
    async dismissAlert() {
      try {
          this.page.on('dialog', async dialog => {
              console.log(dialog.message());
              await dialog.dismiss();
          });
      } catch (error) {
        throw new Error("dismissAlert failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Refresh page
    async refreshPage() {
      try {
          await this.page.reload();
      } catch (error) {
        throw new Error("refreshPage failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Scroll to bottom
    async scrollToBottom() {
      try {
          await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      } catch (error) {
        throw new Error("scrollToBottom failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Scroll to top
    async scrollToTop() {
      try {
          await this.page.evaluate(() => window.scrollTo(0, 0));
      } catch (error) {
        throw new Error("scrollToTop failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Close browser page
    async closePage() {
      try {
          await this.page.close();
      } catch (error) {
        throw new Error("closePage failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }
}