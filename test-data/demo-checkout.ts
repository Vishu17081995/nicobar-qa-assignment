export const demoCheckout = {
  firstProduct: {
    primary: { query: 'Combination Pliers', name: 'Combination Pliers' },
    alternative: { query: 'Slip Joint Pliers', name: 'Slip Joint Pliers' },
    quantity: 2,
  },
  secondProduct: {
    primary: { query: 'Hammer', name: 'Claw Hammer with Shock Reduction Grip' },
    alternative: { query: 'Claw Hammer', name: 'Claw Hammer' },
    quantity: 1,
  },
  guest: { firstName: 'Demo', lastName: 'Tester', email: 'toolshop-qa@example.com' },
  billing: {
    country: 'US',
    postalCode: '00000',
    houseNumber: '999',
    street: 'Demo Example Street',
    city: 'Demo City',
    state: 'California',
  },
};
