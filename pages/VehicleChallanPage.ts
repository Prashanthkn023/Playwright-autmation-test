import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

type ExternalLinkName = 'eChallan' | 'Parivahan' | 'Tamil Nadu Police';

export class VehicleChallanPage extends BasePage {
  readonly vehicleChallanButton: Locator;
  readonly eChallanLink: Locator;
  readonly parivahanLink: Locator;
  readonly tamilNaduPoliceLink: Locator;

  constructor(page: Page) {
    super(page);
    this.vehicleChallanButton = page.getByRole('button', { name: 'Vehicle Challan' });
    this.eChallanLink = page.getByRole('link', { name: 'eChallan' });
    this.parivahanLink = page.getByRole('link', { name: 'Parivahan', exact: true });
    this.tamilNaduPoliceLink = page.getByRole('link', { name: 'Tamil Nadu Police' });
  }

  async openHomePage(): Promise<void> {
    try {
      await this.navigate('/');
      await this.navigate('/chennai-home');
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("openHomePage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyExternalLinkNavigation(name: ExternalLinkName): Promise<void> {
    try {
      const link = this.getExternalLink(name);
      await this.vehicleChallanButton.hover();
      await expect(link).toBeVisible();
      const expectedUrl = await link.getAttribute('href');
      if (!expectedUrl) {
        throw new Error(`The ${name} link does not have an href.`);
      }

      const popupPromise = this.page.waitForEvent('popup', { timeout: 15000 }).catch(() => null);
      await link.click({ force: true });
      const popup = await popupPromise;

      if (popup) {
        await popup.waitForURL(expectedUrl, { timeout: 30000 }).catch(() => {});
        await expect(popup).toHaveURL(expectedUrl);
        await popup.close();
        return;
      }

      await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 }).catch(() => {});
      await expect(this.page).toHaveURL(expectedUrl);
      await this.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error(`verifyExternalLinkNavigation(${name}) failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private getExternalLink(name: ExternalLinkName): Locator {
    switch (name) {
      case 'eChallan':
        return this.eChallanLink;
      case 'Parivahan':
        return this.parivahanLink;
      case 'Tamil Nadu Police':
        return this.tamilNaduPoliceLink;
    }
  }
}
