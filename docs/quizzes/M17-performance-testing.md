# M17 quiz — Performance testing

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Web Vitals captured during functional tests include:

- A. FCP, LCP, CLS, INP
- B. TTFB only
- C. Bandwidth only
- D. Render time only

**2.** Lighthouse via Playwright works:

- A. Only in CI
- B. Via CDP — Chromium-only
- C. In all browsers
- D. Requires a paid Lighthouse account

**3.** Why is single-run Lighthouse noisy?

- A. Network conditions
- B. Variance ±10 points per run is normal — use median of 5 runs
- C. Lighthouse is broken
- D. Browsers differ

**4.** A performance budget asserts:

- A. CI cost
- B. e.g. LCP < 2500ms; fails the test if exceeded
- C. Bytes transferred
- D. Test duration

**5.** Which Web Vital measures unexpected layout movement?

- A. LCP
- B. INP
- C. CLS
- D. FCP

<details>
<summary>Answers</summary>

1. **A** — FCP, LCP, CLS, INP
2. **B** — Via CDP — Chromium-only
3. **B** — Variance ±10 points per run is normal — use median of 5 runs
4. **B** — e.g. LCP < 2500ms; fails the test if exceeded
5. **C** — CLS (Cumulative Layout Shift)

</details>

Discuss it in the `#m17-performance-testing` thread on Discord.
