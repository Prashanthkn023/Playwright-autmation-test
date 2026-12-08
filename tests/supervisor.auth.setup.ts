import { test as setup, expect } from '@playwright/test';
import { SupervisorDashboardPage } from '../pages/SupervisorDashboardPage';
import { SupervisorLoginPage } from '../pages/SupervisorLoginPage';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';
import fs from 'fs';
import path from 'path';

setup.use({ trace: 'off', video: 'off', screenshot: 'off' });

const supervisorUrl = process.env.CMS_Supervisor_url || 'https://cms.gctp.in/chennai-supervisorview';
const finalAuthFile = 'playwright/.auth/supervisor-state.json';
const tempAuthFile = 'playwright/.auth/temp-supervisor-state.json';

setup('authenticate supervisor session', async ({ page, browser }) => {
  setup.setTimeout(180000);
  console.log('\n============================================================');
  console.log('CENTRALIZED SUPERVISOR AUTHENTICATION SETUP');
  console.log('============================================================');

  const authDir = path.dirname(finalAuthFile);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const username = process.env.CMS_Supervisor_username || '';
  const password = process.env.CMS_Supervisor_password || '';

  if (!username || !password || username === 'YOUR_CMS_USERNAME' || password === 'YOUR_CMS_PASSWORD') {
    throw new Error(
      'Supervisor credentials are not configured in environment variables. ' +
      'Set CMS_Supervisor_username and CMS_Supervisor_password before running supervisor authenticated tests.'
    );
  }

  // Check if existing auth state file is already valid
  if (fs.existsSync(finalAuthFile)) {
    try {
      console.log('Checking existing supervisor authentication state file...');
      const existingContext = await browser.newContext({ storageState: finalAuthFile });
      const existingPage = await existingContext.newPage();
      await existingPage.goto(supervisorUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      });
      const existingDashboard = new SupervisorDashboardPage(existingPage);
      const existingLoginPage = new SupervisorLoginPage(existingPage);
      const approvalListVisible = await existingDashboard.approvalHeading.isVisible().catch(() => false);
      const isLoginVisible = await existingLoginPage.passwordInput.isVisible().catch(() => false);
      const isValid = approvalListVisible && !isLoginVisible;
      await existingContext.close();

      if (isValid) {
        console.log('Existing supervisor session is valid. Skipping re-login.');
        console.log('============================================================\n');
        return;
      }
    } catch {
      console.log('Existing supervisor session check failed. Proceeding with fresh login.');
    }
  }

  console.log(`Navigating to supervisor view at: ${supervisorUrl}`);
  const loginPage = new SupervisorLoginPage(page);
  const dashboardPage = new SupervisorDashboardPage(page);
  await loginPage.navigateToSupervisorLogin();

  // Check if session is already active in current context
  const approvalListVisible = await dashboardPage.approvalHeading.isVisible().catch(() => false);

  if (approvalListVisible) {
    console.log('Supervisor dashboard is already visible. Skipping login form submission.');
  } else {
    console.log('Login form required. Entering supervisor credentials...');
    await loginPage.waitForLoginPage();
    await loginPage.login(username, password);

    // Wait for successful login & redirection/element presence
    await expect(page).toHaveURL(/chennai-supervisorview/, { timeout: 30000 });
    await expect(dashboardPage.approvalHeading).toBeVisible({ timeout: 30000 });
  }

  await closeAwarenessPopup(page);

  // Save storage state to a temporary file first
  await page.context().storageState({ path: tempAuthFile });
  console.log(`Supervisor authentication state saved temporarily to: ${tempAuthFile}`);

  // Verify saved session in a fresh context
  console.log('\nVerifying saved supervisor session in a fresh browser context...');
  const freshContext = await browser.newContext({
    storageState: tempAuthFile,
  });
  const freshPage = await freshContext.newPage();

  try {
    await freshPage.goto(supervisorUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 120000
    });

    const freshLoginPage = new SupervisorLoginPage(freshPage);
    const freshDashboardPage = new SupervisorDashboardPage(freshPage);
    const isLoginVisible = await freshLoginPage.passwordInput.isVisible().catch(() => false);
    if (isLoginVisible) {
      throw new Error('Verification FAILED: Login form is still visible in fresh supervisor context.');
    }

    await expect(freshDashboardPage.approvalHeading).toBeVisible({ timeout: 30000 });
    console.log('PASS: Centralized supervisor authentication verified successfully.');

    if (fs.existsSync(tempAuthFile)) {
      fs.renameSync(tempAuthFile, finalAuthFile);
      console.log(`Final supervisor authentication state moved to: ${finalAuthFile}`);
    }
  } catch (error) {
    console.error('Supervisor verification FAILED:', (error as Error).message);
    if (fs.existsSync(tempAuthFile)) {
      fs.unlinkSync(tempAuthFile);
    }
    throw error;
  } finally {
    await freshContext.close();
  }

  console.log('============================================================\n');
});
