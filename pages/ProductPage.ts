import { expect, type Page } from '@playwright/test';
import { toCents } from '../utils/money.js';
import { logger } from '../utils/logger.js';

export interface CartSelection {
  name: string;
  quantity: number;
  unitPriceCents: number;
}

type AddResult = { selection: CartSelection } | { unavailable: string };

const stockMessage = /out of stock|not enough stock|insufficient stock|exceeds? (?:the )?(?:available )?stock|only \d+ (?:items? )?(?:left|available)/i;

export class ProductPage {
  constructor(private readonly page: Page) {}

  async add(name: string, quantity: number, previousCartCount: number): Promise<AddResult> {
    await expect(this.page.getByRole('heading', { name, level: 1, exact: true })).toBeVisible();
    const add = this.page.getByRole('button', { name: 'Add to cart', exact: true });
    const quantityInput = this.page.getByRole('spinbutton', { name: 'Quantity', exact: true });
    const stockNotice = this.page.getByText(stockMessage).filter({ visible: true });
    await expect(add.or(stockNotice).first(), `Purchase controls or stock notice for ${name}`).toBeVisible();
    if (!(await add.isVisible()) || !(await add.isEnabled())) {
      return { unavailable: (await stockNotice.allTextContents()).join(' ') || 'Add to cart is unavailable' };
    }

    const price = this.page.getByTestId('unit-price');
    await expect(price).toBeVisible();
    const unitPriceCents = toCents(await price.innerText());
    logger.debug(`Product "${name}" displays ${unitPriceCents} cents per unit. Setting quantity to ${quantity}`);

    await expect(quantityInput).toHaveValue('1');
    const increase = this.page.getByRole('button', { name: 'Increase quantity', exact: true });
    for (let nextQuantity = 2; nextQuantity <= quantity; nextQuantity++) {
      if (!(await increase.isEnabled())) {
        return { unavailable: `Quantity control stops at ${nextQuantity - 1}` };
      }
      await increase.click();
      if (Number(await quantityInput.inputValue()) < nextQuantity && await stockNotice.count()) {
        return { unavailable: (await stockNotice.allTextContents()).join(' ') };
      }
      await expect(quantityInput, `${name} quantity after increase`).toHaveValue(String(nextQuantity));
    }

    await add.click();
    const expectedCount = String(previousCartCount + quantity);
    const cartBadge = this.page.getByTestId('cart-quantity');
    const cartCount = cartBadge.filter({ hasText: new RegExp(`^${expectedCount}$`) });
    const stockAlert = this.page.getByRole('alert').filter({ hasText: stockMessage, visible: true });
    await expect(cartCount.or(stockAlert).first(), `${name}: cart count should reach ${expectedCount} or report a stock limit`).toBeVisible();
    if (await cartCount.isVisible()) {
      logger.info(`Added ${quantity} × "${name}" at ${unitPriceCents} cents each. Cart quantity is ${expectedCount}`);
      return { selection: { name, quantity, unitPriceCents } };
    }
    if (previousCartCount === 0) {
      await expect(cartBadge, 'A stock rejection should leave the cart empty').toBeHidden();
    } else {
      await expect(cartBadge, 'A stock rejection should preserve the cart quantity').toHaveText(String(previousCartCount));
    }
    return { unavailable: await stockAlert.first().innerText() };
  }
}
