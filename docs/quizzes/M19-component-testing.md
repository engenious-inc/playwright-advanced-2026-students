# M19 quiz — Component testing

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Component tests differ from E2E because:

- A. They're cheaper
- B. They mount a single component in isolation — faster, more focused
- C. They use Storybook
- D. They run only in CI

**2.** `composeStory` from `@storybook/react` lets you:

- A. Generate stories from tests
- B. Consume the same Storybook story file inside a Playwright CT test
- C. Run Storybook in CI
- D. Mock providers

**3.** The "miss-the-integration" trap is:

- A. Components pass CT but the app is broken because components don't integrate correctly
- B. Slow CI
- C. Storybook downtime
- D. Missing types

**4.** Component tests' framework-binding tradeoff means:

- A. They're slow
- B. Migrating frameworks requires re-writing CT tests; E2E tests don't have this problem
- C. They're expensive
- D. They only work in React

**5.** When NOT to write component tests:

- A. For components you're about to delete; for components that need integration context
- B. Never
- C. When CI is slow
- D. When tests already exist

<details>
<summary>Answers</summary>

1. **B** — They mount a single component in isolation — faster, more focused
2. **B** — Consume the same Storybook story file inside a Playwright CT test
3. **A** — Components pass CT but the app is broken because components don't integrate correctly
4. **B** — Migrating frameworks requires re-writing CT tests; E2E tests don't have this problem
5. **A** — For components you're about to delete; for components that need integration context

</details>

Discuss it in the `#m19-component-testing` thread on Discord.
