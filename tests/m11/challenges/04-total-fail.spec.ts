import { test, expect } from '@playwright/test';
import { tieredClick, tieredLocate } from '../../../shared/tiered-ai/tiered-locator.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { fakeClient } from '../helpers/fake-llm.js';
import { useChallengeLifecycle } from '../helpers/challenge-lifecycle.js';

/**
 * Challenge 4 — an element that is not on the page at all.
 *
 * Query:    "the spaceship launch lever"
 * Expected: NO TIER. Tier 1 finds no overlap, tier 2 answers null with confidence 0, tier 3
 *           answers an empty box with confidence 0. The result is a clean `fail`.
 * Proves:   the chain ends in an explicit failure, never a guessed click — and every tier
 *           was tried exactly once on the way down.
 */

useChallengeLifecycle();

const NOTHING = {
  tier2: { selector: null, confidence: 0.0 },
  tier3: { x: 0, y: 0, width: 0, height: 0, confidence: 0.0 },
};

test('challenge 4: when no tier finds the element the result is a clean fail', async ({ page }) => {
  await page.setContent('<main><button type="button">Submit</button></main>');
  const calledTiers: number[] = [];
  __setLlmClientForTest(fakeClient(NOTHING, (tier) => calledTiers.push(tier)));

  const result = await tieredLocate(page, 'the spaceship launch lever');

  expect(result).toEqual({ kind: 'fail', reason: 'All tiers exhausted or breakers open' });
  expect(calledTiers).toEqual([2, 3]);
});

test('challenge 4: tieredClick turns the fail into an error instead of clicking', async ({
  page,
}) => {
  await page.setContent('<main><button type="button">Submit</button></main>');
  __setLlmClientForTest(fakeClient(NOTHING));

  await expect(tieredClick(page, 'the spaceship launch lever')).rejects.toThrow(
    'tieredClick failed: All tiers exhausted or breakers open',
  );
});
