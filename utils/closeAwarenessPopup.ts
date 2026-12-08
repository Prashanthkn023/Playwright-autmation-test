import { expect, Page } from '@playwright/test';

const closingPromises = new WeakMap<Page, Promise<void>>();

export async function closeAwarenessPopup(page: Page): Promise<void> {
  let closingPromise = closingPromises.get(page);
  if (closingPromise) {
    return closingPromise;
  }

  closingPromise = (async () => {
    const overlay = page.locator('.flash-popup-overlay').first();
    const popup = page.locator('.flash-popup').first();
    const closeBtn = popup
      .getByRole('button', { name: /close|dismiss/i })
      .or(popup.locator('.flash-close-btn'))
      .first();

    // The awareness popup is injected asynchronously after page navigation.
    // Give it a brief chance to appear before declaring the page unobstructed;
    // otherwise the next real click can be intercepted by its overlay.
    await Promise.race([
      overlay.waitFor({ state: 'visible', timeout: 1500 }),
      popup.waitFor({ state: 'visible', timeout: 1500 }),
    ]).catch(() => undefined);

    const isOverlayVisible = await overlay.isVisible().catch(() => false);
    const isPopupVisible = await popup.isVisible().catch(() => false);

    if (!isOverlayVisible && !isPopupVisible) {
      return;
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      const stillOverlay = await overlay.isVisible().catch(() => false);
      const stillPopup = await popup.isVisible().catch(() => false);

      if (!stillOverlay && !stillPopup) {
        break;
      }

      if (await closeBtn.isVisible().catch(() => false)) {
        try {
          await closeBtn.click({ timeout: 3000 });
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (!errorMessage.includes('detached') && !errorMessage.includes('hidden')) {
            await page.keyboard.press('Escape');
          }
        }
      } else {
        await page.keyboard.press('Escape');
      }

      await Promise.all([
        overlay.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined),
        popup.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => undefined),
      ]);
    }

    await expect(overlay).toBeHidden({ timeout: 10000 });
    await expect(popup).toBeHidden({ timeout: 10000 });
  })();

  closingPromises.set(page, closingPromise);

  try {
    await closingPromise;
  } finally {
    closingPromises.delete(page);
  }
}
