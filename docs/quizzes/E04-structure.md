# E04 quiz — Hooks, page objects, and fixtures

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What belongs in `test.beforeEach`?

- A. Assertions about the final result
- B. Setup every test in the group repeats, like installing the shell and opening the page
- C. The page object class
- D. Retries

**2.** A page object's job is to:

- A. Run assertions
- B. Own the locators and actions for one page so tests read as intent
- C. Replace the test runner
- D. Mock the network

**3.** What does the `mockTubiHome` fixture hand a test?

- A. A raw browser
- B. A ready-made `MockTubiHomePage` built from the test's `page`
- C. A saved login
- D. The HAR file

**4.** The loop `for (const category of MOCK_SHELL_CATEGORIES) { test(...) }` creates:

- A. One test that loops internally
- B. One separate test per category row, each reported on its own
- C. A fixture
- D. A retry

**5.** Where should a broken selector be fixed?

- A. In every test that used it
- B. Once, in the page object
- C. In `playwright.config.ts`
- D. In the HTML report

<details>
<summary>Answers</summary>

1. **B** — Setup every test in the group repeats, like installing the shell and opening the page
2. **B** — Own the locators and actions for one page so tests read as intent
3. **B** — A ready-made `MockTubiHomePage` built from the test's `page`
4. **B** — One separate test per category row, each reported on its own  
   _One body, one result per row: a failing row shows up by name in the report._
5. **B** — Once, in the page object

</details>
