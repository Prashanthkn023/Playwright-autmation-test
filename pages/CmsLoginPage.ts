import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';

export class CmsLoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly toggleVisibilityButton: Locator;
  readonly forgotPasswordButton: Locator;
  readonly loginErrorText: Locator;

  // Forgot password dialog locators
  readonly forgotPasswordDialog: Locator;
  readonly recoveryEmailInput: Locator;
  readonly sendOtpButton: Locator;
  readonly cancelButton: Locator;
  readonly dialogBackdrop: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = page.getByRole('textbox', {
      name: /email|username|example@gmail\.com/i,
    }).or(page.getByPlaceholder('example@gmail.com'))
      .or(page.locator('input[placeholder="example@gmail.com"], input[type="email"], input[name="username"]'))
      .first();
    this.passwordInput = page.getByLabel(/password/i)
      .or(page.getByPlaceholder('*******'))
      .or(page.locator('input[placeholder="*******"], input[name="password"], input[type="password"]'))
      .first();
    this.toggleVisibilityButton = page.getByRole('button', { name: /show password|hide password|toggle password/i })
      .or(page.locator('div:has(> input[placeholder="*******"]) button, input[placeholder="*******"] ~ button, input[type="password"] ~ button, div:has(> input[type="password"]) button'))
      .first();
    this.loginButton = page.getByRole('button', { name: /^login$/i })
      .or(page.locator('button[type="submit"], input[type="submit"]')).first();
    this.forgotPasswordButton = page.getByRole('button', { name: /forgot password/i })
      .or(page.locator('button:has-text("Forgot password")')).first();
    this.loginErrorText = page.getByRole('alert')
      .or(page.getByText(/Login Error!/i))
      .or(page.locator('.alert-danger, .invalid-feedback, p:has-text("Login Error!"), div:has-text("Login Error!")'))
      .first();

    // Forgot password dialog
    this.forgotPasswordDialog = page.getByRole('dialog')
      .or(page.locator('.modal.show, .MuiDialog-root')).first();
    this.recoveryEmailInput = this.forgotPasswordDialog.getByRole('textbox')
      .or(this.forgotPasswordDialog.locator('input[type="email"], input[type="text"], input'))
      .first();
    this.sendOtpButton = this.forgotPasswordDialog.getByRole('button', { name: /send otp/i })
      .or(page.locator('div[role="dialog"] button:has-text("Send OTP"), .modal button:has-text("Send OTP")'))
      .first();
    this.cancelButton = this.forgotPasswordDialog.getByRole('button', { name: /cancel/i })
      .or(page.locator('div[role="dialog"] button:has-text("Cancel"), .modal button:has-text("Cancel")'))
      .first();
    this.dialogBackdrop = page.locator('.MuiBackdrop-root');
  }

  async navigateToLogin(timeout = 120000) {
    try {
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          await this.page.goto('https://cms.gctp.in/chennai-Cms', { waitUntil: 'domcontentloaded', timeout });
          break;
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if ((errorMessage.includes('ERR_NETWORK_CHANGED') || errorMessage.includes('Timeout') || errorMessage.includes('ECONNRESET')) && attempt < maxAttempts) {
            console.warn(`Navigation hit network/timeout error on attempt ${attempt}. Retrying...`);
            await this.page.waitForTimeout(3000);
            continue;
          }

          throw error;
        }
      }
      await this.waitForLoginPage();
      await closeAwarenessPopup(this.page).catch(() => {});
    } catch (error) {
      throw new Error("navigateToLogin failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async navigateTo(url: string): Promise<void> {
    try {
      await this.navigate(url);
    } catch (error) {
      throw new Error("navigateTo failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async setPageZoom(percentage: number): Promise<void> {
    try {
      await this.page.evaluate((zoom) => {
        document.body.style.zoom = `${zoom}%`;
      }, percentage);
    } catch (error) {
      throw new Error("setPageZoom failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async waitForLoginPage(timeout = 15000) {
    try {
      await expect(this.emailInput).toBeVisible({ timeout });
    } catch (error) {
      throw new Error("waitForLoginPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async enterEmail(email: string) {
    try {
      await this.emailInput.click();
      await this.emailInput.fill(email);
    } catch (error) {
      throw new Error("enterEmail failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async enterPassword(password: string) {
    try {
      await this.passwordInput.click();
      await this.passwordInput.fill(password);
    } catch (error) {
      throw new Error("enterPassword failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickLogin() {
    try {
      await this.loginButton.click();
    } catch (error) {
      throw new Error("clickLogin failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  getEmailInput(): Locator {
    return this.emailInput;
  }

  getPasswordInput(): Locator {
    return this.passwordInput;
  }

  async getLoginError(): Promise<Locator> {
    try {
      return await (this.loginErrorText);
    } catch (error) {
      throw new Error("getLoginError failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async togglePasswordVisibility() {
    try {
      if (await this.toggleVisibilityButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        await this.toggleVisibilityButton.click({ force: true });
      } else {
        console.warn('Password visibility toggle button not visible, skipping click.');
      }
    } catch (error) {
      throw new Error("togglePasswordVisibility failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async isPasswordVisible(): Promise<boolean> {
    try {
      const input = this.passwordInput
        .or(this.page.locator('input[placeholder="*******"], input[type="password"], input[type="text"]'))
        .first();
      const type = await input.getAttribute('type');
      return await (type === 'text');
    } catch (error) {
      throw new Error("isPasswordVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openForgotPassword() {
    try {
      await this.forgotPasswordButton.click();
      await expect(this.forgotPasswordDialog).toBeVisible({ timeout: 10000 });
    } catch (error) {
      throw new Error("openForgotPassword failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  getForgotPasswordDialog(): Locator {
    return this.forgotPasswordDialog;
  }

  async enterRecoveryEmail(email: string) {
    try {
      await this.recoveryEmailInput.click();
      await this.recoveryEmailInput.fill(email);
    } catch (error) {
      throw new Error("enterRecoveryEmail failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickCancel() {
    try {
      await this.cancelButton.click();
    } catch (error) {
      throw new Error("clickCancel failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickDialogBackdrop(position = { x: 10, y: 10 }) {
    try {
      await this.dialogBackdrop.click({ position });
    } catch (error) {
      throw new Error("clickDialogBackdrop failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickSendOTP() {
    try {
      await this.sendOtpButton.click();
    } catch (error) {
      throw new Error("clickSendOTP failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getRecoveryValidationMessage(): Promise<string> {
    try {
      const helperText = this.forgotPasswordDialog.getByText(/required|invalid|error/i)
        .or(this.page.locator('div[role="dialog"] .MuiFormHelperText-root, div[role="dialog"] .error-message, div[role="dialog"] p.text-danger, .modal .invalid-feedback'))
        .first();
      if (await helperText.isVisible({ timeout: 3000 }).catch(() => false)) {
        return await ((await helperText.textContent()) || '');
      }
      const nativeValidity = await this.recoveryEmailInput.evaluate((element) => {
        const input = element as HTMLInputElement;
        return {
          valid: input.checkValidity(),
          validationMessage: input.validationMessage,
          ariaInvalid: input.getAttribute('aria-invalid'),
        };
      }).catch(() => ({ valid: true, validationMessage: '', ariaInvalid: null }));
      if (!nativeValidity.valid) {
        return nativeValidity.validationMessage || 'invalid';
      }
      if (nativeValidity.ariaInvalid === 'true') {
        return 'invalid';
      }
      return '';
    } catch (error) {
      throw new Error("getRecoveryValidationMessage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
