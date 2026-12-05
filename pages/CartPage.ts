import { expect, type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money.js';

export class CartPage {
  private readonly cartLink: Locator;
  private readonly table: Locator;
  private readonly rows: Locator;
  private readonly titles: Locator;
  private readonly cartTotal: Locator;
  private readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page.getByRole('link', { name: 'cart', exact: true });
    this.table = page.getByRole('table');
    this.rows = this.table.getByRole('row');
    this.titles = this.table.getByTestId('product-title');
    this.cartTotal = this.table.getByTestId('cart-total');
    this.checkoutButton = page.getByRole('button', { name: 'Proceed to checkout', exact: true });
  }

  async open(): Promise<void> {
    await this.cartLink.click();
    await expect(this.table).toBeVisible();
  }

  async checkProductCount(expectedCount: number): Promise<void> {
    await expect(this.titles).toHaveCount(expectedCount);
  }

  async checkProductQuantity(productName: string, expectedQuantity: number): Promise<void> {
    const row = this.productRow(productName);
    await expect(row.getByTestId('product-title')).toHaveText(productName);
    const input = row.getByRole('spinbutton', { name: `Quantity for ${productName}`, exact: true });
    await expect(input).toHaveValue(String(expectedQuantity));
  }

  async unitPriceCents(productName: string): Promise<number> {
    const row = this.productRow(productName);
    const price = await row.getByTestId('product-price').innerText();
    return toCents(price);
  }

  async lineTotalCents(productName: string): Promise<number> {
    const row = this.productRow(productName);
    const price = await row.getByTestId('line-price').innerText();
    return toCents(price);
  }

  async totalCents(): Promise<number> {
    const price = await this.cartTotal.innerText();
    return toCents(price);
  }

  async proceed(): Promise<void> {
    await this.checkoutButton.click();
  }

  private productRow(productName: string): Locator {
    // Use the exact product name to find its row.
    const productCell = this.page.getByRole('cell', { name: productName, exact: true });
    return this.rows.filter({ has: productCell });
  }
}
