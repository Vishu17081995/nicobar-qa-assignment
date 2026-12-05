export const demoCheckout = {
  products: [
    { query: 'Combination Pliers', fallbackQuery: 'Pliers', preferredName: 'Combination Pliers', quantity: 2 },
    { query: 'Hammer', fallbackQuery: 'Hammer', preferredName: 'Claw Hammer with Shock Reduction Grip', quantity: 1 },
  ],
  guest: { firstName: 'Demo', lastName: 'Tester', email: 'toolshop-qa@example.com' },
  billing: {
    country: 'US',
    postalCode: '00000',
    houseNumber: '999',
    street: 'Demo Example Street',
    city: 'Demo City',
    state: 'California',
  },
} as const;
