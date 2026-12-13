import { test, expect } from '@playwright/test';
import {
  _resetTier1Cache,
  tier1CacheSize,
  tier1Locate,
} from '../../shared/tiered-ai/tier1-deterministic.js';

/**
 * M11 — tier 1 cache behaviour (11.B): what gets cached, what a hit looks like, and that
 * the signature hashes the whole accessibility snapshot, so a content change is a miss.
 */
test.describe('M11 tier 1 cache', () => {
  test.beforeEach(() => {
    _resetTier1Cache();
  });

  test('a match is cached once and the second call is a hit', async ({ page }) => {
    await page.setContent('<main><button type="button">Submit</button></main>');
    const first = await tier1Locate(page, 'Submit button');
    expect(tier1CacheSize()).toBe(1);
    const second = await tier1Locate(page, 'Submit button');
    expect(tier1CacheSize()).toBe(1);
    expect(second).toEqual(first);
  });

  test('a miss is not cached', async ({ page }) => {
    await page.setContent('<main><button type="button">Submit</button></main>');
    expect(await tier1Locate(page, 'the spaceship launch lever')).toBeNull();
    expect(tier1CacheSize()).toBe(0);
  });

  test('a content change in the accessibility tree invalidates the cache', async ({ page }) => {
    await page.setContent('<main><button type="button">Submit</button><p>Price 1.99</p></main>');
    await tier1Locate(page, 'Submit button');
    await page.setContent('<main><button type="button">Submit</button><p>Price 2.49</p></main>');
    await tier1Locate(page, 'Submit button');
    expect(tier1CacheSize()).toBe(2);
  });
});
