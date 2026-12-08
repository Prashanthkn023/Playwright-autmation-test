import { test, expect } from '@playwright/test';
import { hasCmsSession, isLoginFormVisible } from '../../utils/cmsLogin';
import { CmsAboutUsPage } from '../../pages/CmsAboutUsPage';

const cmsurl = process.env.CMS_BASE_URL || 'https://cms.gctp.in/';
const baseurl = 'https://gctp.in/chennai-home';

type AboutUsContent = {
  label: string;
  value: string;
};

const normalizeContent = (value: string | null) =>
  (value || '').replace(/\s+/g, ' ').trim();

const getContentDifferences = (
  expected: AboutUsContent[],
  actual: AboutUsContent[]
) => {
  const differences: string[] = [];

  for (let index = 0; index < Math.max(expected.length, actual.length); index++) {
    const expectedItem = expected[index];
    const actualItem = actual[index];

    if (!expectedItem || !actualItem) {
      differences.push(
        `Row ${index + 1} order/content: CMS=${JSON.stringify(expectedItem ?? null)}; GCTP=${JSON.stringify(actualItem ?? null)}`
      );
      continue;
    }

    if (expectedItem.label !== actualItem.label) {
      differences.push(
        `Row ${index + 1} order: CMS="${expectedItem.label}"; GCTP="${actualItem.label}"`
      );
    }

    if (expectedItem.value !== actualItem.value) {
      differences.push(
        `${expectedItem.label}: CMS="${expectedItem.value}"; GCTP="${actualItem.value}"`
      );
    }
  }

  return differences.length > 0
    ? differences.join('\n')
    : 'No content differences found.';
};

// CMS login polls for up to 45s per attempt, so the shared 60s timeout is
// too short once the suite load slows the server down.
test.setTimeout(300000);

test('verify CMS About Us content with published website', async ({ page }) => {
  const aboutUsPage = new CmsAboutUsPage(page);

  // =====================================================
  // CMS CONTENT → EXPECTED
  // =====================================================

  await aboutUsPage.openCmsHome(cmsurl);
  const targetUrl = new URL(cmsurl);

  // Verify stored session is valid
  const isValidSession = (await hasCmsSession(page, targetUrl.hostname)) && !(await isLoginFormVisible(page));
  if (!isValidSession) {
    throw new Error(`Authentication Error: Stored CMS session is invalid or expired for ${cmsurl}.`);
  }

  await aboutUsPage.openCmsGctp();

  const expectedImageLoadFailures: string[] = [];
  expectedImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());

  const expectedGctpHeading = await aboutUsPage.gctpHeading.textContent();
  const expectedGctpDescription = await aboutUsPage.gctpDescription.textContent();

  // Updates
  await expect(aboutUsPage.updatesHeading).toBeVisible();

  const expectedUpdate1Title = await aboutUsPage.updateTitle1.textContent();
  await aboutUsPage.expandNextUpdate();
  const expectedUpdate1Description = await aboutUsPage.updateDescription.textContent();

  const expectedUpdate2Title = await aboutUsPage.updateTitle2.textContent();
  await aboutUsPage.expandNextUpdate();
  const expectedUpdate2Description = await aboutUsPage.updateDescription2.textContent();

  const expectedUpdate3Title = await aboutUsPage.updateTitle3.textContent();
  await aboutUsPage.expandNextUpdate();
  const expectedUpdate3Description = await aboutUsPage.updateDescription3.textContent();

  // Message from Police Commissioner
  await aboutUsPage.openCmsCommissioner();

  expectedImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());
  const expectedCommissionerHeading = await aboutUsPage.commissionerHeading.textContent();
  const expectedCommissionerMessage = await aboutUsPage.commissionerMessage.textContent();

  // Message from Additional COP
  await aboutUsPage.openCmsAdditionalCommissioner();

  expectedImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());
  const expectedAdditionalHeading = await aboutUsPage.additionalCommissionerHeading.textContent();
  const expectedAdditionalMessage = await aboutUsPage.additionalCommissionerMessage.textContent();

  // Organogram
  await aboutUsPage.openCmsOrganogram();

  expectedImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());
  const expectedOrganogram = await aboutUsPage.getOrganogramText();


  // =====================================================
  // PUBLISHED WEBSITE → ACTUAL
  // =====================================================

  await aboutUsPage.openPublicGctp(baseurl);

  const actualImageLoadFailures: string[] = [];
  actualImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());

  // GCTP heading only
  // This avoids the footer/host content
  const actualGctpHeading = await aboutUsPage.gctpHeading.textContent();
  const actualGctpDescription = await aboutUsPage.gctpDescription.textContent();

  // Updates
  await expect(aboutUsPage.updatesHeading).toBeVisible();
  const actualUpdate1Title = await aboutUsPage.updateTitle1.textContent();
  await aboutUsPage.expandNextUpdate();
  const actualUpdate1Description = await aboutUsPage.updateDescription.textContent();
  const actualUpdate2Title = await aboutUsPage.updateTitle2.textContent();
  await aboutUsPage.expandNextUpdate();
  const actualUpdate2Description = await aboutUsPage.updateDescription2.textContent();
  const actualUpdate3Title = await aboutUsPage.updateTitle3.textContent();
  await aboutUsPage.expandNextUpdate();
  const actualUpdate3Description = await aboutUsPage.updateDescription3.textContent();

  // Message from Police Commissioner
  await aboutUsPage.openPublicCommissioner();
  actualImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());
  const actualCommissionerHeading = await aboutUsPage.commissionerHeading.textContent();
  const actualCommissionerMessage = await aboutUsPage.commissionerMessage.textContent();

  // Message from Additional COP
  await aboutUsPage.openPublicAdditionalCommissioner();
  actualImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());
  const actualAdditionalHeading = await aboutUsPage.additionalCommissionerHeading.textContent();
  const actualAdditionalMessage = await aboutUsPage.additionalCommissionerMessage.textContent();

  // Organogram
  await aboutUsPage.openPublicOrganogram();
  actualImageLoadFailures.push(...await aboutUsPage.getVisibleImageLoadFailures());
  const actualOrganogram = await aboutUsPage.getOrganogramText();


  const expectedContent: AboutUsContent[] = [
    { label: 'GCTP heading', value: normalizeContent(expectedGctpHeading) },
    { label: 'GCTP description', value: normalizeContent(expectedGctpDescription) },
    { label: 'Update 1 title', value: normalizeContent(expectedUpdate1Title) },
    { label: 'Update 1 description', value: normalizeContent(expectedUpdate1Description) },
    { label: 'Update 2 title', value: normalizeContent(expectedUpdate2Title) },
    { label: 'Update 2 description', value: normalizeContent(expectedUpdate2Description) },
    { label: 'Update 3 title', value: normalizeContent(expectedUpdate3Title) },
    { label: 'Update 3 description', value: normalizeContent(expectedUpdate3Description) },
    { label: 'Police Commissioner heading', value: normalizeContent(expectedCommissionerHeading) },
    { label: 'Police Commissioner message', value: normalizeContent(expectedCommissionerMessage) },
    { label: 'Additional COP heading', value: normalizeContent(expectedAdditionalHeading) },
    { label: 'Additional COP message', value: normalizeContent(expectedAdditionalMessage) },
    { label: 'Organogram', value: normalizeContent(expectedOrganogram) },
  ];

  const actualContent: AboutUsContent[] = [
    { label: 'GCTP heading', value: normalizeContent(actualGctpHeading) },
    { label: 'GCTP description', value: normalizeContent(actualGctpDescription) },
    { label: 'Update 1 title', value: normalizeContent(actualUpdate1Title) },
    { label: 'Update 1 description', value: normalizeContent(actualUpdate1Description) },
    { label: 'Update 2 title', value: normalizeContent(actualUpdate2Title) },
    { label: 'Update 2 description', value: normalizeContent(actualUpdate2Description) },
    { label: 'Update 3 title', value: normalizeContent(actualUpdate3Title) },
    { label: 'Update 3 description', value: normalizeContent(actualUpdate3Description) },
    { label: 'Police Commissioner heading', value: normalizeContent(actualCommissionerHeading) },
    { label: 'Police Commissioner message', value: normalizeContent(actualCommissionerMessage) },
    { label: 'Additional COP heading', value: normalizeContent(actualAdditionalHeading) },
    { label: 'Additional COP message', value: normalizeContent(actualAdditionalMessage) },
    { label: 'Organogram', value: normalizeContent(actualOrganogram) },
  ];

  const comparisonDifferences = getContentDifferences(
    expectedContent,
    actualContent
  );

  const imageLoadDifferences = [
    ...expectedImageLoadFailures.map((image) => `CMS image did not load: ${image}`),
    ...actualImageLoadFailures.map((image) => `GCTP image did not load: ${image}`),
  ];

  const allDifferences = [
    comparisonDifferences === 'No content differences found.' ? '' : comparisonDifferences,
    ...imageLoadDifferences,
  ].filter(Boolean).join('\n') || 'No content or image differences found.';

  console.log('CMS expected About Us content:', JSON.stringify(expectedContent, null, 2));
  console.log('GCTP actual About Us content:', JSON.stringify(actualContent, null, 2));
  console.log('About Us comparison differences:', allDifferences);

  await test.info().attach('comparison-differences', {
    body: allDifferences,
    contentType: 'text/plain',
  });

  expect(actualContent).toEqual(expectedContent);
  expect(expectedImageLoadFailures, 'CMS images should load successfully').toHaveLength(0);
  expect(actualImageLoadFailures, 'GCTP images should load successfully').toHaveLength(0);


  // =====================================================
  // FINAL RESULT
  // =====================================================

  console.log('======================================');
  console.log('CMS VS PUBLISHED WEBSITE');
  console.log('======================================');
  console.log('GCTP: PASS');
  console.log('Update 1: PASS');
  console.log('Update 2: PASS');
  console.log('Update 3: PASS');
  console.log('Police Commissioner: PASS');
  console.log('Additional COP: PASS');
  console.log('Organogram: PASS');
  console.log('======================================');
  console.log('ALL CONTENT MATCHED');
  console.log('TEST CASE PASSED');
  console.log('======================================');

});
