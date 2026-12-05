import { expect, type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money.js';
import { logger } from '../utils/logger.js';

const stockMessage = /out of stock|not enough stock|insufficient stock|exceeds? (?:the )?(?:available )?stock|only \d+ (?:items? )?(?:left|available)/i;

export class ProductPage {
  readonly cartBadge: Locator;
  private readonly price: Locator;
  private readonly quantityInput: Locator;
  private readonly increaseButton: Locator;
  private readonly addButton: Locator;
  private readonly stockNotice: Locator;

  constructor(private readonly page: Page) {
    this.cartBadge = page.getByTestId('cart-quantity');
    this.price = page.getByTestId('unit-price');
    this.quantityInput = page.getByRole('spinbutton', { name: 'Quantity', exact: true });
    this.increaseButton = page.getByRole('button', { name: 'Increase quantity', exact: true });
    this.addButton = page.getByRole('button', { name: 'Add to cart', exact: true });
    this.stockNotice = page.getByText(stockMessage).filter({ visible: true });
  }

  async getProductPrice(): Promise<number> {
    await expect(this.price).toBeVisible();
    const displayedPrice = await this.price.innerText();
    return toCents(displayedPrice);
  }

  async getProductName(productName: string): Promise<string> {
    const productHeading = this.page.getByRole('heading', { name: productName, level: 1, exact: true });
    await expect(productHeading).toBeVisible();
    return (await productHeading.innerText()).trim();
  }

  async canSetQuantity(productName: string, quantity: number): Promise<boolean> {
    const purchaseStatus = this.addButton.or(this.stockNotice).first();
    await expect(purchaseStatus, `Purchase controls or stock notice for ${productName}`).toBeVisible();
    if (await this.stockNotice.first().isVisible()) {
      return false;
    }
    await expect(this.addButton).toBeEnabled();

    logger.debug(`Setting quantity for "${productName}" to ${quantity}`);
    await expect(this.quantityInput).toHaveValue('1');
    const maximum = await this.quantityInput.getAttribute('max');
    if (maximum !== null && quantity > Number(maximum)) {
      return false;
    }
    for (let nextQuantity = 2; nextQuantity <= quantity; nextQuantity++) {
      await expect(this.increaseButton).toBeVisible();
      if (await this.increaseButton.isDisabled()) {
        return false;
      }

      await this.increaseButton.click();
      if (await this.stockNotice.first().isVisible()) {
        return false;
      }

      await expect(
        this.quantityInput,
        `Cannot set quantity to ${quantity} for "${productName}": expected the next quantity to reach ${nextQuantity}`,
      ).toHaveValue(String(nextQuantity));
    }
    return true;
  }

  async addToCart(
    productName: string,
    quantity: number,
    previousProduct?: { name: string; quantity: number },
  ): Promise<boolean> {
    const responsePromise = this.page.waitForResponse(response =>
      response.request().method() === 'POST' && /^\/carts\/[^/]+$/.test(new URL(response.url()).pathname),
    );
    const [response] = await Promise.all([responsePromise, this.addButton.click()]);
    if (!response.ok()) {
      const failure = this.page.getByRole('alert').filter({ visible: true }).first();
      await expect(failure, `Cart add for "${productName}" returned HTTP ${response.status()}`).toBeVisible();
      const reason = await failure.innerText();
      if (stockMessage.test(reason)) {
        logger.warn(`Cart rejected ${quantity} of "${productName}": ${reason}`);
        // Read the persisted cart because the badge can still show its cached count.
        const cartResponse = await this.page.request.get(response.url());
        await expect(cartResponse).toBeOK();
        const cart = await cartResponse.json();
        const expectedItems = previousProduct
          ? [{ quantity: previousProduct.quantity, product: { name: previousProduct.name } }]
          : [];
        expect(cart.cart_items, 'Cart contents after rejected add').toMatchObject(expectedItems);
        return false;
      }
      throw new Error(`Cart add failed for "${productName}" (HTTP ${response.status()}): ${reason}`);
    }

    const expectedCount = (previousProduct?.quantity ?? 0) + quantity;
    await expect(this.cartBadge).toHaveText(String(expectedCount));
    logger.info(`Added ${quantity} of "${productName}". Cart quantity is ${expectedCount}`);
    return true;
  }
}
