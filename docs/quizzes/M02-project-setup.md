# M02 quiz — Project setup that survives AI

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What's the purpose of `AGENTS.md` + `CLAUDE.md` + `.cursorrules` being the same content?

- A. To support multiple AI clients without divergence
- B. To avoid licensing issues
- C. Required by Playwright
- D. To pad the repo

**2.** What enforces these rules at commit time?

- A. ESLint alone
- B. Husky pre-commit hook running typecheck + lint + sync
- C. CI only
- D. Manual review

**3.** Why does the course pin Playwright 1.60+ specifically?

- A. Test Agents (v1.56+), `routeWebSocket` (v1.48+), `playwright-cli` / report tooling (v1.58–1.59), `tracing.startHar` (v1.60)
- B. License change
- C. Older versions have a CVE
- D. Backwards-compatibility limit

**4.** What does `noUncheckedIndexedAccess: true` in tsconfig prevent?

- A. Implicit any
- B. Treating array `[idx]` access as guaranteed non-undefined
- C. Unused imports
- D. Untyped JSON

**5.** What does the course recommend for default Codespace setup?

- A. `.devcontainer/devcontainer.json` with Playwright pre-installed
- B. Manual `npm install` after clone
- C. Pre-built binaries only
- D. Docker-in-Docker

<details>
<summary>Answers</summary>

1. **A** — To support multiple AI clients without divergence
2. **B** — Husky pre-commit hook running typecheck + lint + sync
3. **A** — Test Agents (v1.56+), `routeWebSocket` (v1.48+), `playwright-cli` / report tooling (v1.58–1.59), `tracing.startHar` (v1.60)
4. **B** — Treating array `[idx]` access as guaranteed non-undefined
5. **A** — `.devcontainer/devcontainer.json` with Playwright pre-installed

</details>

Discuss it in the `#m02-project-setup` thread on Discord.
