import { expect, type Page } from '@playwright/test';
import { logger } from '../utils/logger.js';

interface GuestContact {
  email: string;
  firstName: string;
  lastName: string;
}

interface BillingAddress {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
}

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  async continueAsGuest(guest: GuestContact): Promise<void> {
    logger.info('Starting guest checkout');
    await expect(this.page.getByRole('tab', { name: 'Sign in', exact: true })).toBeVisible();
    await this.page.getByRole('tab', { name: 'Continue as Guest', exact: true }).click();
    const panel = this.page.getByRole('tabpanel');
    await panel.getByRole('textbox', { name: 'Email address *', exact: true }).fill(guest.email);
    await panel.getByRole('textbox', { name: 'First name *', exact: true }).fill(guest.firstName);
    await panel.getByRole('textbox', { name: 'Last name *', exact: true }).fill(guest.lastName);
    await panel.getByRole('button', { name: 'Continue as Guest', exact: true }).click();
    const summary = `Continuing as guest: ${guest.firstName} ${guest.lastName} (${guest.email})`;
    await expect(this.page.getByText(summary, { exact: true })).toBeVisible();
    await this.page.getByTestId('proceed-2-guest').click();
    await expect(this.page.getByRole('heading', { name: 'Billing Address', exact: true })).toBeVisible();
  }

  async enterBillingAddress(address: BillingAddress): Promise<void> {
    logger.info('Completing billing step');
    const country = this.page.getByRole('combobox', { name: 'Country', exact: true });
    await country.selectOption(address.country);
    await expect(country).toHaveValue(address.country);

    const fields = {
      'Postal code': address.postalCode,
      'House number': address.houseNumber,
      Street: address.street,
      City: address.city,
      State: address.state,
    };
    for (const [name, value] of Object.entries(fields)) {
      await this.page.getByRole('textbox', { name, exact: true }).fill(value);
    }
    for (const [name, value] of Object.entries(fields)) {
      await expect(this.page.getByRole('textbox', { name, exact: true })).toHaveValue(value);
    }

    await this.page.getByTestId('proceed-3').click();
    await expect(this.page.getByRole('heading', { name: 'Payment', exact: true })).toBeVisible();
  }

  async checkCashOnDelivery(): Promise<void> {
    logger.info('Checking demo Cash on Delivery payment');
    const payment = this.page.getByRole('combobox', { name: 'Payment Method', exact: true });
    await payment.selectOption({ label: 'Cash on Delivery' });
    await expect(payment.getByRole('option', { selected: true })).toHaveText('Cash on Delivery');
    await this.page.getByRole('button', { name: 'Check payment', exact: true }).click();
    await expect(this.page.getByText('Payment was successful', { exact: true })).toBeVisible();
    logger.debug('Demo payment check succeeded');
  }

  async confirmOrder(): Promise<string> {
    await this.page.getByRole('button', { name: 'Confirm', exact: true }).click();
    const invoicePattern = /^Thanks for your order! Your invoice number is (INV-[A-Z0-9-]+)\.?$/i;
    const confirmation = this.page.getByText(invoicePattern);
    await expect(confirmation, 'Successful order confirmation with an invoice number').toBeVisible();
    const invoice = (await confirmation.innerText()).trim().match(invoicePattern)?.[1];
    if (!invoice) {
      throw new Error('Order confirmation did not include an invoice number');
    }
    logger.info('Demo order confirmed and invoice number verified');
    return invoice;
  }
}
