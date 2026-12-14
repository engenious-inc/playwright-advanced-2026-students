# M04 quiz — `page.route` deep dive + mocking

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** The production war-story moment in 4.C illustrates what failure mode?

- A. Mocks pass while real backend regressions ship
- B. Mocks always fail in CI
- C. Mocks are slower than real calls
- D. Mocks require manual JSON updates

**2.** Which is correct route precedence?

- A. First-registered wins
- B. Last-registered wins
- C. Most-specific wins
- D. URL-pattern length wins

**3.** When should you reach for partial mocking?

- A. Always
- B. When the response is mostly real but one field needs forced state
- C. Only in CI
- D. When the network is unreliable

**4.** What's the right sanity gate for mock-heavy suites?

- A. A nightly run with mocks disabled hitting real services
- B. Increased test count
- C. Mock contracts only
- D. Manual smoke tests

**5.** Why can `page.route` mocks miss when a service worker is active?

- A. Service-worker cache hits bypass both `page.route` and `context.route` — block SW or clear cache
- B. Service workers only affect WebSocket traffic
- C. `page.route` only works in Chromium
- D. Mocks can't return JSON bodies

<details>
<summary>Answers</summary>

1. **A** — Mocks pass while real backend regressions ship
2. **B** — Last-registered wins
3. **B** — When the response is mostly real but one field needs forced state
4. **A** — A nightly run with mocks disabled hitting real services
5. **A** — Service-worker cache hits bypass both `page.route` and `context.route` — block SW or clear cache

</details>

Discuss it in the `#m04-mocking-stories` thread on Discord.
