# Nicobar QA assignment

Part 1 is available in [the risk-based test strategy](tests/test-strategy/promotion-scenarios.md). Part 2 implements the [demo checkout scenario](tests/test-scenarios/scenarios.md) on Practice Software Testing.

## Install and run

From the project root, use Node.js 22 with npm. The commands below use PowerShell on Windows. On macOS and Linux, use `npm` and `npx` in place of `npm.cmd` and `npx.cmd`. On Linux, use `npx playwright install --with-deps chromium` if browser system dependencies are missing. Dependency installation and the test require internet access.

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run typecheck
npm.cmd test -- tests/e2e/checkout.spec.ts --list --reporter=list
```

Run the test in headed Chromium. It uses synthetic guest and billing data and creates a demo order using Cash on Delivery on Practice Software Testing.

```powershell
npm.cmd test -- tests/e2e/checkout.spec.ts --project=chromium --headed --workers=1 --retries=0
```

Omit `--headed` for headless execution. The default HTML report is in `playwright-report/`, and failure artifacts are in `test-results/`.

## Verification status

**TC-P2-01** passed on 6 December 2026 (IST) in headed Chromium with one worker and zero retries. The test took **17.775 seconds** and checked out with two Combination Pliers and one Claw Hammer with Shock Reduction Grip. The expected cart total was **$41.71** and the displayed cart total was **$41.71**. Guest checkout, the Cash on Delivery check, and verification of a nonempty demo invoice number passed. TypeScript typecheck passed.

Each product slot has one primary and one alternative in `test-data/demo-checkout.ts`. The test tries the primary first and logs a warning before trying the alternative when stock is insufficient. If the cart rejects an add for stock, the test checks the persisted item names and quantities before proceeding. Both unavailable products produce an error that names the pair and requested quantity. Search and unrelated cart failures surface directly. The selected product names and prices come from the product pages and drive the cart assertions.

Both primary products were available in the latest run. An earlier successful run exercised the first fallback before the cart add. Verification of the post-rejection cart guard and the second fallback remains pending. Playwright MCP separately verified that the second alternative, Claw Hammer, accepted one unit. Part 1 contains 15 designed scenarios. Nicobar promotion qualification, populated cart and checkout, and the planned integration and order flows remain unverified.

## Logging and debugging

- The console shows INFO, WARN and ERROR by default. Set `$env:LOG_LEVEL = 'debug'` before the run to include DEBUG. The value controls console verbosity.
- `logs/execution.log` captures search terms, selected products, cart actions, successful grand-total reconciliation in cents, and checkout milestones.
- `logs/error.log` captures failure status, source locations, and available artifact paths. Both files rotate at approximately 1 MiB with up to three files per stream, including the active file. Logs append across runs and use UTC timestamps.
- Open the listed trace with `npx.cmd playwright show-trace "<trace path>"`, or use `npx.cmd playwright show-report` to see assertion details, including expected and received amounts for price mismatches.
- Keep `./utils/checkout-reporter.ts` in the list when overriding `--reporter` so test lifecycle and failure logging stay enabled. Raw checkout assertion output and form values stay out of Winston logs.

## Assignment questions

1. **What did you choose not to do, and why?** I limited Nicobar work to public storefront inspection because the assignment restricts production interactions. The demo scenario validates displayed prices and totals because the demo does not implement Nicobar’s offer.
2. **What is the weakest part of your submission?** The demo uses a live catalogue. Stock changes can prevent the named products from reaching checkout, and the rejection path remains unverified end to end. Nicobar’s populated cart and checkout remain unverified, and promotion edge cases depend on approved campaign rules.
3. **Where was AI wrong, and how did you catch it?** During drafting, a quantity-decrease step was paired with a threshold-loss expectation even though two distinct eligible items remained. Reviewing the cart after each edit exposed the mismatch. The strategy now checks both transitions independently. A headed checkout run also exposed a cart row locator that matched zero rows. The failure snapshot showed both products and their quantity controls, which now identify product rows.
