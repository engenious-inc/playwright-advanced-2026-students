# M15 quiz — Auth at scale

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** `storageState` reuse saves time because:

- A. It caches network responses
- B. It bypasses repeated UI login flows by reusing captured session state
- C. It compresses the test
- D. It uses Faker

**2.** Per-shard auth in CI requires:

- A. Multiple test accounts
- B. A setup project that logs in and writes `storageState` once, which browser projects depend on
- C. Disabling parallel runs
- D. Increased CI minutes

**3.** MFA / TOTP can be automated because:

- A. Bypass it
- B. `otplib` generates valid TOTP codes deterministically from the shared seed
- C. The site disables it for tests
- D. Use admin override

**4.** When a test fails while using a leased persistent profile, the profile should be:

- A. Returned to the pool immediately so it isn't wasted
- B. Deleted silently
- C. Moved to a quarantine directory (and annotated) instead of recycled, so it can't poison the next worker
- D. Re-warmed in place and reused

**5.** Session expiry mid-test tests:

- A. CI speed
- B. App recovery behavior when a session goes stale during a long-running test
- C. CDN latency
- D. Local cache

<details>
<summary>Answers</summary>

1. **B** — It bypasses repeated UI login flows by reusing captured session state
2. **B** — A setup project that logs in and writes `storageState` once, which browser projects depend on
3. **B** — `otplib` generates valid TOTP codes deterministically from the shared seed
4. **C** — Moved to a quarantine directory (and annotated) instead of recycled, so it can't poison the next worker
5. **B** — App recovery behavior when a session goes stale during a long-running test

</details>

Discuss it in the `#m15-auth-at-scale` thread on Discord.
