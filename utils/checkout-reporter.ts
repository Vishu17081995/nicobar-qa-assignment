import { once } from 'node:events';
import { relative } from 'node:path';
import { stripVTControlCharacters } from 'node:util';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { logger } from './logger.js';

function isCheckout(test: TestCase): boolean {
  return relative(process.cwd(), test.location.file).replaceAll('\\', '/') === 'tests/e2e/checkout.spec.ts';
}

export default class CheckoutReporter implements Reporter {
  private loggedCheckout = false;

  onTestBegin(test: TestCase, result: TestResult): void {
    if (!isCheckout(test)) return;
    this.loggedCheckout = true;
    logger.info(`Test started [${test.parent.project()?.name}, attempt ${result.retry + 1}] ${test.title}`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    if (!isCheckout(test)) return;
    this.loggedCheckout = true;
    const status = `Test completed with status ${result.status} [${test.parent.project()?.name}, attempt ${result.retry + 1}, ${result.duration} ms] ${test.title}`;
    if (result.status === 'passed' || result.status === 'skipped') {
      logger.info(status);
      return;
    }

    const details = [status];
    for (const error of result.errors) {
      const step = result.steps.find(candidate => candidate.category === 'test.step' && candidate.error?.message === error.message && candidate.error);
      const isShoppingStep = step?.title.startsWith('Search for ') || step?.title.startsWith('Verify the two products');
      // Checkout diagnostics can embed form values in selectors, assertion output and call logs.
      const summary = isShoppingStep && error.message
        ? stripVTControlCharacters(error.message).split(/\r?\n/, 1)[0]
        : `Playwright reported a ${result.status} error during ${step?.title ?? 'test setup, execution or teardown'}`;
      details.push(`Failure: ${summary}`);
      const frames = error.stack?.split(/\r?\n/).filter(line =>
        /^\s+at .*\.(?:ts|js):\d+:\d+\)?$/.test(line),
      );
      if (frames?.length) details.push(...frames);
    }
    for (const { name, path } of result.attachments) {
      if (path) details.push(`Artifact (${name}): ${relative(process.cwd(), path)}`);
    }
    logger.error(details.join('\n'));
  }

  async onEnd(): Promise<void> {
    if (!this.loggedCheckout) return;
    const finished = once(logger, 'finish');
    logger.end();
    await finished;
  }
}
