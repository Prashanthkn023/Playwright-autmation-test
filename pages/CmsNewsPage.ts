import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { loginToCms as loginToConfiguredCms } from '../utils/cmsLogin';

export type NewsRecord = {
  title: string;
  image: string;
  detailTitle: string;
  detailBody: string;
  detailImage: string;
};

export class CmsNewsPage extends BasePage {
  readonly cmsNewsUrl = 'https://cms.gctp.in/chennai-news-updates-Cms';
  readonly cmsListingUrl = 'https://cms.gctp.in/chennai-news-updates';
  readonly publicNewsUrl = 'https://gctp.in/chennai-news-updates';
  readonly newsLink: Locator;
  readonly trafficDiversionHeading: Locator;
  readonly trafficDiversionImage: Locator;
  readonly trafficDiversionReadMoreButton: Locator;
  readonly pendingEChallanHeading: Locator;
  readonly pendingEChallanImage: Locator;
  readonly pendingEChallanReadMoreButton: Locator;
  readonly megaBikeRallyHeading: Locator;
  readonly megaBikeRallyImage: Locator;
  readonly megaBikeRallyReadMoreButton: Locator;

  constructor(page: Page) {
    super(page);

    this.newsLink = page.getByRole('link', { name: 'News' });

    this.trafficDiversionHeading = page.getByRole('heading', {
      name: /Traffic Diversion and U-Turn Restrictions/i,
    });
    const trafficDiversionSection = page
      .getByRole('region')
      .filter({ has: this.trafficDiversionHeading })
      .or(page.locator('section').filter({ has: this.trafficDiversionHeading }))
      .first();
    const trafficDiversionCard = trafficDiversionSection
      .getByRole('article')
      .or(trafficDiversionSection.locator('div.backgroundtail'))
      .first();
    this.trafficDiversionImage = trafficDiversionSection
      .getByRole('img')
      .or(trafficDiversionSection.locator('img.news-card-image'))
      .first();
    this.trafficDiversionReadMoreButton = trafficDiversionCard.getByRole('button', {
      name: 'Read More',
    });

    this.pendingEChallanHeading = page.getByRole('heading', {
      name: /Pending E-Challan Fine Verification/i,
    });
    const pendingEChallanSection = page
      .getByRole('region')
      .filter({ has: this.pendingEChallanHeading })
      .or(page.locator('section').filter({ has: this.pendingEChallanHeading }))
      .first();
    const pendingEChallanCard = pendingEChallanSection
      .getByRole('article')
      .or(pendingEChallanSection.locator('div.backgroundtail'))
      .first();
    this.pendingEChallanImage = pendingEChallanSection
      .getByRole('img')
      .or(pendingEChallanSection.locator('img.news-card-image'))
      .first();
    this.pendingEChallanReadMoreButton = pendingEChallanCard.getByRole('button', {
      name: 'Read More',
    });

    this.megaBikeRallyHeading = page.getByRole('heading', {
      name: /Mega Bike Rally for Road Safety/i,
    });
    const megaBikeRallySection = page
      .getByRole('region')
      .filter({ has: this.megaBikeRallyHeading })
      .or(page.locator('section').filter({ has: this.megaBikeRallyHeading }))
      .first();
    const megaBikeRallyCard = megaBikeRallySection
      .getByRole('article')
      .or(megaBikeRallySection.locator('div.backgroundtail'))
      .first();
    this.megaBikeRallyImage = megaBikeRallySection
      .getByRole('img')
      .or(megaBikeRallySection.locator('img.news-card-image'))
      .first();
    this.megaBikeRallyReadMoreButton = megaBikeRallyCard.getByRole('button', {
      name: 'Read More',
    });
  }

  async openHomePage() {
    try {
      await this.navigate('https://gctp.in/chennai-home');
    } catch (error) {
      throw new Error("openHomePage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openNewsPage() {
    try {
      await this.navigate('https://gctp.in/chennai-news-updates');
    } catch (error) {
      throw new Error("openNewsPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  private normalizeText(value: string | null | undefined) {
    return (value ?? '').replace(/\s+/g, ' ').trim();
  }

  private normalizeImage(value: string | null | undefined) {
    const source = (value ?? '').trim();
    return source ? source.split('?')[0].split('/').pop() ?? source : '';
  }

  async closeAwarenessPopup() {
    try {
      const popupSelector = '.flash-popup-overlay:visible, .flash-popup:visible';

      for (let attempt = 0; attempt < 5; attempt++) {
        const popup = this.page.locator(popupSelector).first();
        if (!(await popup.isVisible({ timeout: attempt === 0 ? 5000 : 1000 }).catch(() => false))) {
          return;
        }

        await popup
          .getByRole('button', { name: /close|dismiss/i })
          .or(popup.locator('.flash-close-btn'))
          .first()
          .click({ force: true });
        await expect(this.page.locator(popupSelector)).toHaveCount(0, { timeout: 5000 }).catch(() => undefined);
      }

      await expect(this.page.locator(popupSelector)).toHaveCount(0, { timeout: 10000 });
    } catch (error) {
      throw new Error("closeAwarenessPopup failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async loginToCms(username: string, password: string) {
    try {
      await loginToConfiguredCms(this.page, this.cmsNewsUrl, username, password);
      await this.closeAwarenessPopup();
    } catch (error) {
      throw new Error("loginToCms failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async navigateCmsWithTransientRetry(): Promise<void> {
    try {
      const transientErrors = [
        /ERR_NETWORK_CHANGED/i,
        /ERR_NAME_NOT_RESOLVED/i,
        /ERR_INTERNET_DISCONNECTED/i,
        /ERR_CONNECTION_RESET/i,
        /ERR_CONNECTION_CLOSED/i,
        /ERR_CONNECTION_TIMED_OUT/i,
        /ERR_TIMED_OUT/i,
        /navigation timeout.*exceeded/i,
        /page\.goto: timeout/i,
      ];

      let lastError: unknown;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          await this.page.goto(this.cmsNewsUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 120000,
          });
          await expect(this.page).toHaveURL(/chennai-news-updates-Cms/i, { timeout: 30000 });
          return;
        } catch (error) {
          lastError = error;
          const message = error instanceof Error ? error.message : String(error);
          const isTransient = transientErrors.some(pattern => pattern.test(message));
          if (!isTransient || attempt === 3) {
            throw error;
          }
          console.warn(`[CMS NEWS] Transient navigation failure on attempt ${attempt}: ${message}. Retrying...`);
        }
      }

      throw lastError;
    } catch (error) {
      throw new Error("navigateCmsWithTransientRetry failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsNewsPage() {
    try {
      // The CMS is a React SPA. Direct page.goto('/chennai-news-updates') causes
      // the SPA to reload and its router may redirect to /chennai-home before the
      // session state is rehydrated. SPA navigation via pushState + popstate event
      // triggers React Router to render the news listing in-place, preserving the
      // authenticated session.
      if (this.page.url().match(/chennai-news-updates/i) && !this.page.url().includes('-Cms')) {
        await this.closeAwarenessPopup();
        return;
      }

      // Dismiss any flash popup that may be blocking the page before navigating.
      await this.closeAwarenessPopup();
      const popup = this.page.locator('.flash-popup:visible, .flash-popup-overlay:visible').first();
      if (await popup.isVisible({ timeout: 1000 }).catch(() => false)) {
        await this.page.keyboard.press('Escape').catch(() => undefined);
        await this.page.waitForTimeout(500);
      }

      // Trigger React Router in-app navigation using the History API.
      await this.page.evaluate(() => {
        window.history.pushState({}, '', '/chennai-news-updates');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });

      // Wait for the news listing to render.
      await this.page.waitForTimeout(2000);
      await this.closeAwarenessPopup();
      await expect(this.page).toHaveURL(/chennai-news-updates/i, { timeout: 15000 });
      await this.closeAwarenessPopup();
    } catch (error) {
      throw new Error("openCmsNewsPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublicNewsPage() {
    try {
      await this.page.goto(this.publicNewsUrl);
      await this.closeAwarenessPopup();
      await expect(this.page).toHaveURL(/chennai-news-updates/i);
    } catch (error) {
      throw new Error("openPublicNewsPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async collectNewsRecords(listingUrl: string): Promise<NewsRecord[]> {
    try {
      const records: NewsRecord[] = [];
      const maxAttempts = 3;
      let cardCount = 0;
      const cards = this.page.getByRole('article')
        .filter({ has: this.page.getByRole('button') })
        .or(this.page.locator('div.newsbackground:has(button:has-text("Read More"))'));

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          await cards.first().waitFor({ state: 'visible', timeout: 10000 });
          cardCount = await cards.count();
          break;
        } catch {
          if (attempt === maxAttempts) {
            break;
          }
        }

        console.warn(
          `News cards not visible on attempt ${attempt}/${maxAttempts} at ${this.page.url()}. Reopening the listing page...`
        );

        if (listingUrl.includes('cms.gctp.in')) {
          // A full CMS reload can redirect to /chennai-home before its SPA session
          // is restored. Re-enter the listing through React Router instead.
          await this.openCmsNewsPage();
        } else {
          await this.page.goto(listingUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 120000,
          });
        }
        await this.closeAwarenessPopup();
      }

      await expect(
        cards.first(),
        `News cards did not load at ${this.page.url()}`
      ).toBeVisible({ timeout: 30000 });
      cardCount = await cards.count();

      console.log('CMS News collection:', JSON.stringify({
        listingUrl,
        currentUrl: this.page.url(),
        cardCount,
      }));

      for (let index = 0; index < cardCount; index++) {
        const card = cards.nth(index);
        const title = this.normalizeText(await card.getByRole('heading').first().textContent());
        const image = this.normalizeImage(await card.getByRole('img').first().getAttribute('src'));
        const readMore = card.getByRole('button', { name: 'Read More' });

        await expect(readMore).toBeVisible();
        await readMore.click();

        const detailHeading = this.page.getByRole('heading', {
          name: title,
          exact: true,
        }).first();
        await expect(
          detailHeading,
          `News detail heading should match clicked card: ${title}`
        ).toBeVisible({ timeout: 15000 });

        const detailContainer = detailHeading.locator('xpath=../..');
        const detailTitle = this.normalizeText(await detailHeading.textContent());
        const detailBody = this.normalizeText(await detailHeading
          .locator('xpath=following-sibling::*[1]')
          .textContent());
        const detailImage = this.normalizeImage(await detailContainer.locator('img').first().getAttribute('src').catch(() => null));

        records.push({ title, image, detailTitle, detailBody, detailImage });

        // Navigate back to the listing. For the CMS (a React SPA), use the History
        // API to trigger React Router in-place navigation without a full page reload.
        // A full reload causes the router to redirect to /chennai-home, losing the
        // news listing content.
        if (listingUrl.includes('cms.gctp.in')) {
          await this.openCmsNewsPage();
        } else {
          // Public website: direct goto works fine.
          await this.page.goto(listingUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 120000,
          });
          await this.page.waitForLoadState('domcontentloaded').catch(() => undefined);
          await this.closeAwarenessPopup();
        }

        await expect(this.page).toHaveURL(/chennai-news-updates/i, { timeout: 30000 });
        await this.closeAwarenessPopup();
        await expect(cards.nth(index)).toBeVisible({ timeout: 15000 });
      }

      return await (records);
    } catch (error) {
      throw new Error("collectNewsRecords failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openNews() {
    try {
      await this.newsLink.click();
    } catch (error) {
      throw new Error("openNews failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openTrafficDiversionDetails() {
    try {
      await this.trafficDiversionReadMoreButton.click();
    } catch (error) {
      throw new Error("openTrafficDiversionDetails failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPendingEChallanDetails() {
    try {
      await this.pendingEChallanReadMoreButton.click();
    } catch (error) {
      throw new Error("openPendingEChallanDetails failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openMegaBikeRallyDetails() {
    try {
      await this.megaBikeRallyReadMoreButton.click();
    } catch (error) {
      throw new Error("openMegaBikeRallyDetails failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async goBackFromNewsDetail() {
    try {
      await this.page.locator('button.left-btn').dblclick();
    } catch (error) {
      throw new Error("goBackFromNewsDetail failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
