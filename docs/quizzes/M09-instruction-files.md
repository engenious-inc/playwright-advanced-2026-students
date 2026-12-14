# M09 quiz — Instruction files & guardrails

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Why mirror `AGENTS.md` to `CLAUDE.md`, `.cursorrules`, and `.github/copilot-instructions.md`?

- A. Different clients read different file names; one source, many sinks
- B. Licensing
- C. CI requirements
- D. Multiple instructors

**2.** The lint safety net catches what specifically?

- A. AI-generated anti-patterns (`waitForTimeout`, conditional-in-test, prefer-web-first)
- B. Style issues only
- C. Type errors
- D. Network failures

**3.** The healer-review checklist's four questions are about:

- A. Speed
- B. Whether the healer's patch hides a real regression
- C. Coverage metrics
- D. Cost

**4.** The pre-commit hook in this course runs:

- A. Tests only
- B. Sync AGENTS.md → CLAUDE.md, then lint + typecheck
- C. Format only
- D. Nothing — it's a no-op

**5.** What happens if an instruction-file rule is wrong (catches false positives)?

- A. Live with it
- B. Tighten the rule + add a scoped `eslint-disable` with a pedagogical comment
- C. Disable the rule globally
- D. Ignore the warning

<details>
<summary>Answers</summary>

1. **A** — Different clients read different file names; one source, many sinks
2. **A** — AI-generated anti-patterns (`waitForTimeout`, conditional-in-test, prefer-web-first)
3. **B** — Whether the healer's patch hides a real regression
4. **B** — Sync AGENTS.md → CLAUDE.md, then lint + typecheck
5. **B** — Tighten the rule + add a scoped `eslint-disable` with a pedagogical comment

</details>

Discuss it in the `#m09-instruction-files` thread on Discord.
