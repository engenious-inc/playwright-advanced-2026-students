import { appendFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import {
  selectedBackend,
  type LlmBackend,
  type LlmClient,
  type LlmResponse,
  type LlmUsage,
} from './llm-client.js';
import type Anthropic from '@anthropic-ai/sdk';

/**
 * Per-call LLM spend log for tiers 2 and 3 (M11 lecture 11.F "cost runaway").
 *
 * One JSON line per call in `test-results/m11-llm-usage.jsonl` — JSONL, not SQLite: it
 * needs no native dependency and `jq`/`rg` read it directly. Playwright wipes
 * `test-results/` at the start of each run, so the file is a per-run ledger.
 */

export const USAGE_LOG_PATH = 'test-results/m11-llm-usage.jsonl';

/** Date the {@link PRICES} table was last checked. Every dollar figure in the lessons derives from it. */
export const PRICES_DATED = '2026-12';

export type PricePerMTok = { input: number; output: number };

/** USD per million tokens. Dated {@link PRICES_DATED}; the one place a price lives in code. */
export const PRICES: Record<string, PricePerMTok> = {
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
};

export type UsageRecord = {
  ts: string;
  tier: 2 | 3;
  backend: LlmBackend;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  payloadCostUsd: number;
};

export type UsageInput = {
  now: Date;
  tier: 2 | 3;
  backend: LlmBackend;
  model: string;
  latencyMs: number;
  /** Token usage as the backend reported it. */
  reported: LlmUsage;
  /** The tier's own prompt tokens, estimated from what it sent (see the two estimators). */
  estimatedPayloadInputTokens: number;
};

export function priceCall(model: string, usage: LlmUsage): number {
  const price = PRICES[model];
  if (!price) {
    throw new Error(`No price for model "${model}" in PRICES (${PRICES_DATED}); add it there`);
  }
  return (usage.inputTokens * price.input + usage.outputTokens * price.output) / 1_000_000;
}

/** Rough text size: ~4 characters per token. */
export function estimateTextTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/** Documented image rule of thumb: tokens ~ width * height / 750. Approximate. */
export function estimateImageTokens(width: number, height: number): number {
  return Math.ceil((width * height) / 750);
}

/** Width and height from a PNG's IHDR chunk (bytes 16-23, big-endian). */
export function pngDimensions(png: Buffer): { width: number; height: number } {
  const signature = png.subarray(1, 4).toString('ascii');
  if (png.length < 24 || signature !== 'PNG') {
    throw new Error(
      `Not a PNG buffer (${png.length} bytes, header ${png.subarray(0, 8).toString('hex')})`,
    );
  }
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

/**
 * `payloadCostUsd` is the cost of the tier's OWN payload, never the backend's overhead.
 *  - `sdk`: the reported usage is the payload, so it is priced as reported.
 *  - `claude-cli`: the reported usage includes a fixed block of Claude Code context per
 *    call that the tier did not send and a real API call would not carry. Measured
 *    2026-12-11 with the flags in `buildCliArgs`: a ~7-token prompt on `sonnet` reported
 *    input_tokens 2 + cache_creation_input_tokens 606 + cache_read_input_tokens 0, so about
 *    0.6k tokens of fixed context. Bigger reported inputs (the 2.5k on a screenshot call, the
 *    8k on a large page's tree) are the payload itself: the screenshot or the tree. Pricing
 *    the reported usage would show that overhead as the tier's cost, so the input side is
 *    priced from the estimated payload tokens instead; output tokens are the model's reply
 *    and are used as reported.
 * `inputTokens` / `outputTokens` always record what the backend reported.
 */
export function buildUsageRecord(input: UsageInput): UsageRecord {
  const payloadUsage: LlmUsage =
    input.backend === 'claude-cli'
      ? {
          inputTokens: input.estimatedPayloadInputTokens,
          outputTokens: input.reported.outputTokens,
        }
      : input.reported;
  return {
    ts: input.now.toISOString(),
    tier: input.tier,
    backend: input.backend,
    model: input.model,
    inputTokens: input.reported.inputTokens,
    outputTokens: input.reported.outputTokens,
    latencyMs: input.latencyMs,
    payloadCostUsd: priceCall(input.model, payloadUsage),
  };
}

export async function appendUsage(path: string, record: UsageRecord): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await appendFile(path, `${JSON.stringify(record)}\n`, 'utf8');
}

/**
 * Makes the LLM call, times it and appends a {@link UsageRecord}. A client that reports
 * no usage (the deterministic fakes in the escalation specs) is not logged.
 */
export async function createAndLog(
  client: LlmClient,
  params: Anthropic.MessageCreateParamsNonStreaming,
  tier: 2 | 3,
  estimatedPayloadInputTokens: number,
): Promise<LlmResponse> {
  const started = Date.now();
  const response = await client.messages.create(params);
  if (response.usage) {
    await appendUsage(
      USAGE_LOG_PATH,
      buildUsageRecord({
        now: new Date(),
        tier,
        backend: selectedBackend(),
        model: params.model,
        latencyMs: Date.now() - started,
        reported: response.usage,
        estimatedPayloadInputTokens,
      }),
    );
  }
  return response;
}
