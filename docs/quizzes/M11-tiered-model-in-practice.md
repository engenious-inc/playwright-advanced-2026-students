# M11 quiz — Tiered model in practice

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** Which tier is the deterministic baseline?

- A. Tier 1 — `getByRole` / `getByText` / explicit locators
- B. Tier 2
- C. Tier 3
- D. Tier 0

**2.** Tier 2 uses what input to identify a target?

- A. Pixel data
- B. The accessibility tree narrated to an LLM
- C. CSS selectors
- D. Network responses

**3.** Tier 3 is appropriate when:

- A. Always
- B. The target has no DOM representation (canvas, video, ad overlay)
- C. Tier 1 is too slow
- D. The test is in CI

**4.** The circuit breaker exists to:

- A. Save cost
- B. Stop escalating to higher tiers after a threshold of failures, surfacing a real bug
- C. Pause CI
- D. Cache LLM responses

**5.** Why does the escalation order run Tier 1 → 2 → 3?

- A. Tier 3 is cheapest, so it goes last to save the best for later
- B. Each tier up costs more and is less deterministic, so you only pay that price when the cheaper tier can't carry the load
- C. Tiers 2 and 3 are only available in CI
- D. Tier 1 can't be combined with the other tiers

<details>
<summary>Answers</summary>

1. **A** — Tier 1 — `getByRole` / `getByText` / explicit locators
2. **B** — The accessibility tree narrated to an LLM
3. **B** — The target has no DOM representation (canvas, video, ad overlay)
4. **B** — Stop escalating to higher tiers after a threshold of failures, surfacing a real bug
5. **B** — Each tier up costs more and is less deterministic, so you only pay that price when the cheaper tier can't carry the load

</details>

Discuss it in the `#m11-tiered-locators` thread on Discord.
