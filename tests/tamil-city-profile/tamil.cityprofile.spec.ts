import { test, expect } from '../../fixtures/baseTest';

test('verify Tamil City Profile content', async ({ cmsTamilCity }) => {
  await cmsTamilCity.openPublishedCityProfile();

  await expect(cmsTamilCity.cityProfileLink).toBeVisible();
  await expect(cmsTamilCity.cityProfileHeading).toBeVisible();
  await expect(cmsTamilCity.cityDescription).toBeVisible();
  await expect(cmsTamilCity.topAttractionsHeading).toBeVisible();
  await expect(cmsTamilCity.attractionImages).toHaveCount(3);

  await expect(cmsTamilCity.attractionImages.nth(0)).toBeVisible();
  await cmsTamilCity.clickReadMore();
  await expect(cmsTamilCity.firstAttractionDescription).toBeVisible();

  await expect(cmsTamilCity.attractionImages.nth(1)).toBeVisible();
  await expect(cmsTamilCity.policeMemorialTitle).toBeVisible();
  await cmsTamilCity.clickReadMore();
  await expect(cmsTamilCity.policeMemorialDescription).toBeVisible();

  await expect(cmsTamilCity.attractionImages.nth(2)).toBeVisible();
  await expect(cmsTamilCity.museumTitle).toBeVisible();
  await cmsTamilCity.clickReadMore();
  await expect(cmsTamilCity.museumDescription).toBeVisible();
  await expect(cmsTamilCity.readLessText).toBeVisible();

  await expect(cmsTamilCity.natureImage).toBeVisible();
  await expect(cmsTamilCity.englishPoliceName).toBeVisible();
  await expect(cmsTamilCity.tamilPoliceName).toBeVisible();
});
