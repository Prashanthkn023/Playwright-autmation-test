import { expect, test } from '@playwright/test';
import { SupervisorDashboardPage } from '../pages/SupervisorDashboardPage';
import { SupervisorLoginPage } from '../pages/SupervisorLoginPage';

test('CMS Supervisor login', async ({ page }) => {
  const username = process.env.CMS_Supervisor_username;
  const password = process.env.CMS_Supervisor_password;

  if (!username || !password) {
    throw new Error(
      'CMS supervisor credentials are missing. Set CMS_Supervisor_username and CMS_Supervisor_password.',
    );
  }

  const loginPage = new SupervisorLoginPage(page);
  await loginPage.navigateToSupervisorLogin();
  await expect(page).toHaveTitle('CMS Website');

  await loginPage.waitForLoginPage();
  await loginPage.login(username, password);

  await expect(loginPage.emailInput).toBeHidden({ timeout: 30000 });
  await expect(page).toHaveURL(/chennai-supervisorview/);
  const dashboardPage = new SupervisorDashboardPage(page);
  await expect(dashboardPage.approvalHeading).toBeVisible();
});
