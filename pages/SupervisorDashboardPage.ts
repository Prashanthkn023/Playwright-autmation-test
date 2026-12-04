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

  constructor(page: Page) {
    super(page);
    this.supervisorUrl = process.env.CMS_Supervisor_url || 'https://cms.gctp.in/chennai-supervisorview';
    this.titleText = page.locator('text=Greater Chennai Traffic Police').first();
    this.searchCombobox = page.getByRole('combobox', { name: /search/i }).first();
    this.supervisorNavigationLink = page.getByRole('link', { name: 'Supervisor View' }).first();
    this.tabApprovalList = page.getByRole('tab', { name: 'APPROVAL LIST' });
    this.tabMasterContent = page.getByRole('tab', { name: 'MASTER CONTENT LIST' });
    this.tabComplaintList = page.getByRole('tab', { name: 'COMPLAINT LIST' });
    this.tabFeedbackList = page.getByRole('tab', { name: 'FEEDBACK LIST' });
    this.tabCmsLogs = page.getByRole('tab', { name: 'CMS LOGS' });
  }

  async navigateToSupervisorView() {
    await this.navigate(this.supervisorUrl);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async verifyHeaderAndNavigation() {
    await expect(this.titleText).toBeVisible();
    await expect(this.searchCombobox).toBeVisible();
    await expect(this.supervisorNavigationLink).toBeVisible();
  }

  async verifyTabsAndDefaultTab() {
    await expect(this.tabApprovalList).toBeVisible();
    await expect(this.tabApprovalList).toHaveAttribute('aria-selected', 'true');
    await expect(this.tabMasterContent).toBeVisible();
    await expect(this.tabComplaintList).toBeVisible();
    await expect(this.tabFeedbackList).toBeVisible();
    await expect(this.tabCmsLogs).toBeVisible();
  }

  async clickMasterContentTab() {
    await this.tabMasterContent.click();
    await expect(this.tabMasterContent).toHaveAttribute('aria-selected', 'true');
  }

  async clickComplaintListTab() {
    await this.tabComplaintList.click();
    await expect(this.tabComplaintList).toHaveAttribute('aria-selected', 'true');
  }

  async clickFeedbackListTab() {
    await this.tabFeedbackList.click();
    await expect(this.tabFeedbackList).toHaveAttribute('aria-selected', 'true');
  }

  async clickCmsLogsTab() {
    await this.tabCmsLogs.click();
    await expect(this.tabCmsLogs).toHaveAttribute('aria-selected', 'true');
  }
}
