import { Page, Locator, expect } from '@playwright/test';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';

export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Closes the awareness popup if it is visible.
   */
  async closeAnyPopup() {
    try {
      try {
        await closeAwarenessPopup(this.page);
      } catch (error) {
        throw new Error(`Failed to close awareness popup: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("closeAnyPopup failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Navigates to a URL and closes any awareness popup.
   * @param url - The URL to navigate to.
   */
  async navigate(url: string) {
    try {
      try {
        await this.page.goto(url, {
          waitUntil: 'domcontentloaded',
          timeout: 120000
        });
        await this.closeAnyPopup();
      } catch (error) {
        throw new Error(`Navigation to "${url}" failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("navigate failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Clicks an element.
   * @param locator - The locator for the element to click.
   */
  async click(locator: Locator) {
    try {
      try {
        await locator.click();
      } catch (error) {
        throw new Error(`Click failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("click failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Fills an input field.
   * @param locator - The locator for the input field.
   * @param value - The value to fill in.
   */
  async fill(locator: Locator, value: string) {
    try {
      try {
        await locator.fill(value);
      } catch (error) {
        throw new Error(`Filling input failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("fill failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Gets the text content of an element.
   * @param locator - The locator for the element.
   */
  async getText(locator: Locator): Promise<string | null> {
    try {
      try {
        return await locator.textContent();
      } catch (error) {
        throw new Error(`Getting element text failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("getText failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Verifies that an element is visible.
   * @param locator - The locator for the element.
   */
  async verifyVisible(locator: Locator) {
    try {
      try {
        await expect(locator).toBeVisible();
      } catch (error) {
        throw new Error(`Element visibility check failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("verifyVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Verifies the page title.
   * @param title - The expected page title.
   */
  async verifyTitle(title: string) {
    try {
      try {
        await expect(this.page).toHaveTitle(title);
      } catch (error) {
        throw new Error(`Page title verification failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("verifyTitle failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Verifies the current URL.
   * @param url - The expected URL or URL pattern.
   */
  async verifyURL(url: RegExp | string) {
    try {
      try {
        await expect(this.page).toHaveURL(url);
      } catch (error) {
        throw new Error(`URL verification failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("verifyURL failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Waits for the specified number of seconds.
   * @param seconds - The duration to wait, in seconds.
   */
  async wait(seconds: number) {
    try {
      try {
        await this.page.waitForTimeout(seconds * 1000);
      } catch (error) {
        throw new Error(`Wait failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("wait failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Uploads a file through an input element.
   * @param locator - The locator for the file input.
   * @param filePath - The path to the file to upload.
   */
  async uploadFile(locator: Locator, filePath: string) {
    try {
      try {
        await locator.setInputFiles(filePath);
      } catch (error) {
        throw new Error(`File upload failed for "${filePath}": ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("uploadFile failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Scrolls an element into view.
   * @param locator - The locator for the element.
   */
  async scrollIntoView(locator: Locator) {
    try {
      try {
        await locator.scrollIntoViewIfNeeded();
      } catch (error) {
        throw new Error(`Scrolling element into view failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("scrollIntoView failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Takes a full-page screenshot.
   * @param name - The screenshot file name, without the extension.
   */
  async takeScreenshot(name: string) {
    try {
      try {
        await this.page.screenshot({
          path: `screenshots/${name}.png`,
          fullPage: true
        });
      } catch (error) {
        throw new Error(`Screenshot "${name}" failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error("takeScreenshot failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
