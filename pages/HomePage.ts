import { expect, type Locator, type Page } from '@playwright/test';
import { logger } from '../utils/logger.js';

export class HomePage {
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly productCards: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByRole('textbox', { name: 'Search', exact: true });
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    const productHeading = page.getByRole('heading', { level: 5 });
    this.productCards = page.getByRole('link').filter({ has: productHeading });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.searchInput).toBeVisible();
  }

  async search(searchTerm: string): Promise<void> {
    logger.info(`Searching for "${searchTerm}"`);
    await this.searchInput.fill(searchTerm);

    // Listen before clicking so a fast response is captured.
    const responsePromise = this.page.waitForResponse(response => {
      const request = response.request();
      const path = new URL(response.url()).pathname;
      if (request.method() !== 'QUERY' || path !== '/products/search') {
        return false;
      }
      const searchData = request.postDataJSON();
      return searchData?.q === searchTerm;
    });

    const [response] = await Promise.all([responsePromise, this.searchButton.click()]);
    expect(response.ok(), `Search for "${searchTerm}" returned HTTP ${response.status()}`).toBe(true);

    const searchHeading = this.page.getByRole('heading', {
      name: `Searched for: ${searchTerm}`,
      exact: true,
    });
    await expect(searchHeading).toBeVisible();
  }

  async openProduct(productName: string): Promise<void> {
    logger.debug(`Selecting product "${productName}" from search results`);
    const heading = this.page.getByRole('heading', { name: productName, exact: true, level: 5 });
    const card = this.productCards.filter({ has: heading });
    await expect(card, `The search results should show the card for "${productName}"`).toBeVisible();
    await card.click();
  }
}
