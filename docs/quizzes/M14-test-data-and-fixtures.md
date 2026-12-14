# M14 quiz — Test data + fixtures at depth

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Worker-scoped vs test-scoped fixtures differ in:

- A. Speed only
- B. Lifecycle — worker shared across tests, test recreated per test
- C. Cost
- D. Browser support

**2.** Faker is appropriate because:

- A. It's free
- B. It produces realistic dynamic data without collisions across parallel tests
- C. It's required by Playwright
- D. It's faster than manual fixtures

**3.** Hermetic API-seeding (POST /api/Users directly) is preferred when:

- A. Always
- B. UI registration is slow (e.g. 12s) and adds no test value
- C. The UI is broken
- D. The API is unavailable

**4.** Tagged-data cleanup convention uses:

- A. UUID prefix on test-created records
- B. Timestamp suffix
- C. Manual cleanup
- D. None

**5.** AI-generated test data hides bugs when:

- A. The data is too varied
- B. The data avoids the specific shapes hand-written fixtures would catch
- C. It's too fast
- D. It's logged

<details>
<summary>Answers</summary>

1. **B** — Lifecycle — worker shared across tests, test recreated per test
2. **B** — It produces realistic dynamic data without collisions across parallel tests
3. **B** — UI registration is slow (e.g. 12s) and adds no test value
4. **A** — UUID prefix on test-created records
5. **B** — The data avoids the specific shapes hand-written fixtures would catch

</details>

Discuss it in the `#m14-test-data-fixtures` thread on Discord.
