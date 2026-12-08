import { expect, Page,Locator} from "@playwright/test";
import { BasePage } from "./BasePage";

export class CmsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigate() {
    try {
      await this.page.goto("https://gctp.in/chennai-home", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await expect(this.page.getByRole("navigation")).toBeVisible({
        timeout: 15000,
      });
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("navigate failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyImportantLinks() {
    try {
      const links = [
        {
          name: "TNRTO",
          url: "https://tnsta.gov.in/",
        },
        {
          name: "Tamilnadu Police Citizen Portal",
          url: "https://www.police.tn.gov.in/citizenportal",
        },
        {
          name: "TN Govt Web",
          url: "https://www.tn.gov.in/",
        },
        {
          name: "Parivahan",
          url: "https://parivahan.gov.in/",
        },
      ];

      for (const link of links) {
        const matchingLinks = this.page
          .getByRole('link')
          .filter({ hasText: link.name });
        let locator: Locator | null = null;

        for (let attempt = 0; attempt < 5 && !locator; attempt++) {
          const count = await matchingLinks.count();
          for (let index = 0; index < count; index++) {
            const candidate = matchingLinks.nth(index);
            if (await candidate.isVisible().catch(() => false)) {
              locator = candidate;
              break;
            }
          }

          if (!locator && attempt < 4) {
            await this.page.getByRole("button", {
              name: /Scroll important links right/i,
            }).click({ force: true }).catch(() => undefined);
            await this.page.waitForTimeout(500);
          }
        }

        expect(
          locator,
          `Important link "${link.name}" should be rendered`
        ).not.toBeNull();

        if (!locator) {
          continue;
        }

        await expect(locator).toHaveAttribute(
          "href",
          new RegExp(link.url.replace(/\//g, "\\/") + "$")
        );

        const [popup] = await Promise.all([
          this.page.waitForEvent("popup").catch(() => null),
          locator.click({ force: true }).catch(() => locator.click())
        ]);

        if (popup) {
          await expect(popup).toBeTruthy();
          await popup.close();
        }
      }
    } catch (error) {
      throw new Error("verifyImportantLinks failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyHelpline() {
    try {
      await expect(
        this.page.getByText("Helpline", { exact: true })
      ).toBeVisible();

      await expect(
        this.page.getByText("COP SMS - 9500099100")
      ).toBeVisible();

      await expect(
        this.page.getByText("Bandham - 94499957575")
      ).toBeVisible();

      await expect(
        this.page.getByText("Women Helpline - 1091")
      ).toBeVisible();

      await expect(
        this.page.getByText("Kaaval karangal - 9444717100")
      ).toBeVisible();

      await expect(
        this.page.getByText("Senior Citizen - 1253")
      ).toBeVisible();
    } catch (error) {
      throw new Error("verifyHelpline failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyTrafficUpdates() {
    try {
      await expect(
        this.page.getByText("Traffic Updates")
      ).toBeVisible();

      await expect(
        this.page.getByText("Wear Helmet")
      ).toBeVisible();

      await expect(
        this.page.getByText(
          "Wearing a helmet is mandatory in Chennai"
        )
      ).toBeVisible();

      const pedestrianCard = this.page
        .locator('.home-hero-traffic-cardHome')
        .filter({ hasText: 'Safer Pedestrian Walk' });
      await expect(pedestrianCard).toBeVisible();
      await pedestrianCard.getByText('Read More', { exact: true }).click();

      await expect(
        this.page.getByText(
          "To ensure safer pedestrian walks in Chennai, it's crucial to prioritize visibility, awareness, and designated safe crossing areas"
        )
      ).toBeVisible();
    } catch (error) {
      throw new Error("verifyTrafficUpdates failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyEmpanelment() {
    try {
      await this.closeAnyPopup();

      const openEmpanelment = async (title: string) => {
        const card = this.page
          .getByRole('article')
          .filter({ hasText: title })
          .or(this.page.locator(".card-container").filter({ hasText: title }))
          .first();

        await expect(card).toBeVisible();
        await this.closeAnyPopup();

        await card
          .getByRole("button", { name: "Read More" })
          .click({ force: true });
      };

      await openEmpanelment("Smart Traffic Management");

      await expect(
        this.page.getByRole("heading", {
          name: "Smart Traffic Management & Technology in Chennai",
          exact: true,
          level: 1,
        })
      ).toBeVisible();

      await this.page
        .getByRole("button", {
          name: "Go back",
        })
        .dblclick();
      await this.closeAnyPopup();

      await openEmpanelment("GCTP – Ensuring Safe");

      await expect(
        this.page.getByRole("heading", {
          name: "GCTP – Ensuring Safe and Seamless Mobility",
          exact: true,
          level: 1,
        })
      ).toBeVisible();

      await this.page
        .getByRole("button", {
          name: "Go back",
        })
        .dblclick();
      await this.closeAnyPopup();

      await openEmpanelment("Road Safety Awareness");

      await expect(
        this.page.getByRole("heading", {
          name: "Road Safety Awareness",
          exact: true,
          level: 1,
        })
      ).toBeVisible();

      await this.page
        .getByRole("button", {
          name: "Go back",
        })
        .dblclick();
    } catch (error) {
      throw new Error("verifyEmpanelment failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyHomePageSliders() {
    try {
      const aiTrafficJunctionSlider = this.page
        .getByRole('region')
        .filter({ hasText: "AI enabled Traffic Junction" })
        .or(this.page.locator("section").filter({ hasText: "AI enabled Traffic Junction" }))
        .first();

      await expect(aiTrafficJunctionSlider).toBeVisible();
      await this.closeAnyPopup();
      await aiTrafficJunctionSlider
        .getByRole("button", { name: "Read More" })
        .click({ force: true });

      await expect(this.page).toHaveURL(
        "https://gctp.in/chennai-EMPANELMENT"
      );
      await this.closeAnyPopup();

      await expect(
        this.page.getByRole("heading", {
          name: "AI enabled Traffic Junction",
        })
      ).toBeVisible();

      await expect(
        this.page.getByText(
          "An AI-Enabled Traffic Junction uses advanced Artificial Intelligence, smart cameras, and real-time analytics to monitor traffic conditions and improve road safety. The system can detect vehicle density, traffic violations, and abnormal road incidents, providing valuable insights for effective traffic management. By continuously analyzing traffic patterns, it helps reduce congestion, supports quicker incident response, and enhances the overall commuting experience."
        )
      ).toBeVisible();

      const trafficJunctionImage = this.page.getByRole("img", {
        name: "AI enabled Traffic Junction",
      });

      await expect(trafficJunctionImage).toBeVisible();
      await expect(trafficJunctionImage).toHaveAttribute(
        "src",
        "https://gctp.in/api/fusion-cms-web-backend/uploads/images/1788519035502-839196315-Designer (24)_1.png"
      );

      await this.page
        .getByRole("button", {
          name: "Go back",
        })
        .dblclick();
      await this.closeAnyPopup();
    } catch (error) {
      throw new Error("verifyHomePageSliders failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyFAQ() {
    try {
      await this.closeAnyPopup();

      const faqLink = this.page
        .getByRole("link", {
          name: /FAQ/i,
        })
        .first();

      await faqLink.scrollIntoViewIfNeeded();
      await faqLink.click();

      await this.page.waitForURL(/chennai-FAQs/i);
      await this.closeAnyPopup();

      const faqs = [
        {
          question: /How can I find information about public transportation options\?/i,
          answer: /Use the Transport Department, Government of Tamil Nadu/i,
        },
        {
          question: /Where can I find information about road closures and construction\?/i,
          answer: /Road closures and construction notices come from Tamil Nadu Police/i,
        },
        {
          question: /How do I apply for a parking permit\?/i,
          answer: /Visit your local city or council website/i,
        },
        {
          question: /What are the penalties for different traffic violation\?/i,
          answer: /Minor traffic violations, such as jumping a red signal/i,
        },
      ];

      for (const faq of faqs) {
        await this.page.getByText(faq.question).first().click();
        await expect(this.page.getByText(faq.answer).first()).toBeVisible();
      }
    } catch (error) {
      throw new Error("verifyFAQ failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }

  async verifyFooterLinks() {
    try {
      await this.closeAnyPopup();

      await this.page
        .getByRole("link", {
          name: "Site Map",
        })
        .click();

      await expect(this.page).toHaveURL(
        "https://gctp.in/chennai-sitemap"
      );

      await this.closeAnyPopup();

      await this.page
        .getByRole("link", {
          name: "Complaints",
        })
        .click();

      await expect(this.page).toHaveURL(
        "https://gctp.in/chennai-complaints"
      );
    } catch (error) {
      throw new Error("verifyFooterLinks failed: " + (error instanceof Error ? error.message : String(error)));
    }
  }
}
