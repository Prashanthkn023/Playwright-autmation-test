import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {

    readonly feedbackLink: Locator;
    readonly complaintLink: Locator;
    readonly homeLogo: Locator;
    readonly images: Locator;

    constructor(page: Page) {
        super(page);

        this.feedbackLink = page.getByRole('link', { name: 'Feedback' });
        this.complaintLink = page.getByRole('link', {
            name: 'Complaints',
            exact: true,
        });

        // Home page logo
        this.homeLogo = page.getByRole('img', { name: 'logo' });

        // All website images
        this.images = page.locator('img[src^="https://gctp.in/"]');
    }

    // Open Home Page
    async openHomePage() {
      try {
          await this.navigate('https://gctp.in/chennai-home');
          await this.closeAnyPopup();
      } catch (error) {
        throw new Error("openHomePage failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    async openWebsiteRoot(): Promise<string> {
      try {
          await this.page.goto('https://gctp.in', {
              waitUntil: 'domcontentloaded',
              timeout: 60000,
          });
          await this.closeAnyPopup();
          return this.page.url();
      } catch (error) {
        throw new Error("openWebsiteRoot failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Verify Home Page
    async verifyHomePage() {
      try {
          await expect(this.page).toHaveURL('https://gctp.in/chennai-home');
      } catch (error) {
        throw new Error("verifyHomePage failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Open Feedback Page
    async openFeedback() {
      try {
          await this.click(this.feedbackLink);
      } catch (error) {
        throw new Error("openFeedback failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Open Complaint Page
    async openComplaint() {
      try {
          await this.click(this.complaintLink);
      } catch (error) {
        throw new Error("openComplaint failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Get all images
    async getImages() {
      try {
          return await (this.images);
      } catch (error) {
        throw new Error("getImages failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }
}
