import { expect, test } from '@playwright/test';
import { CartPage } from '../../pages/CartPage.js';
import { CheckoutPage } from '../../pages/CheckoutPage.js';
import { HomePage } from '../../pages/HomePage.js';
import { ProductPage } from '../../pages/ProductPage.js';
import { demoCheckout } from '../../test-data/demo-checkout.js';
import { logger } from '../../utils/logger.js';
import { merchandiseTotalCents } from '../../utils/money.js';

test.use({ testIdAttribute: 'data-test', video: 'retain-on-failure' });

test('TC-P2-01 | Search for two products, verify cart totals, and check out as a guest', async ({ page }) => {
  // Set up the pages and test data.
  const home = new HomePage(page);
  const product = new ProductPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);
  async function tryProduct(
    candidate: { query: string; name: string },
    quantity: number,
    previousProduct?: { name: string; quantity: number }
) {
    await home.open();
    await home.search(candidate.query);
    await home.openProduct(candidate.name);

    const name = await product.getProductName(candidate.name);

    if (previousProduct) {
        expect(name).not.toBe(previousProduct.name);
    }

    const available = await product.canSetQuantity(name, quantity);

    if (available === false) {
        return undefined;
    }

    const unitPrice = await product.getProductPrice();

    logger.debug(`${name} costs ${unitPrice} cents`);

    const added = await product.addToCart(
        name,
        quantity,
        previousProduct
    );

    if (added === false) {
        return undefined;
    }

    return {
        name: name,
        quantity: quantity,
        unitPrice: unitPrice
    };
}

async function addProduct(
  selection: typeof demoCheckout.firstProduct,
  previousProduct?: { name: string; quantity: number }
) {
  const primary = selection.primary;
  const alternative = selection.alternative;
  const quantity = selection.quantity;

  // Try primary product
  const selected = await tryProduct(
      primary,
      quantity,
      previousProduct
  );

  if (selected) {
      return selected;
  }

  // Try alternative product
  logger.warn("Primary product unavailable. Trying alternative");

  const fallback = await tryProduct(
      alternative,
      quantity,
      previousProduct
  );

  if (fallback) {
      return fallback;
  }

  throw new Error(
      `Both ${primary.name} and ${alternative.name} are unavailable`
  );
}
  const firstProduct = await addProduct(demoCheckout.firstProduct);
  const secondProduct = await addProduct(demoCheckout.secondProduct, firstProduct);
  const firstUnitPrice = firstProduct.unitPrice;
  const secondUnitPrice = secondProduct.unitPrice;

  // Check that the cart contains exactly these two different products.
  await cart.open();
  logger.info('Verifying cart items, quantities, and prices');
  await cart.checkProductCount(2);

  // Wait for the cart to show the expected quantities and unit prices.
  await cart.checkProductQuantity(firstProduct.name, firstProduct.quantity);
  await cart.checkProductQuantity(secondProduct.name, secondProduct.quantity);
  await expect.poll(() => cart.unitPriceCents(firstProduct.name), { message: 'First product unit price in cents' }).toBe(firstUnitPrice);
  await expect.poll(() => cart.unitPriceCents(secondProduct.name), { message: 'Second product unit price in cents' }).toBe(secondUnitPrice);

  // Work in whole cents. Multiply for each line, then add the two lines.
  const firstTotal = firstProduct.quantity * firstUnitPrice;
  const secondTotal = secondProduct.quantity * secondUnitPrice;
  const expectedTotal = merchandiseTotalCents([
    { quantity: firstProduct.quantity, unitPriceCents: firstUnitPrice },
    { quantity: secondProduct.quantity, unitPriceCents: secondUnitPrice },
  ]);

  // Reread the displayed prices while the cart finishes updating.
  await expect.poll(() => cart.lineTotalCents(firstProduct.name), { message: 'First product line total in cents' }).toBe(firstTotal);
  await expect.poll(() => cart.lineTotalCents(secondProduct.name), { message: 'Second product line total in cents' }).toBe(secondTotal);
  let actualTotal: number | undefined;
  await expect.poll(async () => {
    actualTotal = await cart.totalCents();
    return actualTotal;
  }, { message: 'Cart total in cents' }).toBe(expectedTotal);
  logger.info(`Cart total: expected ${expectedTotal} cents, actual ${actualTotal} cents`);

  // Proceed as a guest and verify the contact summary.
  await cart.proceed();
  const guest = demoCheckout.guest;
  await checkout.openGuestForm();
  await checkout.enterGuestDetails(guest);
  await checkout.submitGuestDetails();
  const guestSummary = `Continuing as guest: ${guest.firstName} ${guest.lastName} (${guest.email})`;
  await expect(checkout.guestSummary(guestSummary)).toBeVisible();
  await checkout.proceedToBilling();

  // Fill the billing address and check the saved values before continuing.
  const billing = demoCheckout.billing;
  await checkout.enterBillingAddress(billing);
  await expect(checkout.country).toHaveValue(billing.country);
  await expect(checkout.postalCode).toHaveValue(billing.postalCode);
  await expect(checkout.houseNumber).toHaveValue(billing.houseNumber);
  await expect(checkout.street).toHaveValue(billing.street);
  await expect(checkout.city).toHaveValue(billing.city);
  await expect(checkout.state).toHaveValue(billing.state);
  await checkout.proceedToPayment();

  // Select Cash on Delivery and verify the demo payment succeeds.
  await checkout.selectCashOnDelivery();
  await checkout.checkPayment();
  await expect(checkout.paymentSuccess).toBeVisible();

  // Confirm the order and check the full message includes an INV- number.
  await checkout.confirmOrder();
  await checkout.checkOrderConfirmation();
  logger.info('Demo order confirmed and invoice number verified');
});
