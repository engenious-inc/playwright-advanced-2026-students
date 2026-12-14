# M18 quiz — Synthetic monitoring & production canaries

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** A synthetic monitor differs from a CI test by:

- A. Cost
- B. It runs against production on a schedule, not against staging on a PR
- C. It uses more assertions
- D. It's slower

**2.** Multi-region canaries catch:

- A. CSS issues
- B. Regional CDN / DNS / routing failures invisible to single-location monitors
- C. JavaScript errors
- D. Bundle size

**3.** Alert integration should fire to:

- A. Email
- B. Wherever the on-call workflow lives — Slack / PagerDuty / Opsgenie
- C. GitHub Issues
- D. Stdout

**4.** The "same test, both lives" principle means:

- A. Tests are duplicated
- B. One Playwright spec runs as both a CI gate and a production canary
- C. Tests run twice in CI
- D. Tests run in two browsers

**5.** What's the rate-limit-respecting cadence for hitting Tubi as a canary?

- A. Every 5 seconds
- B. ≥5 minute intervals to stay good-citizen of `robots.txt`
- C. Every 1 second
- D. Hourly only

<details>
<summary>Answers</summary>

1. **B** — It runs against production on a schedule, not against staging on a PR
2. **B** — Regional CDN / DNS / routing failures invisible to single-location monitors
3. **B** — Wherever the on-call workflow lives — Slack / PagerDuty / Opsgenie
4. **B** — One Playwright spec runs as both a CI gate and a production canary
5. **B** — ≥5 minute intervals to stay good-citizen of `robots.txt`

</details>

Discuss it in the `#m18-synthetic-monitoring` thread on Discord.
