import { test, expect } from '@playwright/test';
import {
  buildCliArgs,
  buildStdinMessage,
  modelAlias,
  parseCliOutput,
} from '../../shared/tiered-ai/llm-client-cli.js';
import { getLlmClient, selectedBackend } from '../../shared/tiered-ai/llm-client.js';

/**
 * M11 — unit coverage for the `claude-cli` backend's pure pieces. No `claude`
 * process is spawned here; the live check is a manual step (see the module notes).
 */

const RESULT_EVENT = {
  type: 'result',
  subtype: 'success',
  is_error: false,
  result: '{"selector":"role=button[name=\\"Submit\\"]","confidence":0.9}',
  usage: {
    input_tokens: 2,
    cache_creation_input_tokens: 9400,
    cache_read_input_tokens: 31,
    output_tokens: 18,
  },
};

function restoreEnv(name: string, value: string | undefined): void {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

function stdoutOf(...events: object[]): string {
  return events.map((event) => JSON.stringify(event)).join('\n');
}

test.describe('claude-cli model mapping', () => {
  test('maps model id prefixes to CLI aliases', () => {
    expect(modelAlias('claude-sonnet-5-5')).toBe('sonnet');
    expect(modelAlias('claude-opus-5-5')).toBe('opus');
    expect(modelAlias('claude-haiku-5-5')).toBe('haiku');
  });

  test('rejects an unknown model id', () => {
    expect(() => modelAlias('gpt-5')).toThrow('gpt-5');
  });
});

test.describe('claude-cli arguments and stdin', () => {
  test('buildCliArgs pins the isolation flags and the model alias', () => {
    const args = buildCliArgs('sonnet');
    expect(args).toEqual([
      '-p',
      '--input-format',
      'stream-json',
      '--output-format',
      'stream-json',
      '--verbose',
      '--tools',
      '',
      '--setting-sources',
      '',
      '--system-prompt',
      'Respond with JSON only.',
      '--disable-slash-commands',
      '--strict-mcp-config',
      '--no-session-persistence',
      '--model',
      'sonnet',
    ]);
  });

  test('a string prompt becomes one text block', () => {
    const line = buildStdinMessage({
      model: 'claude-sonnet-5-5',
      max_tokens: 10,
      messages: [{ role: 'user', content: 'hello' }],
    });
    expect(line.endsWith('\n')).toBe(true);
    expect(JSON.parse(line)).toEqual({
      type: 'user',
      message: { role: 'user', content: [{ type: 'text', text: 'hello' }] },
    });
  });

  test('image blocks pass through untouched', () => {
    const image = {
      type: 'image',
      source: { type: 'base64', media_type: 'image/png', data: 'AAAA' },
    } as const;
    const line = buildStdinMessage({
      model: 'claude-opus-5-5',
      max_tokens: 10,
      messages: [{ role: 'user', content: [image, { type: 'text', text: 'where?' }] }],
    });
    expect(JSON.parse(line)).toEqual({
      type: 'user',
      message: { role: 'user', content: [image, { type: 'text', text: 'where?' }] },
    });
  });

  test('rejects anything but a single user message', () => {
    expect(() =>
      buildStdinMessage({
        model: 'claude-sonnet-5-5',
        max_tokens: 10,
        messages: [
          { role: 'user', content: 'a' },
          { role: 'assistant', content: 'b' },
        ],
      }),
    ).toThrow('exactly one user message');
  });
});

test.describe('claude-cli output parsing', () => {
  test('reads the result event and sums every input-token kind', () => {
    const response = parseCliOutput({
      stdout: stdoutOf({ type: 'system', subtype: 'init' }, RESULT_EVENT),
      stderr: '',
      exitCode: 0,
    });
    expect(response).toEqual({
      content: [{ type: 'text', text: RESULT_EVENT.result }],
      usage: { inputTokens: 9433, outputTokens: 18 },
    });
  });

  test('throws with the result event when is_error is true', () => {
    expect(() =>
      parseCliOutput({
        stdout: stdoutOf({ ...RESULT_EVENT, is_error: true, result: 'Credit balance too low' }),
        stderr: '',
        exitCode: 0,
      }),
    ).toThrow('Credit balance too low');
  });

  test('throws with stderr when there is no result event', () => {
    expect(() =>
      parseCliOutput({
        stdout: stdoutOf({ type: 'system' }),
        stderr: 'not logged in',
        exitCode: 1,
      }),
    ).toThrow('not logged in');
  });

  test('throws with the exit code when the process exits non-zero', () => {
    expect(() =>
      parseCliOutput({ stdout: stdoutOf(RESULT_EVENT), stderr: 'boom', exitCode: 2 }),
    ).toThrow('exit=2');
  });

  test('throws on a stdout line that is not JSON', () => {
    expect(() => parseCliOutput({ stdout: 'oops', stderr: '', exitCode: 0 })).toThrow('not JSON');
  });
});

test.describe('LLM_BACKEND selection', () => {
  const saved = {
    backend: process.env.LLM_BACKEND,
    key: process.env.ANTHROPIC_API_KEY,
  };

  test.beforeEach(() => {
    delete process.env.LLM_BACKEND;
    delete process.env.ANTHROPIC_API_KEY;
  });

  test.afterAll(() => {
    restoreEnv('LLM_BACKEND', saved.backend);
    restoreEnv('ANTHROPIC_API_KEY', saved.key);
  });

  test('unset backend without a key keeps the null client', () => {
    expect(selectedBackend()).toBe('sdk');
    expect(getLlmClient()).toBeNull();
  });

  test('claude-cli yields a client without any API key', () => {
    process.env.LLM_BACKEND = 'claude-cli';
    expect(selectedBackend()).toBe('claude-cli');
    expect(getLlmClient()).not.toBeNull();
  });

  test('any other backend value throws', () => {
    process.env.LLM_BACKEND = 'gemini';
    expect(() => getLlmClient()).toThrow('Unknown LLM_BACKEND "gemini"');
  });
});
