import Anthropic from '@anthropic-ai/sdk';
import { createClaudeCliClient } from './llm-client-cli.js';

/**
 * The slice of the Anthropic Messages API that tiers 2 and 3 use.
 *
 * Factored out of the lesson snippets (11.C / 11.D construct `new Anthropic(...)`
 * inline) so the tiers depend on this narrow interface, not the whole SDK — which
 * lets the escalation specs inject a deterministic fake instead of making real,
 * paid API calls. The real client is still built from `ANTHROPIC_API_KEY`.
 */
export type LlmUsage = { inputTokens: number; outputTokens: number };

export type LlmResponse = {
  content: Array<{ type: string; text?: string }>;
  usage?: LlmUsage;
};

export type LlmClient = {
  messages: {
    create(params: Anthropic.MessageCreateParamsNonStreaming): Promise<LlmResponse>;
  };
};

let override: LlmClient | null | undefined;

export type LlmBackend = 'sdk' | 'claude-cli';

/**
 * `LLM_BACKEND=claude-cli` is the only way to select the CLI backend (Claude Code
 * subscription login, no API key). Unset means the SDK path; anything else throws.
 */
export function selectedBackend(): LlmBackend {
  const backend = process.env.LLM_BACKEND;
  if (backend === undefined || backend === '') return 'sdk';
  if (backend === 'claude-cli') return 'claude-cli';
  throw new Error(`Unknown LLM_BACKEND "${backend}"; the only supported value is "claude-cli"`);
}

function createSdkClient(apiKey: string): LlmClient {
  const anthropic = new Anthropic({ apiKey });
  return {
    messages: {
      create: async (params) => {
        const response = await anthropic.messages.create(params);
        return {
          content: response.content,
          usage: {
            inputTokens: response.usage.input_tokens,
            outputTokens: response.usage.output_tokens,
          },
        };
      },
    },
  };
}

/**
 * Returns the shared client, or `null` when no backend is configured (the tiers
 * degrade silently to the next tier). The SDK client is the default and needs
 * `ANTHROPIC_API_KEY`; `LLM_BACKEND=claude-cli` selects the CLI client explicitly.
 * A test override takes precedence — pass `null` to simulate "no key", a fake to
 * drive escalation, `undefined` to reset.
 */
export function getLlmClient(): LlmClient | null {
  if (override !== undefined) return override;
  if (selectedBackend() === 'claude-cli') return createClaudeCliClient();
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return createSdkClient(apiKey);
}

/** Test-only seam. `undefined` restores the env-based default. */
export function __setLlmClientForTest(client: LlmClient | null | undefined): void {
  override = client;
}
