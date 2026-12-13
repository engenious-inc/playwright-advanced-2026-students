// M11 lecture 11.D demo — a canvas-drawn video player with no accessibility signal at all, run through
// the real orchestrator: tier 1 misses, tier 2 has nothing to read, tier 3 finds the play button by sight.
// Run: LLM_BACKEND=claude-cli npm run demo:canvas [-- --box-out <png>]
// Local fixture (tests/m11/fixtures/canvas-player.html): no network, no Juice Shop, no Tubi.
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { tieredLocate } from '../shared/tiered-ai/tiered-locator.ts';
import { clickVisionTarget } from '../shared/tiered-ai/tier3-vision.ts';
import {
  drawBox,
  printBackend,
  printOrchestratorCall,
  printTier1,
  recordLlmCalls,
  timedWithUsage,
} from './lib/tier-demo.mjs';

const FIXTURE_PATH = 'tests/m11/fixtures/canvas-player.html';
const QUERY = 'Play button on the video player';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { 'box-out': { type: 'string' } },
});
if (positionals.length > 0) {
  throw new Error(
    `usage: demo-canvas.mjs [--box-out <png>]; got ${JSON.stringify(process.argv.slice(2))}`,
  );
}

const calls = recordLlmCalls();
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.setContent(await readFile(FIXTURE_PATH, 'utf8'));

const playerState = () => page.locator('#player').getAttribute('data-state');
const snapshot = await page.ariaSnapshot();

printBackend();
console.log(`Page: ${FIXTURE_PATH} (a <canvas> drawing the player; local, no network)`);
console.log(`Query: "${QUERY}"`);
console.log(
  `Accessibility tree: ${snapshot === '' ? 'empty' : snapshot.split('\n').length + ' lines'}`,
);
const before = await playerState();
console.log(`Before: canvas state=${before}`);

await printTier1(page, QUERY);

console.log('Orchestrator: tieredLocate(page, query)');
const { result, records } = await timedWithUsage(() => tieredLocate(page, QUERY));
if (records.length !== calls.length) {
  throw new Error(`usage log has ${records.length} records for ${calls.length} model calls`);
}
records.forEach((record, index) => printOrchestratorCall(page, record, calls[index]));
if (result.kind !== 'coords') {
  throw new Error(
    `Expected tier 3 coordinates from the canvas player, got ${JSON.stringify(result)}`,
  );
}

if (values['box-out']) {
  const image = calls.at(-1).request.messages[0].content.find((block) => block.type === 'image');
  await drawBox(browser, image.source.data, result.location, values['box-out']);
  console.log(`Box drawn on the screenshot the model saw: ${values['box-out']}`);
}
const { x, y, width, height } = result.location;
console.log(
  `Click: centre of the box (${x + Math.floor(width / 2)}, ${y + Math.floor(height / 2)})`,
);
await clickVisionTarget(page, result.location);

const after = await playerState();
if (after !== 'playing') {
  throw new Error(`Click did not start playback: canvas state is "${after}", expected "playing"`);
}
console.log(`State: PASS canvas state=${after} (was ${before})`);

await browser.close();
