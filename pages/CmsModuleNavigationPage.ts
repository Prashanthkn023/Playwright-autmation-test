import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CmsModuleNavigationPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async openHome(homeUrl: string): Promise<void> {
    try {
      await this.page.goto(homeUrl, { waitUntil: 'domcontentloaded' });
      await this.page.waitForTimeout(1500);
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("openHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openModule(
    homeUrl: string,
    moduleName: string,
    linkName: string,
    isAboutUsModule: boolean
  ): Promise<void> {
    try {
      if (isAboutUsModule) {
        await this.closeAnyPopup();
        const aboutUsLocator = this.page.getByText('About Us', { exact: true });
        await aboutUsLocator.first().waitFor({ state: 'visible', timeout: 30000 });
        const aboutUs = await this.getFirstVisibleLocator(aboutUsLocator);
        if (!aboutUs) {
          throw new Error('About Us dropdown not found');
        }

        await aboutUs.click({ force: true });
        await this.page.waitForTimeout(500);
      } else {
        await this.openHome(homeUrl);
      }

      const linkLocator = isAboutUsModule
        ? this.page.getByText(linkName, { exact: true })
        : this.page.getByRole('link', { name: linkName, exact: true });
      await linkLocator.first().waitFor({ state: 'visible', timeout: 30000 });
      const visibleLink = await this.getFirstVisibleLocator(linkLocator);
      if (!visibleLink) {
        throw new Error(
          `${isAboutUsModule ? 'About Us section' : 'Navigation link'} not found: ${moduleName}`
        );
      }

      await visibleLink.scrollIntoViewIfNeeded();
      await visibleLink.click();
      await this.page.waitForTimeout(1000);
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("openModule failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private async getFirstVisibleLocator(locator: Locator): Promise<Locator | null> {
    try {
      const count = await locator.count();
      for (let index = 0; index < count; index++) {
        const candidate = locator.nth(index);
        if (await candidate.isVisible().catch(() => false)) {
          return candidate;
        }
      }
      return null;
    } catch (error) {
      throw new Error("getFirstVisibleLocator failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
