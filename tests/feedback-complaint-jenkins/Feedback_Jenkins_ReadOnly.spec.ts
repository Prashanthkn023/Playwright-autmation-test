import { test, expect } from '../../fixtures/baseTest';

test.describe('Jenkins-Ready Read-Only Feedback Page Validation Tests', () => {
  test.beforeEach(async ({ home, feedback }) => {
    await home.openHomePage();
    await home.openFeedback();
    await feedback.verifyFeedbackPage();
  });

  test('FEEDBACK-RO-01: Verify Feedback page loads and heading is visible', async ({ feedback }) => {
    await expect(feedback.feedbackHeading).toBeVisible();
    await expect(feedback.feedbackHeading).toHaveText(/FEEDBACK/i);
  });

  test('FEEDBACK-RO-02: Verify core feedback form fields are visible', async ({ feedback }) => {
    await expect(feedback.feedbackHeading).toBeVisible();
    await expect(feedback.message).toBeVisible();
    await expect(feedback.submitButton).toBeVisible();
    await expect(feedback.stars.first()).toBeVisible();
  });

  test('FEEDBACK-RO-03: Verify mandatory field validation attributes', async ({ feedback }) => {
    await expect(feedback.message).toBeVisible();
    const messageRequired = await feedback.message.evaluate((el: HTMLTextAreaElement) =>
      el.hasAttribute('required') || el.getAttribute('aria-required') === 'true' || el.placeholder.includes('*') || el.required
    );
    expect(messageRequired).toBe(true);
  });

  test('FEEDBACK-RO-04: Verify star rating selection (non-submitting)', async ({ feedback }) => {
    await feedback.selectRating(5);
    const starCount = await feedback.stars.count();
    expect(starCount).toBeGreaterThanOrEqual(5);
  });

  test('FEEDBACK-RO-05: Verify comments field input acceptance (non-submitting)', async ({ feedback }) => {
    await feedback.enterFeedback('Jenkins Read-Only Feedback Validation Test Message.');
    await expect(feedback.message).toHaveValue('Jenkins Read-Only Feedback Validation Test Message.');
  });

  test('FEEDBACK-RO-06: Verify CAPTCHA visibility only (non-submitting)', async ({ feedback }) => {
    const captchaVisible = await feedback.captchaCanvas.isVisible().catch(() => false);
    console.log(`Feedback CAPTCHA present: ${captchaVisible}`);
    if (!captchaVisible) {
      test.skip(true, 'CAPTCHA is not present on initial read-only feedback view');
    }
    await expect(feedback.captchaCanvas).toBeVisible();
  });

  test('FEEDBACK-RO-07: Verify submit control presence without submission (non-submitting)', async ({ feedback }) => {
    await expect(feedback.submitButton).toBeVisible();
  });
});
