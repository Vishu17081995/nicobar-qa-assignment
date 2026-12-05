import { expect, test } from '@playwright/test';
import { CartPage } from '../../pages/CartPage.js';
import { CheckoutPage } from '../../pages/CheckoutPage.js';
import { HomePage } from '../../pages/HomePage.js';
import { ProductPage, type CartSelection } from '../../pages/ProductPage.js';
import { demoCheckout } from '../../test-data/demo-checkout.js';
import { logger } from '../../utils/logger.js';
import { merchandiseTotalCents } from '../../utils/money.js';

test.use({ testIdAttribute: 'data-test', video: 'retain-on-failure' });

async function expectMoney(label: string, expectedCents: number, readCents: () => Promise<number>): Promise<number> {
  let lastObservedCents: number | undefined;
  const values = () => `expected=${expectedCents}, actual=${lastObservedCents ?? 'unavailable'} (cents)`;
  try {
    await expect.poll(async () => {
      const actualCents = await readCents();
      lastObservedCents = actualCents;
      return actualCents;
    }, { message: label }).toBe(expectedCents);
  } catch (error) {
    logger.error(`${label}. ${values()}`);
    throw error;
  }
  logger.debug(`${label}. ${values()}`);
  return lastObservedCents!;
}

test('TC-P2-01 | Search for two products, verify cart totals, and check out as a guest', async ({ page }, testInfo) => {
  const home = new HomePage(page);
  const product = new ProductPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);
  const selections: CartSelection[] = [];

  for (const { query, fallbackQuery, preferredName, quantity } of demoCheckout.products) {
    const selection = await test.step(`Search for ${query} and add ${quantity} to the cart`, async () => {
      const previousCount = selections.reduce((count, item) => count + item.quantity, 0);
      const attempted = new Set(selections.map(item => item.name));
      const unavailable: string[] = [];

      for (const searchTerm of new Set([query, fallbackQuery])) {
        while (true) {
          await home.open();
          const candidates = (await home.search(searchTerm)).filter(name => !attempted.has(name));
          const name = candidates.includes(preferredName) ? preferredName : candidates[0];
          if (!name) break;

          attempted.add(name);
          await home.openProduct(name);
          const result = await product.add(name, quantity, previousCount);
          if ('selection' in result) {
            return result.selection;
          }
          logger.warn(`"${name}" could not supply ${quantity} unit(s). Checking other products`);
          unavailable.push(`${searchTerm} → ${name}: ${result.unavailable}`);
        }
      }

      throw new Error(`No distinct product could supply ${quantity} unit(s) for ${query}. ${unavailable.join('; ') || `No suitable results for ${query} or ${fallbackQuery}.`}`);
    });
    selections.push(selection);
    testInfo.annotations.push({ type: 'product', description: `${selection.name} × ${selection.quantity} at ${selection.unitPriceCents} cents` });
  }

  await test.step('Verify the two products and reconcile line and cart totals', async () => {
    expect(new Set(selections.map(item => item.name)).size).toBe(2);
    await cart.open();
    logger.info(`Verifying totals for ${selections.length} distinct cart items`);
    await expect.poll(
      async () => (await cart.productNames()).sort(),
      { message: 'Cart contains exactly the selected products' },
    ).toEqual(selections.map(item => item.name).sort());

    for (const selection of selections) {
      const { name, quantity, unitPriceCents } = selection;
      await expect.poll(() => cart.quantity(name), { message: `Cart quantity for ${name}` }).toBe(quantity);
      await expectMoney(`${name} cart unit price should match the PDP`, unitPriceCents, () => cart.unitPriceCents(name));
      await expectMoney(`${name} cart line total`, merchandiseTotalCents([selection]), () => cart.lineTotalCents(name));
    }

    const expectedCents = merchandiseTotalCents(selections);
    const actualCents = await expectMoney('Cart total should equal the sum of the expected line totals', expectedCents, () => cart.totalCents());
    logger.info(`Cart total expected=${expectedCents}, actual=${actualCents} (cents)`);
    testInfo.annotations.push({ type: 'cart total', description: `Expected ${expectedCents} cents, actual ${actualCents} cents` });
    await cart.proceed();
  });

  await test.step('Continue as a guest with synthetic contact details', async () => {
    await checkout.continueAsGuest(demoCheckout.guest);
  });

  await test.step('Complete the billing address', async () => {
    await checkout.enterBillingAddress(demoCheckout.billing);
  });

  await test.step('Check the dummy Cash on Delivery payment', async () => {
    await checkout.checkCashOnDelivery();
  });

  await test.step('Confirm the demo order and record its invoice number', async () => {
    const invoice = await checkout.confirmOrder();
    testInfo.annotations.push({ type: 'demo invoice', description: invoice });
  });
});
