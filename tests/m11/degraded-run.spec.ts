import { test, expect } from '@playwright/test';
import { tieredLocate } from '../../shared/tiered-ai/tiered-locator.js';
import { _resetTier1Cache } from '../../shared/tiered-ai/tier1-deterministic.js';
import { breaker, readTrippedTiers, statePath } from '../../shared/tiered-ai/circuit-breaker.js';

/**
 * M11 — the 11.E degraded-run demo. Opt-in, so the normal suite stays offline and
 * deterministic:
 *
 *   M11_DEGRADED_DEMO=1 ANTHROPIC_API_KEY=invalid \
 *     npx playwright test tests/m11/degraded-run.spec.ts --project=chromium
 *
 * An invalid key makes the real SDK answer 401 (free). Three `tieredLocate` calls that
 * tier 1 cannot answer fail tier 2 and tier 3 three times each, which trips both
 * breakers. The tiered result is still a clean `fail` — the test passes — and the
 * `AiDegradedReporter` prints the banner when the run ends.
 */

const UNANSWERABLE_QUERIES = [
  'please dispatch the paperwork',
  'the lever that launches the spaceship',
  'the control for rotating the moon',
];

test.describe('M11 degraded run (demo)', () => {
  test.skip(process.env.M11_DEGRADED_DEMO !== '1', 'set M11_DEGRADED_DEMO=1 to run the demo');

  test.beforeEach(() => {
    _resetTier1Cache();
    breaker.reset();
  });

  test('failing LLM calls trip the breakers and the tiered result stays a clean fail', async ({
    page,
  }) => {
    expect(process.env.ANTHROPIC_API_KEY, 'the demo needs ANTHROPIC_API_KEY=invalid').toBeTruthy();
    expect(process.env.LLM_BACKEND, 'the demo drives the SDK path').toBeUndefined();
    await page.setContent('<main><button type="button">Submit</button></main>');

    for (const query of UNANSWERABLE_QUERIES) {
      const result = await tieredLocate(page, query);
      expect(result).toEqual({ kind: 'fail', reason: 'All tiers exhausted or breakers open' });
    }

    expect(breaker.isOpen('tier2')).toBe(true);
    expect(breaker.isOpen('tier3')).toBe(true);
    expect(readTrippedTiers(statePath())).toEqual(['tier2', 'tier3']);
  });
});
