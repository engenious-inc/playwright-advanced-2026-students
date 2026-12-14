# M20 quiz — Testing AI & LLM features (course finale)

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Why does `toEqual` fail on LLM output?

- A. LLMs are slow
- B. The same prompt can produce different acceptable answers — exact string match is either flaky or meaningless
- C. Playwright can't read text
- D. LLMs return binary data

**2.** Tier 1 guardrails for an AI feature include:

- A. Schema/format, PII safety, refusal on disallowed input, latency/cost budget
- B. Only tone checks
- C. Vision-only assertions
- D. Human review only

**3.** LLM-as-judge tests should report:

- A. A single pass/fail from one run
- B. Pass-rate over N runs, because the judge is itself non-deterministic
- C. Token count only
- D. Screenshot diffs

**4.** Streaming AI responses should be tested by:

- A. Fixed `waitForTimeout` mid-stream
- B. Asserting on settled output after a done signal, plus separate streaming-health checks
- C. Ignoring streaming
- D. Only checking the first token

**5.** When a judge model updates silently, the risk is:

- A. Faster CI
- B. Judge drift — rubrics that passed last month now pass garbage
- C. Lower API cost
- D. Better screenshots

<details>
<summary>Answers</summary>

1. **B** — The same prompt can produce different acceptable answers — exact string match is either flaky or meaningless
2. **A** — Schema/format, PII safety, refusal on disallowed input, latency/cost budget
3. **B** — Pass-rate over N runs, because the judge is itself non-deterministic
4. **B** — Asserting on settled output after a done signal, plus separate streaming-health checks
5. **B** — Judge drift — rubrics that passed last month now pass garbage

</details>

Discuss it in the `#m20-testing-ai` thread on Discord.
