
import { createHash } from 'crypto';
import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { loginToCms as loginToConfiguredCms } from '../utils/cmsLogin';

export class CmsCityPage extends BasePage {
  readonly cityProfileLink: Locator;
  readonly cityProfileHeading: Locator;
  readonly cityDescription: Locator;
  readonly cityProfileImage: Locator;

  readonly topAttractionsHeading: Locator;

  readonly attraction1Title: Locator;
  readonly attraction1Description: Locator;
  readonly attraction1Image: Locator;

  readonly attraction2Title: Locator;
  readonly attraction2Description: Locator;
  readonly attraction2Image: Locator;

  readonly attraction3Title: Locator;
  readonly attraction3Description: Locator;
  readonly attraction3Image: Locator;

  constructor(page: Page) {
    super(page);

    this.cityProfileLink = page.getByRole('link', {
      name: 'City Profile',
      exact: true,
    });

    this.cityProfileHeading = page.getByText('CITY PROFILE', {
      exact: true,
    });

    this.cityDescription = page
      .locator('.gctp-description-wrapper')
      .or(page.locator('p').filter({ hasText: 'Chennai is not just a metropolis' }));

    this.cityProfileImage = page.locator('.GCTPImg');

    this.topAttractionsHeading = page.getByRole('heading', {
      name: 'TOP ATTRACTIONS',
    });

    this.attraction1Title = page
      .getByText("Children's Road Safety", { exact: false })
      .first();

    this.attraction1Description = page.getByText(
      'The Children’s Traffic Park is a historically significant',
      { exact: false },
    );

    this.attraction1Image = page
      .locator('.home-hero-card-imgGTGC > img')
      .nth(0);

    this.attraction2Title = page.getByText('Police Memorial', {
      exact: true,
    });

    this.attraction2Description = page.getByText(
      'The memorial is the focal point of Police Commemoration Day, observed annually on 21 October.',
    );

    this.attraction2Image = page
      .locator('.home-hero-card-imgGTGC > img')
      .nth(1);

    this.attraction3Title = page.getByText(
      'Tamil Nadu State Police Museum',
      { exact: true },
    );

    this.attraction3Description = page.getByText(
      'The museum operates from the',
    );

    this.attraction3Image = page
      .locator('.home-hero-card-imgGTGC > img')
      .nth(2);
  }

  async loginToCms(
    cmsUrl: string,
    username: string,
    password: string,
  ): Promise<void> {
    try {
      await loginToConfiguredCms(
        this.page,
        cmsUrl,
        username,
        password,
      );
    } catch (error) {
      throw new Error("loginToCms failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsHome(cmsUrl: string): Promise<void> {
    try {
      await this.navigate(cmsUrl);
    } catch (error) {
      throw new Error("openCmsHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublishedHome(homeUrl: string): Promise<void> {
    try {
      await this.navigate(homeUrl);
    } catch (error) {
      throw new Error("openPublishedHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsCityProfile(): Promise<void> {
    try {
      await this.closeAnyPopup();

      // Diagnose the rendered page before attempting navigation.
      await this.page.waitForLoadState('domcontentloaded');

      const bodyText = await this.page
        .locator('body')
        .innerText()
        .catch(() => '');

      const anchorCount = await this.page.getByRole('link').count();
      const buttonCount = await this.page.getByRole('button').count();
      const iframeCount = await this.page.locator('iframe').count();

      console.log('CMS City Profile diagnostic:', {
        url: this.page.url(),
        title: await this.page.title(),
        bodyLength: bodyText.length,
        bodyText: bodyText.slice(0, 2000),
        anchorCount,
        buttonCount,
        iframeCount,
      });

      if (bodyText.trim().length === 0) {
        throw new Error(
          'CMS page body is empty after login. Investigate page rendering or authentication before changing the City Profile locator.',
        );
      }

      const linkCount = await this.cityProfileLink.count();

      if (linkCount === 0) {
        throw new Error(
          `City Profile link was not found after login. URL: ${this.page.url()}. ` +
          `Body text: ${bodyText.slice(0, 500)}. ` +
          'Inspect the rendered page and CMS navigation before changing the locator.',
        );
      }

      await expect(
        this.cityProfileLink,
        'CMS City Profile link should be visible after login',
      ).toBeVisible({ timeout: 10000 });

      await expect(this.cityProfileLink).toHaveAttribute(
        'href',
        /\/city-profile\/?$/i,
      );

      await Promise.all([
        this.page.waitForURL('**/city-profile', {
          timeout: 30000,
        }),
        this.cityProfileLink.click(),
      ]);

      await this.page.waitForLoadState('domcontentloaded');
    } catch (error) {
      throw new Error("openCmsCityProfile failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublishedCityProfile(): Promise<void> {
    try {
      await this.closeAnyPopup();

      await expect(
        this.cityProfileLink,
        'Published City Profile link should be visible',
      ).toBeVisible({ timeout: 30000 });

      await Promise.all([
        this.page.waitForURL('**/city-profile', {
          timeout: 30000,
        }),
        this.cityProfileLink.click(),
      ]);

      await this.page.waitForLoadState('domcontentloaded');
    } catch (error) {
      throw new Error("openPublishedCityProfile failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getCityProfileHeading() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsCellText('CITY PROFILE', 3));
      }

      return await (this.cityProfileHeading.textContent());
    } catch (error) {
      throw new Error("getCityProfileHeading failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getCityDescription() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsDescription('CITY PROFILE'));
      }

      await expect(
        this.cityDescription.first(),
        'City profile description should be visible',
      ).toBeVisible();

      return await (this.cleanDescription(
        (await this.cityDescription.allTextContents()).join(' '),
      ));
    } catch (error) {
      throw new Error("getCityDescription failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getCityProfileImage() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getImageFingerprint(
          this.cmsRow('CITY PROFILE')
            .getByRole('cell')
            .nth(10)
            .getByRole('img'),
        ));
      }

      return await (this.getImageFingerprint(this.cityProfileImage));
    } catch (error) {
      throw new Error("getCityProfileImage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTopAttractionsHeading() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsCellText(
          "Children's Road Safety and Traffic Park",
          2,
        ));
      }

      return await (this.topAttractionsHeading.textContent());
    } catch (error) {
      throw new Error("getTopAttractionsHeading failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction1Title() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsCellText(
          "Children's Road Safety and Traffic Park",
          3,
        ));
      }

      return await (this.attraction1Title.textContent());
    } catch (error) {
      throw new Error("getAttraction1Title failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction1Description() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsDescription(
          "Children's Road Safety and Traffic Park",
        ));
      }

      return await (this.cleanDescription(
        await this.attraction1Description.textContent(),
      ));
    } catch (error) {
      throw new Error("getAttraction1Description failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction1Image() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getImageFingerprint(
          this.cmsRow("Children's Road Safety and Traffic Park")
            .getByRole('cell')
            .nth(10)
            .getByRole('img'),
        ));
      }

      return await (this.getImageFingerprint(this.attraction1Image));
    } catch (error) {
      throw new Error("getAttraction1Image failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction2Title() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsCellText('Police Memorial', 3));
      }

      return await (this.attraction2Title.textContent());
    } catch (error) {
      throw new Error("getAttraction2Title failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction2Description() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsDescription('Police Memorial'));
      }

      return await (this.cleanDescription(
        await this.attraction2Description.textContent(),
      ));
    } catch (error) {
      throw new Error("getAttraction2Description failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction2Image() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getImageFingerprint(
          this.cmsRow('Police Memorial')
            .getByRole('cell')
            .nth(10)
            .getByRole('img'),
        ));
      }

      return await (this.getImageFingerprint(this.attraction2Image));
    } catch (error) {
      throw new Error("getAttraction2Image failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction3Title() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsCellText(
          'Tamil Nadu State Police Museum',
          3,
        ));
      }

      return await (this.attraction3Title.textContent());
    } catch (error) {
      throw new Error("getAttraction3Title failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction3Description() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getCmsDescription(
          'Tamil Nadu State Police Museum',
        ));
      }

      return await (this.cleanDescription(
        await this.attraction3Description.textContent(),
      ));
    } catch (error) {
      throw new Error("getAttraction3Description failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getAttraction3Image() {
    try {
      if (this.isCmsContentList()) {
        return await (this.getImageFingerprint(
          this.cmsRow('Tamil Nadu State Police Museum')
            .getByRole('cell')
            .nth(10)
            .getByRole('img'),
        ));
      }

      return await (this.getImageFingerprint(this.attraction3Image));
    } catch (error) {
      throw new Error("getAttraction3Image failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickReadMore(): Promise<void> {
    try {
      if (this.isCmsContentList()) {
        return;
      }

      const readMore = this.page.getByText('Read More', {
        exact: true,
      });

      for (let index = 0; index < 3; index++) {
        if ((await readMore.count()) === 0) {
          break;
        }

        await readMore.first().click();
      }
    } catch (error) {
      throw new Error("clickReadMore failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private isCmsContentList(): boolean {
    return this.page.url().includes('chennai-cityprofile-Cms');
  }

  private cmsRow(title: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ hasText: title })
      .filter({ hasText: 'APPROVED' })
      .first();
  }

  private async getCmsCellText(
    title: string,
    cellIndex: number,
  ) {
    try {
      return await (this.cmsRow(title)
        .getByRole('cell')
        .nth(cellIndex)
        .textContent());
    } catch (error) {
      throw new Error("getCmsCellText failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private async getCmsDescription(title: string) {
    try {
      const row = this.cmsRow(title);
      const readMore = row.getByText('Read More', {
        exact: true,
      });

      if (await readMore.count()) {
        await readMore.first().click();
      }

      return await (this.cleanDescription(
        await row.getByRole('cell').nth(4).textContent(),
      ));
    } catch (error) {
      throw new Error("getCmsDescription failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private async getCmsCellImage(title: string) {
    try {
      return await (this.cmsRow(title)
        .getByRole('cell')
        .nth(10)
        .getByRole('img')
        .getAttribute('src'));
    } catch (error) {
      throw new Error("getCmsCellImage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private async getImageFingerprint(image: Locator) {
    try {
      await expect(
        image,
        'City profile image should be visible',
      ).toBeVisible();

      const imageData = await image.evaluate((element) => {
        const imageElement = element as HTMLImageElement;
        const canvas = document.createElement('canvas');

        canvas.width = imageElement.naturalWidth;
        canvas.height = imageElement.naturalHeight;

        canvas.getContext('2d')?.drawImage(imageElement, 0, 0);

        return canvas.toDataURL('image/png');
      });

      return await (createHash('sha256')
        .update(imageData)
        .digest('hex'));
    } catch (error) {
      throw new Error("getImageFingerprint failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private cleanDescription(value: string | null) {
    return value
      ?.replace(/\s+/g, ' ')
      ?.replace(/Read More|Read Less/g, '')
      .replace(/\.{3,}\s*$/, '')
      .replace(/[.!?]+\s*$/, '')
      .trim();
  }
}
