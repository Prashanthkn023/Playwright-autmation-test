import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';
import { tamilContactUsLabels, tamilContactUsRoute } from './tamilContactUsLabels';

type TableLayoutInfo = {
  tableScrollWidth: number;
  tableClientWidth: number;
  parentScrollWidth: number;
  parentClientWidth: number;
  parentOverflowX: string;
};

export class TamilContactUsPage extends BasePage {
  readonly table: Locator;
  readonly rows: Locator;
  readonly contactLink: Locator;
  readonly homeLink: Locator;
  readonly contactTitle: Locator;
  readonly columnHeaderLocators: Locator[];
  readonly languageSelector: Locator;
  readonly tamilLanguageSelector: Locator;
  readonly tamilOption: Locator;
  readonly images: Locator;
  readonly mapLinks: Locator;
  readonly awarenessPopup: Locator;
  readonly contactForm: Locator;
  readonly formFields: Locator;
  readonly requiredFields: Locator;
  readonly submitButton: Locator;
  readonly submitInput: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByRole('table').first();
    this.rows = this.table.locator('tbody tr');
    this.contactLink = page.getByRole('link', { name: tamilContactUsLabels.navigation });
    this.homeLink = page.getByRole('link', { name: tamilContactUsLabels.home });
    this.contactTitle = this.table.getByText(tamilContactUsLabels.title);
    this.columnHeaderLocators = tamilContactUsLabels.columnHeaders.map(label =>
      this.table.getByText(label, { exact: true })
    );
    this.tamilLanguageSelector = page.getByRole('combobox', {
      name: tamilContactUsLabels.language,
    });
    this.languageSelector = page.getByRole('combobox', { name: 'English' })
      .or(this.tamilLanguageSelector)
      .or(page.locator('#language-select'))
      .first();
    this.tamilOption = page.getByRole('option', { name: tamilContactUsLabels.language });
    this.images = page.getByRole('img').or(page.locator('img'));
    this.mapLinks = page.locator('a[href*="maps"]');
    this.awarenessPopup = page.locator('.flash-popup-overlay');
    this.contactForm = page.getByRole('form').or(page.locator('form')).first();
    this.formFields = this.contactForm.getByRole('textbox')
      .or(this.contactForm.getByRole('combobox'))
      .or(this.contactForm.locator('input:not([type="hidden"]), textarea, select'));
    this.requiredFields = this.contactForm.locator(
      'input[required]:not([type="hidden"]), textarea[required], select[required]'
    );
    this.submitButton = this.contactForm.getByRole('button', { name: /.+/ });
    this.submitInput = this.contactForm.locator('input[type="submit"]');
  }

  async dismissPopup(): Promise<void> {
    try {
      await closeAwarenessPopup(this.page);
    } catch (error) {
      throw new Error("dismissPopup failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async selectTamil(): Promise<void> {
    try {
      await this.dismissPopup();
      if (await this.tamilLanguageSelector.isVisible().catch(() => false)) {
        return;
      }

      await expect(this.languageSelector).toBeVisible();
      await this.languageSelector.click();
      await expect(this.tamilOption).toBeVisible();
      await this.tamilOption.click();
      await expect(this.tamilLanguageSelector).toBeVisible();
    } catch (error) {
      throw new Error("selectTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openInTamil(): Promise<void> {
    try {
      await this.navigate('/');
      await this.selectTamil();
      await expect(this.contactLink).toBeVisible();
      await this.contactLink.click();
      await expect(this.page).toHaveURL(new RegExp(`${tamilContactUsRoute}$`));
    } catch (error) {
      throw new Error("openInTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsHome(cmsUrl: string): Promise<void> {
    try {
      await this.navigate(cmsUrl);
    } catch (error) {
      throw new Error("openCmsHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  getRenderedRow(tamilName: string | null): Locator {
    try {
      return this.rows.filter({ hasText: tamilName || '' });
    } catch (error) {
      throw new Error("getRenderedRow failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  getRowCell(row: Locator, index: number): Locator {
    try {
      return row.getByRole('cell').nth(index);
    } catch (error) {
      throw new Error("getRowCell failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openTamilHome(): Promise<void> {
    try {
      await this.navigate('/chennai-home');
      await this.selectTamil();
      await expect(this.homeLink).toBeVisible();
    } catch (error) {
      throw new Error("openTamilHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async gotoTamilHomeForPopupCheck(): Promise<void> {
    try {
      await this.page.goto('/chennai-home');
    } catch (error) {
      throw new Error("gotoTamilHomeForPopupCheck failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getPhoneLinkCount(): Promise<number> {
    try {
      return await this.getColumnCell(this.rows.first(), 2).getByRole('link').count();
    } catch (error) {
      throw new Error("getPhoneLinkCount failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getEmailLinkCount(): Promise<number> {
    try {
      return await this.getColumnCell(this.rows.first(), 3).getByRole('link').count();
    } catch (error) {
      throw new Error("getEmailLinkCount failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openContactUsFromHome(): Promise<void> {
    try {
      await this.dismissPopup();
      await expect(this.contactLink).toBeVisible();
      await this.contactLink.click();
      await expect(this.page).toHaveURL(new RegExp(`${tamilContactUsRoute}$`));
    } catch (error) {
      throw new Error("openContactUsFromHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openFromTamilHome(): Promise<void> {
    try {
      await this.dismissPopup();
      await expect(this.homeLink).toBeVisible();
      await this.homeLink.click();
      await this.page.waitForURL(/\/chennai-home$/);
      await this.dismissPopup();
      await expect(this.contactLink).toBeVisible();
      await this.contactLink.click();
      await expect(this.page).toHaveURL(new RegExp(`${tamilContactUsRoute}$`));
    } catch (error) {
      throw new Error("openFromTamilHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getFieldLabelText(field: Locator): Promise<string> {
    try {
      const placeholder = await field.getAttribute('placeholder');
      const ariaLabel = await field.getAttribute('aria-label');
      const id = await field.getAttribute('id');
      const associatedLabel = id
        ? this.page.locator(`label[for="${id}"]`)
        : field.locator('xpath=ancestor::label[1]');
      const labelText = await associatedLabel.first().textContent().catch(() => null);
      return [placeholder, ariaLabel, labelText].filter(Boolean).join(' ');
    } catch (error) {
      throw new Error("getFieldLabelText failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTableLayoutInfo(): Promise<TableLayoutInfo> {
    try {
      return await this.table.evaluate((table) => {
        const parent = table.parentElement;
        return {
          tableScrollWidth: table.scrollWidth,
          tableClientWidth: table.clientWidth,
          parentScrollWidth: parent?.scrollWidth ?? 0,
          parentClientWidth: parent?.clientWidth ?? 0,
          parentOverflowX: parent ? window.getComputedStyle(parent).overflowX : '',
        };
      });
    } catch (error) {
      throw new Error("getTableLayoutInfo failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTableDimensions() {
    try {
      return await this.table.evaluate((table) => {
        const parent = table.parentElement;
        const dimensions = (element: Element | null) => ({
          scrollWidth: element?.scrollWidth ?? 0,
          clientWidth: element?.clientWidth ?? 0,
          overflowX: element ? window.getComputedStyle(element).overflowX : '',
        });
        return {
          table: dimensions(table),
          parent: dimensions(parent),
        };
      });
    } catch (error) {
      throw new Error("getTableDimensions failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getFirstRowPhoneCellHtml(): Promise<string> {
    try {
      return await this.getColumnCell(this.rows.first(), 2).evaluate((cell) => cell.innerHTML);
    } catch (error) {
      throw new Error("getFirstRowPhoneCellHtml failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async scrollTableToEnd(): Promise<void> {
    try {
      await this.table.evaluate((table) => {
        const parent = table.parentElement;
        if (parent) parent.scrollLeft = parent.scrollWidth - parent.clientWidth;
      });
    } catch (error) {
      throw new Error("scrollTableToEnd failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async resetTableScroll(): Promise<void> {
    try {
      await this.table.evaluate((table) => {
        if (table.parentElement) table.parentElement.scrollLeft = 0;
      });
    } catch (error) {
      throw new Error("resetTableScroll failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async isLastTableColumnVisible(): Promise<boolean> {
    try {
      return await this.table.evaluate((table) => {
        const firstRow = table.querySelector('tr');
        const lastCell = firstRow?.lastElementChild;
        const parent = table.parentElement;
        if (!lastCell || !parent) return false;
        const cellBounds = lastCell.getBoundingClientRect();
        const parentBounds = parent.getBoundingClientRect();
        return cellBounds.right <= parentBounds.right + 2 && cellBounds.right > parentBounds.left;
      });
    } catch (error) {
      throw new Error("isLastTableColumnVisible failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getTableRowBounds() {
    try {
      const rows = await this.rows.all();
      return await Promise.all(rows.map((row) => row.boundingBox()));
    } catch (error) {
      throw new Error("getTableRowBounds failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickSubmitControl(): Promise<void> {
    try {
      if (await this.submitButton.count()) {
        await this.submitButton.first().click();
        return;
      }
      await this.submitInput.first().click();
    } catch (error) {
      throw new Error("clickSubmitControl failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async getInvalidRequiredFieldCount(): Promise<number> {
    try {
      return await this.contactForm.locator(':invalid').count();
    } catch (error) {
      throw new Error("getInvalidRequiredFieldCount failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  getColumnCell(row: Locator, index: number): Locator {
    return row.getByRole('cell').nth(index);
  }
}
