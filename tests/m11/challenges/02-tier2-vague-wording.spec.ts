import { test, expect } from '@playwright/test';
import { tieredLocate } from '../../../shared/tiered-ai/tiered-locator.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { fakeClient } from '../helpers/fake-llm.js';
import { useChallengeLifecycle } from '../helpers/challenge-lifecycle.js';

/**
 * Challenge 2 — the element is in the accessibility tree, the wording is not.
 *
 * Query:    "the control that dispatches the signup"
 * Expected: TIER 2. The button is named "Subscribe"; no query word overlaps its role or
 *           name, so tier 1 returns null. The tree has the element, so the LLM can read it.
 * Proves:   tier 2 resolves what tier 1 cannot when the signal exists but the words differ,
 *           and tier 3 (vision) is never reached.
 */

useChallengeLifecycle();

test('challenge 2: vague wording escalates to tier 2 and stops there', async ({ page }) => {
  await page.setContent(
    '<main><form aria-label="Newsletter"><label>Email <input type="email" /></label>' +
      '<button type="submit">Subscribe</button></form></main>',
  );
  const calledTiers: number[] = [];
  __setLlmClientForTest(
    fakeClient(
      {
        tier2: { selector: 'role=button[name="Subscribe"]', confidence: 0.9 },
        tier3: { x: 0, y: 0, width: 10, height: 10, confidence: 0.95 },
      },
      (tier) => calledTiers.push(tier),
    ),
  );

  const result = await tieredLocate(page, 'the control that dispatches the signup');

  expect(result).toEqual({
    kind: 'selector',
    selector: 'role=button[name="Subscribe"]',
    confidence: 0.9,
    tier: 2,
  });
  expect(calledTiers).toEqual([2]);
});
