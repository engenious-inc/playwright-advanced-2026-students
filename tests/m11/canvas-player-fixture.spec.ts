import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import { tieredClick, tieredLocate } from '../../shared/tiered-ai/tiered-locator.js';
import { __setLlmClientForTest } from '../../shared/tiered-ai/llm-client.js';
import { tier1Locate } from '../../shared/tiered-ai/tier1-deterministic.js';
import { fakeClient } from './helpers/fake-llm.js';
import { useChallengeLifecycle } from './helpers/challenge-lifecycle.js';

/**
 * M11 11.D — the canvas player fixture the live demo (`npm run demo:canvas`) runs on.
 * Offline: a scripted LLM stands in for tier 3. These specs prove the fixture itself, so the
 * recorded demo's pass means something: nothing in the accessibility tree, and the state flips
 * only when the click lands on the play button's pixels.
 */

useChallengeLifecycle();

const FIXTURE = join(import.meta.dirname, 'fixtures', 'canvas-player.html');
const QUERY = 'Play button on the video player';

type Box = { x: number; y: number; width: number; height: number };

async function openPlayer(page: Page): Promise<Box> {
  await page.setContent(await readFile(FIXTURE, 'utf8'));
  return page.evaluate(() => (window as unknown as { playButtonBox: Box }).playButtonBox);
}

test('the accessibility tree holds nothing, so tier 1 has nothing to match', async ({ page }) => {
  await openPlayer(page);
  expect(await page.ariaSnapshot()).toBe('');
  expect(await tier1Locate(page, QUERY)).toBeNull();
});

test('a click on the play button flips the canvas state; a click elsewhere does not', async ({
  page,
}) => {
  const box = await openPlayer(page);
  const player = page.locator('#player');

  await page.mouse.click(box.x + 400, box.y - 200);
  await expect(player).toHaveAttribute('data-state', 'paused');

  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(player).toHaveAttribute('data-state', 'playing');
});

test('with tier 2 empty-handed the orchestrator answers from tier 3 and the click starts playback', async ({
  page,
}) => {
  const box = await openPlayer(page);
  __setLlmClientForTest(
    fakeClient({
      tier2: { selector: null, confidence: 0.0 },
      tier3: { ...box, confidence: 0.95 },
    }),
  );

  expect(await tieredLocate(page, QUERY)).toEqual({
    kind: 'coords',
    location: { ...box, confidence: 0.95, tier: 3 },
  });
  await tieredClick(page, QUERY);
  await expect(page.locator('#player')).toHaveAttribute('data-state', 'playing');
});
