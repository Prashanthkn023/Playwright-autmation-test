import { APIRequestContext, expect, Locator, Page } from '@playwright/test';

export class TamilNewsPage {
  readonly newsCards: Locator;
  readonly tamilLanguage: Locator;
  readonly englishLanguage: Locator;

  constructor(private readonly page: Page) {
    this.newsCards = page.getByRole('article')
      .filter({ has: page.getByRole('button') })
      .or(page.locator('div.newsbackground:has(button)'));
    this.tamilLanguage = page.getByRole('combobox', { name: 'தமிழ்' });
    this.englishLanguage = page.getByRole('combobox', { name: 'English' });
  }

  async open() {
    try {
      await this.page.goto('https://gctp.in/chennai-news-updates');
      await this.switchToTamil();
      await expect(this.page).toHaveURL(/chennai-news-updates$/);
    } catch (error) {
      throw new Error("open failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async switchToTamil() {
    try {
      if (!(await this.tamilLanguage.isVisible().catch(() => false))) {
        await this.englishLanguage.click();
        await this.page.getByRole('option', { name: 'தமிழ்' }).click();
      }
      await expect(this.tamilLanguage).toBeVisible();
    } catch (error) {
      throw new Error("switchToTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectTamilContent() {
    try {
      await expect.poll(() => this.newsCards.count()).toBeGreaterThan(0);
      const cardCount = await this.newsCards.count();

      for (let index = 0; index < cardCount; index++) {
        const card = this.newsCards.nth(index);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toBeVisible();
        await expect(card.getByRole('heading').first()).toContainText(/[஀-௿]/);

        const paragraph = card
          .getByRole('heading')
          .first()
          .locator('xpath=following-sibling::*[1]');
        const text = (await paragraph.textContent().catch(() => null) || '').trim();
        if (text) {
          await expect(paragraph).toContainText(/[஀-௿]/);
        }
      }
    } catch (error) {
      throw new Error("expectTamilContent failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectCardsAndImagesLoaded() {
    try {
      await expect.poll(() => this.newsCards.count()).toBeGreaterThan(0);
      const count = await this.newsCards.count();

      for (let index = 0; index < count; index++) {
        const card = this.newsCards.nth(index);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toBeVisible();
        const image = card.getByRole('img').first();
        await expect(image).toBeVisible();
        await expect.poll(() => image.evaluate((element: HTMLImageElement) =>
          element.complete && element.naturalWidth > 0)).toBeTruthy();
      }
    } catch (error) {
      throw new Error("expectCardsAndImagesLoaded failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectCardsDoNotOverlap() {
    try {
      const boxes = await this.newsCards.evaluateAll(cards => cards.map(card => {
        const box = card.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
      }));

      for (let first = 0; first < boxes.length; first++) {
        for (let second = first + 1; second < boxes.length; second++) {
          const overlaps = boxes[first].left < boxes[second].right &&
            boxes[first].right > boxes[second].left &&
            boxes[first].top < boxes[second].bottom &&
            boxes[first].bottom > boxes[second].top;
          expect(overlaps, `News cards ${first + 1} and ${second + 1} overlap`).toBeFalsy();
        }
      }
    } catch (error) {
      throw new Error("expectCardsDoNotOverlap failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openNewsItem(index = 0) {
    try {
      const card = this.newsCards.nth(index);
      const title = card.getByRole('heading').first();
      const titleText = await title.innerText();
      await card.scrollIntoViewIfNeeded();
      await card.getByRole('button', { name: 'மேலும் வாசிக்க' }).click();
      await expect(this.page.getByText(titleText, { exact: true }).first()).toBeVisible();
    } catch (error) {
      throw new Error("openNewsItem failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectNewsDetailContent() {
    try {
      const detail = this.page.getByRole('heading').filter({ hasText: /[஀-௿]/ }).first();
      await expect(detail).toBeVisible();
      await expect(detail).toContainText(/[஀-௿]/);
    } catch (error) {
      throw new Error("expectNewsDetailContent failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectCompleteJourney() {
    try {
      await expect.poll(() => this.newsCards.count()).toBeGreaterThan(0);
      const count = await this.newsCards.count();
      for (let index = 0; index < count; index++) {
        await this.openNewsItem(index);
        await this.expectNewsDetailContent();
        await this.open();
        await expect(this.newsCards.first()).toBeVisible();
      }
    } catch (error) {
      throw new Error("expectCompleteJourney failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async compareApprovedNews(request: APIRequestContext): Promise<number> {
    try {
      const publicApi = 'https://gctp.in/api/fusion-public-facing-web-backend/news-and-updates';
      const cmsApi = 'https://gctp.in/api/fusion-cms-web-backend/new-and-updates?approvalStatus=all';
      const [cmsResponse, publicResponse] = await Promise.all([
        request.get(cmsApi, { headers: { Accept: 'application/json' } }),
        request.get(publicApi, { headers: { Accept: 'application/json' } }),
      ]);

      expect(cmsResponse.ok(), `CMS News API failed with ${cmsResponse.status()}`).toBeTruthy();
      expect(publicResponse.ok(), `Public News API failed with ${publicResponse.status()}`).toBeTruthy();

      const normalize = (value: unknown) => String(value ?? '').replace(/\s+/g, ' ').trim();
      const payload = (body: any): Record<string, unknown>[] =>
        Array.isArray(body?.payload) ? body.payload : [];
      const cmsRecords = payload(await cmsResponse.json()).filter(record =>
        normalize(record.f_approval_status).toUpperCase() === 'APPROVED');
      const publicRecords = payload(await publicResponse.json());

      if (cmsRecords.length === 0) return await (0);
      expect(publicRecords.length).toBeGreaterThanOrEqual(cmsRecords.length);

      for (const cmsRecord of cmsRecords) {
        const title = normalize(cmsRecord.f_title ?? cmsRecord.title ?? cmsRecord.heading);
        expect(publicRecords.find(record =>
          normalize(record.f_title ?? record.title ?? record.heading) === title),
        `Missing public News record: ${title}`).toBeTruthy();
      }
      return await (cmsRecords.length);
    } catch (error) {
      throw new Error("compareApprovedNews failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
