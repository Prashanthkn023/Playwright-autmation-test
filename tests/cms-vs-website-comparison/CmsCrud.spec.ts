import { expect, test } from '@playwright/test';
import { CmsContentCrudPage } from '../../pages/CmsContentCrudPage';

test('Crud operation of cms @manual', async ({ page }) => {
  test.setTimeout(120000);
  const cmsContent = new CmsContentCrudPage(page);
  const suffix = Date.now();
  const title = `test ${suffix}`;
  const updatedTitle = `Test ${suffix}`;

  try {
    await cmsContent.openHomeContentList();
    await cmsContent.createTrafficUpdate(title, `Test content ${suffix}`);
    await cmsContent.updateTitle(title, updatedTitle);
    await cmsContent.printContentRow(updatedTitle);

    await cmsContent.openDeleteConfirmation(updatedTitle);
    await cmsContent.closeDeleteConfirmation();
    await cmsContent.openDeleteConfirmation(updatedTitle);
    await cmsContent.cancelDelete();
    await expect(cmsContent.getContentRow(updatedTitle)).toBeVisible();

    await cmsContent.openDeleteConfirmation(updatedTitle);
    await cmsContent.confirmDelete(updatedTitle);
  } catch (error) {
    throw new Error(`CMS CRUD operation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
});
