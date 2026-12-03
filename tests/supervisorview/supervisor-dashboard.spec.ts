import { test, expect } from '@playwright/test';
import { SupervisorDashboardPage } from '../../pages/SupervisorDashboardPage';

test.describe('Chennai Supervisor View – Read-Only Functional Tests (18 Test Cases)', () => {
  let dashboardPage: SupervisorDashboardPage;
  const observed401s: string[] = [];
  const observedErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    dashboardPage = new SupervisorDashboardPage(page);

    // Register passive listeners before navigation to capture activity
    page.on('response', (response) => {
      if (response.status() === 401) {
        observed401s.push(response.url());
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        observedErrors.push(msg.text());
      }
    });

    await dashboardPage.navigateToSupervisorView();
  });

  test('SUP-DASH-001: Supervisor View header and navigation render', async ({ page }) => {
    await dashboardPage.verifyHeaderAndNavigation();
    const tabList = page.getByRole('tablist').first();
    await expect(tabList).toBeVisible();
    await expect(dashboardPage.tabApprovalList).toBeVisible();
    await expect(dashboardPage.tabMasterContent).toBeVisible();
    await expect(dashboardPage.tabComplaintList).toBeVisible();
    await expect(dashboardPage.tabFeedbackList).toBeVisible();
    await expect(dashboardPage.tabCmsLogs).toBeVisible();
  });

  test('SUP-DASH-002: Tab strip and default selected tab', async ({ page }) => {
    await dashboardPage.verifyTabsAndDefaultTab();
    // Validate all five tabs and default selection
    await expect(dashboardPage.tabApprovalList).toHaveAttribute('aria-selected', 'true');
    await expect(dashboardPage.tabMasterContent).toHaveAttribute('aria-selected', 'false');
    await expect(dashboardPage.tabComplaintList).toHaveAttribute('aria-selected', 'false');
    await expect(dashboardPage.tabFeedbackList).toHaveAttribute('aria-selected', 'false');
    await expect(dashboardPage.tabCmsLogs).toHaveAttribute('aria-selected', 'false');
  });

  test('SUP-RWD-001: Layout at narrow and tablet widths', async ({ page }) => {
    // Mobile View
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(dashboardPage.tabApprovalList).toBeVisible();
    await expect(dashboardPage.titleText).toBeVisible();

    // Tablet View
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(dashboardPage.tabApprovalList).toBeVisible();
    await expect(dashboardPage.titleText).toBeVisible();

    // Restore Desktop View
    await page.setViewportSize({ width: 1366, height: 768 });
  });

  test('SUP-APP-001: Main approval table columns and rows', async ({ page }) => {
    const approvalTable = page.locator('table').first();
    await expect(approvalTable).toBeVisible();
    await expect(page.locator('text=APPROVAL LIST').first()).toBeVisible();
    // Validate required headers
    await expect(approvalTable.locator('th').filter({ hasText: /^S\.No\.$/ })).toBeVisible();
    await expect(approvalTable.locator('th').filter({ hasText: /^Title$/ })).toBeVisible();
    await expect(approvalTable.locator('th').filter({ hasText: /^Action$/ })).toBeVisible();
  });

  test('SUP-APP-002: Detailed Contact Us table', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    const contactTable = page.locator('table').nth(1);
    await expect(contactTable).toBeVisible();
    await expect(page.locator('text=DETAILED CONTACTUS DATA').first()).toBeVisible();
    await expect(contactTable.locator('th').filter({ hasText: 'Officer Name' })).toBeVisible();
  });

  test('SUP-APP-003: Organogram table, including the empty state that was seen', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const organogramSection = page.locator('text=ORGANOGRAM DATA').first();
    await expect(organogramSection).toBeVisible();

    // Validate actual table or empty message
    const table = page.locator('table').last();
    const noDataMessage = page.locator('text=No data found to Approve');
    const hasTableTh = await table.locator('th').first().isVisible().catch(() => false);
    const hasNoData = await noDataMessage.isVisible().catch(() => false);
    expect(hasTableTh || hasNoData).toBeTruthy();
  });

  test('SUP-MST-001: Open the Master Content tab and read the grid', async ({ page }) => {
    await dashboardPage.clickMasterContentTab();
    await expect(page.locator('text=MASTER CONTENT LIST').first()).toBeVisible();
    await expect(page.locator('table').first()).toBeVisible();
    await expect(page.locator('text=/\\d+–\\d+ of \\d+/').first()).toBeVisible();
  });

  test('SUP-MST-002: Master Content column headers', async ({ page }) => {
    await dashboardPage.clickMasterContentTab();
    const table = page.locator('table').first();
    await expect(table.locator('th').filter({ hasText: /^Title$/ })).toBeVisible();
    await expect(table.locator('th').filter({ hasText: /^Tamil Title$/ })).toBeVisible();
  });

  test('SUP-CMP-001: Open the Complaint tab and read the grid', async ({ page }) => {
    await dashboardPage.clickComplaintListTab();
    await expect(page.locator('text=COMPLAINTS LIST').first()).toBeVisible();
    await expect(page.locator('table').first()).toBeVisible();
    await expect(page.locator('text=/\\d+–\\d+ of \\d+/').first()).toBeVisible();
  });

  test('SUP-CMP-002: Complaint column headers and row content', async ({ page }) => {
    await dashboardPage.clickComplaintListTab();
    const table = page.locator('table').first();
    await expect(table.locator('th').filter({ hasText: 'Complaint Provided By' })).toBeVisible();
    await expect(table.locator('th').filter({ hasText: 'Category' })).toBeVisible();
  });

  test('SUP-FDB-001: Open the Feedback tab and read the average rating', async ({ page }) => {
    await dashboardPage.clickFeedbackListTab();
    const ratingText = page.locator('text=AVERAGE RATING').first();
    await expect(ratingText).toBeVisible();
    await expect(ratingText).toContainText(/\d+(\.\d+)?\/\s*5/);
  });

  test('SUP-FDB-002: Feedback columns and pagination indicator', async ({ page }) => {
    await dashboardPage.clickFeedbackListTab();
    const table = page.locator('table').first();
    await expect(table.locator('th').filter({ hasText: 'Feedback Message' })).toBeVisible();
    await expect(page.locator('text=/\\d+–\\d+ of \\d+/').first()).toBeVisible();
  });

  test('SUP-LOG-001: Open the CMS Logs tab and read the grid', async ({ page }) => {
    await dashboardPage.clickCmsLogsTab();
    await expect(page.locator('text=CMS LOGS').first()).toBeVisible();
    await expect(page.locator('table').first()).toBeVisible();
    await expect(page.locator('text=/\\d+–\\d+ of \\d+/').first()).toBeVisible();
  });

  test('SUP-LOG-002: CMS Logs column headers', async ({ page }) => {
    await dashboardPage.clickCmsLogsTab();
    const table = page.locator('table').first();
    await expect(table.locator('th').filter({ hasText: /^Title$/ })).toBeVisible();
    await expect(table.locator('th').filter({ hasText: /^Action$/ })).toBeVisible();
  });

  test('SUP-NEG-002: Previous control on the first page', async ({ page }) => {
    const prevButton = page.getByRole('button', { name: /previous page/i }).first();
    await expect(prevButton).toBeVisible();
    await expect(prevButton).toBeDisabled();
  });

  test('SUP-NEG-004: Console 401 while the page is in use', async ({ page }) => {
    // Verify functionality continues
    await expect(page.locator('text=APPROVAL LIST').first()).toBeVisible();

    if (observed401s.length > 0) {
      console.log(`Observed ${observed401s.length} HTTP 401 response(s) during usage.`);
    }
    if (observedErrors.length > 0) {
      console.log(`Observed ${observedErrors.length} console error(s).`);
    }
  });

  test('SUP-ACC-001: Tab roles in the accessibility tree', async ({ page }) => {
    const tabList = page.getByRole('tablist').first();
    await expect(tabList).toBeVisible();
    await expect(dashboardPage.tabApprovalList).toHaveAttribute('role', 'tab');
  });

  test('SUP-UI-001: English text in the grids', async ({ page }) => {
    await dashboardPage.clickMasterContentTab();
    const tableLocator = page.locator('table').first();
    await expect(tableLocator).toBeVisible();

    const cellLocators = tableLocator.locator('td, th');
    const cellCount = await cellLocators.count();
    expect(cellCount).toBeGreaterThan(0);

    let foundEnglish = false;
    const englishRegex = /[A-Za-z]+/;

    for (let i = 0; i < cellCount; i++) {
      const text = (await cellLocators.nth(i).textContent()) || '';
      if (englishRegex.test(text)) {
        foundEnglish = true;
        break;
      }
    }

    expect(foundEnglish, 'No English text found in Master Content cells').toBeTruthy();
  });
});
