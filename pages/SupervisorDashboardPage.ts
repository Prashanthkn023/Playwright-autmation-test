import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SupervisorDashboardPage extends BasePage {
  readonly supervisorUrl: string;
  readonly titleText: Locator;
  readonly searchCombobox: Locator;
  readonly supervisorNavigationLink: Locator;
  readonly tabApprovalList: Locator;
  readonly tabMasterContent: Locator;
  readonly tabComplaintList: Locator;
  readonly tabFeedbackList: Locator;
  readonly tabCmsLogs: Locator;
  readonly tabList: Locator;
  readonly approvalTable: Locator;
  readonly activeTable: Locator;
  readonly contactTable: Locator;
  readonly organogramTable: Locator;
  readonly approvalHeading: Locator;
  readonly contactUsHeading: Locator;
  readonly organogramHeading: Locator;
  readonly noDataMessage: Locator;
  readonly masterContentHeading: Locator;
  readonly complaintsHeading: Locator;
  readonly feedbackRating: Locator;
  readonly cmsLogsHeading: Locator;
  readonly paginationText: Locator;
  readonly previousPageButton: Locator;
  readonly nextPageButton: Locator;
  readonly rowsPerPageControl: Locator;
  readonly approveButton: Locator;
  readonly rejectButton: Locator;
  readonly approvalActionHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.supervisorUrl = process.env.CMS_Supervisor_url || 'https://cms.gctp.in/chennai-supervisorview';
    this.titleText = page.getByText('Greater Chennai Traffic Police').first();
    this.searchCombobox = page.getByRole('combobox', { name: /search/i }).first();
    this.supervisorNavigationLink = page.getByRole('link', { name: 'Supervisor View' }).first();
    this.tabApprovalList = page.getByRole('tab', { name: 'APPROVAL LIST' });
    this.tabMasterContent = page.getByRole('tab', { name: 'MASTER CONTENT LIST' });
    this.tabComplaintList = page.getByRole('tab', { name: 'COMPLAINT LIST' });
    this.tabFeedbackList = page.getByRole('tab', { name: 'FEEDBACK LIST' });
    this.tabCmsLogs = page.getByRole('tab', { name: 'CMS LOGS' });
    this.tabList = page.getByRole('tablist').first();
    this.approvalTable = page.getByRole('table').first();
    this.activeTable = page.getByRole('table').first();
    this.contactTable = page.getByRole('table').nth(1);
    this.organogramTable = page.getByRole('table').last();
    this.approvalHeading = page.getByText('APPROVAL LIST').first();
    this.contactUsHeading = page.getByText('DETAILED CONTACTUS DATA').first();
    this.organogramHeading = page.getByText('ORGANOGRAM DATA').first();
    this.noDataMessage = page.getByText('No data found to Approve');
    this.masterContentHeading = page.getByText('MASTER CONTENT LIST').first();
    this.complaintsHeading = page.getByText('COMPLAINTS LIST').first();
    this.feedbackRating = page.getByText('AVERAGE RATING').first();
    this.cmsLogsHeading = page.getByText('CMS LOGS').first();
    this.paginationText = page.getByText(/\d+–\d+ of \d+/).first();
    this.previousPageButton = page.getByRole('button', { name: /previous page/i }).first();
    this.nextPageButton = page.getByRole('button', { name: /next page/i }).first();
    this.rowsPerPageControl = page.getByText('10')
      .or(page.getByRole('combobox').filter({ hasText: '10' }))
      .first();
    this.approveButton = this.approvalTable.getByRole('button', { name: /approve/i }).first();
    this.rejectButton = this.approvalTable.getByRole('button', { name: /reject/i }).first();
    this.approvalActionHeader = this.approvalTable.getByRole('columnheader').filter({ hasText: /^Action$/ });
  }

  async navigateToSupervisorView() {
    try {
      await this.navigate(this.supervisorUrl);
      await this.page.waitForLoadState('domcontentloaded');
    } catch (error) {
      throw new Error("navigateToSupervisorView failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyHeaderAndNavigation() {
    try {
      await expect(this.titleText).toBeVisible();
      await expect(this.searchCombobox).toBeVisible();
      await expect(this.supervisorNavigationLink).toBeVisible();
    } catch (error) {
      throw new Error("verifyHeaderAndNavigation failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyTabsAndDefaultTab() {
    try {
      await expect(this.tabApprovalList).toBeVisible();
      await expect(this.tabApprovalList).toHaveAttribute('aria-selected', 'true');
      await expect(this.tabMasterContent).toBeVisible();
      await expect(this.tabComplaintList).toBeVisible();
      await expect(this.tabFeedbackList).toBeVisible();
      await expect(this.tabCmsLogs).toBeVisible();
    } catch (error) {
      throw new Error("verifyTabsAndDefaultTab failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickMasterContentTab() {
    try {
      await this.tabMasterContent.click();
      await expect(this.tabMasterContent).toHaveAttribute('aria-selected', 'true');
    } catch (error) {
      throw new Error("clickMasterContentTab failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickComplaintListTab() {
    try {
      await this.tabComplaintList.click();
      await expect(this.tabComplaintList).toHaveAttribute('aria-selected', 'true');
    } catch (error) {
      throw new Error("clickComplaintListTab failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickFeedbackListTab() {
    try {
      await this.tabFeedbackList.click();
      await expect(this.tabFeedbackList).toHaveAttribute('aria-selected', 'true');
    } catch (error) {
      throw new Error("clickFeedbackListTab failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickCmsLogsTab() {
    try {
      await this.tabCmsLogs.click();
      await expect(this.tabCmsLogs).toHaveAttribute('aria-selected', 'true');
    } catch (error) {
      throw new Error("clickCmsLogsTab failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async expectColumnHeaderVisible(table: Locator, name: string | RegExp) {
    try {
      await expect(table.getByRole('columnheader').filter({ hasText: name })).toBeVisible();
    } catch (error) {
      throw new Error("expectColumnHeaderVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getMasterContentCellTexts(): Promise<string[]> {
    try {
      return await this.activeTable.getByRole('cell')
        .or(this.activeTable.getByRole('columnheader'))
        .allTextContents();
    } catch (error) {
      throw new Error("getMasterContentCellTexts failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getActiveTableCellCount(): Promise<number> {
    try {
      return await this.activeTable.getByRole('cell').count();
    } catch (error) {
      throw new Error("getActiveTableCellCount failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async hasOrganogramTableOrEmptyState(): Promise<boolean> {
    try {
      const hasColumnHeader = await this.organogramTable
        .getByRole('columnheader')
        .first()
        .isVisible()
        .catch(() => false);
      const hasEmptyState = await this.noDataMessage.isVisible().catch(() => false);
      return hasColumnHeader || hasEmptyState;
    } catch (error) {
      throw new Error("hasOrganogramTableOrEmptyState failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
