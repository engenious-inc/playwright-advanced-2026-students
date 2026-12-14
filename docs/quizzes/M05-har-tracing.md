# M05 quiz — `routeFromHAR`, tracing HAR

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** What does `tracing.startHar` (v1.60) do?

- A. Records HTTP traffic into a HAR file as part of the trace
- B. Replays a HAR
- C. Generates a screenshot
- D. Records video only

**2.** What's `routeFromHAR` good for?

- A. Diagnosing flake
- B. Hermetic replay of captured production traffic
- C. Performance testing
- D. Accessibility audits

**3.** The Trace Viewer "Copy as cURL" button outputs:

- A. A Playwright snippet
- B. A reproducible cURL command for the selected network request
- C. A `page.route` call
- D. The HAR file URL

**4.** When does `routeFromHAR` lie to you?

- A. When the captured HAR is older than the production backend's contract
- B. Never
- C. Only in CI
- D. Only with WebSocket traffic

**5.** Why should you review a HAR file before committing it to the repo?

- A. HAR files are binary and can't be diffed
- B. It can contain cookies, auth tokens, and personal data from the captured session
- C. Playwright refuses to replay HARs that were committed
- D. HAR files always expire after 24 hours

<details>
<summary>Answers</summary>

1. **A** — Records HTTP traffic into a HAR file as part of the trace
2. **B** — Hermetic replay of captured production traffic
3. **B** — A reproducible cURL command for the selected network request
4. **A** — When the captured HAR is older than the production backend's contract
5. **B** — It can contain cookies, auth tokens, and personal data from the captured session

</details>

Discuss it in the `#m05-har-tracing` thread on Discord.
