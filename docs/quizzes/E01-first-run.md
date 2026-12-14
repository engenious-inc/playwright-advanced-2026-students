# E01 quiz — Setup and your first run

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Why does the first test in `tests/e01` run against a mocked Tubi shell instead of the live site?

- A. It's faster to type
- B. It can only go red because of your code, never because the real site changed that morning
- C. Tubi blocks Playwright
- D. Mocks are required by the Playwright config

**2.** Which assertion checks the page title?

- A. `await expect(page).toHaveTitle(/Tubi/)`
- B. `expect(page.title).toBe('Tubi')`
- C. `await page.title().toContain('Tubi')`
- D. `page.expectTitle('Tubi')`

**3.** `getByRole('navigation', { name: 'Primary' })` finds the primary nav because:

- A. It matches a CSS class called `Primary`
- B. It queries the accessibility tree for an element with the navigation role and that accessible name
- C. It matches the element's `id`
- D. It searches the page text for `Primary`

**4.** How does the first test prove it never left the mocked shell?

- A. It checks the console for errors
- B. It records every host the page requests and asserts only `tubi.mock.test` appears
- C. It disables the network entirely
- D. It reads the final screenshot

**5.** After a run, where do you read the full result of each test?

- A. Only in the terminal
- B. In the HTML report (`npm run report`)
- C. In `package.json`
- D. In the browser's history

<details>
<summary>Answers</summary>

1. **B** — It can only go red because of your code, never because the real site changed that morning
2. **A** — `await expect(page).toHaveTitle(/Tubi/)`  
   _Web-first assertions retry until they pass or time out; a plain `expect` on a value read once does not._
3. **B** — It queries the accessibility tree for an element with the navigation role and that accessible name
4. **B** — It records every host the page requests and asserts only `tubi.mock.test` appears  
   _Checking where the page ended up is not enough: a stray CDN font or script would reach the network while the final URL stayed put._
5. **B** — In the HTML report (`npm run report`)

</details>
