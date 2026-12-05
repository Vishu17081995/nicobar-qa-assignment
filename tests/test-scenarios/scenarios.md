# Part 2 — Demo checkout scenario

**TC-P2-01 — Search for two different products, validate cart totals, and complete guest checkout**

**Objective.** Verify the search → listing → product details → quantity → cart → checkout journey on [Practice Software Testing](https://practicesoftwaretesting.com/), including line and cart arithmetic and a dummy order confirmation.

**Preconditions and dependencies.** Start in a fresh browser context on the English Toolshop storefront with an empty cart. The demo catalogue, cart, guest checkout and order service must be available. Verify availability at runtime. If a preferred item cannot supply the planned quantity, select another distinct, purchasable search result from that category, record its name and actual price, and keep the planned quantity. If no suitable pair exists, report the query, product and availability message as a test-data blocker.

## Test data

| Search term | Preferred product | Quantity | Observed unit price | Observed line total |
| --- | --- | ---: | ---: | ---: |
| Combination Pliers | Combination Pliers | 2 | $14.15 | $28.30 |
| Hammer | Claw Hammer with Shock Reduction Grip | 1 | $13.41 | $13.41 |

Observed cart total was **$41.71**. Prices are exploration evidence. Read prices at runtime for assertions.

- Guest contact is `Demo Tester` with `toolshop-qa@example.com`.
- Synthetic billing is country `US`, postal code `00000`, house number `999`, street `Demo Example Street`, city `Demo City`, and state `California`.
- Payment method is **Cash on Delivery**. It required no payment credentials in this demo flow.

## Steps, expected results and required assertions

| Step | Action | Expected result and assertion |
| --- | --- | --- |
| 1 | Open the homepage. Search for the first term. | After submit, the search response matches the query, the heading echoes it, and the displayed total and product cards match the response. A zero-result search shows the empty state. |
| 2 | Open the first product. Capture its unit price, increase quantity to 2 and add it. | The PDP heading matches the selected card, the unit price is valid, quantity is 2, and cart count reaches 2. |
| 3 | Return Home. Search for `Hammer`, validate the results, open the second product, capture its unit price and add quantity 1. | Results echo the query and contain the selected card. The PDP identifies a different product, quantity is 1, and cart count reaches 3. |
| 4 | Open the cart and inspect both product rows. | Exactly two product rows have the selected names and quantities. Each cart unit price equals its captured PDP price. Each displayed line total equals unit price × quantity. The displayed cart total equals the sum of the expected line totals. Compare integer cents. |
| 5 | Proceed to checkout. Select Continue as Guest, enter the synthetic contact details, submit and proceed. | Sign in and guest options are present. Guest details are accepted and Billing Address becomes visible without registration. |
| 6 | Select the country, enter postal code and house number, and fill or correct the remaining billing fields. Proceed. | Billing values match the fixture and the Payment stage opens. |
| 7 | Select Cash on Delivery, click Check payment, then click Confirm after success. | The selected method is Cash on Delivery. Check payment displays `Payment was successful`. Confirm displays `Thanks for your order! Your invoice number is …` with a nonempty invoice reference. |

The automation waits for the search response whose request body matches the submitted term. It then checks the heading, displayed count, and rendered card IDs and names before selecting an item. If stock prevents an add, it runs the search again and recomputes candidates while excluding products already selected or attempted. The cart page object reads quantities and prices, and the spec asserts expected amounts using the shared merchandise calculation. Pricing failures log the expected and last-observed cents. The checkout reporter records failure artifacts.

## Identified locators

Use `getByRole` for the named controls below. Configure Playwright’s test ID attribute as `data-test` before using the listed `getByTestId` values.

| Area | Locators |
| --- | --- |
| Home and search | Textbox `Search`, button `Search`, heading `Searched for: <term>`, and `getByTestId('search-result-count')`. Cards expose a `product-<id>` test ID and are selected by their exact child heading. |
| Product details | Level 1 heading with the selected name, `getByTestId('unit-price')`, spinbutton `Quantity`, buttons `Increase quantity` and `Add to cart`. |
| Cart | Link `cart`, `getByTestId('cart-quantity')`, and `getByTestId('product-title')` for rendered product names. Scope each row by its exact product-name cell, then read spinbutton `Quantity for <product>`, `getByTestId('product-price')`, and `getByTestId('line-price')`. Read the cart total with `getByTestId('cart-total')` and click the `Proceed to checkout` button. |
| Contact | Tab `Continue as Guest`. Scope textboxes `Email address *`, `First name *`, `Last name *` and button `Continue as Guest` to its tabpanel. Then use `getByTestId('proceed-2-guest')`. Sign-in tab and link `Register your account` were also visible. |
| Billing | Heading `Billing Address`, combobox `Country`, textboxes `Postal code`, `House number`, `Street`, `City`, `State`, and `getByTestId('proceed-3')`. |
| Payment and confirmation | Heading `Payment`, combobox `Payment Method`, buttons `Check payment` and `Confirm`. The buttons share the `finish` test ID across stages. Use exact text `Payment was successful` and text matching `/^Thanks for your order! Your invoice number is \S+/` for confirmation. |

## Website observations and limitations

- An earlier interactive Playwright MCP walkthrough reached a demo invoice. The follow-up inspection confirmed that the demo submits a `QUERY` request to `/products/search` with the term in its JSON body. The response total and product IDs matched the settled UI for consecutive searches, a repeat search, and a zero-result search. Result counts can vary.
- Checkout offered sign-in or guest contact, followed by billing and payment. Billing advertised address autofill. The manual synthetic address worked during the walkthrough.
- Payment listed Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later and Gift Card. Cash on Delivery was used for the single required journey. The other methods and account registration were observed as options.

## Latest automated execution

On 5 December 2026, the updated **TC-P2-01** passed in headed Chromium with zero retries. The test took **18.306 seconds**. The run recorded **1 passed and 0 failed**. The expected and actual cart totals were both **$41.71**. Guest checkout, the Cash on Delivery check, and verification of a nonempty demo invoice reference passed.

Both preferred products supplied the requested quantities. The run left the stock-rejection branch, cart-count preservation after rejection, substitute selection, and candidate exhaustion unverified. Catalogue availability and prices can change between runs.
