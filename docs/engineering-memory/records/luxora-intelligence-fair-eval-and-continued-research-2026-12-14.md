# Luxora Intelligence — Fair Eval Audit + Continued Research

**Date:** 2026-12-14  
**Authority:** Founder continued research & quality verification directive  
**Parent mandate:** `luxora_autonomous_destination_research_mandate_v1`

## 1. Prior 20–0 score — root cause (not genuine superiority)

The initial `20–0` comparative result was **structurally biased**:

1. **Baseline** was hard-coded Magic Kingdom + Universal + I-Drive for every traveler.
2. Most scenarios set `avoidThemeParks: true`, so baseline **always failed** validation.
3. `scoreBundle` gave intelligence-only bonuses (`preferLocal`, baseline park-fail, rain) that baseline could not earn.
4. Option A was permanently park-forward and **exempted** from `avoidThemeParks` in bundle validation.

That score is **not** evidence of customer-facing itinerary superiority.

## 2. Remediation (fair eval v2)

| Change | Detail |
|---|---|
| Catalog baseline | Preference-respecting original Luxora catalog-forward engine |
| Identical criteria | preference_fit, validation, geographic_efficiency, budget, recommendation_quality, factual_support, sentiment_honesty |
| Adaptive Option A/B | Both respect profile; A=iconic/established, B=discovery/local — not parks-vs-local lock |
| Holdout set | H01–H05 unseen scenarios for generalization |
| No architecture bonus | Outside-catalog / discovery flags are **not** win criteria |

## 3. Sentiment vs operational

- Official / encyclopedia sources → operational existence/characteristics only
- Seed “sentiment” strings → **hypotheses**, not community consensus
- Reputation requires `local_publication` / community / authorized review kinds
- `sentimentVerified` stays false until sentiment-capable evidence exists

## 4. Rejected-count reconcile

| Claim | Meaning |
|---|---|
| ~12 | First-pass HTML heading discoveries that were nav/chrome |
| ~9 | Intermediate dashboard rejected lane |
| Current chrome rejects | Durable rejected files (e.g. Interactive Map, Things To Do, …) |

## 5. Customer ops (prototype, no cutover)

`POST /v1/intelligence/customer-ops` — smart_swap, whole_day_swap, lock_favorites, combine_from_both, selective_regeneration, weather_aware_adjust, today_view.

## 6. Boundaries

No production cutover · no paid APIs · no Discipline/Sentinel interference · research continues autonomously under permanent mandate.
