// M11 lecture 11.B demo — tier 1 on a local fixture page: cold vs warm latency and cache hit/miss.
// Run: npm run demo:tier1   (tier 1 is TypeScript, so this runs through tsx; no API key, no Juice Shop)
import { chromium } from '@playwright/test';
import { tier1CacheSize, tier1Locate } from '../shared/tiered-ai/tier1-deterministic.ts';

const FIXTURE = `
<main>
  <h1>Storefront</h1>
  <article aria-label="Apple Juice product card"><button>Add to basket</button></article>
  <article aria-label="Banana Juice product card"><button>Add to basket</button></article>
  <form aria-label="Customer feedback">
    <label>Comment <textarea></textarea></label>
    <button type="submit">Submit</button>
  </form>
</main>`;

const RUNS = [
  { query: 'Apple Juice product card', note: '' },
  { query: 'Apple Juice product card', note: ' (second call)' },
  { query: 'the customer feedback form submit button', note: '' },
];

async function timedLocate(page, query) {
  const sizeBefore = tier1CacheSize();
  const started = performance.now();
  const result = await tier1Locate(page, query);
  const latencyMs = Math.round(performance.now() - started);
  const cacheHit = result !== null && tier1CacheSize() === sizeBefore;
  return { result, latencyMs, cacheHit };
}

function describeRun({ result, latencyMs, cacheHit }) {
  if (result === null) return [`  → No match (tier 1 returns null)`, `  → Latency: ${latencyMs}ms`];
  const outcome = cacheHit
    ? [`  → Cache HIT`]
    : [
        `  → Cache MISS`,
        `  → Fuzzy match: ${result.selector} (confidence ${result.confidence.toFixed(2)})`,
      ];
  return [...outcome, `  → Latency: ${latencyMs}ms`];
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(FIXTURE);

for (const { query, note } of RUNS) {
  const run = await timedLocate(page, query);
  console.log(`Query: "${query}"${note}`);
  console.log(describeRun(run).join('\n'));
  console.log('');
}

await browser.close();
