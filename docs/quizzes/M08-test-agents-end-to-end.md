# M08 quiz — Playwright Test Agents end-to-end

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** The three roles in Test Agents are:

- A. Recorder, runner, reporter
- B. Planner, generator, healer
- C. Author, reviewer, approver
- D. Mock, stub, spy

**2.** What does the healer agent do?

- A. Writes a test plan from a feature description
- B. Takes a failing test, replays it, inspects the page, and proposes a patch
- C. Turns a plan into test files
- D. Deletes flaky tests so CI stays green

**3.** The "healer-hides-a-regression" failure mode happens when:

- A. The healer patches a selector that broke for a legitimate reason
- B. The healer skips tests
- C. The healer is too slow
- D. The healer uses too many tokens

**4.** Agent definitions in `.claude/agents/` are:

- A. Auto-generated; not editable
- B. Editable markdown files that constrain how each agent behaves
- C. Encrypted
- D. Required to be empty

**5.** The seed spec exists to:

- A. Run on first install
- B. Give the planner concrete examples of the project's conventions to imitate
- C. Replace the smoke test
- D. Generate the first real test

<details>
<summary>Answers</summary>

1. **B** — Planner, generator, healer
2. **B** — Takes a failing test, replays it, inspects the page, and proposes a patch
3. **A** — The healer patches a selector that broke for a legitimate reason
4. **B** — Editable markdown files that constrain how each agent behaves
5. **B** — Give the planner concrete examples of the project's conventions to imitate

</details>

Discuss it in the `#m08-test-agents` thread on Discord.
