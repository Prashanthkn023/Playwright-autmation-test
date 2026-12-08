import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { closeAwarenessPopup } from '../utils/closeAwarenessPopup';
import { loginToCms as loginToConfiguredCms } from '../utils/cmsLogin';

export class CmsTamilCityPage extends BasePage {
  readonly cityProfileLink: Locator;
  readonly cityProfileHeading: Locator;
  readonly cityDescription: Locator;
  readonly cityProfileImage: Locator;
  readonly topAttractionsHeading: Locator;
  readonly attractionImages: Locator;
  readonly mainContent: Locator;
  readonly readMoreButton: Locator;
  readonly readLessText: Locator;
  readonly natureImage: Locator;
  readonly englishPoliceName: Locator;
  readonly tamilPoliceName: Locator;
  readonly firstAttractionDescription: Locator;
  readonly policeMemorialTitle: Locator;
  readonly policeMemorialDescription: Locator;
  readonly museumTitle: Locator;
  readonly museumDescription: Locator;

  constructor(page: Page) {
    super(page);

    this.cityProfileLink = page.getByRole('link', { name: 'நகர சுயவிவரம்' });
    this.cityProfileHeading = page.getByText('நகர சுயவிவரம்').nth(2);
    this.cityDescription = page.getByText('சென்னை என்பது ஒரு பெருநகரம் மட்டுமல்ல; நவீன வாழ்க்கைக்கு அழகூட்டும் கலாச்சாரம்,');
    this.cityProfileImage = page.locator('.GCTPImg');
    this.topAttractionsHeading = page.getByRole('heading', { name: 'சிறந்த கவர்ச்சிகள்' });
    this.attractionImages = page.locator('.home-hero-card-imgGTGC > img');
    this.mainContent = page.getByRole('main').or(page.locator('#root')).first();
    this.readMoreButton = page.getByText('மேலும் வாசிக்கவும்').first();
    this.natureImage = page.getByRole('img', { name: 'Nature' });
    this.englishPoliceName = page.getByText('Greater Chennai Traffic Police');
    this.tamilPoliceName = page.getByText('சென்னை பெருநகர போக்குவரத்து காவல்துறை');
    this.firstAttractionDescription = page.getByText(
      'வேபரி க போக்குவரத்து பூங்கா சென்னை நகரில் வரலாற்றுப்பூர்வமான முக்கியமான சாலை பாதுகாப்பு கல்வியறிவு பகுதி ஆகும்'
    );
    this.policeMemorialTitle = page.getByText('போலீஸ் நினைவு மரபு');
    this.policeMemorialDescription = page.getByText(
      'மண்மொழிப்பு தினத்தை குறிக்கும் போலீஸ் நினைவுநாள் ஒவ்வாண்டும் அக்டோபர் 21-ஆம் தேதி நடைபெறும் போது'
    );
    this.museumTitle = page.getByText('தமிழ்நாடு மாநில காவல் படை அருங்காட்சியகம்');
    this.readLessText = this.museumTitle
      .locator('xpath=..')
      .getByText('குறைவாக வாசிக்கவும்');
    this.museumDescription = page.getByText(
      'அருங்காட்சியகம் பழைய மெட்ராஸ் போலீஸ் கமிஷனரின் அலுவலகத்திலிருந்து இயங்குகிறது, இது முதலில் 1842 இல் கட்டப்பட்டது மற்றும் 1856 இல் போலீஸ் நிர்வாகம் வாங்கியது.'
    );
  }

  async selectTamil() {
    try {
      await closeAwarenessPopup(this.page);
      const languageSelector = this.page.getByRole('combobox', { name: 'English' });
      const isTamilSelected = await this.page.getByRole('combobox', { name: 'தமிழ்' }).isVisible({ timeout: 2000 }).catch(() => false);
      if (!isTamilSelected && await languageSelector.isVisible({ timeout: 5000 }).catch(() => false)) {
        await languageSelector.click();
        await this.page.getByRole('option', { name: 'தமிழ்' }).click();
      }
      await expect(this.page.getByRole('combobox', { name: 'தமிழ்' })).toBeVisible();
    } catch (error) {
      throw new Error("selectTamil failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openPublishedCityProfile() {
    try {
      await this.navigate('https://gctp.in/chennai-home');
      await closeAwarenessPopup(this.page);
      await this.selectTamil();
      await expect(this.cityProfileLink).toBeVisible();
      await this.cityProfileLink.click();
      await this.page.waitForLoadState('domcontentloaded');
    } catch (error) {
      throw new Error("openPublishedCityProfile failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openTamilHome() {
    try {
      await this.navigate('https://gctp.in/chennai-home');
      await this.selectTamil();
    } catch (error) {
      throw new Error("openTamilHome failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async loginToCms(cmsUrl: string, username: string, password: string) {
    try {
      await loginToConfiguredCms(this.page, cmsUrl, username, password);
    } catch (error) {
      throw new Error("loginToCms failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async openCmsCityProfile() {
    try {
      await this.page.waitForLoadState('domcontentloaded');
      if (await this.cityProfileLink.isVisible().catch(() => false)) {
        await this.cityProfileLink.click();
      }
    } catch (error) {
      throw new Error("openCmsCityProfile failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async clickReadMore() {
    try {
      if (await this.readMoreButton.isVisible().catch(() => false)) {
        await this.readMoreButton.click();
      }
    } catch (error) {
      throw new Error("clickReadMore failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
