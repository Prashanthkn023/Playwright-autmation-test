import { test, expect } from '@playwright/test';
import { TamilContactUsPage } from '../../pages/TamilContactUsPage';

test('Stage 2: Final Evidence Review', async ({ page }) => {
  const contactPage = new TamilContactUsPage(page);
  await contactPage.openInTamil();

  // 1. DEF-03: Responsive Table/Container Dimensions
  const table = contactPage.table;
  const tableInfo = await contactPage.getTableDimensions();
  console.log('DEF-03_TABLE_DIMENSIONS:', JSON.stringify(tableInfo));

  console.log('DEF-03_PARENT_DIMENSIONS:', JSON.stringify(tableInfo.parent));

  // 2. DEF-01: Actionable Link Requirements Verification
  // Check the DOM structure for phone/email to verify implementation
  const cell0 = await contactPage.getFirstRowPhoneCellHtml();
  console.log('DEF-01_CELL_CONTENT:', cell0);

  // 3. DEF-02: Popup Dismissal & Navigation
  await contactPage.openTamilHome();
  await expect(contactPage.contactLink).toBeVisible();
  await contactPage.openContactUsFromHome();
  console.log('DEF-02_NAV_SUCCESS: true');
});
