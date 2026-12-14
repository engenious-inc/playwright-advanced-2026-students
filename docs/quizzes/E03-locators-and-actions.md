# E03 quiz — Locators and actions

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** In the Tubi shell, `getByRole('link', { name: 'Movies' })` matches five links. How do you target the nav link only?

- A. Add `exact: true` so only the link named exactly `Movies` matches
- B. Use `.first()` and hope
- C. Switch to a CSS class
- D. Call `.all()`

**2.** Which pair is `check()` and its matching web-first assertion?

- A. `check()` / `toBeChecked()`
- B. `check()` / `toBeVisible()`
- C. `fill()` / `toBeChecked()`
- D. `click()` / `toBeEnabled()`

**3.** What does `selectOption('Newest')` act on?

- A. A `<select>` / combobox
- B. A text box
- C. A link
- D. A checkbox

**4.** Why prefer `await expect(locator).toHaveText(...)` over reading the text and comparing it yourself?

- A. It is shorter
- B. The assertion retries until the page settles; a one-time read can see a stale value
- C. It works without `await`
- D. It skips the browser

**5.** Which locator should you reach for first?

- A. `getByRole`
- B. A CSS class selector
- C. An XPath
- D. `nth-child`

<details>
<summary>Answers</summary>

1. **A** — Add `exact: true` so only the link named exactly `Movies` matches  
   _Without `exact`, the name is matched as a case-insensitive substring, so longer names that contain "Movies" match too._
2. **A** — `check()` / `toBeChecked()`
3. **A** — A `<select>` / combobox
4. **B** — The assertion retries until the page settles; a one-time read can see a stale value
5. **A** — `getByRole`

</details>
