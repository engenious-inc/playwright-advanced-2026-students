// Shared plumbing for scripts/demo-tier2.mjs and scripts/demo-tier3.mjs (M11 lectures 11.C / 11.D).
// Run through tsx: the tiers are TypeScript.
import { readFile } from 'node:fs/promises';
import { USAGE_LOG_PATH, pngDimensions } from '../../shared/tiered-ai/cost-log.ts';
import {
  __setLlmClientForTest,
  getLlmClient,
  selectedBackend,
} from '../../shared/tiered-ai/llm-client.ts';
import { parseSelectorResponse, parseVisionResponse } from '../../shared/tiered-ai/parse.ts';
import { tier1Locate } from '../../shared/tiered-ai/tier1-deterministic.ts';
import {
  CONFIDENCE_THRESHOLD as TIER2_THRESHOLD,
  MODEL as TIER2_MODEL,
  tier2Locate,
} from '../../shared/tiered-ai/tier2-a11y-llm.ts';
import {
  CONFIDENCE_THRESHOLD as TIER3_THRESHOLD,
  MODEL as TIER3_MODEL,
  tier3Locate,
} from '../../shared/tiered-ai/tier3-vision.ts';

// The orchestrator's tier-1 gate (shared/tiered-ai/tiered-locator.ts hard-codes the same 0.85).
export const TIER1_GATE = 0.85;

const BACKEND_NOTE = {
  sdk: 'sdk (Anthropic API key)',
  'claude-cli': 'claude-cli (Claude Code login, no API key; not the SDK)',
};

export function printBackend() {
  console.log(`Backend: ${BACKEND_NOTE[selectedBackend()]}`);
}

/** Wraps the real client so each call's request and raw reply text can be shown and drawn on. */
export function recordLlmCalls() {
  const real = getLlmClient();
  if (real === null) {
    throw new Error('No LLM backend: set LLM_BACKEND=claude-cli or a valid ANTHROPIC_API_KEY');
  }
  const calls = [];
  __setLlmClientForTest({
    messages: {
      create: async (params) => {
        const response = await real.messages.create(params);
        const [first] = response.content;
        calls.push({ request: params, replyText: first?.type === 'text' ? first.text : '' });
        return response;
      },
    },
  });
  return calls;
}

async function readUsageRecords() {
  const raw = await readFile(USAGE_LOG_PATH, 'utf8').catch((err) => {
    if (err.code === 'ENOENT') return '';
    throw err;
  });
  return raw
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => JSON.parse(line));
}

/** Runs `fn` and returns its result with the usage-log records it appended and its wall time. */
export async function timedWithUsage(fn) {
  const before = (await readUsageRecords()).length;
  const started = performance.now();
  const result = await fn();
  const latencyMs = Math.round(performance.now() - started);
  const records = (await readUsageRecords()).slice(before);
  return { result, latencyMs, records };
}

export function printUsage(record) {
  console.log(`  → Latency: ${(record.latencyMs / 1000).toFixed(1)}s for the LLM call`);
  console.log(
    `  → Payload cost: $${record.payloadCostUsd.toFixed(4)} (${record.backend}, model ${record.model})`,
  );
  console.log(
    `  → Tokens as reported: ${record.inputTokens} in / ${record.outputTokens} out` +
      (record.backend === 'claude-cli' ? ' (input includes fixed Claude Code context)' : ''),
  );
}

/** Juice Shop opens a welcome dialog and a cookie banner a moment after load; both hide the page. */
async function dismissJuiceShopBanners(page) {
  await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
  await page.getByRole('button', { name: 'dismiss cookie message' }).click();
}

/** Polls the a11y snapshot until two reads 500ms apart match, so the tiers see the finished page. */
async function waitForStableSnapshot(page) {
  let previous = await page.ariaSnapshot();
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const current = await page.ariaSnapshot();
    if (current === previous) return;
    previous = current;
  }
  throw new Error(`Accessibility snapshot still changing after 10s on ${page.url()}`);
}

// playwright.config.ts documents why: Tubi serves no playable video to a "HeadlessChrome" user agent.
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36';

export async function openTarget(browser, url) {
  const context = await browser.newContext({
    userAgent: USER_AGENT,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const juiceShopOrigin = new URL(process.env.JUICE_SHOP_BASE_URL ?? 'http://localhost:3000')
    .origin;
  if (new URL(url).origin === juiceShopOrigin) await dismissJuiceShopBanners(page);
  await waitForStableSnapshot(page);
  return page;
}

export async function printTier1(page, query) {
  const started = performance.now();
  const result = await tier1Locate(page, query);
  const latencyMs = Math.round(performance.now() - started);
  if (result === null) {
    console.log(`Tier 1: MISS (nothing above the match floor), ${latencyMs}ms`);
    return null;
  }
  if (result.confidence >= TIER1_GATE) {
    console.log(
      `Tier 1: ANSWERED ${result.selector} (confidence ${result.confidence.toFixed(2)}), ${latencyMs}ms`,
    );
    return result;
  }
  console.log(
    `Tier 1: MISS (best guess ${result.selector} at ${result.confidence.toFixed(2)}, ` +
      `under the ${TIER1_GATE} gate), ${latencyMs}ms`,
  );
  return null;
}

/** Draws the returned box on the exact screenshot the model was sent. */
export async function drawBox(browser, pngBase64, box, outPath) {
  const { width, height } = pngDimensions(Buffer.from(pngBase64, 'base64'));
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(
    `<body style="margin:0"><img src="data:image/png;base64,${pngBase64}" style="display:block">` +
      `<div style="position:absolute;left:${box.x}px;top:${box.y}px;width:${box.width}px;` +
      `height:${box.height}px;box-sizing:border-box;border:4px solid #ff2d55"></div></body>`,
  );
  await page.screenshot({ path: outPath });
  await page.close();
}

/** Runs tier 2, printing the model's raw reply, what the page says about the selector, and the cost. */
export async function printTier2(page, query, calls) {
  console.log(`Tier 2: LLM call to ${TIER2_MODEL}`);
  const { result, latencyMs, records } = await timedWithUsage(() => tier2Locate(page, query));
  const reply = calls.at(-1).replyText;
  console.log(`  → Reply: ${reply.trim()}`);
  if (result === null) {
    const parsed = parseSelectorResponse(reply);
    const seen = parsed === null ? 'unparseable reply' : `confidence ${parsed.confidence}`;
    console.log(`  → Tier 2: MISS (${seen} under ${TIER2_THRESHOLD})`);
  } else {
    const matches = await page.locator(result.selector).count();
    console.log(
      `  → Tier 2: ANSWERED ${result.selector} (confidence ${result.confidence.toFixed(2)})`,
    );
    console.log(`  → Selector resolves to ${matches} element(s) on the page`);
  }
  console.log(`  → Tier latency: ${latencyMs}ms (snapshot + call)`);
  for (const record of records) printUsage(record);
  return result;
}

/** Runs tier 3 and returns the box with the screenshot the model was sent (or a null box on a miss). */
export async function printTier3(page, query, calls) {
  const { width, height } = page.viewportSize();
  console.log(`Tier 3: screenshot ${width}x${height}, vision call to ${TIER3_MODEL}`);
  const { result, latencyMs, records } = await timedWithUsage(() => tier3Locate(page, query));
  const { replyText, request } = calls.at(-1);
  console.log(`  → Reply: ${replyText.trim()}`);
  if (result === null) {
    const parsed = parseVisionResponse(replyText);
    const seen = parsed === null ? 'unparseable reply' : `confidence ${parsed.confidence}`;
    console.log(`  → Tier 3: MISS (${seen} under ${TIER3_THRESHOLD})`);
  } else {
    const centre = `(${result.x + Math.floor(result.width / 2)}, ${result.y + Math.floor(result.height / 2)})`;
    console.log(
      `  → Tier 3: ANSWERED box x=${result.x} y=${result.y} w=${result.width} h=${result.height}, ` +
        `centre ${centre}, confidence ${result.confidence.toFixed(2)}`,
    );
  }
  console.log(`  → Tier latency: ${latencyMs}ms (screenshot + call)`);
  for (const record of records) printUsage(record);
  const image = request.messages[0].content.find((block) => block.type === 'image');
  return { result, screenshotBase64: image.source.data };
}

/** Prints one LLM call the orchestrator made: the tier that made it, the raw reply and the cost. */
export function printOrchestratorCall(page, record, call) {
  const reply = call.replyText.trim();
  if (record.tier === 2) {
    console.log(`Tier 2: LLM call to ${record.model}`);
    console.log(`  → Reply: ${reply}`);
    const parsed = parseSelectorResponse(reply);
    const answered =
      parsed !== null && parsed.selector !== null && parsed.confidence >= TIER2_THRESHOLD;
    console.log(
      answered
        ? `  → Tier 2: ANSWERED ${parsed.selector} (confidence ${parsed.confidence})`
        : `  → Tier 2: MISS (no selector at confidence ${TIER2_THRESHOLD} or above)`,
    );
  } else {
    const { width, height } = page.viewportSize();
    console.log(`Tier 3: screenshot ${width}x${height}, vision call to ${record.model}`);
    console.log(`  → Reply: ${reply}`);
    const parsed = parseVisionResponse(reply);
    const answered = parsed !== null && parsed.confidence >= TIER3_THRESHOLD;
    console.log(
      answered
        ? `  → Tier 3: ANSWERED box x=${parsed.x} y=${parsed.y} w=${parsed.width} h=${parsed.height}, ` +
            `centre (${parsed.x + Math.floor(parsed.width / 2)}, ${parsed.y + Math.floor(parsed.height / 2)}), ` +
            `confidence ${parsed.confidence.toFixed(2)}`
        : `  → Tier 3: MISS (confidence under ${TIER3_THRESHOLD})`,
    );
  }
  printUsage(record);
}
