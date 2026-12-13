import { type LlmClient, type LlmResponse } from '../../../shared/tiered-ai/llm-client.js';

/**
 * Deterministic stand-in for the LLM. It tells tier 2 (text-only message) from tier 3
 * (message with an image block) and answers with whatever the spec scripted for that
 * tier; a tier with no scripted answer throws, which is how a spec simulates an outage.
 */
export type Answers = { tier2?: object; tier3?: object };

export function jsonResponse(payload: object): LlmResponse {
  return { content: [{ type: 'text', text: JSON.stringify(payload) }] };
}

export function fakeClient(answers: Answers, onCall?: (tier: 2 | 3) => void): LlmClient {
  return {
    messages: {
      create: (params) => {
        const isVision = Array.isArray(params.messages[0]?.content);
        const tier = isVision ? 3 : 2;
        onCall?.(tier);
        const payload = isVision ? answers.tier3 : answers.tier2;
        if (!payload) throw new Error(`fake tier ${tier} error`);
        return Promise.resolve(jsonResponse(payload));
      },
    },
  };
}
