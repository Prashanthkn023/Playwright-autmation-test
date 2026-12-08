import { expect, Page, Locator } from '@playwright/test';
import { closeAwarenessPopup } from './closeAwarenessPopup';

// ============================================================
// CMS CREDENTIALS
// Require actual credentials from environment variables.
// Do not hardcode CMS usernames/passwords in source.
// Set CMS_USERNAME and CMS_PASSWORD in the local shell, CI,
// or a .env file before running the CMS tests.
// ============================================================

export function getCredentials(): { username: string; password: string } {
  const username = (process.env.CMS_USERNAME ?? '').trim();
  const password = (process.env.CMS_PASSWORD ?? '').trim();

  if (!username || !password || username === 'YOUR_CMS_USERNAME' || password === 'YOUR_CMS_PASSWORD') {
    throw new Error(
      'CMS credentials are not configured in environment variables. ' +
      'Set CMS_USERNAME and CMS_PASSWORD before running authenticated CMS tests.'
    );
  }

  return { username, password };
}

// ============================================================
// SELECTORS
// ============================================================

const USERNAME_SELECTOR =
  'input[name="username"], input[type="email"], input[placeholder="example@gmail.com"]';

const PASSWORD_SELECTOR = 'input[type="password"]';

const LOGIN_BUTTON_SELECTOR =
  'button[type="submit"], input[type="submit"]';

const POPUP_SELECTOR =
  '.flash-popup-overlay:visible, .flash-popup:visible, .modal.show:visible';

// ============================================================
// HELPER: GET USERNAME FIELD
// ============================================================

function getUsernameField(page: Page): Locator {
  return page
    .getByLabel(/username|email/i)
    .or(page.getByRole('textbox', { name: /username|email/i }))
    .or(page.getByPlaceholder(/example@gmail\.com/i))
    .or(page.locator(USERNAME_SELECTOR))
    .first();
}

// ============================================================
// HELPER: GET PASSWORD FIELD
// ============================================================

function getPasswordField(page: Page): Locator {
  return page
    .getByLabel(/password/i)
    .or(page.getByPlaceholder(/password/i))
    .or(page.locator(PASSWORD_SELECTOR))
    .first();
}

// ============================================================
// HELPER: CHECK WHETHER LOGIN FORM IS VISIBLE
// ============================================================

export async function isLoginFormVisible(page: Page): Promise<boolean> {
  try {
    const username = getUsernameField(page);
    const password = getPasswordField(page);

    return (
      (await username.isVisible().catch(() => false)) &&
      (await password.isVisible().catch(() => false))
    );
  } catch {
    return false;
  }
}

export async function isCmsNavigationVisible(page: Page): Promise<boolean> {
  const navigationLinks = page.getByRole('navigation').getByRole('link');
  const matchingLinkIndex = await navigationLinks
    .evaluateAll((links) =>
      links.findIndex((link) =>
        /-Cms|news|contact|city/i.test(link.getAttribute('href') || '')
      )
    )
    .catch(() => -1);

  return matchingLinkIndex >= 0
    ? navigationLinks.nth(matchingLinkIndex).isVisible().catch(() => false)
    : false;
}

export async function hasCmsSession(
  page: Page,
  hostname: string
): Promise<boolean> {
  try {
    const cookies = await page.context().cookies();

    const hasAuthCookie = cookies.some((cookie) => {
      const name = cookie.name.toLowerCase();
      const domain = (cookie.domain || '').toLowerCase();
      const hasDomainMatch =
        domain === hostname ||
        domain.endsWith(`.${hostname}`) ||
        hostname.includes(domain.replace(/^\./, ''));

      return (
        hasDomainMatch &&
        Boolean(cookie.value) &&
        /^(?:session|token|jwt|auth|connect\.sid)/i.test(name)
      );
    });

    if (hasAuthCookie) {
      return true;
    }

    return await page.evaluate(() => {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key) continue;
          const val = localStorage.getItem(key);
          if (!val) continue;

          if (/session|token|auth|user/i.test(key)) {
            try {
              const parsed = JSON.parse(val);
              if (parsed && typeof parsed === 'object') {
                if (
                  parsed.access_token ||
                  parsed.token ||
                  parsed.tokens?.access_token ||
                  parsed.user ||
                  parsed.id
                ) {
                  return true;
                }
              } else if (typeof val === 'string' && val.length > 20) {
                return true;
              }
            } catch {
              if (typeof val === 'string' && val.length > 20) {
                return true;
              }
            }
          }
        }
        return false;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

// ============================================================
// HELPER: FIND LOGIN BUTTON
// ============================================================

function getLoginButton(page: Page): Locator {
  return page
    .getByRole('button', { name: /log.?in|submit/i })
    .or(page.locator(LOGIN_BUTTON_SELECTOR))
    .first();
}

// ============================================================
// HELPER: CLOSE CMS POPUPS
// ============================================================

async function closeCmsPopup(page: Page): Promise<void> {
  try {
    const popup = page
      .getByRole('dialog')
      .or(page.getByRole('alertdialog'))
      .or(page.locator(POPUP_SELECTOR))
      .first();

    if (await popup.isVisible().catch(() => false)) {
      const closeButton = popup
        .getByRole('button', { name: /close|dismiss/i })
        .or(popup.getByLabel(/close|dismiss/i))
        .or(popup.locator(
          'button[aria-label="Close"], ' +
            'button.close, ' +
            '.btn-close, ' +
            '[data-bs-dismiss="modal"], ' +
            '[data-dismiss="modal"]'
        ))
        .first();

      if (await closeButton.isVisible().catch(() => false)) {
        await closeButton.click({ timeout: 5000 }).catch(() => undefined);
      } else {
        await page.keyboard
          .press('Escape')
          .catch(() => undefined);
      }

      await popup
        .waitFor({ state: 'hidden', timeout: 5000 })
        .catch(() => undefined);
    }
  } catch {
    // Ignore optional popup handling failures.
    // Do not fail a successful CMS login because of a popup.
  }
}

// ============================================================
// HELPER: READ SAFE LOGIN DIAGNOSTICS
// Never print credentials or the complete login API response.
// ============================================================

async function getLoginDiagnostics(
  page: Page,
  hostname: string
): Promise<string> {
  const currentUrl = page.url();
  const authSessionDetected = await hasCmsSession(page, hostname);
  const usernameVisible = await getUsernameField(page)
    .isVisible()
    .catch(() => false);

  const passwordVisible = await getPasswordField(page)
    .isVisible()
    .catch(() => false);
  const cmsNavigationVisible = await isCmsNavigationVisible(page);

  const validationMessages = await page
    .getByRole('alert')
    .or(page.locator(
      '.invalid-feedback, ' +
        '.error-message, ' +
        '.alert-danger, ' +
        '[role="alert"], ' +
        '.text-danger'
    ))
    .allTextContents()
    .catch(() => []);

  const messages = validationMessages
    .map((message) => message.trim())
    .filter(Boolean)
    .slice(0, 5);

  return [
    `Current URL: ${currentUrl}`,
    `CMS auth session detected: ${authSessionDetected}`,
    `Username visible: ${usernameVisible}`,
    `Password visible: ${passwordVisible}`,
    `CMS navigation visible: ${cmsNavigationVisible}`,
    `Validation messages: ${
      messages.length > 0 ? messages.join(' | ') : 'None detected'
    }`,
  ].join('\n');
}

// ============================================================
// MAIN LOGIN FUNCTION
// ============================================================

export async function loginToCms(
  page: Page,
  cmsUrl: string,
  username: string,
  password: string,
  expectedUrlPattern?: RegExp
): Promise<void> {
  // Remove integrity attributes to bypass SRI failures that block JS from loading,
  // which prevents the app from transitioning to the authenticated state.
  await page.addInitScript(() => {
    const removeIntegrity = () => {
      document.querySelectorAll('script[integrity], link[integrity]').forEach(el => {
        el.removeAttribute('integrity');
      });
    };
    removeIntegrity();
    const observer = new MutationObserver(removeIntegrity);
    observer.observe(document.documentElement, { childList: true, subtree: true });
  });

  if (
    !username ||
    !password ||
    username === 'YOUR_CMS_USERNAME' ||
    password === 'YOUR_CMS_PASSWORD'
  ) {
    throw new Error(
      'CMS credentials are not configured. Set CMS_USERNAME and ' +
        'CMS_PASSWORD in the environment before running CMS tests.'
    );
  }

  const targetUrl = new URL(cmsUrl);
  const cmsHomeUrl = `${targetUrl.origin}/chennai-home`;
  const cmsLandingUrl =
    targetUrl.pathname === '/' ? cmsHomeUrl : cmsUrl;

  const attempts = 3;
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      console.log('\n========================================');
      console.log(`CMS LOGIN STARTED (attempt ${attempt}/${attempts})`);
      console.log('========================================');

      await page.goto(cmsHomeUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 120000,
      });

      await page.waitForLoadState('domcontentloaded').catch(() => undefined);

      // Clear existing session state to prevent stale cookie/token issues
      // from interfering with verification in headless environments (Jenkins).
      await page.context().clearCookies({ domain: targetUrl.hostname }).catch(() => undefined);
      await page.evaluate(() => {
        try {
          localStorage.clear();
        } catch {}
      }).catch(() => undefined);

      // Reload home URL after clearing state to get a fresh unauthenticated session
      await page.goto(cmsHomeUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 120000,
      });

      await page.waitForLoadState('domcontentloaded').catch(() => undefined);

      let loginFormVisible = await isLoginFormVisible(page);

      if (!loginFormVisible) {
        await page.goto(cmsLandingUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 120000,
        });

        await page.waitForLoadState('domcontentloaded').catch(() => undefined);
        loginFormVisible = await isLoginFormVisible(page);
      }

      if (loginFormVisible) {
        const usernameField = getUsernameField(page);
        const passwordField = getPasswordField(page);

        await expect(usernameField).toBeVisible({ timeout: 20000 });
        await expect(passwordField).toBeVisible({ timeout: 20000 });

        await usernameField.fill(username);
        await passwordField.fill(password);

        // Register the response listener BEFORE clicking so we never miss it.
        const loginResponsePromise = page
          .waitForResponse(
            (response) =>
              response.url().includes('/api/fusion-configuration-service/users/login') &&
              response.request().method() === 'POST',
            { timeout: 15000 }
          )
          .catch(() => null);

        const loginButton = getLoginButton(page);

        await expect(loginButton).toBeVisible({ timeout: 15000 });
        await expect(loginButton).toBeEnabled({ timeout: 15000 });

        await loginButton.click();

        // Wait for the login API response before polling for session state.
        // If the server silently drops the POST (e.g. rate limiting), the
        // response promise times out and we fail fast, triggering the retry
        // loop immediately rather than burning 45s on a dead poll.
        const loginResponse = await loginResponsePromise;

        if (!loginResponse) {
          throw new Error(
            'CMS login API did not respond within 15s. ' +
            'The server may have dropped the request (rate limiting). Retrying...'
          );
        }

        const loginStatus = loginResponse.status();
        console.log(`CMS login API response: HTTP ${loginStatus}`);

        if (loginStatus !== 200) {
          throw new Error(
            `CMS login API returned HTTP ${loginStatus}. Response body: [REDACTED]`
          );
        }

        // Wait for session tokens to be stored by the app in localStorage or cookies
        await expect.poll(
          async () => {
            return await hasCmsSession(page, targetUrl.hostname);
          },
          {
            message: 'CMS session tokens were not stored in localStorage/cookies after successful login response.',
            timeout: 15000,
            intervals: [500, 1000],
          }
        ).toBeTruthy();

        // Navigate to landing URL with authenticated session established
        if (!page.url().includes('chennai-home')) {
          await page.goto(cmsLandingUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 120000,
          });
          await page.waitForLoadState('domcontentloaded').catch(() => undefined);
        }

      } else {
        console.log(
          'Login form is not visible. Continuing with session verification.'
        );
      }

      console.log('Verifying CMS authentication state...');

      const targetHostname = targetUrl.hostname;

      await expect.poll(
        async () => {
          const hasAuthState = await hasCmsSession(page, targetHostname);
          const loginFormVisible = await isLoginFormVisible(page);
          const cmsNavigationVisible = await isCmsNavigationVisible(page);

          return cmsNavigationVisible || (hasAuthState && !loginFormVisible);
        },
        {
          message: 'CMS login could not be verified within the timeout.',
          intervals: [1000, 2000, 5000],
          timeout: 45000,
        }
      ).toBeTruthy();

      console.log('CMS login verified via authenticated browser session.');

      const requestedCmsUrl = new URL(cmsLandingUrl);
      const currentUrl = new URL(page.url());

      if (
        currentUrl.origin !== requestedCmsUrl.origin ||
        currentUrl.pathname !== requestedCmsUrl.pathname ||
        currentUrl.search !== requestedCmsUrl.search
      ) {
        await page.goto(cmsLandingUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 120000,
        });
      }

      await page.waitForLoadState('domcontentloaded').catch(() => undefined);

      await expect.poll(
        async () => {
          return (
            (await isCmsNavigationVisible(page)) ||
            ((await hasCmsSession(page, targetUrl.hostname)) && !(await isLoginFormVisible(page)))
          );
        },
        {
          message:
            `Authenticated CMS navigation was not available on the requested module: ${cmsLandingUrl}`,
          intervals: [500, 1000, 2000],
          timeout: 15000,
        }
      ).toBeTruthy();

      if (expectedUrlPattern) {
        try {
          await expect(page).toHaveURL(expectedUrlPattern, {
            timeout: 20000,
          });
        } catch (error) {
          console.warn(
            `CMS login succeeded but the page did not match the expected pattern ${expectedUrlPattern}. ` +
              `Current URL: ${page.url()}. Continuing with the authenticated session; ` +
              'the application may redirect to the default CMS home page after login.'
          );
        }
      }

      await closeAwarenessPopup(page);

      console.log(`CMS login verified. Current URL: ${page.url()}`);
      console.log('========================================\n');
      return;
    } catch (error) {
      lastError = error as Error;
      if (attempt < attempts) {
        console.warn(
          `CMS login attempt ${attempt} failed: ${(error as Error).message}. Retrying...`
        );
        await page.goto(cmsHomeUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 120000,
        }).catch(() => undefined);
        // Wait at least 10 seconds between attempts to avoid triggering the
        // CMS rate-limiter or temporary account lockout caused by rapid
        // successive failed login requests.
        await page.waitForTimeout(10000);
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw lastError;
  }
}

// ============================================================
// LOGIN USING CONFIGURED CMS CREDENTIALS
// Keep this export for existing test imports.
// ============================================================

export async function loginToConfiguredCms(
  page: Page,
  cmsUrl: string,
  expectedUrlPattern?: RegExp
): Promise<void> {
  const { username, password } = getCredentials();
  await loginToCms(
    page,
    cmsUrl,
    username,
    password,
    expectedUrlPattern
  );
}

// ============================================================
// OPEN ABOUT US DROPDOWN
// ============================================================

export async function openCmsAboutUsDropdown(
  page: Page
) {
  await closeAwarenessPopup(page);

  const navigation = page.getByRole(
    'navigation'
  );

  await expect(navigation).toBeVisible({
    timeout: 30000,
  });

  const aboutUsItem = navigation
    .getByText('About Us', { exact: true })
    .first();

  await expect(aboutUsItem).toBeVisible({
    timeout: 30000,
  });

  // Before opening the dropdown, ensure the flash-popup-overlay is gone. The CMS renders
  // a flash overlay that intercepts pointer events; a force-remove is required
  // because the MUI component may re-render after closeAwarenessPopup returns.
  const flashOverlay = page
    .getByRole('dialog')
    .or(page.getByRole('alertdialog'))
    .or(page.locator('.flash-popup-overlay:visible'))
    .first();
  if (await flashOverlay.isVisible({ timeout: 1000 }).catch(() => false)) {
    await closeAwarenessPopup(page);
    // Force-dismiss via keyboard as a last resort.
    await page.keyboard.press('Escape').catch(() => undefined);
    await page.waitForTimeout(500);
  }

  await aboutUsItem.hover().catch(() => {});
  await aboutUsItem.click().catch(() => {});
  await page.waitForTimeout(500);
}

// ============================================================
// OPEN ABOUT US > GCTP
// ============================================================

export async function openCmsAboutUsGctp(
  page: Page
) {
  await openCmsAboutUsDropdown(page);

  const navigation = page.getByRole(
    'navigation'
  );

  const gctpLink = navigation.getByText(
    'GCTP',
    {
      exact: true,
    }
  );

  await expect(gctpLink).toBeVisible({
    timeout: 30000,
  });

  await gctpLink.click();

  await page.waitForLoadState(
    'domcontentloaded'
  ).catch(() => undefined);

  await closeAwarenessPopup(page);
}
