import { breaker } from '../../../shared/tiered-ai/circuit-breaker.js';

/**
 * Run as its own process (`node --import tsx trip-breaker.ts <tier2|tier3>`) to play the
 * part of a Playwright worker: trips one breaker, then exits. The parent reads the
 * hand-off file the way the reporter does.
 */
const tier = process.argv[2];
if (tier !== 'tier2' && tier !== 'tier3') {
  throw new Error(`trip-breaker.ts expects "tier2" or "tier3", got ${JSON.stringify(tier)}`);
}
for (let i = 1; i <= 3; i++) breaker.recordFailure(tier, new Error(`failure ${i}`));
