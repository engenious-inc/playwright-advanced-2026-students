import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';
import {
  appendUsage,
  buildUsageRecord,
  estimateImageTokens,
  estimateTextTokens,
  pngDimensions,
  priceCall,
  type UsageInput,
} from '../../shared/tiered-ai/cost-log.js';

/**
 * M11 — unit coverage for the per-call cost log (no browser, no API).
 */

const BASE_INPUT: UsageInput = {
  now: new Date('2026-12-11T12:00:00.000Z'),
  tier: 2,
  backend: 'sdk',
  model: 'claude-sonnet-5-5',
  latencyMs: 1400,
  reported: { inputTokens: 700, outputTokens: 30 },
  estimatedPayloadInputTokens: 650,
};

test.describe('priceCall', () => {
  test('prices each tier from the dated table', () => {
    // 700 * $2/MTok + 30 * $10/MTok
    expect(priceCall('claude-sonnet-5-5', { inputTokens: 700, outputTokens: 30 })).toBeCloseTo(
      0.0017,
      8,
    );
    // 2900 * $4/MTok + 50 * $20/MTok
    expect(priceCall('claude-opus-5-5', { inputTokens: 2900, outputTokens: 50 })).toBeCloseTo(
      0.0126,
      8,
    );
    // 1000 * $0.10/MTok + 100 * $0.50/MTok
    expect(priceCall('claude-haiku-5-5', { inputTokens: 1000, outputTokens: 100 })).toBeCloseTo(
      0.00015,
      8,
    );
  });

  test('throws on a model with no price', () => {
    expect(() => priceCall('claude-sonnet-4-6', { inputTokens: 1, outputTokens: 1 })).toThrow(
      'claude-sonnet-4-6',
    );
  });
});

test.describe('token estimators', () => {
  test('text is about four characters per token', () => {
    expect(estimateTextTokens('a'.repeat(400))).toBe(100);
  });

  test('a 1920x1080 screenshot is about 2.8k tokens', () => {
    expect(estimateImageTokens(1920, 1080)).toBe(2765);
  });

  test('pngDimensions reads width and height from the IHDR chunk', () => {
    const header = Buffer.alloc(24);
    header.write('\x89PNG\r\n\x1a\n', 0, 'latin1');
    header.writeUInt32BE(1280, 16);
    header.writeUInt32BE(720, 20);
    expect(pngDimensions(header)).toEqual({ width: 1280, height: 720 });
  });

  test('pngDimensions rejects a non-PNG buffer', () => {
    expect(() => pngDimensions(Buffer.from('not a png at all, definitely not'))).toThrow(
      'Not a PNG',
    );
  });
});

test.describe('buildUsageRecord', () => {
  test('sdk backend prices the reported usage as the payload', () => {
    expect(buildUsageRecord(BASE_INPUT)).toEqual({
      ts: '2026-12-11T12:00:00.000Z',
      tier: 2,
      backend: 'sdk',
      model: 'claude-sonnet-5-5',
      inputTokens: 700,
      outputTokens: 30,
      latencyMs: 1400,
      payloadCostUsd: priceCall('claude-sonnet-5-5', { inputTokens: 700, outputTokens: 30 }),
    });
  });

  test('claude-cli backend records reported tokens but prices only the tier payload', () => {
    const record = buildUsageRecord({
      ...BASE_INPUT,
      backend: 'claude-cli',
      reported: { inputTokens: 10_500, outputTokens: 30 },
      estimatedPayloadInputTokens: 650,
    });
    expect(record.inputTokens).toBe(10_500);
    expect(record.backend).toBe('claude-cli');
    expect(record.payloadCostUsd).toBeCloseTo(
      priceCall('claude-sonnet-5-5', {
        inputTokens: 650,
        outputTokens: 30,
      }),
      10,
    );
  });
});

test.describe('appendUsage', () => {
  test('appends one JSON line per call, creating the directory', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'm11-cost-log-'));
    const path = join(dir, 'nested', 'usage.jsonl');
    await appendUsage(path, buildUsageRecord(BASE_INPUT));
    await appendUsage(path, buildUsageRecord({ ...BASE_INPUT, tier: 3, model: 'claude-opus-5-5' }));
    const lines = (await readFile(path, 'utf8')).trimEnd().split('\n');
    expect(lines).toHaveLength(2);
    expect(JSON.parse(lines[1] ?? '')).toMatchObject({ tier: 3, model: 'claude-opus-5-5' });
  });
});
