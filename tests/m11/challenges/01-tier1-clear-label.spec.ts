import { test, expect } from '@playwright/test';
import { tieredLocate } from '../../../shared/tiered-ai/tiered-locator.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { fakeClient } from '../helpers/fake-llm.js';
import { useChallengeLifecycle } from '../helpers/challenge-lifecycle.js';

/**
 * Challenge 1 — a clearly labelled button.
 *
 * Query:    "Add to basket button"
 * Expected: TIER 1. Every word of the query appears in the button's role and accessible
 *           name, so the token-overlap score is 1.0, above the orchestrator's 0.85 gate.
 * Proves:   a well-labelled element never costs an LLM call, even when an LLM is available.
 */

useChallengeLifecycle();

test('challenge 1: a clear label is answered by tier 1 and never calls the LLM', async ({
  page,
}) => {
  await page.setContent('<main><button type="button">Add to basket</button></main>');
  const calledTiers: number[] = [];
  __setLlmClientForTest(
    fakeClient(
      {
        tier2: { selector: 'role=button[name="Add to basket"]', confidence: 0.95 },
        tier3: { x: 0, y: 0, width: 10, height: 10, confidence: 0.95 },
      },
      (tier) => calledTiers.push(tier),
    ),
  );

  const result = await tieredLocate(page, 'Add to basket button');

  expect(result).toEqual({
    kind: 'selector',
    selector: 'role=button[name="Add to basket"]',
    confidence: 1,
    tier: 1,
  });
  expect(calledTiers).toEqual([]);
});
