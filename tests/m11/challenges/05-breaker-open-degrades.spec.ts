import { test, expect } from '@playwright/test';
import { tieredLocate } from '../../../shared/tiered-ai/tiered-locator.js';
import { breaker } from '../../../shared/tiered-ai/circuit-breaker.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { fakeClient } from '../helpers/fake-llm.js';
import { useChallengeLifecycle } from '../helpers/challenge-lifecycle.js';

/**
 * Challenge 5 — the LLM provider is down for tier 2.
 *
 * Queries:  three tier-1 misses, then a fourth.
 * Expected: TIER 3 each time (tier 2 throws), and from the fourth query on TIER 2 IS
 *           SKIPPED: three failures open its breaker, so only tier 3 is attempted.
 *           With both breakers open the chain degrades to tier 1 alone and a miss fails
 *           without a single LLM call.
 * Proves:   the 11.E breaker contract through the real orchestrator, not by poking the
 *           breaker directly.
 */

useChallengeLifecycle();

const VISION_BOX = { x: 5, y: 6, width: 7, height: 8, confidence: 0.9 };
const MISSES = ['dispatch the paperwork', 'rotate the moon', 'summon the elevator'];

test('challenge 5: three tier-2 failures open its breaker and tier 2 is skipped from then on', async ({
  page,
}) => {
  await page.setContent('<main><button type="button">Submit</button></main>');
  const calledTiers: number[] = [];
  __setLlmClientForTest(fakeClient({ tier3: VISION_BOX }, (tier) => calledTiers.push(tier)));

  for (const query of MISSES) {
    const result = await tieredLocate(page, query);
    expect(result.kind).toBe('coords'); // tier 2 threw; tier 3 still answered
  }
  expect(breaker.isOpen('tier2')).toBe(true);
  expect(breaker.isOpen('tier3')).toBe(false);

  calledTiers.length = 0;
  const fourth = await tieredLocate(page, 'park the car');

  expect(fourth).toEqual({ kind: 'coords', location: { ...VISION_BOX, tier: 3 } });
  expect(calledTiers).toEqual([3]);
});

test('challenge 5: with both breakers open a tier-1 miss fails without any LLM call', async ({
  page,
}) => {
  await page.setContent('<main><button type="button">Submit</button></main>');
  for (let i = 0; i < 3; i++) {
    breaker.recordFailure('tier2', new Error('outage'));
    breaker.recordFailure('tier3', new Error('outage'));
  }
  const calledTiers: number[] = [];
  __setLlmClientForTest(
    fakeClient(
      { tier2: { selector: 'role=button', confidence: 0.99 }, tier3: VISION_BOX },
      (tier) => calledTiers.push(tier),
    ),
  );

  const result = await tieredLocate(page, 'dispatch the paperwork');

  expect(result).toEqual({ kind: 'fail', reason: 'All tiers exhausted or breakers open' });
  expect(calledTiers).toEqual([]);
});
