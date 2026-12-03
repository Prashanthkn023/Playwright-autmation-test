import { test, expect, Page, Locator } from '@playwright/test';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';

async function clickAndWaitForNavigation(page: Page, link: Locator, expectedHref: string | null, label: string) {
  console.log(`ACTUAL_${label}_HREF:`, expectedHref);

  const navigationPromise = page.waitForEvent('popup', { timeout: 15000 }).catch(() => null);
  await link.click({ force: true });
  const popup = await navigationPromise;

  if (popup) {
    await popup.waitForLoadState('domcontentloaded', { timeout: 30000 });
    console.log(`ACTUAL_${label}_URL:`, popup.url());
    expect(popup.url()).toBe(expectedHref);
    await popup.close();
  } else {
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    console.log(`ACTUAL_${label}_URL (same tab):`, page.url());
    expect(page.url()).toBe(expectedHref);
    await page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await closeAwarenessPopup(page);
  }
}

test('GCTP external links navigation test', async ({ page }) => {
  await page.goto('https://gctp.in/');
  await page.goto('https://gctp.in/chennai-home');

  await closeAwarenessPopup(page);

  // Locate and interact with the Vehicle Challan dropdown/menu
  const vehicleChallanBtn = page.getByRole('button', { name: 'Vehicle Challan' });
  await expect(vehicleChallanBtn).toBeVisible();
  await vehicleChallanBtn.hover();

  // 1. eChallan Popup Verification
  const eChallanLink = page.getByRole('link', { name: 'eChallan' });
  await expect(eChallanLink).toBeVisible();
  const eChallanHref = await eChallanLink.getAttribute('href');

  await clickAndWaitForNavigation(page, eChallanLink, eChallanHref, 'ECHALLAN');

  // Re-open/hover menu for Parivahan
  await vehicleChallanBtn.hover();

  // 2. Parivahan Popup Verification
  const parivahanLink = page.getByRole('link', { name: 'Parivahan', exact: true });
  await expect(parivahanLink).toBeVisible();
  const parivahanHref = await parivahanLink.getAttribute('href');

  await clickAndWaitForNavigation(page, parivahanLink, parivahanHref, 'PARIVAHAN');

  // Re-open/hover menu for Tamil Nadu Police
  await vehicleChallanBtn.hover();

  // 3. Tamil Nadu Police Popup/Navigation Verification
  const tnPoliceLink = page.getByRole('link', { name: 'Tamil Nadu Police' });
  await expect(tnPoliceLink).toBeVisible();
  const tnPoliceHref = await tnPoliceLink.getAttribute('href');

  await clickAndWaitForNavigation(page, tnPoliceLink, tnPoliceHref, 'TN_POLICE');
});
