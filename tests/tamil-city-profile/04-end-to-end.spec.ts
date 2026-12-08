import { test, expect } from '../../fixtures/baseTest';

test.describe('Tamil City Profile End-to-End', () => {
  test('complete Tamil City Profile journey', async ({ cmsTamilCity }) => {
    await cmsTamilCity.openPublishedCityProfile();

    // Verify content
    await expect(cmsTamilCity.cityProfileHeading).toBeVisible();
    await expect(cmsTamilCity.cityDescription).toBeVisible();

    // Interact with "Read More"
    await cmsTamilCity.clickReadMore();
    await expect(cmsTamilCity.mainContent)
      .toContainText('குழந்தைகள் சாலை பாதுகாப்பு மற்றும் போக்குவரத்து பூங்கா');
  });
});
