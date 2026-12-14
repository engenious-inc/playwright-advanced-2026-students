# M03 quiz — Locator strategies that don't rot

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Which locator should you reach for FIRST?

- A. `getByText`
- B. `getByTestId`
- C. `getByRole`
- D. CSS selector

**2.** ARIA snapshots assert against what?

- A. Pixel-by-pixel screenshots
- B. The accessibility tree's structural representation
- C. CSS selectors
- D. Network requests

**3.** When is `getByTestId` an appropriate choice?

- A. Whenever role-based fails
- B. As the last resort before CSS, when role/label/text don't work
- C. As the first choice for stability
- D. Never — testids couple tests to implementation

**4.** Why does the course discourage XPath?

- A. It's slow
- B. It couples to DOM structure that AI-driven refactors change frequently
- C. Not supported in Playwright
- D. Doesn't work on Tubi

**5.** What's the right action when Tubi changes a `data-testid` value?

- A. Update the test
- B. Update the anchor adapter, then verify the test still passes
- C. Switch anchors
- D. Pin to an older Tubi build

<details>
<summary>Answers</summary>

1. **C** — `getByRole`
2. **B** — The accessibility tree's structural representation
3. **B** — As the last resort before CSS, when role/label/text don't work
4. **B** — It couples to DOM structure that AI-driven refactors change frequently
5. **B** — Update the anchor adapter, then verify the test still passes

</details>

Discuss it in the `#m03-locator-strategies` thread on Discord.
