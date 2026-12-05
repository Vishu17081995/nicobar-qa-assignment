import { once } from 'node:events';
import { relative } from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { logger } from './logger.js';

function isCheckout(test: TestCase): boolean {
  const testPath = relative(process.cwd(), test.location.file);
  const normalizedPath = testPath.replaceAll('\\', '/');
  return normalizedPath === 'tests/e2e/checkout.spec.ts';
}

export default class CheckoutReporter implements Reporter {
  private loggedCheckout = false;

  onTestBegin(test: TestCase, result: TestResult): void {
    if (!isCheckout(test)) {
      return;
    }
    this.loggedCheckout = true;
    logger.info(`Test started [${test.parent.project()?.name}, attempt ${result.retry + 1}] ${test.title}`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    if (!isCheckout(test)) {
      return;
    }
    this.loggedCheckout = true;
    const projectName = test.parent.project()?.name;
    const attempt = result.retry + 1;
    const status = `Test completed with status ${result.status} [${projectName}, attempt ${attempt}, ${result.duration} ms] ${test.title}`;
    if (result.status === 'passed' || result.status === 'skipped') {
      logger.info(status);
      return;
    }

    const details = [status];
    const sourceLocation = /^\s+at .*\.(?:ts|js):\d+:\d+\)?$/;
    // The Playwright report has the full error. Keep form values out of the log.
    for (const error of result.errors) {
      if (!error.stack) {
        continue;
      }
      const stackLines = error.stack.split(/\r?\n/);
      for (const line of stackLines) {
        if (sourceLocation.test(line)) {
          details.push(line);
        }
      }
    }
    for (const attachment of result.attachments) {
      if (attachment.path) {
        const artifactPath = relative(process.cwd(), attachment.path);
        details.push(`Artifact (${attachment.name}): ${artifactPath}`);
      }
    }
    logger.error(details.join('\n'));
  }

  async onEnd(): Promise<void> {
    if (!this.loggedCheckout) {
      return;
    }
    // Listen before closing the logger so we can wait for buffered log messages.
    const finished = once(logger, 'finish');
    logger.end();
    await finished;
  }
}
