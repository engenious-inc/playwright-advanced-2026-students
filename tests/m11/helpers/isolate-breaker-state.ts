import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from '@playwright/test';

/**
 * Specs that trip the circuit breaker on purpose call this once at the top of the file.
 * Each test then writes its trips to a private temp file, so they never reach the
 * `AiDegradedReporter` that reads the real hand-off file at the end of the run.
 */
export function isolateBreakerState(): void {
  test.beforeEach(() => {
    process.env.AI_DEGRADED_STATE_FILE = join(
      mkdtempSync(join(tmpdir(), 'm11-breaker-state-')),
      'state.json',
    );
  });

  test.afterEach(() => {
    delete process.env.AI_DEGRADED_STATE_FILE;
  });
}
