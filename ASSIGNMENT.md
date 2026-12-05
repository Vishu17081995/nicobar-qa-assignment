# Senior QA Automation Engineer Assignment

## Project: E-commerce Test Strategy & Automation

### Objective
Test and automate the e-commerce promotion:

"Buy any 2 selected products and Get 20% Discount"

The objective is to demonstrate risk-based test strategy, automation skills, e-commerce testing knowledge and production-quality thinking.

## Part 1: Test Strategy

Prepare 10-15 prioritised test scenarios covering:

1. Eligible and ineligible products.
2. Different product and quantity combinations.
3. Guest and logged-in customers.
4. Mobile and desktop journeys.
5. PLP, PDP, cart and checkout validation.
6. Discount conflicts and multiple promotions.
7. Inventory and variant availability.
8. Payment success, failure and timeout.
9. Order cancellation and returns.
10. API, integration and data validation.
11. Regression testing.

For every scenario include:
- Scenario ID
- Scenario description
- Test steps
- Expected result
- Priority
- Automate or Manual
- One-line reason

## Part 2: Automation Exercise

Website: https://practicesoftwaretesting.com

Use Playwright, Cypress or Selenium.

Automate this journey:

Search → Product Listing → Product Detail → Set Quantity → Add Two Different Products to Cart → Validate Line Totals and Cart Total → Complete Checkout with a Dummy Payment Option.

Requirements:
- Use actual website selectors.
- Use meaningful assertions.
- Use reusable code structure.
- Handle waits and synchronization.
- Add basic error and debugging information.
- Handle dynamic product availability and stock changes.
- Keep discount validation modular so a 20% discount assertion can be added later.

The demo website does not implement Nicobar's promotion. Therefore, validate actual displayed prices and totals.

## Important Restrictions

- Nicobar.com is only for manual browsing.
- Do not run automation on Nicobar.com.
- Do not create accounts or place orders on Nicobar.com.
- All automation must run on Practice Software Testing.
- Use only dummy payment options.

## What to Submit

1. Test strategy / scenarios.
2. Automation source code.
3. Instructions to run tests.
4. Short README.md.

README must answer:

1. What did you choose not to do, and why?
2. What is the weakest part of your submission?
3. Where was AI wrong, and how did you catch it?

## Expected Effort

45-60 minutes.

Prioritise risk-based thinking, meaningful coverage, maintainability and quality judgement over the number of test cases.