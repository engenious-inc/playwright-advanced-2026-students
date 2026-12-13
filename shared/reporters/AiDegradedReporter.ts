import type { Reporter } from '@playwright/test/reporter';
import { clearTrippedState, readTrippedTiers, statePath } from '../tiered-ai/circuit-breaker.js';

/**
 * Warns when tier-2/tier-3 circuit breakers tripped during a run.
 * Referenced in M11 lecture 11.E.
 *
 * Tests run in worker processes and this reporter runs in the runner process, so the
 * in-memory `breaker` singleton here never sees a worker's trips. Workers record each
 * trip in a small JSON file instead (see `circuit-breaker.ts`); we clear it when the
 * run begins so a previous run's state can never leak into this one, and read it back
 * at the end.
 */
export default class AiDegradedReporter implements Reporter {
  onBegin(): void {
    clearTrippedState(statePath());
  }

  onEnd(): void {
    const tripped = readTrippedTiers(statePath());
    if (tripped.length === 0) return;
    console.warn(`\n[AI DEGRADED] Circuit breaker open during this run: ${tripped.join(', ')}.`);
    console.warn(
      'Tests that depended on tier-2 or tier-3 locators may have used tier-1 fallbacks.',
    );
    console.warn('Review carefully before merging.');
  }
}
