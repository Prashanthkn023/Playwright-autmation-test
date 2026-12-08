import { expect, Page, Response, APIResponse, test } from '@playwright/test';
import { CmsMediaPage } from '../../pages/CmsMediaPage';
import { hasCmsSession, isLoginFormVisible } from '../../utils/cmsLogin';

const expectedPhotoTitles = [
  'Helmet Awareness Drive',
  'Road Safety Awareness Quiz 2025',
  'Ride for Road Safety',
];

const expandedTextContent = [
  'The initiative educated riders and petrol bunk staff about the importance of wearing helmets.',
  'Students actively participated in the road safety awareness session by identifying traffic signs and',
  'Hundreds joined the Road Safety Cyclothon 2026',
];

type MediaRecord = {
  title: string;
  imageName: string;
  content: string;
};

type VideoRecord = {
  providerId: string;
  title: string;
};

async function getVisibleMediaRecords(mediaPage: CmsMediaPage): Promise<MediaRecord[]> {
  const excludedImageAlts = new Set([
    'Nature', 'Play Store', 'Facebook', 'Instagram', 'Twitter', 'Youtube', 'Group Icon',
    'Tamilnadu Police Citizen Portal', 'Parivahan', 'TN Govt Web', 'TNRTO',
    'Get it on Google Play', 'Get it on Apple store',
  ]);
  return mediaPage.collectVisiblePhotoRecords(excludedImageAlts);
}



async function getPublicVideoRecords(mediaPage: CmsMediaPage, response: Response | APIResponse): Promise<VideoRecord[]> {
  console.log(`[PUBLIC MEDIA] API status: ${response.status()} ${response.statusText()}`);
  if (!response.ok()) {
    throw new Error(`[PUBLIC MEDIA] API request failed with status ${response.status()} ${response.statusText()}`);
  }

  const body = await response.json();
  const publicApiVideos: VideoRecord[] = (body.payload || [])
    .filter((record: { f_section?: string; f_approval_status?: string; f_title?: string }) =>
      record.f_section === 'VIDEOS' &&
      (record.f_approval_status || '').trim().toUpperCase() === 'APPROVED'
    )
    .map((record: { f_title?: string; f_url?: string[]; f_image?: string[] }) => {
      const source = record.f_url?.[0] || record.f_image?.find(image => /\.mp4(?:\?|$)/i.test(image)) || '';
      const providerId = source.match(/(?:embed\/|youtu\.be\/|watch\?v=)([^?&#/]+)/i)?.[1]
        || source.split('/').pop()?.split('?')[0]
        || source;
      return { providerId, title: (record.f_title || '').replace(/\s+/g, ' ').trim() };
    })
    .filter((record: VideoRecord) => Boolean(record.title));

  console.log(`[PUBLIC MEDIA] API video count: ${publicApiVideos.length}`);
  await expect(mediaPage.videoCards.first()).toBeVisible({ timeout: 30000 });
  await expect.poll(async () => mediaPage.videoCards.count(), {
    message: 'Wait for public media cards to finish rendering',
    timeout: 30000,
  }).toBeGreaterThan(0);

  const visibleTitles = await mediaPage.getVisibleVideoCardTexts();
  const records = visibleTitles
    .flatMap(cardText => publicApiVideos.filter(record =>
      cardText.toLowerCase().includes(record.title.toLowerCase())
    ))
    .filter((record, index, matched) => matched.findIndex(item =>
      item.title.toLowerCase() === record.title.toLowerCase()
    ) === index);

  console.log(`[PUBLIC MEDIA] DOM video count: ${visibleTitles.length}`);
  console.log(`[PUBLIC MEDIA] Matched video count: ${records.length}`);
  if (visibleTitles.length === 0 && publicApiVideos.length > 0) {
    throw new Error('[PUBLIC MEDIA] DOM extraction failure: public video cards rendered no usable titles');
  }
  return records;
}





async function getMediaRecordsFromApi(
  page: Page,
  endpoint: string,
  section: string
): Promise<MediaRecord[]> {
  const response = await page.request.get(endpoint);
  expect(response.ok()).toBeTruthy();
  const body = await response.json();

  const filtered = (body.payload || [])
    .filter((record: { f_section?: string; f_image?: string[]; f_approval_status?: string; f_title?: string }) => {
      const isSectionMatch = record.f_section === section;
      const status = (record.f_approval_status || '').trim().toUpperCase();
      const isApproved = status === 'APPROVED';
      const hasImages = Array.isArray(record.f_image) && record.f_image.length > 0;

      return isSectionMatch && isApproved && hasImages;
    })
    .map((record: {
      f_title?: string;
      f_description?: string;
      f_image?: string[];
    }) => ({
      title: record.f_title?.trim() || '',
      imageName: record.f_image?.[0]?.split('/').pop() || '',
      content: `${record.f_title || ''} ${record.f_description || ''}`
        .replace(/\s+/g, ' ')
        .trim(),
    }));

  console.log(`[CMS MEDIA] Approved photos count: ${filtered.length}`);
  return filtered;
}

async function getVideoRecordsFromApi(
  page: Page,
  endpoint: string
): Promise<VideoRecord[]> {
  const response = await page.request.get(endpoint);
  expect(response.ok()).toBeTruthy();
  const body = await response.json();

  const filtered = (body.payload || [])
    .filter((record: { f_section?: string; f_url?: string[]; f_image?: string[]; f_approval_status?: string; f_title?: string }) => {
      const isSectionMatch = record.f_section === 'VIDEOS';
      const status = (record.f_approval_status || '').trim().toUpperCase();
      const isApproved = status === 'APPROVED';
      const hasUrl = Array.isArray(record.f_url) && record.f_url.length > 0 && Boolean(record.f_url[0]);
      const hasVideoImage = Array.isArray(record.f_image) && record.f_image.length > 0 && record.f_image.some(img => /\.mp4(\?|$)/i.test(img));
      const validMedia = hasUrl || hasVideoImage;

      return isSectionMatch && isApproved && validMedia;
    })
    .map((record: { f_title?: string; f_url?: string[]; f_image?: string[] }) => {
      const source = (record.f_url && record.f_url[0]) || (record.f_image && record.f_image.find(img => /\.mp4(\?|$)/i.test(img))) || '';
      const providerId = source.match(
        /(?:embed\/|youtu\.be\/|watch\?v=)([^?&#/]+)/i
      )?.[1] || source.split('/').pop()?.split('?')[0] || source;

      return {
        providerId,
        title: record.f_title?.trim() || '',
      };
    });

  console.log(`[CMS MEDIA] Approved videos count: ${filtered.length}`);
  return filtered;
}

// CMS login polls for up to 45s per attempt, so the shared 60s timeout is
// too short once the suite load slows the server down.
test.setTimeout(300000);

test('verify CMS media content matches the public website', async ({ page }) => {
  const mediaPage = new CmsMediaPage(page);

  // 1. NAVIGATE TO CMS AND GET APPROVED RECORDS
  const cmsUrl = 'https://cms.gctp.in/';
  await mediaPage.openCmsHome(cmsUrl);
  const targetUrl = new URL(cmsUrl);

  // Verify stored session is valid
  const isValidSession = (await hasCmsSession(page, targetUrl.hostname)) && !(await isLoginFormVisible(page));
  if (!isValidSession) {
    throw new Error(`Authentication Error: Stored CMS session is invalid or expired for ${cmsUrl}.`);
  }

  await mediaPage.closeAnyPopup();

  const cmsMediaRecords = await getMediaRecordsFromApi(
    page,
    'https://cms.gctp.in/api/fusion-cms-web-backend/media',
    'PHOTOS'
  );
  expect(cmsMediaRecords.length, 'CMS should have approved photos').toBeGreaterThan(0);

  const cmsVideoRecords = await getVideoRecordsFromApi(
    page,
    'https://cms.gctp.in/api/fusion-cms-web-backend/media'
  );
  expect(cmsVideoRecords.length, 'CMS should have approved videos').toBeGreaterThan(0);

  // 2. NAVIGATE TO PUBLIC SITE AND SCRAPE PUBLISHED RECORDS
  await mediaPage.openMediaPage();
  const publicVideosResponse = await page.request.get('https://gctp.in/api/fusion-public-facing-web-backend/media');
  await expect(page).toHaveURL(/gctp\.in\/chennai-media/i, { timeout: 30000 });

  // UI CHECKS
  const publicPhotosVisible = await mediaPage.openPhotos();
  expect(publicPhotosVisible, 'Public Photos section should be visible').toBeTruthy();

  if (publicPhotosVisible) {
    for (let index = 0; index < expectedPhotoTitles.length; index++) {
      await mediaPage.checkReadMoreAndBackNavigation(
        expectedPhotoTitles[index],
        index,
        expandedTextContent[index]
      );
    }
  }

  const publicMediaRecords = await getVisibleMediaRecords(mediaPage);
  expect(publicMediaRecords.length, 'Public should have visible photos').toBeGreaterThan(0);

  const publicVideosVisible = await mediaPage.openVideos();
  expect(publicVideosVisible, 'Public Videos section should be visible').toBeTruthy();

  const publicVideoRecords = await getPublicVideoRecords(mediaPage, publicVideosResponse);
  expect(publicVideoRecords.length, 'Public should have visible videos').toBeGreaterThan(0);

  // 3. COMPARE CMS APPROVED RECORDS (API) WITH PUBLISHED RECORDS (DOM)
  // Use stable keys to match records if possible. Currently, matching by title.
  const cmsMediaByTitle = new Map(cmsMediaRecords.map(r => [r.title.toLowerCase(), r]));
  const publicMediaByTitle = new Map(publicMediaRecords.map(r => [r.title.toLowerCase(), r]));

  // Assert counts
  expect(publicMediaByTitle.size, 'Public site should have same number of photo records as CMS API').toBe(cmsMediaByTitle.size);

  // Assert content
  for (const [title, cmsRecord] of cmsMediaByTitle) {
      const publicRecord = publicMediaByTitle.get(title);
      expect(publicRecord, `Missing published photo record for: ${title}`).toBeDefined();
      if (publicRecord) {
        expect(publicRecord.content, `Content mismatch for photo: ${title}`).toBe(cmsRecord.content);
      }
  }

  // Similar comparison for videos
  const cmsVideoByTitle = new Map(cmsVideoRecords.map(r => [r.title.toLowerCase(), r]));
  const publicVideoByTitle = new Map(publicVideoRecords.map(r => [r.title.toLowerCase(), r]));

  expect(publicVideoByTitle.size, 'Public site should have same number of video records as CMS API').toBe(cmsVideoByTitle.size);

  for (const [title, cmsRecord] of cmsVideoByTitle) {
      const publicRecord = publicVideoByTitle.get(title);
      expect(publicRecord, `Missing published video record for: ${title}`).toBeDefined();
      if (publicRecord) {
        expect(publicRecord.providerId, `Video provider ID mismatch for: ${title}`).toBe(cmsRecord.providerId);
      }
  }

  console.log('[PUBLIC MEDIA] Video comparison: PASSED');
});
