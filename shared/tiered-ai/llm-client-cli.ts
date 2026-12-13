import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type Anthropic from '@anthropic-ai/sdk';
import type { LlmClient, LlmResponse } from './llm-client.js';

/**
 * `claude-cli` backend for tiers 2 and 3: the same `LlmClient` seam, answered by
 * `claude -p` on the Claude Code subscription login instead of an API key.
 *
 * Selected only by an explicit `LLM_BACKEND=claude-cli` (see `getLlmClient`). The
 * reported usage includes a fixed block of Claude Code context per call, so it
 * is NOT the tier's own payload cost — `cost-log.ts` prices the payload separately.
 */

export type ClaudeModelAlias = 'sonnet' | 'opus' | 'haiku';

export type CliRun = { stdout: string; stderr: string; exitCode: number | null };

const CLI_TIMEOUT_MS = 60_000;
const SYSTEM_PROMPT = 'Respond with JSON only.';

type StdinBlock = { type: 'text'; text: string } | Anthropic.ImageBlockParam;

export function modelAlias(model: string): ClaudeModelAlias {
  if (model.startsWith('claude-sonnet')) return 'sonnet';
  if (model.startsWith('claude-opus')) return 'opus';
  if (model.startsWith('claude-haiku')) return 'haiku';
  throw new Error(`claude-cli backend cannot map model id "${model}" to sonnet, opus or haiku`);
}

export function buildCliArgs(alias: ClaudeModelAlias): string[] {
  return [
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
    SYSTEM_PROMPT,
    '--disable-slash-commands',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--model',
    alias,
  ];
}

function toStdinBlocks(content: Anthropic.MessageParam['content']): StdinBlock[] {
  if (typeof content === 'string') return [{ type: 'text', text: content }];
  return content.map((block) => {
    if (block.type === 'text') return { type: 'text', text: block.text };
    if (block.type === 'image') return block;
    throw new Error(`claude-cli backend supports text and image blocks, got "${block.type}"`);
  });
}

/** One stream-json user message, newline-terminated, ready to write to the CLI's stdin. */
export function buildStdinMessage(params: Anthropic.MessageCreateParamsNonStreaming): string {
  const [message, ...rest] = params.messages;
  if (!message || rest.length > 0 || message.role !== 'user') {
    throw new Error(
      `claude-cli backend takes exactly one user message, got ${JSON.stringify(
        params.messages.map((m) => m.role),
      )}`,
    );
  }
  const event = {
    type: 'user',
    message: { role: 'user', content: toStdinBlocks(message.content) },
  };
  return `${JSON.stringify(event)}\n`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function tokenCount(usage: Record<string, unknown>, field: string): number {
  const value = usage[field];
  if (typeof value !== 'number') {
    throw new Error(`claude-cli result usage.${field} is not a number: ${JSON.stringify(usage)}`);
  }
  return value;
}

function parseJsonLine(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch (err) {
    throw new Error(`claude-cli stdout line is not JSON: ${line.slice(0, 200)}`, { cause: err });
  }
}

/** Turn the CLI's stream-json stdout into an `LlmResponse`, or throw with the full context. */
export function parseCliOutput(run: CliRun): LlmResponse {
  const context = `exit=${String(run.exitCode)} stderr=${JSON.stringify(run.stderr)}`;
  const events = run.stdout
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map(parseJsonLine);
  const result = events.find((event) => isRecord(event) && event.type === 'result');

  if (!isRecord(result)) {
    throw new Error(`claude-cli produced no result event; ${context} stdout=${run.stdout}`);
  }
  if (run.exitCode !== 0) {
    throw new Error(`claude-cli exited non-zero; ${context} result=${JSON.stringify(result)}`);
  }
  if (result.is_error !== false || typeof result.result !== 'string') {
    throw new Error(`claude-cli reported an error; ${context} result=${JSON.stringify(result)}`);
  }
  if (!isRecord(result.usage)) {
    throw new Error(`claude-cli result has no usage; ${context} result=${JSON.stringify(result)}`);
  }

  const { usage } = result;
  return {
    content: [{ type: 'text', text: result.result }],
    usage: {
      inputTokens:
        tokenCount(usage, 'input_tokens') +
        tokenCount(usage, 'cache_creation_input_tokens') +
        tokenCount(usage, 'cache_read_input_tokens'),
      outputTokens: tokenCount(usage, 'output_tokens'),
    },
  };
}

function runClaude(args: string[], stdin: string, cwd: string): Promise<CliRun> {
  return new Promise((resolve, reject) => {
    const child = spawn('claude', args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`claude-cli timed out after ${CLI_TIMEOUT_MS} ms; stderr=${stderr}`));
    }, CLI_TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => (stdout += chunk.toString('utf8')));
    child.stderr.on('data', (chunk: Buffer) => (stderr += chunk.toString('utf8')));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(new Error(`claude-cli failed to spawn: ${err.message}`, { cause: err }));
    });
    child.on('close', (exitCode) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode });
    });
    child.stdin.on('error', () => undefined); // a dead child surfaces via close/exit code
    child.stdin.end(stdin);
  });
}

export function createClaudeCliClient(): LlmClient {
  return {
    messages: {
      create: async (params) => {
        const args = buildCliArgs(modelAlias(params.model));
        const stdin = buildStdinMessage(params);
        // Fresh empty cwd so no CLAUDE.md / project config leaks into the model's context.
        const cwd = await mkdtemp(join(tmpdir(), 'm11-claude-cli-'));
        try {
          return parseCliOutput(await runClaude(args, stdin, cwd));
        } finally {
          await rm(cwd, { recursive: true, force: true });
        }
      },
    },
  };
}
