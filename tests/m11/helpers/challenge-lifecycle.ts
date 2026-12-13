import { test } from '@playwright/test';
import { breaker } from '../../../shared/tiered-ai/circuit-breaker.js';
import { __setLlmClientForTest } from '../../../shared/tiered-ai/llm-client.js';
import { _resetTier1Cache } from '../../../shared/tiered-ai/tier1-deterministic.js';
import { isolateBreakerState } from './isolate-breaker-state.js';

/**
 * Every challenge starts from the same clean state: empty tier 1 cache, closed breakers,
 * no OFFLINE_MODE, no injected client, and a private breaker hand-off file.
 */
export function useChallengeLifecycle(): void {
  isolateBreakerState();

  test.beforeEach(() => {
    _resetTier1Cache();
    breaker.reset();
    delete process.env.OFFLINE_MODE;
  });

  test.afterEach(() => {
    __setLlmClientForTest(undefined);
    breaker.reset();
    _resetTier1Cache();
    delete process.env.OFFLINE_MODE;
  });
}
