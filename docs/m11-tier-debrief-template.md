# M11 tier debrief — template

Copy this file, fill one block per challenge, and post your worst mismatch to `#m11-tiered-locators`.
Predict first. Only run the challenge suite (`npm run test:m11:challenges`) once the "Predicted tier" line is written.

## Challenge

- Challenge (file in `tests/m11/challenges/`, or your own query): \_\_\_
- Query: \_\_\_
- Page fixture in one line (what is in the accessibility tree, what is only pixels): \_\_\_

## Prediction vs. reality

- Predicted tier (1, 2, 3, or fail): \_\_\_
- Actual tier (from the run — the assertion diff or the usage log shows it): \_\_\_
- Match? yes / no

## If it did not match

- Mismatch (what I expected vs. what happened): \_\_\_
- Why: which signal did the tier have or lack — label overlap with the query, an element in the accessibility tree, pixels only, an open breaker, `OFFLINE_MODE`? \_\_\_
- What I misjudged about the page, the query, or the tier: \_\_\_

## Cost and what I would change

- Calls that reached tier 2 or 3, and the cost (live runs only — `test-results/m11-llm-usage.jsonl`, field `payloadCostUsd`): \_\_\_
- One change that would have moved this query to a cheaper tier (query wording, a label, a threshold, a test): \_\_\_

## Score

Predictions correct: \_\_\_ / \_\_\_
