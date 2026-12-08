import { test, expect } from '../../fixtures/baseTest';

test.describe('Tamil City Profile Content Validation', () => {
  test('verify Tamil City Profile page heading, description and content sections', async ({ cmsTamilCity }) => {
    await cmsTamilCity.openPublishedCityProfile();

    await expect(cmsTamilCity.cityProfileHeading).toBeVisible();
    await expect(cmsTamilCity.cityDescription).toBeVisible();
    await expect(cmsTamilCity.topAttractionsHeading).toBeVisible();

    // Check for some expected content
    await expect(cmsTamilCity.cityDescription).toBeVisible();
  });
});
