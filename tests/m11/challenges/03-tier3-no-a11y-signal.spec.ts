import { test, expect } from '@playwright/test';
import { tieredClick, tieredLocate } from '../../../shared/tiered-ai/tiered-locator.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { fakeClient } from '../helpers/fake-llm.js';
import { useChallengeLifecycle } from '../helpers/challenge-lifecycle.js';

/**
 * Challenge 3 — a play button that is not in the accessibility tree.
 *
 * Query:    "the play button on the video player"
 * Expected: TIER 3. The play control is an unlabelled, role-less div (the stand-in for a
 *           canvas or overlay player UI). Tier 1 finds no overlap, tier 2's LLM sees nothing
 *           to select and answers null, so only the screenshot can find it.
 * Proves:   vision returns a bounding box, the click lands on its centre, and — the 11.F
 *           safety net — a downstream assertion (the player state) confirms the click.
 */

useChallengeLifecycle();

const PLAYER = `
<main>
  <p>state: paused</p>
  <div style="position:absolute;left:0;top:60px;width:640px;height:360px;background:#222">
    <div style="position:absolute;left:290px;top:150px;width:60px;height:60px;background:#fff"
         onclick="document.querySelector('p').textContent = 'state: playing'"></div>
  </div>
</main>`;

const PLAY_BUTTON_BOX = { x: 290, y: 210, width: 60, height: 60, confidence: 0.94 };

test.beforeEach(async ({ page }) => {
  await page.setContent(PLAYER);
  __setLlmClientForTest(
    fakeClient({
      tier2: { selector: null, confidence: 0.0 },
      tier3: PLAY_BUTTON_BOX,
    }),
  );
});

test('challenge 3: with no a11y signal the answer comes from tier 3 as a bounding box', async ({
  page,
}) => {
  const result = await tieredLocate(page, 'the play button on the video player');
  expect(result).toEqual({ kind: 'coords', location: { ...PLAY_BUTTON_BOX, tier: 3 } });
});

test('challenge 3: the tier-3 click starts playback, confirmed by a downstream assertion', async ({
  page,
}) => {
  await tieredClick(page, 'the play button on the video player');
  await expect(page.getByText('state: playing')).toBeVisible();
});
