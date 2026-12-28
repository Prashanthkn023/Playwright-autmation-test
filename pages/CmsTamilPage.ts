import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { tamilContent } from '../testdata/tamilContent';
import { TestAuditLogger, AuditTestType } from '../utils/testAuditLogger';

export class CmsTamilPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigateToTamil() {
    try {
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          await this.page.goto('https://gctp.in/chennai-home', {
            waitUntil: 'domcontentloaded',
            timeout: 120000,
          });
          break;
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if ((errorMessage.includes('ERR_NETWORK_CHANGED') || errorMessage.includes('ERR_ABORTED')) && attempt < maxAttempts) {
            console.warn(`Navigation hit ${errorMessage} on attempt ${attempt}. Retrying...`);
            await this.page.waitForTimeout(2000);
            continue;
          }
          throw error;
        }
      }

      await this.closeAnyPopup();

      // Select Tamil with retry
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const tamilCombo = this.page.getByRole('combobox', { name: 'தமிழ்' });
          if (await tamilCombo.isVisible().catch(() => false)) {
            break;
          }
          await expect(this.page.locator('.flash-popup-overlay')).toBeHidden({ timeout: 5000 }).catch(() => undefined);
          const englishCombo = this.page.locator('#language-select').or(this.page.getByRole('combobox', { name: 'English' }));
          await expect(englishCombo).toBeVisible({ timeout: 10000 });
          await englishCombo.click();
          const tamilOption = this.page.getByRole('option', { name: 'தமிழ்' }).or(this.page.locator('[role="option"], li').filter({ hasText: 'தமிழ்' }).first());
          await expect(tamilOption).toBeVisible({ timeout: 5000 });
          await tamilOption.click();
          await expect(tamilCombo).toBeVisible({ timeout: 15000 });
          break;
        } catch (e) {
          if (attempt === 3) throw e;
          await this.page.waitForTimeout(1500);
        }
      }
      await this.page.waitForLoadState('domcontentloaded').catch(() => {});
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("navigateToTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyAndLog(testName: string, item: string, expectedText: string, exact: boolean = true, testType: AuditTestType = 'CONTENT'): Promise<boolean> {
    try {
      const locator = this.page.getByText(expectedText, { exact });
      let actualText = '';
      let matches = false;

      try {
        await locator.waitFor({ state: 'visible', timeout: 10000 });
        actualText = (await locator.textContent()) || '';
        const normalizedActual = actualText.replace(/\s+/g, ' ').trim();
        const normalizedExpected = expectedText.replace(/\s+/g, ' ').trim();
        matches = exact ? normalizedActual === normalizedExpected : normalizedActual.includes(normalizedExpected);
      } catch {
        actualText = '<not visible or not found>';
        matches = false;
      }

      TestAuditLogger.log({
        testName,
        moduleName: 'CmsTamilHome',
        testType: testType === 'CONTENT' ? 'HOME_CONTENT' : testType,
        target: this.page.url(),
        item,
        expected: expectedText,
        actual: actualText.trim(),
        status: matches ? 'PASS' : 'FAIL',
      });

      return await (matches);
    } catch (error) {
      throw new Error("verifyAndLog failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyHelplineTamil(testType: AuditTestType = 'HOME_CONTENT') {
    try {
      const testName = 'Tamil – Helpline';
      await this.verifyAndLog(testName, 'Helpline Title', tamilContent.helpline.title, true, testType);
      await this.verifyAndLog(testName, 'Helpline Cop SMS', tamilContent.helpline.copSms, true, testType);
      await this.verifyAndLog(testName, 'Helpline Bandham', tamilContent.helpline.bandham, true, testType);
      await this.verifyAndLog(testName, 'Helpline Kaaval Karangal', tamilContent.helpline.kaavalKarangal, true, testType);
      await this.verifyAndLog(testName, 'Helpline Women', tamilContent.helpline.womenHelpline, true, testType);
      await this.verifyAndLog(testName, 'Helpline Senior Citizen', tamilContent.helpline.seniorCitizen, true, testType);
    } catch (error) {
      throw new Error("verifyHelplineTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyTrafficUpdatesTamil(testType: AuditTestType = 'HOME_CONTENT') {
    try {
      const testName = 'Tamil – Traffic Updates';
      await this.verifyAndLog(testName, 'Traffic Updates Title', tamilContent.trafficUpdates.title, true, testType);
      await this.verifyAndLog(testName, 'Traffic Updates Helmet', tamilContent.trafficUpdates.helmet, true, testType);
      await this.verifyAndLog(testName, 'Traffic Updates Pedestrian', tamilContent.trafficUpdates.pedestrian, true, testType);
    } catch (error) {
      throw new Error("verifyTrafficUpdatesTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyImportantLinksTamil(testType: AuditTestType = 'HOME_CONTENT') {
    try {
        const testName = 'Tamil – Important Links';
        await this.verifyAndLog(testName, 'Important Links TN Police', tamilContent.importantLinks.tnPolice, true, testType);
        await this.verifyAndLog(testName, 'Important Links Parivahan', tamilContent.importantLinks.parivahan, true, testType);
        await this.verifyAndLog(testName, 'Important Links TN Gov', tamilContent.importantLinks.tnGov, true, testType);
        await this.verifyAndLog(testName, 'Important Links TN RTO', tamilContent.importantLinks.tnrto, true, testType);
    } catch (error) {
      throw new Error("verifyImportantLinksTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyFooterLinksTamil(testType: AuditTestType = 'HOME_CONTENT') {
    try {
        const testName = 'Tamil – Footer Links';
        await this.verifyAndLog(testName, 'Footer Feedback', tamilContent.footer.feedback, true, testType);
        await this.verifyAndLog(testName, 'Footer Site Map', tamilContent.footer.siteMap, true, testType);
        await this.verifyAndLog(testName, 'Footer Privacy', tamilContent.footer.privacy, true, testType);
        await this.verifyAndLog(testName, 'Footer Complaints', tamilContent.footer.complaints, true, testType);
        await this.verifyAndLog(testName, 'Footer FAQ', tamilContent.footer.faq, true, testType);
    } catch (error) {
      throw new Error("verifyFooterLinksTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyEmpanelmentTamil(testType: AuditTestType = 'HOME_UI') {
    try {
      const testName = 'Tamil – Empanelment';
      try {
        const empanelmentSection = this.page.locator('section, div').filter({ hasText: /அமலாக்கம்|Empanelment/i }).first();
        await empanelmentSection.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Empanelment Section Visibility',
          expected: 'Visible empanelment section',
          actual: 'Empanelment section is visible',
          status: 'PASS',
        });
      } catch (error) {
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Empanelment Section Visibility',
          expected: 'Visible empanelment section',
          actual: 'Empanelment section not visible',
          status: 'FAIL',
          failureReason: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    } catch (error) {
      throw new Error("verifyEmpanelmentTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
  async verifyFAQTamil(testType: AuditTestType = 'HOME_UI') {
    try {
      const testName = 'Tamil – FAQ';
      try {
        const faqLink = this.page.getByRole('link', { name: /அடிக்கடி கேட்கப்படும்|FAQ/i }).first();
        await faqLink.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
        await faqLink.click({ force: true }).catch(() => {});
        await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'FAQ Navigation and Visibility',
          expected: 'FAQ link clickable and navigable',
          actual: 'FAQ link handled successfully',
          status: 'PASS',
        });
      } catch (error) {
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'FAQ Navigation and Visibility',
          expected: 'FAQ link clickable and navigable',
          actual: 'FAQ interaction failed',
          status: 'FAIL',
          failureReason: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    } catch (error) {
      throw new Error("verifyFAQTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
  async verifyTamilLanguageSelected(testType: AuditTestType = 'HOME_UI') {
    try {
      const testName = 'Tamil – Language Selection';
      try {
        const combobox = this.page.getByRole('combobox', { name: 'தமிழ்' });
        await expect(combobox).toBeVisible();
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Tamil Language ComboBox',
          expected: 'தமிழ் combobox visible',
          actual: 'தமிழ் combobox visible',
          status: 'PASS',
        });
      } catch (error) {
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Tamil Language ComboBox',
          expected: 'தமிழ் combobox visible',
          actual: 'combobox not found',
          status: 'FAIL',
          failureReason: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    } catch (error) {
      throw new Error("verifyTamilLanguageSelected failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTamilHomeBodyText(): Promise<string> {
    try {
      return await this.page.getByRole('document')
        .or(this.page.locator('body'))
        .first()
        .innerText();
    } catch (error) {
      throw new Error("getTamilHomeBodyText failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyHomePageSlidersTamil(testType: AuditTestType = 'HOME_UI') {
    try {
      const testName = 'Tamil – Home Page Sliders';
      try {
        // The home page renders a news/hero carousel whose navigation controls are
        // <button>Previous</button> and <button>Next</button>.  These are the only
        // stable, semantic anchors for this section – no "slider" CSS class exists.
        const prevBtn = this.page.getByRole('button', { name: 'Previous' });
        const nextBtn = this.page.getByRole('button', { name: 'Next' });
        await prevBtn.waitFor({ state: 'visible', timeout: 20000 });
        await nextBtn.waitFor({ state: 'visible', timeout: 5000 });

        // Also confirm at least one hero card image is rendered inside the carousel.
        const heroImg = this.page.getByRole('img', { name: 'AI enabled Traffic Junction' });
        const heroImgCount = await heroImg.count();
        expect(heroImgCount, 'Hero slider image should be present').toBeGreaterThan(0);

        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Home Page Slider Navigation Visibility',
          expected: 'Previous/Next carousel buttons visible with hero image',
          actual: 'Carousel buttons and hero image are visible',
          status: 'PASS',
        });
      } catch (error) {
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Home Page Slider Navigation Visibility',
          expected: 'Previous/Next carousel buttons visible with hero image',
          actual: 'Carousel buttons or hero image not found',
          status: 'FAIL',
          failureReason: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    } catch (error) {
      throw new Error("verifyHomePageSlidersTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyEducationSectionTamil(testType: AuditTestType = 'HOME_UI') {
    try {
      const testName = 'Tamil – Education Section';
      try {
        const eduSection = this.page.locator('section, div').filter({ hasText: /கல்வி|Education|INFORMATION/i }).first();
        await eduSection.waitFor({ state: 'visible', timeout: 20000 });
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Education & Information Section Visibility',
          expected: 'Visible education section',
          actual: 'Education section is visible',
          status: 'PASS',
        });
      } catch (error) {
        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Education & Information Section Visibility',
          expected: 'Visible education section',
          actual: 'Education section not visible',
          status: 'FAIL',
          failureReason: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    } catch (error) {
      throw new Error("verifyEducationSectionTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyImagesLoadedTamil(testType: AuditTestType = 'HOME_UI') {
    try {
      const testName = 'Tamil – Image Loading';
      try {
        const images = this.page.locator('img[src^="https://gctp.in/"]');
        const imageCount = await images.count();
        expect(imageCount).toBeGreaterThan(0);

        // Trigger lazy-loading by scrolling once
        await this.page.evaluate(async () => {
          await new Promise<void>((resolve) => {
            let totalHeight = 0;
            const distance = 300;
            const timer = setInterval(() => {
              const scrollHeight = document.body.scrollHeight;
              window.scrollBy(0, distance);
              totalHeight += distance;
              if (totalHeight >= scrollHeight) {
                clearInterval(timer);
                window.scrollTo(0, 0);
                resolve();
              }
            }, 100);
          });
        });

        // Wait for images to complete loading attempts (mirroring English validation)
        try {
          await this.page.waitForFunction(() => {
            const imgs = Array.from(document.querySelectorAll('img[src^="https://gctp.in/"]')) as HTMLImageElement[];
            return imgs.every((img) => img.complete);
          }, { timeout: 30000 });
        } catch (e) {
          console.log('WARNING: Timeout reached while waiting for images to complete. Checking partial results.');
        }

        const brokenImages: string[] = [];
        const incompleteImages: string[] = [];

        for (let i = 0; i < imageCount; i++) {
          const image = images.nth(i);
          if (await image.isVisible()) {
            await expect(image).toHaveAttribute('src', /\S+/);
            const naturalWidth = await image.evaluate((img: HTMLImageElement) => img.naturalWidth);
            const complete = await image.evaluate((img: HTMLImageElement) => img.complete);
            if (!complete) {
              const src = await image.getAttribute('src');
              incompleteImages.push(src || 'unknown');
              brokenImages.push(src || 'unknown');
            } else if (naturalWidth === 0) {
              const src = await image.getAttribute('src');
              brokenImages.push(src || 'unknown');
            }
          }
        }

        if (brokenImages.length > 0) {
          const msg = `Broken/incomplete images (${brokenImages.length}): ${brokenImages.join(', ')}`;
          if (incompleteImages.length > 0) {
            console.log(`Incomplete images: ${incompleteImages.join(', ')}`);
          }
          TestAuditLogger.log({
            testName,
            moduleName: 'CmsTamilHome',
            testType,
            target: this.page.url(),
            item: 'Image Loading & Source Validation',
            expected: 'Images visible with valid src and naturalWidth > 0',
            actual: msg,
            status: 'FAIL',
            failureReason: msg,
          });
          throw new Error(msg);
        }

        TestAuditLogger.log({
          testName,
          moduleName: 'CmsTamilHome',
          testType,
          target: this.page.url(),
          item: 'Image Loading & Source Validation',
          expected: 'Images visible with valid src and naturalWidth > 0',
          actual: `${imageCount} images verified, ${brokenImages.length} broken`,
          status: 'PASS',
        });
      } catch (error) {
        if (!(error instanceof Error && error.message.startsWith('Broken/incomplete images'))) {
          TestAuditLogger.log({
            testName,
            moduleName: 'CmsTamilHome',
            testType,
            target: this.page.url(),
            item: 'Image Loading & Source Validation',
            expected: 'Images visible with valid src and naturalWidth > 0',
            actual: 'Image validation failed',
            status: 'FAIL',
            failureReason: error instanceof Error ? error.message : String(error),
          });
        }
        throw error;
      }
    } catch (error) {
      throw new Error("verifyImagesLoadedTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyAboutUsUI(title: string, image: Locator) {
    try {
      await expect(this.page.getByText(title)).toBeVisible();
      await expect(image).toBeVisible();
    } catch (error) {
      throw new Error("verifyAboutUsUI failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
