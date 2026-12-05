import { expect, type Page } from '@playwright/test';
import { logger } from '../utils/logger.js';

interface SearchResponse {
  total: number;
  data: { id: string; name: string }[];
}

export class HomePage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.page.getByRole('textbox', { name: 'Search', exact: true })).toBeVisible();
  }

  async search(query: string): Promise<string[]> {
    logger.info(`Searching for "${query}"`);
    const search = this.page.getByRole('textbox', { name: 'Search', exact: true });
    await search.fill(query);
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const request = response.request();
        return request.method() === 'QUERY'
          && new URL(response.url()).pathname === '/products/search'
          && request.postDataJSON()?.q === query;
      }),
      this.page.getByRole('button', { name: 'Search', exact: true }).click(),
    ]);
    await expect(response.ok(), `Search request for "${query}" returned HTTP ${response.status()}`).toBe(true);
    const { total, data } = await response.json() as SearchResponse;

    await expect(this.page.getByRole('heading', { name: `Searched for: ${query}`, exact: true })).toBeVisible();
    await expect(this.page.getByTestId('search-result-count')).toHaveText(
      `${total} ${total === 1 ? 'product' : 'products'} found for '${query}'`,
    );

    const cards = this.cards();
    await expect.poll(
      () => cards.evaluateAll(links => links.map(link => link.getAttribute('data-test'))),
      { message: `Product cards rendered for "${query}"` },
    ).toEqual(data.map(product => `product-${product.id}`));
    logger.debug(`Search for "${query}" reported ${total} result(s)`);

    if (total === 0) {
      await expect(this.page.getByText('There are no products found.', { exact: true })).toBeVisible();
      return [];
    }
    const names = cards.getByRole('heading', { level: 5 });
    await expect(names).toHaveText(data.map(product => product.name));
    return (await names.allInnerTexts()).map(name => name.trim());
  }

  async openProduct(name: string): Promise<void> {
    logger.debug(`Selecting product "${name}" from search results`);
    const card = this.cards().filter({ has: this.page.getByRole('heading', { name, exact: true, level: 5 }) });
    await expect(card, `Search result for ${name}`).toBeVisible();
    await card.click();
  }

  private cards() {
    return this.page.getByRole('link').filter({ has: this.page.getByRole('heading', { level: 5 }) });
  }
}
