import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';

export class SupervisorLoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly toggleVisibilityButton: Locator;
  readonly loginErrorText: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = page.getByRole('textbox', {
      name: /email|username|example@gmail\.com/i,
    }).or(page.getByLabel(/email|username/i))
      .or(page.getByPlaceholder('example@gmail.com'))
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
    this.loginErrorText = page.getByRole('alert')
      .or(page.getByText(/Login Error!/i))
      .or(page.locator('.alert-danger, .invalid-feedback, p:has-text("Login Error!"), div:has-text("Login Error!")'))
      .first();
  }

  async navigateToSupervisorLogin(timeout = 120000) {
    try {
      const supervisorUrl = process.env.CMS_Supervisor_url || 'https://cms.gctp.in/chennai-supervisorview';
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          await this.page.goto(supervisorUrl, { waitUntil: 'domcontentloaded', timeout });
          break;
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (errorMessage.includes('ERR_NETWORK_CHANGED') && attempt < maxAttempts) {
            console.warn(`Navigation hit net::ERR_NETWORK_CHANGED on attempt ${attempt}. Retrying...`);
            await this.page.waitForTimeout(2000);
            continue;
          }
          throw error;
        }
      }
      await this.waitForLoginPage();
      await closeAwarenessPopup(this.page).catch(() => {});
    } catch (error) {
      throw new Error("navigateToSupervisorLogin failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async waitForLoginPage(timeout = 15000) {
    try {
      await expect(this.emailInput).toBeVisible({ timeout });
    } catch (error) {
      throw new Error("waitForLoginPage failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async navigateTo(url: string): Promise<void> {
    try {
      await this.navigate(url);
    } catch (error) {
      throw new Error("navigateTo failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async enterUsername(username: string) {
    try {
      await this.emailInput.click();
      await this.emailInput.fill(username);
    } catch (error) {
      throw new Error("enterUsername failed: " + (error instanceof Error ? error.message : String(error)));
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

  async login(username: string, password: string) {
    try {
      await this.enterUsername(username);
      await this.enterPassword(password);
      await this.clickLogin();
    } catch (error) {
      throw new Error("login failed: " + (error instanceof Error ? error.message : String(error)));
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
      const type = await this.passwordInput.getAttribute('type');
      return await (type === 'text');
    } catch (error) {
      throw new Error("isPasswordVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async isPasswordMasked(): Promise<boolean> {
    try {
      const type = await this.passwordInput.getAttribute('type');
      return await (type === 'password');
    } catch (error) {
      throw new Error("isPasswordMasked failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
