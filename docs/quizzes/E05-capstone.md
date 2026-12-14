# E05 quiz — Config, tags, and trace habits

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** How do you run only the tests tagged `@smoke`?

- A. `npx playwright test --grep @smoke`
- B. `npx playwright test --only smoke`
- C. `npx playwright test @smoke.ts`
- D. `npx playwright test --tag smoke`

**2.** Where does the tag go in the tests from this module?

- A. In the test title (`'... @essentials @smoke'`)
- B. In `package.json`
- C. In a comment
- D. In the browser

**3.** What does the repo's `trace: 'retain-on-failure'` setting do?

- A. Records a trace for every test and keeps all of them
- B. Records a trace for every test and keeps it only when the test fails
- C. Disables tracing
- D. Keeps traces for passing tests only

**4.** Why group related tests in `test.describe`?

- A. It is required for the test to run
- B. It groups them under one name in the report and lets them share hooks
- C. It makes tests parallel
- D. It disables retries

**5.** Which is a web-first way to wait for the search box to hold a value?

- A. `await page.waitForTimeout(2000)`
- B. `await expect(searchBox).toHaveValue('documentary')`
- C. `setTimeout` in the test
- D. Reading `inputValue()` once

<details>
<summary>Answers</summary>

1. **A** — `npx playwright test --grep @smoke`
2. **A** — In the test title (`'... @essentials @smoke'`)
3. **B** — Records a trace for every test and keeps it only when the test fails
4. **B** — It groups them under one name in the report and lets them share hooks
5. **B** — `await expect(searchBox).toHaveValue('documentary')`  
   _`waitForTimeout` is banned by lint in this repo. The assertion retries until the value appears._

</details>
