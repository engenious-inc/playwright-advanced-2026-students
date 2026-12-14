# E02 quiz — Codegen is a draft, not the test you keep

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What is the right way to treat the code Playwright codegen records?

- A. Commit it unchanged
- B. As a first draft to read, tighten, and add assertions to
- C. Never use it
- D. Run it only in CI

**2.** What does the Pick locator tool give you?

- A. A screenshot of the element
- B. A suggested locator for the element you click on the page
- C. The element's network requests
- D. A trace of the click

**3.** A recording that only clicks and fills but never asserts is:

- A. A complete test
- B. A script that can't fail for the reason you care about, so it needs real assertions
- C. Faster than a normal test
- D. Required for codegen to save it

**4.** In `tests/e02`, `await page.getByRole('textbox', { name: 'Search Tubi' }).fill('comedy')` is followed by which assertion?

- A. `toHaveValue('comedy')`
- B. `toHaveCount(0)`
- C. `toBeHidden()`
- D. `toHaveURL('/')`

**5.** Why does the E02 recording run against the mocked shell?

- A. Codegen only works on mocks
- B. So a red run means your test is wrong, not that the real site changed
- C. To avoid installing browsers
- D. Because Tubi forbids codegen

<details>
<summary>Answers</summary>

1. **B** — As a first draft to read, tighten, and add assertions to
2. **B** — A suggested locator for the element you click on the page
3. **B** — A script that can't fail for the reason you care about, so it needs real assertions
4. **A** — `toHaveValue('comedy')`
5. **B** — So a red run means your test is wrong, not that the real site changed

</details>
