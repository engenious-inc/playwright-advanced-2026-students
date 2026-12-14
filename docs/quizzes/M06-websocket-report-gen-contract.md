# M06 quiz — WebSocket + report-gen + contract

6 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Why does this module switch anchors to Juice Shop?

- A. Tubi blocks the patterns
- B. The patterns need an anchor with intentional bugs + documented REST API
- C. Tubi has no WebSocket
- D. Cost reasons

**2.** What's the trigger → poll → download → parse pattern for?

- A. Streaming media
- B. Report-generation testing (PDF/CSV/XLSX)
- C. WebSocket
- D. SSE

**3.** A test does an action, a success toast appears, and it asserts the toast is visible. Why is that insufficient?

- A. Toasts are flaky and disappear too fast to assert
- B. A toast acknowledges the request; it doesn't prove the side-effect (the persisted data) actually happened
- C. Toasts aren't accessible to `getByRole`
- D. You should assert the network 200 instead

**4.** Contract testing against an OpenAPI spec catches:

- A. Performance regressions
- B. Visual regressions
- C. Breaking schema changes between client and server
- D. Accessibility violations

**5.** When parsing a PDF in a test, what's the right assertion strategy?

- A. Exact byte-comparison
- B. Pattern-match on extracted text, never exact strings
- C. Compare file size
- D. Manual visual check

**6.** Playwright's `page.routeWebSocket()` first shipped in:

- A. v1.48
- B. v1.56
- C. v1.58
- D. v1.60

<details>
<summary>Answers</summary>

1. **B** — The patterns need an anchor with intentional bugs + documented REST API
2. **B** — Report-generation testing (PDF/CSV/XLSX)
3. **B** — A toast acknowledges the request; it doesn't prove the side-effect (the persisted data) actually happened
4. **C** — Breaking schema changes between client and server
5. **B** — Pattern-match on extracted text, never exact strings
6. **A** — v1.48

</details>

Discuss it in the `#m06-network-edges` thread on Discord.
