import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';
import { breaker, readTrippedTiers, statePath } from '../../shared/tiered-ai/circuit-breaker.js';
import AiDegradedReporter from '../../shared/reporters/AiDegradedReporter.js';
import { isolateBreakerState } from './helpers/isolate-breaker-state.js';

/**
 * M11 — the breaker-state hand-off that makes the AI DEGRADED banner real (11.E).
 * A child process stands in for a Playwright worker; this process stands in for the
 * runner that hosts the reporter.
 */

isolateBreakerState();

const TRIP_SCRIPT = join(import.meta.dirname, 'helpers', 'trip-breaker.ts');

function tripInChildProcess(tier: 'tier2' | 'tier3'): void {
  execFileSync(process.execPath, ['--import', 'tsx', TRIP_SCRIPT, tier], {
    env: process.env,
    stdio: 'pipe',
  });
}

function captureWarnings(run: () => void): string {
  const lines: string[] = [];
  const realWarn = console.warn;
  console.warn = (...args: unknown[]) => lines.push(args.map(String).join(' '));
  run();
  console.warn = realWarn;
  return lines.join('\n');
}

test.describe('M11 breaker state hand-off', () => {
  test('a trip in another process is visible to the reader here', () => {
    expect(readTrippedTiers(statePath())).toEqual([]); // this process never tripped anything
    tripInChildProcess('tier2');
    expect(readTrippedTiers(statePath())).toEqual(['tier2']);
    tripInChildProcess('tier3');
    expect(readTrippedTiers(statePath())).toEqual(['tier2', 'tier3']);
  });

  test('an absent state file means no trips', () => {
    expect(readTrippedTiers(statePath())).toEqual([]);
  });

  test('a corrupt state file throws with the path and contents', () => {
    writeFileSync(statePath(), '{not json', 'utf8');
    expect(() => readTrippedTiers(statePath())).toThrow(statePath());
  });

  test('a state file with an unknown tier throws', () => {
    writeFileSync(statePath(), '{"tier9":{"failures":3,"openedAt":1}}', 'utf8');
    expect(() => readTrippedTiers(statePath())).toThrow('unknown tier "tier9"');
  });

  test('closing or resetting a breaker does not erase the trip record', () => {
    tripInChildProcess('tier2');
    breaker.recordSuccess('tier2');
    breaker.reset();
    expect(readTrippedTiers(statePath())).toEqual(['tier2']);
  });

  test('the reporter prints the tripped tiers at the end of the run', () => {
    tripInChildProcess('tier3');
    const output = captureWarnings(() => new AiDegradedReporter().onEnd());
    expect(output).toContain('[AI DEGRADED] Circuit breaker open during this run: tier3.');
  });

  test('the reporter prints nothing when no breaker tripped', () => {
    expect(captureWarnings(() => new AiDegradedReporter().onEnd())).toBe('');
  });

  test('the reporter clears stale state when a run begins', () => {
    tripInChildProcess('tier2');
    new AiDegradedReporter().onBegin();
    expect(readTrippedTiers(statePath())).toEqual([]);
  });

  test('a trip is recorded in the file this process wrote to', () => {
    const own = join(mkdtempSync(join(tmpdir(), 'm11-own-')), 'state.json');
    process.env.AI_DEGRADED_STATE_FILE = own;
    for (let i = 0; i < 3; i++) breaker.recordFailure('tier3', new Error('x'));
    expect(readTrippedTiers(own)).toEqual(['tier3']);
    breaker.reset();
  });
});
