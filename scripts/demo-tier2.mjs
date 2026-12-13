// M11 lecture 11.C demo — tier 2 on a live page: tier 1 first, then the a11y tree goes to the LLM.
// Run: LLM_BACKEND=claude-cli npm run demo:tier2 -- "http://localhost:3000/#/contact" "the customer feedback form submit button"
// (tiers are TypeScript, so this runs through tsx; needs Juice Shop up for that URL: npm run juice-shop:up)
import { chromium } from '@playwright/test';
import { compressSnapshot, parseAriaSnapshot } from '../shared/tiered-ai/aria.ts';
import { estimateTextTokens } from '../shared/tiered-ai/cost-log.ts';
import {
  openTarget,
  printBackend,
  printTier1,
  printTier2,
  recordLlmCalls,
} from './lib/tier-demo.mjs';

const [url, query, ...extra] = process.argv.slice(2);
if (!url || !query || extra.length > 0) {
  throw new Error(
    `usage: demo-tier2.mjs <url> "<query>"; got ${JSON.stringify(process.argv.slice(2))}`,
  );
}

const calls = recordLlmCalls();
const browser = await chromium.launch();
const page = await openTarget(browser, url);

printBackend();
console.log(`Page: ${url}`);
console.log(`Query: "${query}"`);

const tier1 = await printTier1(page, query);
if (tier1 === null) {
  const raw = await page.ariaSnapshot();
  const compressed = compressSnapshot(raw);
  const [rawTokens, compressedTokens] = [raw, compressed].map(estimateTextTokens);
  console.log(
    `Snapshot: ${parseAriaSnapshot(raw).length} nodes → ${parseAriaSnapshot(compressed).length} after pruning; ` +
      `~${rawTokens} → ~${compressedTokens} tokens (${Math.round((1 - compressedTokens / rawTokens) * 100)}% smaller)`,
  );
  await printTier2(page, query, calls);
}

await browser.close();
