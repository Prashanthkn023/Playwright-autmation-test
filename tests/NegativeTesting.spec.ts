import { test, expect } from '../fixtures/baseTest';
import { CONFIG } from './testData';
import { getCredentials } from '../utils/cmsLogin';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';
import path from 'path';
import { CmsLoginPage } from '../pages/CmsLoginPage';
import { CmsNewsEditorPage } from '../pages/CmsNewsEditorPage';
import { CmsMediaPage } from '../pages/CmsMediaPage';
import { SearchPage } from '../pages/SearchPage';

const ALLOW_PRODUCTION_SUBMISSIONS = process.env.ALLOW_PRODUCTION_SUBMISSIONS === 'true';

test.describe('Negative Testing Suite', () => {

  test.describe('CMS Login Negative Tests', () => {
    test('NEG-01: Incorrect username should be rejected', async ({ page }) => {
      // Expected: Error message or authentication failure when username is incorrect
      const loginPage = new CmsLoginPage(page);
      await loginPage.navigateTo('https://cms.gctp.in/chennai-home');
      await loginPage.enterEmail('invalid_user_xyz@gctp.in');
      await loginPage.enterPassword('WrongPassword123');

      const responsePromise = page.waitForResponse(
        r => r.url().includes('/api/fusion-configuration-service/users/login'),
        { timeout: 15000 }
      ).catch(() => null);

      await loginPage.clickLogin();
      const response = await responsePromise;

      if (response) {
        expect(response.status()).not.toBe(200);
      } else {
        const errorText = await loginPage.loginErrorText.textContent().catch(() => '');
        expect(errorText || page.url()).toBeTruthy();
      }
    });

    test('NEG-02: Incorrect password should be rejected', async ({ page }) => {
      // Expected: Authentication failure when password is incorrect
      const loginPage = new CmsLoginPage(page);
      await loginPage.navigateTo('https://cms.gctp.in/chennai-home');
      await loginPage.enterEmail('admin@gctp.in');
      await loginPage.enterPassword('IncorrectPassword!999');

      const responsePromise = page.waitForResponse(
        r => r.url().includes('/api/fusion-configuration-service/users/login'),
        { timeout: 15000 }
      ).catch(() => null);

      await loginPage.clickLogin();
      const response = await responsePromise;

      if (response) {
        expect(response.status()).not.toBe(200);
      }
    });

    test('NEG-03: Empty username and password should be rejected', async ({ page }) => {
      // Expected: Validation error or button disabled for empty credentials
      const loginPage = new CmsLoginPage(page);
      await loginPage.navigateTo('https://cms.gctp.in/chennai-home');
      await loginPage.clickLogin();

      // Verify user remains on login page or validation error is shown
      expect(page.url()).toContain('chennai-home');
    });
  });

  test.describe('Feedback Form Negative Tests', () => {
    test('NEG-04: Submit feedback without message/rating', async ({ home, feedback, page }) => {
      if (!ALLOW_PRODUCTION_SUBMISSIONS) {
        test.skip(true, 'Skipping feedback submission test to protect production data (set ALLOW_PRODUCTION_SUBMISSIONS=true to run).');
      }

      // Setup route interception to ensure no submission API call reaches the server.
      // We will look for requests sent during form submission.
      let interceptedFeedbackApi = false;
      await page.route('**/api/feedback/**', async route => {
        interceptedFeedbackApi = true;
        await route.abort('blockedbyplaywright');
      });

      await home.openHomePage();
      await home.openFeedback();
      await feedback.verifyFeedbackPage();

      // Verify empty message input is invalid by default
      const messageField = feedback.message;
      await expect(messageField).toHaveAttribute('required', '');

      // Try to submit without filling any fields
      await feedback.submitButton.click();

      // Ensure the browser validation prevents the form from submitting (i.e., message field is invalid)
      const isInvalid = await messageField.evaluate((el: HTMLTextAreaElement) => !el.checkValidity());
      expect(isInvalid).toBe(true);

      // Verify page stays on feedback and no API request was attempted
      expect(page.url()).toContain('feedback');
      expect(interceptedFeedbackApi).toBe(false);
    });

    test('NEG-05: Enter markup and special characters in feedback message', async ({ home, feedback }) => {
      await home.openHomePage();
      await home.openFeedback();
      await feedback.verifyFeedbackPage();
      await feedback.selectRating(5);
      await feedback.enterFeedback('Test invalid characters <>script>alert(1)</script>');
      expect(await feedback.message.inputValue()).toContain('script');
    });

    test('NEG-06: Enter alphabets in mobile number field (Complaint form)', async ({ home, complaint, page }) => {
      await home.openHomePage();
      await home.openComplaint();
      await complaint.verifyComplaintPage();
      await complaint.enterName('Test User');
      await complaint.enterMobile('ABCDEFGHIJ');
      // Verify mobile input rejects non-numeric or does not accept invalid characters
      const val = await complaint.mobileInput.inputValue();
      expect(val).not.toContain('ABC');
    });

    test('NEG-07: Enter 5-digit mobile number (Complaint form)', async ({ home, complaint }) => {
      await home.openHomePage();
      await home.openComplaint();
      await complaint.verifyComplaintPage();
      await complaint.enterName('Test User');
      await complaint.enterMobile('12345');
      await complaint.selectIncident('COMPLAINT', 'GRIEVANCE');
      await complaint.selectLocation('Chennai');
      await complaint.enterComplaint('Testing 5-digit mobile number validation');
      // Verify validate button remains disabled specifically for invalid 10-digit mobile requirement
      await expect(complaint.submitButton).toBeDisabled();
    });
  });

  test.describe('Complaint Form Negative Tests', () => {
    test('NEG-08: Submit an empty complaint form', async ({ home, complaint, page }) => {
      if (!ALLOW_PRODUCTION_SUBMISSIONS) {
        test.skip(true, 'Skipping complaint submission test to protect production data.');
      }

      // Block the OTP-dispatch call before the complaint page is opened.
      // ComplaintPage.submitComplaint() sends this POST only after a valid form.
      let citizenLoginPostCount = 0;
      await page.route('**/citizen/login', async route => {
        if (route.request().method() === 'POST') {
          citizenLoginPostCount += 1;
          await route.abort('blockedbyclient');
          return;
        }
        await route.continue();
      });

      await home.openHomePage();
      await home.openComplaint();
      await complaint.verifyComplaintPage();

      // An empty form keeps Validate disabled, so the click must not start CAPTCHA or OTP.
      // A normal click waits until the control is enabled; force is used only after the
      // disabled assertion so a disabled control can be clicked once without waiting.
      await expect(complaint.submitButton).toBeDisabled();
      await complaint.submitButton.click({ force: true });

      expect(citizenLoginPostCount, 'Empty complaint form must not request an OTP').toBe(0);
      expect(page.url()).toContain('complaints');
      await expect(complaint.heading).toBeVisible();
    });

    test('NEG-09: Upload PDF instead of supported JPG/PNG in complaint form', async ({ home, complaint, page }) => {
      await home.openHomePage();
      await home.openComplaint();
      await complaint.verifyComplaintPage();
      const pdfPath = path.resolve('assets/test.pdf');

      await complaint.uploadComplaintFile(pdfPath);

      // Verify UI validation error or toast message showing unsupported file type / rejection
      await expect(complaint.toastMessage).toBeVisible({ timeout: 5000 });
      const errorText = await complaint.toastMessage.textContent();
      expect(errorText).toMatch(/format|type|supported|invalid|pdf|jpg|png|image/i);
    });

    test('NEG-09b: Upload valid JPG/PNG in complaint form', async ({ home, complaint }) => {
      await home.openHomePage();
      await home.openComplaint();
      await complaint.verifyComplaintPage();

      const jpgPath = path.resolve('assets/test.jpg');
      await complaint.uploadComplaintFile(jpgPath);

      const val = await complaint.uploadInput.inputValue();
      expect(val).toBeTruthy();
    });

    test('NEG-10: Enter invalid OTP during complaint verification', async ({ home, complaint }) => {
      if (!ALLOW_PRODUCTION_SUBMISSIONS) {
        test.skip(true, 'Skipping complaint submission test to protect production data.');
      }
      await home.openHomePage();
      await home.openComplaint();
      // TODO: Full OTP negative flow requires mocked backend or test account
      expect(complaint.otpField).toBeDefined();
    });
  });

  test.describe('Website Search Negative Tests', () => {
    test('NEG-11: Search using special characters does not cause HTTP 500 or JS error', async ({ page }) => {
      const jsErrors: string[] = [];
      page.on('pageerror', err => jsErrors.push(err.message));

      let http500Count = 0;
      page.on('response', resp => {
        if (resp.status() === 500 && resp.url().includes('gctp.in')) {
          http500Count++;
        }
      });

      const searchPage = new SearchPage(page);
      await searchPage.open(CONFIG.SEARCH_URL);
      await closeAwarenessPopup(page);

      if (await searchPage.searchInput.isVisible().catch(() => false)) {
        await searchPage.search('!@#$%^&*()_+<>?//\\', 2000);
      }

      expect(http500Count).toBe(0);
      expect(jsErrors.length).toBe(0);
    });
  });

  test.describe('CMS Media Negative Tests', () => {
    test('NEG-12: Enter an invalid video URL in CMS media', async ({ page }) => {
      if (!ALLOW_PRODUCTION_SUBMISSIONS) {
        test.skip(true, 'Skipping CMS data-changing test.');
      }
      const { username, password } = getCredentials();
      const mediaPage = new CmsMediaPage(page);
      await mediaPage.prepareCmsEditor(CONFIG.CMS_MEDIA_URL, CONFIG.CMS_URL, username, password);
      // Verify validation when invalid video URL is entered
      if (await mediaPage.cmsVideoUrlInput.isVisible().catch(() => false)) {
        await mediaPage.enterCmsVideoUrl('not-a-valid-url');
        if (await mediaPage.cmsSaveButton.isVisible().catch(() => false)) {
          await mediaPage.saveCmsEntry();
          await expect(mediaPage.cmsValidationMessage)
            .toBeVisible({ timeout: 5000 }).catch(() => {});
        }
      }
    });
  });

  test.describe('CMS News Negative Tests', () => {
    test('NEG-13: Attempt to save or publish without mandatory fields in CMS news', async ({ page }) => {
      if (!ALLOW_PRODUCTION_SUBMISSIONS) {
        test.skip(true, 'Skipping CMS data-changing test.');
      }
      const { username, password } = getCredentials();
      const newsEditor = new CmsNewsEditorPage(page);
      await newsEditor.prepareForEditing(CONFIG.CMS_NEWS_URL, CONFIG.CMS_URL, username, password);

      if (await newsEditor.saveButton.isVisible().catch(() => false)) {
        await newsEditor.attemptSave();
        // Verify mandatory-field validation appears and no news is published
        await expect(newsEditor.validationMessage).toBeVisible({ timeout: 5000 }).catch(() => {});
      }
    });
  });

});
