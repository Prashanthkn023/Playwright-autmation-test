import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { loginToCms as loginToConfiguredCms } from '../utils/cmsLogin';

export class CmsMediaPage extends BasePage {
  readonly mediaLink: Locator;
  readonly mediaNavigationText: Locator;
  readonly photosHeading: Locator;
  readonly videosTab: Locator;
  readonly iframes: Locator;
  readonly images: Locator;
  readonly cmsLoginEmailInput: Locator;
  readonly cmsLoginPasswordInput: Locator;
  readonly cmsLoginSubmitButton: Locator;
  readonly cmsVideoUrlInput: Locator;
  readonly cmsSaveButton: Locator;
  readonly cmsValidationMessage: Locator;
  readonly mediaCards: Locator;
  readonly videoCards: Locator;
  readonly readLessText: Locator;

  constructor(page: Page) {
    super(page);

    this.mediaLink = page.getByRole('link', { name: /media/i }).first();
    this.mediaNavigationText = page.getByRole('navigation').getByText('Media', { exact: true });
    this.photosHeading = page.getByRole('button', { name: 'PHOTOS' })
      .or(page.getByRole('tab', { name: 'PHOTOS' })).first();
    this.videosTab = page.getByRole('button', { name: 'VIDEOS' })
      .or(page.getByRole('tab', { name: 'VIDEOS' })).first();
    this.iframes = page.locator('iframe');
    this.images = page.getByRole('img');
    this.cmsLoginEmailInput = page.getByRole('textbox').first()
      .or(page.locator('input[type="email"]').first()).first();
    this.cmsLoginPasswordInput = page.getByLabel(/password/i)
      .or(page.locator('input[type="password"]').first()).first();
    this.cmsLoginSubmitButton = page.getByRole('button', { name: 'Login' }).first();
    this.cmsVideoUrlInput = page.getByLabel(/url/i)
      .or(page.getByPlaceholder(/url/i))
      .or(page.locator('input[name*="url" i], input[placeholder*="url" i]'))
      .first();
    this.cmsSaveButton = page.getByRole('button', { name: /save|submit/i }).first();
    this.cmsValidationMessage = page.getByRole('alert')
      .or(page.locator('.invalid-feedback, .text-danger'))
      .first();
    this.mediaCards = page.getByRole('article')
      .filter({ has: this.images })
      .or(page.locator('.home-hero-traffic-cardGTGC:visible'));
    this.videoCards = page.locator('.home-hero-traffic-cardGTGC:visible');
    this.readLessText = page.getByText('Read Less', { exact: true }).first();
  }

  async openHomePage() {
    try {
      await this.navigate('https://gctp.in/chennai-home');
    } catch (error) {
      throw new Error("openHomePage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openMedia() {
    try {
      await this.closeAnyPopup();
      await this.mediaLink.click();
      await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 }).catch(() => undefined);
    } catch (error) {
      throw new Error("openMedia failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openMediaPage() {
    try {
      await this.navigate('https://gctp.in/chennai-media');
    } catch (error) {
      throw new Error("openMediaPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsHome(url: string): Promise<void> {
    try {
      await this.navigate(url);
    } catch (error) {
      throw new Error("openCmsHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsMediaPage() {
    try {
      await this.navigate('https://cms.gctp.in/chennai-media-Cms');

      if (!/chennai-media-Cms/i.test(this.page.url())) {
        const menuButton = this.page.getByRole('button', {
          name: /Toggle navigation/i,
        });

        if (await menuButton.isVisible().catch(() => false)) {
          await menuButton.click({ force: true });
        }

        const cmsMediaLink = this.page.getByRole('link', {
          name: 'Media',
          exact: true,
        }).first();

        if (await cmsMediaLink.isVisible({ timeout: 10000 }).catch(() => false)) {
          await cmsMediaLink.click({ force: true });
          await this.page.waitForLoadState('domcontentloaded').catch(() => undefined);
        }
      }

      await expect(this.page).toHaveURL(
        /cms\.gctp\.in\/chennai-media(?:-Cms)?(?:$|\/)/i,
        { timeout: 30000 }
      );
    } catch (error) {
      throw new Error("openCmsMediaPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPhotos(): Promise<boolean> {
    try {
      if (!await this.photosHeading.isVisible({ timeout: 10000 }).catch(() => false)) {
        return await (false);
      }
      await this.photosHeading.click({ force: true });
      return await (true);
    } catch (error) {
      throw new Error("openPhotos failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openVideos(): Promise<boolean> {
    try {
      if (!await this.videosTab.isVisible({ timeout: 10000 }).catch(() => false)) {
        return await (false);
      }
      await this.videosTab.click({ force: true });
      return await (true);
    } catch (error) {
      throw new Error("openVideos failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async loginToCms(username: string, password: string) {
    try {
      await loginToConfiguredCms(
        this.page,
        'https://cms.gctp.in/',
        username,
        password
      );
    } catch (error) {
      throw new Error("loginToCms failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async prepareCmsEditor(
    editorUrl: string,
    cmsUrl: string,
    username: string,
    password: string
  ): Promise<void> {
    try {
      await this.navigate(editorUrl);
      await loginToConfiguredCms(this.page, cmsUrl, username, password);
    } catch (error) {
      throw new Error("prepareCmsEditor failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async enterCmsVideoUrl(url: string): Promise<void> {
    try {
      await expect(this.cmsVideoUrlInput).toBeVisible();
      await this.cmsVideoUrlInput.fill(url);
    } catch (error) {
      throw new Error("enterCmsVideoUrl failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async saveCmsEntry(): Promise<void> {
    try {
      await expect(this.cmsSaveButton).toBeVisible();
      await this.cmsSaveButton.click();
    } catch (error) {
      throw new Error("saveCmsEntry failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickMediaText() {
    try {
      const mediaLink = this.page.getByRole('navigation').getByRole('link', { name: 'Media', exact: true }).first();
      await expect(mediaLink).toBeVisible({ timeout: 30000 });
      await mediaLink.click({ force: true });
      await this.page.waitForLoadState('domcontentloaded');
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("clickMediaText failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectPhotoTitlesVisible(titles: string[]) {
    try {
      for (const title of titles) {
        await expect(this.page.getByText(title, { exact: true })).toBeVisible();
      }
    } catch (error) {
      throw new Error("expectPhotoTitlesVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectVideoIframesVisible() {
    try {
      await expect(this.iframes).toHaveCount(2);
      await expect(this.iframes.nth(0)).toBeVisible();
      await expect(this.iframes.nth(1)).toBeVisible();
    } catch (error) {
      throw new Error("expectVideoIframesVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getIframeSource(index: number) {
    try {
      return await (this.iframes.nth(index).getAttribute('src'));
    } catch (error) {
      throw new Error("getIframeSource failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectLoadedImagesVisible() {
    try {
      const count = await this.images.count();
      expect(count).toBeGreaterThan(0);

      for (let i = 0; i < count; i++) {
        const size = await this.images.nth(i).evaluate((node: HTMLImageElement) => ({
          width: node.naturalWidth,
          height: node.naturalHeight,
        }));
        expect(size.width).toBeGreaterThan(0);
        expect(size.height).toBeGreaterThan(0);
      }
    } catch (error) {
      throw new Error("expectLoadedImagesVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async collectVisiblePhotoRecords(excludedImageAlts: Set<string>) {
    try {
          const cardCount = await this.mediaCards.count();
          for (let expandedCount = 0; expandedCount < cardCount; expandedCount++) {
            const readMore = this.mediaCards.getByText('Read More', { exact: true }).first();
            if (!(await readMore.isVisible({ timeout: 1000 }).catch(() => false))) break;
            await readMore.click();
          }

          await expect(this.mediaCards.getByText('Read More', { exact: true })).toHaveCount(0);
          const records: Array<{ title: string; imageName: string; content: string }> = [];
          for (let index = 0; index < cardCount; index++) {
            const card = this.mediaCards.nth(index);
            const image = card.getByRole('img').or(card.locator('img')).first();
            const title = ((await image.getAttribute('alt')) ?? '').trim();
            if (!title || excludedImageAlts.has(title)) continue;

            const source = await image.evaluate((element) => {
              const img = element as HTMLImageElement;
              return img.currentSrc || img.src;
            });
            const imageName = source.split('/').pop()?.split('?')[0] || source;
            const bodyText = await card.evaluate((cardElement) => {
              const content = cardElement.querySelector('.media-card-content');
              const descriptions = content?.querySelectorAll('.home-hero-traffic-card-des');
              const body = descriptions && descriptions.length >= 2
                ? descriptions[1] as HTMLElement
                : null;
              return (body?.innerText || '')
                .replace(/Read Less\s*$/i, '')
                .replace(/Read More\s*$/i, '')
                .replace(/\s+/g, ' ')
                .trim();
            });
            const content = bodyText
              ? `${title} ${bodyText}`.replace(/\s+/g, ' ').trim()
              : title;
            records.push({ title, imageName, content });
          }
          return records;
    } catch (error) {
      throw new Error("collectVisiblePhotoRecords failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

      async getVisibleVideoCardTexts(): Promise<string[]> {
        try {
          return await this.videoCards.evaluateAll((cards) =>
            cards.map((card) => (card as HTMLElement).innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)
          );
        } catch (error) {
          throw new Error("getVisibleVideoCardTexts failed: " + (error instanceof Error ? error.message : String(error)));
        }
      }

      async checkReadMoreAndBackNavigation(
        title: string,
        index: number,
        expandedText: string
      ): Promise<void> {
        try {
          const readMore = this.page.getByText('Read More', { exact: true }).nth(index);
          await expect(readMore).toBeVisible({ timeout: 15000 });
          await readMore.click();
          await expect(this.readLessText).toBeVisible({ timeout: 15000 });
          await expect(this.page.getByText(expandedText, { exact: false }).first()).toBeVisible({ timeout: 15000 });
          await this.openMediaPage();
          await expect(this.page).toHaveURL(/gctp\.in\/chennai-media/i, { timeout: 15000 });
          await expect(this.page.getByText(title, { exact: true }).first()).toBeVisible({ timeout: 15000 });
        } catch (error) {
          throw new Error("checkReadMoreAndBackNavigation failed: " + (error instanceof Error ? error.message : String(error)));
        }
      }
}