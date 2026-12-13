// M11 lecture 11.D demo — the tiers in order on a live page, then a click and a playback check.
// Run: LLM_BACKEND=claude-cli npm run demo:tier3 -- "https://tubitv.com/movies/339881/state-property" "Play button on the video player"
// Options: --vision-only skips tiers 1 and 2 (stated in the output); --box-out <png> saves the screenshot
// the model saw with the returned box drawn on it. Tubi needs a US IP.
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { clickVisionTarget } from '../shared/tiered-ai/tier3-vision.ts';
import {
  drawBox,
  openTarget,
  printBackend,
  printTier1,
  printTier2,
  printTier3,
  recordLlmCalls,
} from './lib/tier-demo.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { 'vision-only': { type: 'boolean' }, 'box-out': { type: 'string' } },
});
const [url, query, ...extra] = positionals;
if (!url || !query || extra.length > 0) {
  throw new Error(
    `usage: demo-tier3.mjs <url> "<query>" [--vision-only] [--box-out <png>]; got ${JSON.stringify(process.argv.slice(2))}`,
  );
}

const calls = recordLlmCalls();
const browser = await chromium.launch();
const page = await openTarget(browser, url);

const videoState = () =>
  page.evaluate(() => {
    const video = document.querySelector('video');
    return { paused: video.paused, currentTime: video.currentTime, duration: video.duration };
  });

printBackend();
console.log(`Page: ${url}`);
console.log(`Query: "${query}"`);

// Tubi sometimes autoplays on load, at a moment that varies, and a click on a playing player pauses
// it. So: give autoplay up to 8s to show itself, then pause, so the click under test is the only
// thing that can start playback.
await page.locator('video').first().waitFor({ state: 'attached' });
const autoplayDeadline = Date.now() + 8_000;
while ((await videoState()).currentTime === 0 && Date.now() < autoplayDeadline) {
  await new Promise((resolve) => setTimeout(resolve, 250));
}
await page.evaluate(() => document.querySelector('video').pause());
const before = await videoState();
console.log(
  `Before: autoplay ${before.currentTime > 0 ? 'started' : 'did not start'} within 8s; ` +
    `video.pause() called; paused=${before.paused} currentTime=${before.currentTime.toFixed(2)}s`,
);

async function locateAndClick() {
  if (values['vision-only']) {
    console.log('Tiers 1 and 2: SKIPPED by --vision-only (this run shows tier 3 on its own)');
  } else {
    const tier1 = await printTier1(page, query);
    const tier2 = tier1 ?? (await printTier2(page, query, calls));
    if (tier2 !== null) {
      console.log(`Click: ${tier2.selector}`);
      await page.locator(tier2.selector).click({ timeout: 5_000 });
      return;
    }
  }
  const { result, screenshotBase64 } = await printTier3(page, query, calls);
  if (result === null) throw new Error(`All tiers missed on ${url} for "${query}"`);
  if (values['box-out']) {
    await drawBox(browser, screenshotBase64, result, values['box-out']);
    console.log(`Box drawn on the screenshot the model saw: ${values['box-out']}`);
  }
  console.log(
    `Click: centre of the box (${result.x + Math.floor(result.width / 2)}, ${result.y + Math.floor(result.height / 2)})`,
  );
  await clickVisionTarget(page, result);
}

await locateAndClick();

const playing = page.waitForFunction(
  (startedAt) => {
    const video = document.querySelector('video');
    return video !== null && !video.paused && video.currentTime > startedAt + 0.5;
  },
  before.currentTime,
  { timeout: 10_000 },
);
await playing.catch(async (err) => {
  throw new Error(`Playback did not start within 10s: ${JSON.stringify(await videoState())}`, {
    cause: err,
  });
});
const after = await videoState();
console.log(
  `Playback: PASS paused=${after.paused} currentTime=${after.currentTime.toFixed(2)}s ` +
    `(was ${before.currentTime.toFixed(2)}s) duration=${after.duration.toFixed(0)}s`,
);

await browser.close();
