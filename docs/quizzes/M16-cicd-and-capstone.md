# M16 quiz — CI/CD + capstone refactor

5 questions, one correct answer each. Try them from memory, then open the answers.

**1.** GitHub Actions matrix sharding gives you:

- A. More CI minutes
- B. Wall-clock reduction by running test slices in parallel
- C. Cheaper CI
- D. Better assertions

**2.** `--only-changed` is useful when:

- A. Always
- B. PR builds, to run only tests likely affected by the diff
- C. Nightly builds
- D. Release builds

**3.** Real-device farms via cloud handoff are necessary for:

- A. Faster runs
- B. Real-iOS / real-Android validation that emulators can't catch
- C. Cheaper CI
- D. Visual regression

**4.** The capstone live refactor demonstrates:

- A. A new technique
- B. Applying all course conventions to a deliberately-messy suite
- C. Code coverage
- D. A bug fix

**5.** `partitionForShards(['a','b','c','d','e'], 3)` returns round-robin shards. Which result is correct?

- A. `[['a','b'], ['c','d'], ['e']]`
- B. `[['a','d'], ['b','e'], ['c']]`
- C. `[['a','b','c'], ['d','e'], []]`
- D. `[['a'], ['b'], ['c','d','e']]`

<details>
<summary>Answers</summary>

1. **B** — Wall-clock reduction by running test slices in parallel
2. **B** — PR builds, to run only tests likely affected by the diff
3. **B** — Real-iOS / real-Android validation that emulators can't catch
4. **B** — Applying all course conventions to a deliberately-messy suite
5. **B** — `[['a','d'], ['b','e'], ['c']]`  
   _Round-robin by `index % shardCount`: total, disjoint, balanced to within one. See `shared/sharding.ts` and `tests/m16/sharding-demo.spec.ts`._

</details>

Discuss it in the `#m16-cicd-capstone` thread on Discord.
