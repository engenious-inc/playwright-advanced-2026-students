import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { tier2Locate } from '../../shared/tiered-ai/tier2-a11y-llm.js';
import { tier3Locate } from '../../shared/tiered-ai/tier3-vision.js';
import { USAGE_LOG_PATH, type UsageRecord } from '../../shared/tiered-ai/cost-log.js';
import { __setLlmClientForTest, selectedBackend } from '../../shared/tiered-ai/llm-client.js';

/**
 * M11 — the default `sdk` backend, run through the real `@anthropic-ai/sdk` against a local
 * stand-in for the Messages API (`ANTHROPIC_BASE_URL`). It proves the request the SDK builds,
 * the response parsing, the usage-log line and the error path with no key and no spend.
 * It does NOT prove what Anthropic's servers accept: that is the opt-in live spec
 * (`tier2-live.spec.ts`, `M11_LIVE=1`).
 */

type CapturedRequest = {
  method: string;
  url: string;
  apiKey: string | undefined;
  body: {
    model: string;
    max_tokens: number;
    messages: Array<{ role: string; content: string | Array<{ type: string; text?: string }> }>;
  };
};

type MockReply = { status: number; body: object };

const TEST_KEY = 'sk-ant-test-not-a-real-key';

function messageReply(text: string, inputTokens: number, outputTokens: number): MockReply {
  return {
    status: 200,
    body: {
      id: 'msg_mock_01',
      type: 'message',
      role: 'assistant',
      model: 'mock',
      content: [{ type: 'text', text }],
      stop_reason: 'end_turn',
      stop_sequence: null,
      usage: { input_tokens: inputTokens, output_tokens: outputTokens },
    },
  };
}

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

function startMock(
  reply: MockReply,
  captured: CapturedRequest[],
): Promise<{ server: Server; baseUrl: string }> {
  const server = createServer((request, response) => {
    void readBody(request).then((raw) => {
      captured.push({
        method: request.method ?? '',
        url: request.url ?? '',
        apiKey: request.headers['x-api-key'] as string | undefined,
        body: JSON.parse(raw) as CapturedRequest['body'],
      });
      response.writeHead(reply.status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(reply.body));
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function onlyRequest(captured: CapturedRequest[]): CapturedRequest {
  const [request] = captured;
  if (captured.length !== 1 || !request) {
    throw new Error(`Expected exactly one request to the stand-in, got ${captured.length}`);
  }
  return request;
}

function userContent(
  request: CapturedRequest,
): CapturedRequest['body']['messages'][number]['content'] {
  const message = request.body.messages[0];
  if (!message) throw new Error(`Request had no messages: ${JSON.stringify(request.body)}`);
  return message.content;
}

function stopMock(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function lastUsageRecord(inputTokens: number): Promise<UsageRecord> {
  const lines = (await readFile(USAGE_LOG_PATH, 'utf8')).trim().split('\n');
  const records = lines.map((line) => JSON.parse(line) as UsageRecord);
  const match = records.reverse().find((record) => record.inputTokens === inputTokens);
  if (!match) {
    throw new Error(`No usage record with inputTokens ${inputTokens} in ${USAGE_LOG_PATH}`);
  }
  return match;
}

const SAVED_ENV = ['ANTHROPIC_API_KEY', 'ANTHROPIC_BASE_URL', 'LLM_BACKEND'] as const;

test.describe('M11 sdk backend against a local Messages API stand-in', () => {
  test.describe.configure({ mode: 'serial' });

  const saved: Record<string, string | undefined> = {};

  test.beforeEach(() => {
    for (const name of SAVED_ENV) saved[name] = process.env[name];
    delete process.env.LLM_BACKEND;
    process.env.ANTHROPIC_API_KEY = TEST_KEY;
    __setLlmClientForTest(undefined);
  });

  test.afterEach(() => {
    for (const name of SAVED_ENV) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
  });

  test('an unset LLM_BACKEND selects the sdk backend', () => {
    expect(selectedBackend()).toBe('sdk');
  });

  test('tier 2 sends a Messages request and parses the selector reply', async ({ page }) => {
    const captured: CapturedRequest[] = [];
    const { server, baseUrl } = await startMock(
      messageReply('{"selector":"role=button[name=\\"Submit\\"]","confidence":0.93}', 1234, 21),
      captured,
    );
    process.env.ANTHROPIC_BASE_URL = baseUrl;
    try {
      await page.setContent('<main><button type="button">Submit</button></main>');
      const result = await tier2Locate(page, 'the button that sends the form');

      expect(result).toEqual({
        selector: 'role=button[name="Submit"]',
        confidence: 0.93,
        tier: 2,
      });
      const request = onlyRequest(captured);
      expect(request.method).toBe('POST');
      expect(request.url).toBe('/v1/messages');
      expect(request.apiKey).toBe(TEST_KEY);
      expect(request.body.model).toBe('claude-sonnet-5-5');
      expect(request.body.max_tokens).toBe(200);
      const prompt = userContent(request) as string;
      expect(prompt).toContain('QUERY: "the button that sends the form"');
      expect(prompt).toContain('role=<role>[name="<accessible name>"]');
      expect(prompt).toContain('button "Submit"');

      const record = await lastUsageRecord(1234);
      expect(record.backend).toBe('sdk');
      expect(record.tier).toBe(2);
      expect(record.model).toBe('claude-sonnet-5-5');
      expect(record.outputTokens).toBe(21);
      // sdk: the reported usage is the payload, priced as reported ($2 / $10 per MTok).
      expect(record.payloadCostUsd).toBeCloseTo((1234 * 2 + 21 * 10) / 1_000_000, 9);
    } finally {
      await stopMock(server);
    }
  });

  test('tier 3 sends the screenshot as a base64 image block and parses the box', async ({
    page,
  }) => {
    const captured: CapturedRequest[] = [];
    const { server, baseUrl } = await startMock(
      messageReply('{"x":10,"y":20,"width":30,"height":40,"confidence":0.91}', 2345, 30),
      captured,
    );
    process.env.ANTHROPIC_BASE_URL = baseUrl;
    try {
      await page.setContent('<main><button type="button">Submit</button></main>');
      const result = await tier3Locate(page, 'the submit control');

      expect(result).toEqual({ x: 10, y: 20, width: 30, height: 40, confidence: 0.91, tier: 3 });
      const request = onlyRequest(captured);
      expect(request.url).toBe('/v1/messages');
      expect(request.body.model).toBe('claude-opus-5-5');
      const blocks = userContent(request) as Array<Record<string, unknown>>;
      const image = blocks.find((block) => block.type === 'image') as
        | { source: { type: string; media_type: string; data: string } }
        | undefined;
      expect(image?.source.type).toBe('base64');
      expect(image?.source.media_type).toBe('image/png');
      expect(
        Buffer.from(image?.source.data ?? '', 'base64')
          .subarray(1, 4)
          .toString('ascii'),
      ).toBe('PNG');

      const record = await lastUsageRecord(2345);
      expect(record.backend).toBe('sdk');
      expect(record.tier).toBe(3);
      expect(record.payloadCostUsd).toBeCloseTo((2345 * 4 + 30 * 20) / 1_000_000, 9);
    } finally {
      await stopMock(server);
    }
  });

  test('a 401 from the API surfaces as an error carrying the status and body', async ({ page }) => {
    const captured: CapturedRequest[] = [];
    const { server, baseUrl } = await startMock(
      {
        status: 401,
        body: {
          type: 'error',
          error: { type: 'authentication_error', message: 'invalid x-api-key' },
        },
      },
      captured,
    );
    process.env.ANTHROPIC_BASE_URL = baseUrl;
    try {
      await page.setContent('<main><button type="button">Submit</button></main>');
      await expect(tier2Locate(page, 'the button that sends the form')).rejects.toThrow(/401/);
      expect(captured).toHaveLength(1);
    } finally {
      await stopMock(server);
    }
  });
});
