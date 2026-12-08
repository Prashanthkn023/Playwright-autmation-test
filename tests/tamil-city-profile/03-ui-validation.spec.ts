import { test, expect } from '../../fixtures/baseTest';

test.describe('Tamil City Profile UI Validation', () => {
  test('verify Tamil City Profile UI visibility, image loading and responsive elements', async ({ cmsTamilCity }) => {
    await cmsTamilCity.openPublishedCityProfile();

    await expect(cmsTamilCity.cityProfileImage).toBeVisible();
    await expect(cmsTamilCity.attractionImages.first()).toBeVisible();
  });
});
