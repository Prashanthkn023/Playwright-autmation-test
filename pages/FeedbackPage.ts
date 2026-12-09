import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import Tesseract from 'tesseract.js';
import { checkProductionGuard } from '../utils/productionGuard';

export class FeedbackPage extends BasePage {

    private baseURL?: string;
    readonly feedbackHeading: Locator;
    readonly stars: Locator;
    readonly message: Locator;
    readonly submitButton: Locator;
    readonly successMessage: Locator;
    readonly alertMessage: Locator;
    readonly captchaCanvas: Locator;
    readonly captchaInput: Locator;

    constructor(page: Page, baseURL?: string) {
        super(page);
        this.baseURL = baseURL;

        this.feedbackHeading = page.getByRole('heading', { name: 'FEEDBACK' });

        this.stars = page.locator('.star-rating .star');

        this.message = page.getByPlaceholder('Your Message*');

        this.submitButton = page.getByRole('button', { name: 'Submit' });

        this.successMessage = page.getByText('Feedback submitted successfully!');
        this.alertMessage = page.getByRole('alert')
            .or(page.locator('.MuiAlert-message, .alert-danger, .error-message'))
            .first();

        this.captchaCanvas = page.locator('#canv').first();
        this.captchaInput = page.getByLabel(/captcha/i)
            .or(page.locator('input[name="user_captcha_input"]'))
            .first();
    }

    // Verify Feedback Page
    async verifyFeedbackPage() {
      try {
          await expect(this.feedbackHeading).toBeVisible();
      } catch (error) {
        throw new Error("verifyFeedbackPage failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Select Rating
    async selectRating(rating: number) {
      try {

          const totalStars = await this.stars.count();

          if (rating < 1 || rating > totalStars) {
              throw new Error(`Invalid Rating : ${rating}`);
          }

          await this.stars.nth(rating - 1).click();

          console.log(`${rating} Star Selected`);
      } catch (error) {
        throw new Error("selectRating failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Enter Feedback Message
    async enterFeedback(message: string) {
      try {
          await this.message.fill(message);
      } catch (error) {
        throw new Error("enterFeedback failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Solve Captcha Automatically
    async waitForCaptcha() {
      try {

          await this.page.locator('#canv').screenshot({
              path: 'captcha.png'
          });

          const result = await Tesseract.recognize(
              'captcha.png',
              'eng'
          );

          const captchaText =
              result.data.text
                  .replace(/\s/g, '')
                  .trim();

          console.log(
              `Captcha : ${captchaText}`
          );

          await this.page.getByLabel(/captcha/i)
              .or(this.page.locator('input[name="user_captcha_input"]'))
              .fill(captchaText);
      } catch (error) {
        throw new Error("waitForCaptcha failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Click Submit — starts listening for the success toast before the click
    // so the transient snackbar (auto-hides in ~4 s) is not missed.
    async clickSubmit() {
      try {
          checkProductionGuard(this.page, this.baseURL);
          this._successWait = this.page
              .getByText('Feedback submitted successfully!')
              .waitFor({ state: 'visible', timeout: 15000 })
              .catch(async () => {
                  // Surface a captcha-mismatch error if that toast is visible,
                  // otherwise re-throw a generic failure.
                  const captchaErr = this.page
                      .getByText('Captcha Does Not Match');
                  const isCaptchaErr = await captchaErr
                      .isVisible({ timeout: 3000 })
                      .catch(() => false);
                  if (isCaptchaErr) {
                      throw new Error(
                          'Feedback submission failed: Captcha Does Not Match. ' +
                          'The OCR-read captcha text was incorrect.'
                      );
                  }
                  throw new Error(
                      'Feedback success message did not appear within the timeout.'
                  );
              });
          await this.submitButton.click();
      } catch (error) {
        throw new Error("clickSubmit failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    // Verify Success Message
    async verifySuccess() {
      try {

          await this._successWait;

          console.log(
              await this.page
                  .getByText('Feedback submitted successfully!')
                  .textContent()
                  .catch(() => 'Feedback submitted successfully!')
          );
      } catch (error) {
        throw new Error("verifySuccess failed: " + (error instanceof Error ? error.message : String(error)));
      }
    }

    private _successWait: Promise<void> = Promise.resolve();
}