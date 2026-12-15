# Luxora Savings — discount discovery & typed verification (2026-12-15)

## Why prior cycles produced $0 verified discounts

| Failure mode | Evidence |
|--------------|----------|
| Extraction / interpretation | Probes only regex’d a single gate `$` price; promo language ignored |
| Excessively restrictive verification | Customer value required two dollar prices with discount &lt; official |
| Official pricing ≠ discount | Successful probes set discount=official → “verified” with $0 savings |
| Source access restrictions | ~14–34 fetches bot/robots blocked per cycle |
| Maintenance without learning | 65–122 revisits only stamped freshness; no new extractors |
| Promotion discovered but not verified | Tourism snippets stayed `awaiting_verification` / `customerFacing:false` |
| Affiliate/manual not required to explain gap | Root cause was method (price-only + two-$ rule), not missing affiliate |

## What changed
- `savings_promo_verification.mjs` — typed verified offers: monetary pair, % off, complimentary, packages, selection-dependent; never invents $
- `savings_research_education.mjs` — hypotheses, trial yield, pause repeated failures, permanent lessons
- `savings_orlando_evaluation.mjs` — ephemeral merchant discovery from tourism hubs (not hardcoded permanently)
- Worker probes + merchant hubs now extract typed claims; gate-only pricing → `official_standard_pricing` (not CF discount)
- Concierge/system prompt surfaces % / complimentary / packages without inventing dollars

## Measured results (startup cycle after change)
- Pages fetched (education): 78
- Verified promo offers published: **5** (non-monetary typed)
- Verified monetary $ published: **0** (no honest was/now pairs on reached pages)
- Customer-facing offer N: **5** (benefits / % — $ still 0)
- Orlando eval: 60 ephemeral merchants discovered, 8 probed → 1 non-monetary verify on Visit Orlando; merchant-direct yield 0% this run
- Access restricted trials: 34; extraction gaps: 37
- Highest method yield: `ticket_probe_official` ~20%
- Worker: scheduled every 24h; restart recovered (`runImmediately: true` on house start)

### Example verified offers (customer-facing, no invented $)
- Miami Zoo: **50% off** military (eligibility restricted)
- Miami Zoo: **FREE Parking**
- Tampa: CityPASS **up to 55% off** admission language
- St. Augustine: **free admission** with annual/military/senior pass language (eligibility)

## Research lessons retained
1. Prefer specials/deals paths and typed promo extractors over rehitting bot-gated ticket stores
2. Non-monetary verified offers currently outpace monetary pairs — keep typed verification
3. Pause sources after repeated access failures; change method before retry
4. Tighten complimentary patterns — reject “complimentary vacation planning” fluff

## Remaining deficiencies
1. Still **$0 calculable monetary savings** on live pages reached this cycle
2. Merchant-direct Orlando eval yield 0% — need better local B&amp;B/restaurant/mini-golf page selection (ephemeral, learned)
3. Some % offers are eligibility-gated — must stay action-required in concierge
4. Deep-discovery city rotation did not include Orlando hubs for tourism_hub_promo_verify this cycle (deficiency-first elsewhere) — eval still ran for Orlando
5. No affiliate / paid APIs / Codemagic / store submit
