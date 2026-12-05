import { expect, type Locator, type Page } from '@playwright/test';
import type { demoCheckout } from '../test-data/demo-checkout.js';
import { logger } from '../utils/logger.js';

// Match the full confirmation and require at least one character after INV-.
const invoiceMessage = /^Thanks for your order! Your invoice number is INV-[A-Z0-9-]+\.?$/i;

export class CheckoutPage {
  private readonly signInTab: Locator;
  private readonly guestTab: Locator;
  private readonly guestEmail: Locator;
  private readonly guestFirstName: Locator;
  private readonly guestLastName: Locator;
  private readonly guestButton: Locator;
  private readonly billingButton: Locator;
  private readonly billingHeading: Locator;
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly street: Locator;
  readonly city: Locator;
  readonly state: Locator;
  private readonly paymentButton: Locator;
  private readonly paymentHeading: Locator;
  private readonly paymentMethod: Locator;
  private readonly selectedPayment: Locator;
  private readonly checkPaymentButton: Locator;
  readonly paymentSuccess: Locator;
  private readonly confirmButton: Locator;
  private readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    const panel = page.getByRole('tabpanel');
    this.signInTab = page.getByRole('tab', { name: 'Sign in', exact: true });
    this.guestTab = page.getByRole('tab', { name: 'Continue as Guest', exact: true });
    this.guestEmail = panel.getByRole('textbox', { name: 'Email address *', exact: true });
    this.guestFirstName = panel.getByRole('textbox', { name: 'First name *', exact: true });
    this.guestLastName = panel.getByRole('textbox', { name: 'Last name *', exact: true });
    this.guestButton = panel.getByRole('button', { name: 'Continue as Guest', exact: true });
    this.billingButton = page.getByTestId('proceed-2-guest');
    this.billingHeading = page.getByRole('heading', { name: 'Billing Address', exact: true });
    this.country = page.getByRole('combobox', { name: 'Country', exact: true });
    this.postalCode = page.getByRole('textbox', { name: 'Postal code', exact: true });
    this.houseNumber = page.getByRole('textbox', { name: 'House number', exact: true });
    this.street = page.getByRole('textbox', { name: 'Street', exact: true });
    this.city = page.getByRole('textbox', { name: 'City', exact: true });
    this.state = page.getByRole('textbox', { name: 'State', exact: true });
    this.paymentButton = page.getByTestId('proceed-3');
    this.paymentHeading = page.getByRole('heading', { name: 'Payment', exact: true });
    this.paymentMethod = page.getByRole('combobox', { name: 'Payment Method', exact: true });
    this.selectedPayment = this.paymentMethod.getByRole('option', { selected: true });
    this.checkPaymentButton = page.getByRole('button', { name: 'Check payment', exact: true });
    this.paymentSuccess = page.getByText('Payment was successful', { exact: true });
    this.confirmButton = page.getByRole('button', { name: 'Confirm', exact: true });
    this.confirmation = page.getByText(invoiceMessage);
  }

  async openGuestForm(): Promise<void> {
    logger.info('Starting guest checkout');
    await expect(this.signInTab).toBeVisible();
    await this.guestTab.click();
  }

  async enterGuestDetails(guest: typeof demoCheckout.guest): Promise<void> {
    await this.guestEmail.fill(guest.email);
    await this.guestFirstName.fill(guest.firstName);
    await this.guestLastName.fill(guest.lastName);
  }

  async submitGuestDetails(): Promise<void> {
    await this.guestButton.click();
  }

  guestSummary(summary: string): Locator {
    return this.page.getByText(summary, { exact: true });
  }

  async proceedToBilling(): Promise<void> {
    await this.billingButton.click();
    await expect(this.billingHeading).toBeVisible();
  }

  async enterBillingAddress(address: typeof demoCheckout.billing): Promise<void> {
    logger.info('Completing billing step');
    await this.country.selectOption(address.country);
    await this.postalCode.fill(address.postalCode);
    await this.houseNumber.fill(address.houseNumber);
    await this.street.fill(address.street);
    await this.city.fill(address.city);
    await this.state.fill(address.state);
  }

  async proceedToPayment(): Promise<void> {
    await this.paymentButton.click();
    await expect(this.paymentHeading).toBeVisible();
  }

  async selectCashOnDelivery(): Promise<void> {
    await this.paymentMethod.selectOption({ label: 'Cash on Delivery' });
    await expect(this.selectedPayment).toHaveText('Cash on Delivery');
  }

  async checkPayment(): Promise<void> {
    logger.info('Checking demo Cash on Delivery payment');
    await this.checkPaymentButton.click();
  }

  async confirmOrder(): Promise<void> {
    await this.confirmButton.click();
  }

  async checkOrderConfirmation(): Promise<void> {
    await expect(this.confirmation).toBeVisible();
    await expect(this.confirmation).toHaveText(invoiceMessage);
  }
}
