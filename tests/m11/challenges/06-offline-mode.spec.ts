import { test, expect } from '@playwright/test';
import { tieredLocate } from '../../../shared/tiered-ai/tiered-locator.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { fakeClient } from '../helpers/fake-llm.js';
import { useChallengeLifecycle } from '../helpers/challenge-lifecycle.js';

/**
 * Challenge 6 — OFFLINE_MODE=true.
 *
 * Queries:  one tier 1 can answer, one it cannot.
 * Expected: the first is TIER 1 as usual; the second FAILS with the offline reason. An LLM
 *           client is available in both, and neither tier 2 nor tier 3 is ever called.
 * Proves:   offline mode is a hard stop, not a preference — tests that genuinely need an AI
 *           tier fail loudly instead of pretending one exists (11.E).
 */

useChallengeLifecycle();

const PAGE = '<main><button type="button">Add to basket</button></main>';

test.beforeEach(async ({ page }) => {
  process.env.OFFLINE_MODE = 'true';
  await page.setContent(PAGE);
});

test('challenge 6: offline, tier 1 still answers a clear query', async ({ page }) => {
  const calledTiers: number[] = [];
  __setLlmClientForTest(fakeClient({}, (tier) => calledTiers.push(tier)));

  const result = await tieredLocate(page, 'Add to basket button');

  expect(result).toMatchObject({ kind: 'selector', tier: 1 });
  expect(calledTiers).toEqual([]);
});

test('challenge 6: offline, a tier-1 miss fails without touching the LLM', async ({ page }) => {
  const calledTiers: number[] = [];
  __setLlmClientForTest(
    fakeClient(
      {
        tier2: { selector: 'role=button', confidence: 0.99 },
        tier3: { x: 1, y: 1, width: 1, height: 1, confidence: 0.99 },
      },
      (tier) => calledTiers.push(tier),
    ),
  );

  const result = await tieredLocate(page, 'dispatch the paperwork');

  expect(result).toEqual({ kind: 'fail', reason: 'OFFLINE_MODE — tier 1 only and no match' });
  expect(calledTiers).toEqual([]);
});
