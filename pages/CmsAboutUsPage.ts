import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { openCmsAboutUsDropdown, openCmsAboutUsGctp } from '../utils/cmsLogin';

export class CmsAboutUsPage extends BasePage {
  readonly updatesHeading: Locator;
  readonly readMoreButton: Locator;
  readonly updateDescription: Locator;
  readonly aboutUsButton: Locator;
  readonly gctpLink: Locator;
  readonly commissionerLink: Locator;
  readonly additionalCommissionerLink: Locator;
  readonly organogramLink: Locator;
  readonly visibleImages: Locator;
  readonly gctpHeading: Locator;
  readonly gctpDescription: Locator;
  readonly updateTitle1: Locator;
  readonly updateTitle2: Locator;
  readonly updateTitle3: Locator;
  readonly updateDescription1: Locator;
  readonly updateDescription2: Locator;
  readonly updateDescription3: Locator;
  readonly commissionerHeading: Locator;
  readonly commissionerMessage: Locator;
  readonly additionalCommissionerHeading: Locator;
  readonly additionalCommissionerMessage: Locator;
  readonly organogramItems: Locator;

  constructor(page: Page) {
    super(page);
    this.updatesHeading = page.getByRole('heading', { name: /updates/i });
    this.readMoreButton = page.getByText('Read More', { exact: true }).first();
    this.updateDescription = page.locator('.home-hero-traffic-card-des > div').first();
    this.aboutUsButton = page.getByRole('button', { name: 'About Us' });
    this.gctpLink = page.getByRole('navigation').getByText('GCTP');
    const navigation = page.getByRole('navigation');
    this.commissionerLink = page.getByRole('link', { name: /police commissioner|commissioner/i })
      .or(page.getByText(/Message from Police Commissioner|Police Commissioner/i))
      .first();
    this.additionalCommissionerLink = page.getByRole('link', { name: /additional cop|additional commissioner/i })
      .or(page.getByText(/Message from Additional COP|Additional COP/i))
      .first();
    this.organogramLink = page.getByRole('link', { name: /organogram/i })
      .or(page.getByText(/Organogram/i))
      .first();
    this.visibleImages = page.getByRole('img').or(page.locator('img:visible'));
    this.gctpHeading = page.getByText('Greater Chennai Traffic Police', { exact: true }).last();
    this.gctpDescription = page.getByText('In 1659, when Chennai (then');
    this.updateTitle1 = page.getByText('Traffic Police: A Century of');
    this.updateTitle2 = page.getByText('First traffic police station');
    this.updateTitle3 = page.getByText('Establishment of the Chennai');
    this.updateDescription1 = page.locator('.home-hero-traffic-card-des > div').first();
    this.updateDescription2 = page.getByText('The 1929 "Functional Division');
    this.updateDescription3 = page.getByText('This photograph dates to 1929');
    this.commissionerHeading = page.getByText(
      /^Message\s+From\s+(?:Police\s+)?Commissioner(?:\s+Of\s+Police)?$/i
    ).first();
    this.commissionerMessage = page.locator('p, div').filter({ hasText: /Commissioner/i }).locator('xpath=following-sibling::p').first()
      .or(this.commissionerHeading.locator('xpath=ancestor::*[1]//p').first());
    this.additionalCommissionerHeading = page.getByText(
      /^Message From Additional Commissioner Of Police-Traffic$/i
    );
    this.additionalCommissionerMessage = page.locator('p, div').filter({ hasText: /Additional Commissioner/i }).locator('xpath=following-sibling::p').first()
      .or(this.additionalCommissionerHeading.locator('xpath=ancestor::*[1]//p').first());
    this.organogramItems = page.getByText('ORGANOGRAM', { exact: true })
      .locator('xpath=following-sibling::ul[1]')
      .locator('li');
  }

  async openCmsHome(url: string): Promise<void> {
    try {
      await this.navigate(url);
    } catch (error) {
      throw new Error("openCmsHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsGctp(): Promise<void> {
    try {
      await openCmsAboutUsGctp(this.page);
    } catch (error) {
      throw new Error("openCmsGctp failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsCommissioner(): Promise<void> {
    try {
      await openCmsAboutUsDropdown(this.page);
      await expect(this.commissionerLink).toBeVisible({ timeout: 15000 });
      await this.commissionerLink.click();
      await expect(this.commissionerHeading).toBeVisible({ timeout: 15000 });
    } catch (error) {
      throw new Error("openCmsCommissioner failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsAdditionalCommissioner(): Promise<void> {
    try {
      await openCmsAboutUsDropdown(this.page);
      await expect(this.additionalCommissionerLink).toBeVisible({ timeout: 15000 });
      await this.additionalCommissionerLink.click();
      await expect(this.additionalCommissionerHeading).toBeVisible({ timeout: 15000 });
    } catch (error) {
      throw new Error("openCmsAdditionalCommissioner failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsOrganogram(): Promise<void> {
    try {
      await openCmsAboutUsDropdown(this.page);
      await expect(this.organogramLink).toBeVisible({ timeout: 15000 });
      await this.organogramLink.click();
    } catch (error) {
      throw new Error("openCmsOrganogram failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublicGctp(url: string): Promise<void> {
    try {
      await this.navigate(url);
      await this.closeAnyPopup();
      await this.aboutUsButton.click();
      await this.closeAnyPopup();
      await this.gctpLink.click();
      await this.page.mouse.move(0, 0);
    } catch (error) {
      throw new Error("openPublicGctp failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private async clickPublicAboutUsLink(link: Locator): Promise<void> {
    await this.closeAnyPopup();
    if (await link.isVisible().catch(() => false)) {
      await link.click();
    } else {
      await this.aboutUsButton.click().catch(() => {});
      await this.closeAnyPopup();
      await expect(link).toBeVisible({ timeout: 15000 });
      await link.click();
    }
    await this.page.mouse.move(0, 0);
  }

  async openPublicCommissioner(): Promise<void> {
    try {
      await this.clickPublicAboutUsLink(this.commissionerLink);
    } catch (error) {
      throw new Error("openPublicCommissioner failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublicAdditionalCommissioner(): Promise<void> {
    try {
      await this.clickPublicAboutUsLink(this.additionalCommissionerLink);
    } catch (error) {
      throw new Error("openPublicAdditionalCommissioner failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublicOrganogram(): Promise<void> {
    try {
      await this.clickPublicAboutUsLink(this.organogramLink);
    } catch (error) {
      throw new Error("openPublicOrganogram failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expandNextUpdate(): Promise<void> {
    try {
      await this.readMoreButton.click();
    } catch (error) {
      throw new Error("expandNextUpdate failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getOrganogramText(): Promise<string> {
    try {
      return (await this.organogramItems.allTextContents()).map((text) => text.trim()).join(' ');
    } catch (error) {
      throw new Error("getOrganogramText failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getVisibleImageLoadFailures(): Promise<string[]> {
    try {
      const excludedAlt = new Set([
        'Nature',
        'Play Store',
        'Facebook',
        'Instagram',
        'Twitter',
        'Youtube',
        'Group Icon',
        'Tamilnadu Police Citizen Portal',
        'Parivahan',
        'TN Govt Web',
        'TNRTO',
      ]);

      const images = await this.visibleImages.evaluateAll(async (elements) => {
        await Promise.all(elements.map((element) => new Promise<void>((resolve) => {
          const image = element as HTMLImageElement;
          if (image.complete) {
            resolve();
            return;
          }
          const finish = () => {
            image.removeEventListener('load', finish);
            image.removeEventListener('error', finish);
            resolve();
          };
          image.addEventListener('load', finish, { once: true });
          image.addEventListener('error', finish, { once: true });
          setTimeout(finish, 10000);
        })));
        return elements
          .map((element) => {
            const image = element as HTMLImageElement;
            return {
              alt: image.alt,
              complete: image.complete,
              naturalWidth: image.naturalWidth,
              src: image.currentSrc || image.src,
            };
          });
      });

      return images
        .filter((image) => !excludedAlt.has(image.alt))
        .filter((image) => Boolean(image.src))
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => `${image.alt || 'no alt'} (${image.src})`);
    } catch (error) {
      throw new Error("getVisibleImageLoadFailures failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
