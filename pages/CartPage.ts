import { expect, type Page } from '@playwright/test';
import { toCents } from '../utils/money.js';

export class CartPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.getByRole('link', { name: 'cart', exact: true }).click();
    await expect(this.page.getByRole('table')).toBeVisible();
  }

  async productNames(): Promise<string[]> {
    return (await this.page.getByRole('table').getByTestId('product-title').allInnerTexts())
      .map(name => name.trim());
  }

  async quantity(name: string): Promise<number> {
    return Number(await this.productRow(name)
      .getByRole('spinbutton', { name: `Quantity for ${name}`, exact: true }).inputValue());
  }

  async unitPriceCents(name: string): Promise<number> {
    return toCents(await this.productRow(name).getByTestId('product-price').innerText());
  }

  async lineTotalCents(name: string): Promise<number> {
    return toCents(await this.productRow(name).getByTestId('line-price').innerText());
  }

  async totalCents(): Promise<number> {
    return toCents(await this.page.getByRole('table').getByTestId('cart-total').innerText());
  }

  async proceed(): Promise<void> {
    await this.page.getByRole('button', { name: 'Proceed to checkout', exact: true }).click();
  }

  private productRow(name: string) {
    return this.page.getByRole('table').getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }
}
