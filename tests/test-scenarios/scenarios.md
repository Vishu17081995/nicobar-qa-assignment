# Part 2 — Demo checkout scenario

**TC-P2-01 — Search for two different products, validate cart totals, and complete guest checkout**

**Objective.** Verify the search → listing → product details → quantity → cart → checkout journey on [Practice Software Testing](https://practicesoftwaretesting.com/), including line and cart arithmetic and a dummy order confirmation.

**Preconditions and dependencies.** Start in a fresh browser context on the English Toolshop storefront with an empty cart. The demo catalogue, cart, guest checkout and order service must be available. Verify availability at runtime.

## Test data

| Primary search term | Primary product | Alternative search term and product | Quantity |
| --- | --- | --- | ---: |
| Combination Pliers | Combination Pliers | Slip Joint Pliers | 2 |
| Hammer | Claw Hammer with Shock Reduction Grip | Claw Hammer | 1 |

- Guest contact is `Demo Tester` with `toolshop-qa@example.com`.
- Synthetic billing is country `US`, postal code `00000`, house number `999`, street `Demo Example Street`, city `Demo City`, and state `California`.
- Payment method is **Cash on Delivery**. It required no payment credentials in this demo flow.

## Steps, expected results and required assertions

| Step | Action | Expected result and assertion |
| --- | --- | --- |
| 1 | Open the homepage. Search for the first term. | The request for the submitted term succeeds, the heading echoes the term, and the selected product card is visible. |
| 2 | Open Combination Pliers and try to add two. If stock prevents the add, search for Slip Joint Pliers and try once at the same quantity. | The selected product page supplies the displayed name and unit price. Cart count reaches 2. |
| 3 | Return Home and search for `Hammer`. Open Claw Hammer with Shock Reduction Grip and try to add one. If stock prevents the add, search for Claw Hammer and try once at the same quantity. | Results echo the query and contain the selected card. The selected product page supplies a different name and its displayed unit price. Cart count reaches 3. |
| 4 | Open the cart and inspect both product rows. | Exactly two product rows have the selected names and quantities. Each cart unit price equals its captured PDP price. Each displayed line total equals unit price × quantity. The displayed cart total equals the sum of the expected line totals. Compare integer cents. |
| 5 | Proceed to checkout. Select Continue as Guest, enter the synthetic contact details, submit and proceed. | Sign in and guest options are present. Guest details are accepted and Billing Address becomes visible without registration. |
| 6 | Select the country, enter postal code and house number, and fill or correct the remaining billing fields. Proceed. | Billing values match the fixture and the Payment stage opens. |
| 7 | Select Cash on Delivery, click Check payment, then click Confirm after success. | The selected method is Cash on Delivery. Check payment displays `Payment was successful`. Confirm displays `Thanks for your order! Your invoice number is …` with a nonempty invoice reference. |

The automation waits for the search response whose request body matches the submitted term, then checks the heading and exact product card. An out-of-stock notice, a quantity limit, or a stock-specific add rejection triggers a warning and one alternative attempt. After a rejected add, a cart read must show an empty cart for the first slot or exactly the previously selected item and quantity for the second slot. If neither product in a pair can supply the requested quantity, the error names both products and the quantity. Search and unrelated add failures surface directly.

The cart page object checks item count and quantities and reads prices. The spec checks line totals in integer cents and uses `merchandiseTotalCents` for the expected cart total. That shared subtotal can also serve as the base for future discount assertions. Playwright reports expected and received amounts for price assertion failures. The checkout reporter logs paths to available failure artifacts.

## Identified locators

Use `getByRole` for the named controls below. Configure Playwright’s test ID attribute as `data-test` before using the listed `getByTestId` values.

| Area | Locators |
| --- | --- |
| Home and search | Textbox `Search`, button `Search`, and heading `Searched for: <term>`. Select the product link by its exact level-five child heading. |
| Product details | Level 1 heading with the selected name, `getByTestId('unit-price')`, spinbutton `Quantity`, buttons `Increase quantity` and `Add to cart`. |
| Cart | Link `cart`, `getByTestId('cart-quantity')`, and `getByTestId('product-title')` for rendered product names. Scope each row by its exact product-name cell, then read spinbutton `Quantity for <product>`, `getByTestId('product-price')`, and `getByTestId('line-price')`. Read the cart total with `getByTestId('cart-total')` and click the `Proceed to checkout` button. |
| Contact | Tab `Continue as Guest`. Scope textboxes `Email address *`, `First name *`, `Last name *` and button `Continue as Guest` to its tabpanel. Then use `getByTestId('proceed-2-guest')`. Sign-in tab and link `Register your account` were also visible. |
| Billing | Heading `Billing Address`, combobox `Country`, textboxes `Postal code`, `House number`, `Street`, `City`, `State`, and `getByTestId('proceed-3')`. |
| Payment and confirmation | Heading `Payment`, combobox `Payment Method`, buttons `Check payment` and `Confirm`. The buttons share the `finish` test ID across stages. Use exact text `Payment was successful` and text matching `/^Thanks for your order! Your invoice number is INV-[A-Z0-9-]+\.?$/i` for confirmation. |

## Website observations and limitations

- An earlier interactive Playwright MCP walkthrough reached a demo invoice. The follow-up inspection confirmed that the demo submits a `QUERY` request to `/products/search` with the term in its JSON body. The response total and product IDs matched the settled UI for consecutive searches, a repeat search, and a zero-result search. Result counts can vary.
- Checkout offered sign-in or guest contact, followed by billing and payment. Billing advertised address autofill. The manual synthetic address worked during the walkthrough.
- Payment listed Bank Transfer, Cash on Delivery, Credit Card, Buy Now Pay Later and Gift Card. Cash on Delivery was used for the single required journey. The other methods and account registration were observed as options.

## Latest automated execution

**TC-P2-01** passed on 6 December 2026 (IST) in headed Chromium with one worker and zero retries in **17.775 seconds**. The test added two Combination Pliers and one Claw Hammer with Shock Reduction Grip. The expected cart total was **$41.71** and the displayed cart total was **$41.71**. Guest checkout, the Cash on Delivery check, and verification of a nonempty demo invoice number passed.

Both primary products were available in the latest run. An earlier successful run exercised the first fallback before the cart add. Playwright MCP separately verified that Claw Hammer accepted one unit. The post-rejection cart guard and second fallback remain unverified in the complete checkout. Catalogue availability and prices can change between runs.
