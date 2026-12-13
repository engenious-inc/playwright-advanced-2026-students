import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * Per-tier circuit breaker.
 * Referenced in M11 lecture 11.E.
 *
 * Closed → allows calls.
 * Open → rejects calls for RECOVERY_WINDOW_MS.
 * Half-open → allows one trial call; success closes, failure re-opens.
 *
 * The breaker itself is in-memory and per process. Playwright runs tests in worker
 * processes and the reporter in the runner process, so each time a breaker trips the
 * worker also records it in a small JSON file ({@link DEFAULT_STATE_PATH}) that
 * `AiDegradedReporter.onEnd()` reads. That file is a sticky "tripped during this run"
 * record, not live state: closing or resetting a breaker never clears it (a unit spec
 * calling `reset()` in another worker must not hide a real trip); the reporter deletes
 * it in `onBegin`.
 */

export type TierName = 'tier2' | 'tier3';
export type TrippedState = Partial<Record<TierName, { failures: number; openedAt: number }>>;
type BreakerState = 'closed' | 'open' | 'half-open';

const TIER_NAMES: TierName[] = ['tier2', 'tier3'];
export const DEFAULT_STATE_PATH = 'test-results/.ai-degraded-state.json';

const FAILURE_THRESHOLD = 3;
const RECOVERY_WINDOW_MS = 60_000;

type Slot = { state: BreakerState; failures: number; openedAt: number };

const state: Record<TierName, Slot> = {
  tier2: { state: 'closed', failures: 0, openedAt: 0 },
  tier3: { state: 'closed', failures: 0, openedAt: 0 },
};

const halfOpenTrialPending: Record<TierName, boolean> = {
  tier2: false,
  tier3: false,
};

/** `AI_DEGRADED_STATE_FILE` redirects the hand-off file (specs that trip the breaker on purpose use it). */
export function statePath(): string {
  return process.env.AI_DEGRADED_STATE_FILE ?? DEFAULT_STATE_PATH;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseTrippedState(path: string, raw: string): TrippedState {
  const corrupt = (why: string): Error =>
    new Error(
      `Corrupt circuit-breaker state file ${path}: ${why}; contents=${JSON.stringify(raw)}`,
    );
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `Corrupt circuit-breaker state file ${path}: not JSON; contents=${JSON.stringify(raw)}`,
      {
        cause: err,
      },
    );
  }
  if (!isRecord(parsed)) throw corrupt('not an object');
  const state: TrippedState = {};
  for (const [key, value] of Object.entries(parsed)) {
    const tier = TIER_NAMES.find((name) => name === key);
    if (!tier) throw corrupt(`unknown tier "${key}"`);
    if (
      !isRecord(value) ||
      typeof value.failures !== 'number' ||
      typeof value.openedAt !== 'number'
    ) {
      throw corrupt(`bad entry for ${key}`);
    }
    state[tier] = { failures: value.failures, openedAt: value.openedAt };
  }
  return state;
}

function readTrippedState(path: string): TrippedState {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') return {}; // no file = no trips
    throw err;
  }
  return parseTrippedState(path, raw);
}

/** Tiers that tripped since the file was last cleared. A missing file means none; a corrupt one throws. */
export function readTrippedTiers(path: string): TierName[] {
  const state = readTrippedState(path);
  return TIER_NAMES.filter((tier) => state[tier] !== undefined);
}

export function clearTrippedState(path: string): void {
  rmSync(path, { force: true });
}

function persistTrip(path: string, tier: TierName, slot: Slot): void {
  const next: TrippedState = {
    ...readTrippedState(path),
    [tier]: { failures: slot.failures, openedAt: slot.openedAt },
  };
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(next), 'utf8');
  renameSync(tmp, path); // atomic: a reader never sees a half-written file
}

export const breaker = {
  allows(tier: TierName): boolean {
    const s = state[tier];
    if (s.state === 'closed') return true;
    if (s.state === 'open' && Date.now() - s.openedAt > RECOVERY_WINDOW_MS) {
      s.state = 'half-open';
      halfOpenTrialPending[tier] = true;
      // fall through — the half-open branch below grants the single trial
    }
    if (s.state === 'half-open' && halfOpenTrialPending[tier]) {
      halfOpenTrialPending[tier] = false;
      return true;
    }
    return false;
  },

  recordSuccess(tier: TierName): void {
    state[tier] = { state: 'closed', failures: 0, openedAt: 0 };
    halfOpenTrialPending[tier] = false;
  },

  recordFailure(tier: TierName, _err: unknown): void {
    const s = state[tier];
    s.failures += 1;
    halfOpenTrialPending[tier] = false;
    if (s.failures >= FAILURE_THRESHOLD || s.state === 'half-open') {
      s.state = 'open';
      s.openedAt = Date.now();
      persistTrip(statePath(), tier, s);
    }
  },

  isOpen(tier: TierName): boolean {
    return state[tier].state === 'open';
  },

  reset(): void {
    state.tier2 = { state: 'closed', failures: 0, openedAt: 0 };
    state.tier3 = { state: 'closed', failures: 0, openedAt: 0 };
    halfOpenTrialPending.tier2 = false;
    halfOpenTrialPending.tier3 = false;
  },
};
