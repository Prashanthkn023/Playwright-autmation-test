import { test } from '@playwright/test';
import { VehicleChallanPage } from '../pages/VehicleChallanPage';

test('GCTP external links navigation test', async ({ page }) => {
  const vehicleChallanPage = new VehicleChallanPage(page);
  await vehicleChallanPage.openHomePage();

  await vehicleChallanPage.verifyExternalLinkNavigation('eChallan');
  await vehicleChallanPage.verifyExternalLinkNavigation('Parivahan');
  await vehicleChallanPage.verifyExternalLinkNavigation('Tamil Nadu Police');
});
