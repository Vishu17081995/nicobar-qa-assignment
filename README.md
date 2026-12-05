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

On 5 December 2026, the updated **TC-P2-01** passed in headed Chromium with zero retries. The test took **18.306 seconds**, with **1 passed and 0 failed**. The expected and displayed cart totals were both **$41.71**. Guest checkout, the Cash on Delivery check, and demo invoice verification all passed.

Both preferred products were available. Stock rejection, preservation of the cart count after rejection, substitute selection, and exhaustion of all candidates remain unverified end to end. Repeated and zero-result searches were checked separately during interactive inspection. The automated run used the desktop guest flow with Cash on Delivery. Signed-in checkout, other payment methods, and mobile execution are outside that result. Part 1 contains 15 designed scenarios. Nicobar promotion qualification, populated cart and checkout, and the planned integration and order flows remain unverified.

## Logging and debugging

- The console shows INFO, WARN and ERROR by default. Set `$env:LOG_LEVEL = 'debug'` before the run to include DEBUG. The value controls console verbosity.
- `logs/execution.log` captures all four levels, including search result counts, cart line calculations and checkout milestones. Prices are logged in cents.
- `logs/error.log` captures ERROR entries, including expected and last-observed cents for failed pricing checks. If no amount could be read, the log records it as unavailable. Each file rotates at approximately 1 MiB with up to three files per stream, including the active file. Logs append across runs and use UTC timestamps.
- Start with the test status and failure message in `logs/error.log`. Open the listed trace with `npx.cmd playwright show-trace "<trace path>"`, or use `npx.cmd playwright show-report` to view the HTML report. Logs list available on-disk attachments after Playwright finishes recording them.
- Keep `./utils/checkout-reporter.ts` in the list when overriding `--reporter` so test lifecycle and failure logging stay enabled. The reporter records the failing step and stack frames for checkout failures. Form data, payment credentials, and raw checkout assertion output stay out of Winston logs.

## Assignment questions

1. **What did you choose not to do, and why?** I limited Nicobar work to public storefront inspection because the assignment restricts production interactions. The demo scenario validates displayed prices and totals because the demo does not implement Nicobar’s offer.
2. **What is the weakest part of your submission?** The demo uses a live catalogue, so the successful checkout leaves the stock-rejection fallback unverified. Nicobar’s populated cart and checkout remain unverified, and promotion edge cases depend on approved campaign rules.
3. **Where was AI wrong, and how did you catch it?** During drafting, a quantity-decrease step was paired with a threshold-loss expectation even though two distinct eligible items remained. Reviewing the cart after each edit exposed the mismatch. The strategy now checks both transitions independently. A headed checkout run also exposed a cart row locator that matched zero rows. The failure snapshot showed both products and their quantity controls, which now identify product rows.
