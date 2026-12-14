# M10 quiz — Build your own MCP server

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What transport does the course's `qa-workflow` server use?

- A. HTTP
- B. SSE
- C. stdio
- D. WebSocket

**2.** Why does a good MCP tool description matter?

- A. Documentation only
- B. The LLM reads the description when deciding whether to call the tool
- C. Required by the spec
- D. Affects performance

**3.** Which is NOT one of the four tools in the course MCP server?

- A. `get_failing_tests`
- B. `get_flake_rate`
- C. `get_recent_deploys`
- D. `delete_test_run`

**4.** When should you build a custom MCP server?

- A. Always — every team should
- B. When your team has institutional data (CI history, deploy logs) the official Playwright MCP can't surface
- C. Never — use the official one
- D. Only in production

**5.** What's the right default tool schema choice?

- A. Loose strings everywhere
- B. Tight Zod schemas with `min`/`max` + per-arg descriptions
- C. JSON Schema only
- D. No schemas

<details>
<summary>Answers</summary>

1. **C** — stdio
2. **B** — The LLM reads the description when deciding whether to call the tool
3. **D** — `delete_test_run`
4. **B** — When your team has institutional data (CI history, deploy logs) the official Playwright MCP can't surface
5. **B** — Tight Zod schemas with `min`/`max` + per-arg descriptions

</details>

Discuss it in the `#m10-custom-mcp` thread on Discord.
