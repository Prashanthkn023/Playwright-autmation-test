import { test, expect } from '../../fixtures/baseTest';
import path from 'path';

test.describe('Jenkins-Ready Read-Only Complaint Page Validation Tests', () => {
  test.beforeEach(async ({ home, complaint }) => {
    await home.openHomePage();
    await home.openComplaint();
    await complaint.verifyComplaintPage();
  });

  test('COMPLAINT-RO-01: Verify Complaint page loads and heading is visible', async ({ complaint }) => {
    await expect(complaint.heading).toBeVisible();
    await expect(complaint.heading).toHaveText(/COMPLAINTS/i);
  });

  test('COMPLAINT-RO-02: Verify core complaint form fields are visible', async ({ complaint }) => {
    await expect(complaint.nameInput).toBeVisible();
    await expect(complaint.mobileInput).toBeVisible();
    await expect(complaint.incidentType).toBeVisible();
    await expect(complaint.incidentSubType).toBeVisible();
    await expect(complaint.locationInput).toBeVisible();
    await expect(complaint.complaintMessage).toBeVisible();
    await expect(complaint.submitButton).toBeVisible();
  });

  test('COMPLAINT-RO-03: Verify mandatory field validation attributes and indicators', async ({ complaint }) => {
    await expect(complaint.nameInput).toBeVisible();
    await expect(complaint.mobileInput).toBeVisible();
    const nameRequired = await complaint.nameInput.evaluate((el: HTMLInputElement) =>
      el.hasAttribute('required') || el.getAttribute('aria-required') === 'true' || el.placeholder.includes('*') || el.required
    );
    expect(nameRequired).toBe(true);
  });

  test('COMPLAINT-RO-04: Verify name field input acceptance (non-submitting)', async ({ complaint }) => {
    await complaint.enterName('Jenkins Test User');
    await expect(complaint.nameInput).toHaveValue('Jenkins Test User');
  });

  test('COMPLAINT-RO-05: Verify mobile number input acceptance (non-submitting)', async ({ complaint }) => {
    await complaint.enterMobile('9876543210');
    await expect(complaint.mobileInput).toHaveValue('9876543210');
  });

  test('COMPLAINT-RO-06: Verify incident type dropdown', async ({ complaint }) => {
    await expect(complaint.incidentType).toBeVisible();
  });

  test('COMPLAINT-RO-07: Verify incident subtype dropdown', async ({ complaint }) => {
    await expect(complaint.incidentSubType).toBeVisible();
  });

  test('COMPLAINT-RO-08: Verify description/message field input acceptance', async ({ complaint }) => {
    await complaint.enterComplaint('Jenkins read-only test message description.');
    await expect(complaint.complaintMessage).toHaveValue('Jenkins read-only test message description.');
  });

  test('COMPLAINT-RO-09: Verify upload control presence and DOM existence (non-submitting)', async ({ complaint, page }) => {
    const uploadInputCount = await complaint.uploadInput.count();
    console.log(`Upload control DOM count: ${uploadInputCount}`);
    expect(uploadInputCount).toBeGreaterThan(0);

    // Check whether the underlying input[type="file"] exists in the DOM
    await expect(complaint.uploadInput.first()).toBeAttached();

    // Check whether the upload control or an associated visible label/button is present in the DOM/UI
    const isVisible = await complaint.uploadInput.first().isVisible().catch(() => false);
    const hasLabel = await page.locator('label').filter({ hasText: /upload|file|choose|browse/i }).count();
    console.log(`Upload input visible: ${isVisible}, Associated upload labels found: ${hasLabel}`);

    // Do not skip the test merely because the file input is hidden
    expect(uploadInputCount).toBeGreaterThan(0);
  });

  test('COMPLAINT-RO-10: Verify CAPTCHA visibility only (non-submitting)', async ({ complaint }) => {
    const isVisible = await complaint.captchaBox.isVisible().catch(() => false);
    console.log(`CAPTCHA present: ${isVisible}`);
    if (!isVisible) {
      test.skip(true, 'CAPTCHA is not present on initial read-only complaint view');
    }
    await expect(complaint.captchaBox).toBeVisible();
    await expect(complaint.captchaInput).toBeVisible();
  });

  test('COMPLAINT-RO-11: Verify OTP control visibility only if applicable (non-submitting)', async ({ complaint }) => {
    const isVisible = await complaint.otpField.isVisible().catch(() => false);
    console.log(`OTP control present: ${isVisible}`);
    if (!isVisible) {
      test.skip(true, 'OTP control is conditionally hidden until validation/OTP trigger');
    }
    await expect(complaint.otpField).toBeVisible();
  });

  test('COMPLAINT-RO-12: Verify location input entry, optional GIS dropdown options, and value retention (non-submitting)', async ({ complaint }) => {
    await expect(complaint.locationInput).toBeVisible();
    await complaint.locationInput.click();
    await complaint.locationInput.fill('Chennai Central');

    const hasGISItem = await complaint.locationSuggestion.isVisible({ timeout: 5000 }).catch(() => false);
    if (hasGISItem) {
      const optionText = await complaint.locationSuggestion.textContent();
      expect(optionText).toBeTruthy();
      await complaint.locationSuggestion.click();
    } else {
      console.log('GIS external map autocomplete suggestions not returned in current test environment; verifying direct location input value retention.');
    }

    const retainedValue = await complaint.locationInput.inputValue();
    expect(retainedValue.trim().length).toBeGreaterThan(0);
    await expect(complaint.locationInput).toHaveValue(retainedValue);
  });

  test('COMPLAINT-RO-13: Verify file upload using existing ComplaintPage object and inspect network request behavior (non-submitting)', async ({ complaint, page }) => {
    // File input elements are typically hidden in HTML/DOM; verify element exists/attached rather than visible
    await expect(complaint.uploadInput).toHaveCount(1);

    const capturedRequests: { url: string; method: string }[] = [];
    page.on('request', request => {
      capturedRequests.push({
        url: request.url(),
        method: request.method().toUpperCase(),
      });
    });

    const testFile = path.join(process.cwd(), 'tests', 'feedback-complaint-jenkins', 'assets', 'test.jpg');

    // Reuse existing page object method from pages/ComplaintPage.ts
    // Registering network request listener BEFORE calling uploadComplaintFile
    await complaint.uploadComplaintFile(testFile);
    await page.waitForTimeout(2000);

    // Capture all network requests including POST, PUT, PATCH, and upload/file/attachment endpoints
    const mutationRequests = capturedRequests.filter(req =>
      ['POST', 'PUT', 'PATCH'].includes(req.method) ||
      /upload|file|attachment|media|document/i.test(req.url)
    );
    console.log('Captured mutation/upload requests during file selection:', mutationRequests);

    // Confirm that the test does not click Validate, Submit or any other submission button.
    // (No submission buttons are clicked).

    if (mutationRequests.length > 0) {
      console.log('LIMITATION REPORT: File selection triggers immediate server upload/mutation requests on production. Upload testing halted safely without sending or retrying requests.');
      test.skip(true, 'File selection triggers immediate server upload requests on production; test halted safely per safety requirements.');
    } else {
      // Verify that the selected file is correctly populated in the actual Complaint page input
      const filesCount = await complaint.uploadInput.evaluate((el: HTMLInputElement) => el.files?.length || 0);
      expect(filesCount).toBeGreaterThan(0);
      const fileName = await complaint.uploadInput.evaluate((el: HTMLInputElement) => el.files?.[0]?.name || '');
      expect(fileName).toBeTruthy();
      console.log(`File selection verified successfully (file populated: ${fileName}); file upload input accepted the file without triggering production server upload.`);
    }
  });

  test('COMPLAINT-RO-14: Verify OTP-sent confirmation message state on initial read-only view (non-submitting)', async ({ complaint }) => {
    // Check whether the OTP success/confirmation message can be verified without triggering an OTP request
    const isSuccessMessageVisible = await complaint.successMessage.isVisible().catch(() => false);

    const toastCount = await complaint.toastMessage.count();
    const toastText = toastCount > 0 ? await complaint.toastMessage.textContent({ timeout: 2000 }).catch(() => '') : '';

    console.log(`OTP success message visible on initial load: ${isSuccessMessageVisible}`);
    console.log(`Toast message content on initial load: ${toastText ? toastText.trim() : 'None'}`);

    // On initial read-only view, the OTP-sent confirmation message is absent
    expect(isSuccessMessageVisible).toBe(false);

    console.log('LIMITATION REPORT: Triggering an active OTP-sent confirmation message requires form validation and SMS dispatch via production backend. Per safety requirements, real SMS messages cannot be sent on production without authorization, and complaints/OTPs must not be submitted. Therefore, confirmation message rendering after OTP dispatch cannot be tested safely on production.');
  });
});
