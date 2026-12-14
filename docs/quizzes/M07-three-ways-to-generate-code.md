# M07 quiz — Generating Playwright code: four ways + cost model

6 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What are the four ways M07 frames?

- A. Inspector codegen, Claude Code + MCP, the Playwright CLI, Test Agents
- B. Selenium, Cypress, Playwright, WebdriverIO
- C. Manual, scripted, recorded, generated
- D. Free, paid, enterprise, on-prem

**2.** M07 measured MCP and the Playwright CLI on the same task, same model, all tests passing. What did it find?

- A. The CLI costs about 4× more than MCP
- B. MCP costs about 4× more than the CLI, as the launch-era figures claimed
- C. Roughly a tie (MCP median ~$0.93, CLI ~$0.90) — most of the cost is the agent itself, so the lever is the agent, not the interface
- D. The CLI cannot generate tests, only run them

**3.** What's Inspector codegen's biggest tradeoff?

- A. Cost
- B. Mechanical record-and-replay produces brittle tests without refactoring
- C. Requires Claude Code
- D. Only works for Chromium

**4.** What's the role of Claude Code's MCP in M07.D?

- A. Replaces Playwright entirely
- B. Lets the LLM read repo context + drive the browser via the Playwright MCP server
- C. Visual regression
- D. CI integration

**5.** Test Agents differ from Claude Code + MCP because:

- A. Cost more
- B. Playwright itself is the agent (planner/generator/healer), not Claude consuming MCP
- C. Run only in CI
- D. Only support Chromium

**6.** Why is Inspector codegen still taught in 2026?

- A. Legacy reasons
- B. Fastest path from a known UI flow to a first-draft test; a starting point, not an endpoint
- C. Required for certification
- D. Faster than Test Agents

<details>
<summary>Answers</summary>

1. **A** — Inspector codegen, Claude Code + MCP, the Playwright CLI, Test Agents
2. **C** — Roughly a tie (MCP median ~$0.93, CLI ~$0.90) — most of the cost is the agent itself, so the lever is the agent, not the interface
3. **B** — Mechanical record-and-replay produces brittle tests without refactoring
4. **B** — Lets the LLM read repo context + drive the browser via the Playwright MCP server
5. **B** — Playwright itself is the agent (planner/generator/healer), not Claude consuming MCP
6. **B** — Fastest path from a known UI flow to a first-draft test; a starting point, not an endpoint

</details>

Discuss it in the `#m07-homework` thread on Discord.
