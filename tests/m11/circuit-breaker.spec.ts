import { test, expect } from '@playwright/test';
import { breaker } from '../../shared/tiered-ai/circuit-breaker.js';
import { isolateBreakerState } from './helpers/isolate-breaker-state.js';

isolateBreakerState();

test.describe('M11 circuit breaker', () => {
  test.beforeEach(() => {
    breaker.reset();
  });

  test('opens after three failures', () => {
    breaker.recordFailure('tier2', new Error('fail 1'));
    breaker.recordFailure('tier2', new Error('fail 2'));
    expect(breaker.isOpen('tier2')).toBe(false);
    breaker.recordFailure('tier2', new Error('fail 3'));
    expect(breaker.isOpen('tier2')).toBe(true);
    expect(breaker.allows('tier2')).toBe(false);
  });

  test('success resets failure count', () => {
    breaker.recordFailure('tier3', new Error('fail'));
    breaker.recordFailure('tier3', new Error('fail'));
    breaker.recordSuccess('tier3');
    breaker.recordFailure('tier3', new Error('fail'));
    expect(breaker.isOpen('tier3')).toBe(false);
  });

  test('half-open grants exactly one trial after the recovery window', () => {
    const realNow = Date.now;
    try {
      let clock = 1_000_000;
      Date.now = () => clock;
      breaker.recordFailure('tier2', new Error('1'));
      breaker.recordFailure('tier2', new Error('2'));
      breaker.recordFailure('tier2', new Error('3'));
      expect(breaker.isOpen('tier2')).toBe(true);
      expect(breaker.allows('tier2')).toBe(false); // still inside the window
      clock += 60_001; // advance past RECOVERY_WINDOW_MS
      expect(breaker.allows('tier2')).toBe(true); // the single trial
      expect(breaker.allows('tier2')).toBe(false); // no second grant
    } finally {
      Date.now = realNow;
    }
  });

  test('half-open success closes, failure re-opens', () => {
    const realNow = Date.now;
    try {
      let clock = 2_000_000;
      Date.now = () => clock;
      for (let i = 0; i < 3; i++) breaker.recordFailure('tier3', new Error('x'));
      clock += 60_001;
      expect(breaker.allows('tier3')).toBe(true);
      breaker.recordSuccess('tier3');
      expect(breaker.isOpen('tier3')).toBe(false);
      for (let i = 0; i < 3; i++) breaker.recordFailure('tier3', new Error('x'));
      clock += 60_001;
      expect(breaker.allows('tier3')).toBe(true);
      breaker.recordFailure('tier3', new Error('trial failed'));
      expect(breaker.isOpen('tier3')).toBe(true);
    } finally {
      Date.now = realNow;
    }
  });
});
