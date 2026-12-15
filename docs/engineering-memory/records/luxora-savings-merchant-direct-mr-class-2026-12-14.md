# Luxora Savings Intelligence — merchant-direct, MR lifecycle, classification (2026-12-14/15)

## Mandate
Typed verification preserved. Improve merchant-direct research (diagnose 60→8), integrate Merchant Relations into savings lifecycle (draft-only), refine offer classification, concierge-verify four offers, evaluate scheduling, track effectiveness. No paid APIs, affiliates, phone, unauthorized outreach, Codemagic, or store submits.

## 1. Why 60 merchants discovered → 8 probed
**Root cause: research allocation, not accessibility or extraction.**

| Factor | Finding |
|--------|---------|
| Allocation | `runOrlandoSurroundsEvaluation({ maxMerchants: 8 })` hard-capped probes |
| Accessibility | Secondary — some hosts robots/bot-blocked, but most of the 52 unprobed were never attempted |
| Candidate selection | First-N by tourism HTML order (category-unbalanced) |
| Extraction | Not the bottleneck for the 60→8 gap (merchant-direct yield was 0% on the 8 probed) |

**Fix shipped**
- Probe cap raised **8 → 24**
- `selectMerchantsForProbe` category-balanced allocation across accommodation / dining / recreation / attractions
- Diagnosis fields on Orlando eval: `probeLimit`, `probeLimitReason`, `categoryAllocation`
- Education hypotheses: `hyp-category-balanced-probe`, `hyp-merchant-relations-handoff`, `hyp-amenity-vs-promo`
- Per-category×method yield tracking in research education (`categoryMethodYield`)

**Method effectiveness (live education state at verify)**
| Method | Trials | Verified yield |
|--------|--------|----------------|
| ticket_probe_official | 53 | 22.6% |
| orlando_eval_tourism_hub | 12 | 8.3% |
| merchant_discovery_hub | 50 | 2.0% |
| orlando_eval_merchant_direct | 40 | **0%** |
| tourism_hub_promo_verify | 15 | 0% |

Lesson retained: merchant-direct from tourism outbound links is currently the weakest method; prefer ticket probes + specials paths; hand off inconclusive merchants to Merchant Relations when a public email exists.

## 2. Merchant Relations ↔ Savings lifecycle
- `evaluateMerchantInquiryWorth` — scores whether online failure warrants email inquiry
- `handoffOnlineResearchGapsToMerchantRelations` — creates merchant rows + founder-approval drafts; **autonomous send remains false**
- Wired into comprehensive ticket-price cycle after probes
- Lightweight cycle also refreshes pending draft preparation
- Verified: handoff created draft for sample inconclusive accommodation merchant; IC shows `pendingEmailApprovals≥1`, `autonomousSendAuthorized=false`
- Merchant email replies already publish via `publishMerchantConfirmedOffers` into Savings store as typed evidence

## 3. Offer classification
New / clarified kinds:
- `eligibility_restricted_offer`
- `permanent_free_amenity` (customer value, **not** promotional discount stats)
- `free_experience`
- `percentOffIsUpTo` preserved on % offers
- `PROMOTIONAL_OFFER_KINDS` vs amenities for honest stats

**Current store after reclass (customer-facing)**
| City | Offer | Kind | Promo? |
|------|-------|------|--------|
| miami | 50% military Zoo Miami | eligibility_restricted_offer | yes |
| miami | FREE Parking | permanent_free_amenity | **no** |
| tampa-bay | up to 55% CityPASS | verified_percentage_discount | yes |
| st-augustine | free admission (Military/Senior pass) | eligibility_restricted_offer | yes |

Report: **verifiedPromotionalOfferN=4**, **permanentAmenityValueN=1**, **verifiedCustomerFacingSavingsUsd=$0** (no claimable monetary pairs).

Also fixed: prior-bundle merge dropped typed verified promos across cycles (demoted to missing); worker now retains `verified_*` / amenity / eligibility kinds with `verified_active`.

## 4. Concierge conversational verification (live :8091)
| Destination | Result |
|-------------|--------|
| Miami | Surfaced **50% military** + ask to confirm eligibility; mentioned **free parking** as perk |
| Tampa Bay | Surfaced **up to 55%** CityPASS (qualification retained) + redemption link |
| St. Augustine | Surfaced **free admission** for Annual/Military/Senior passes + who qualifies |

System prompt now requires: keep “up to”, never assume restricted eligibility, distinguish permanent amenities from promo discounts.

## 5. Research scheduling
| Cadence | Purpose |
|---------|---------|
| 24h comprehensive | Full probes, deep discovery, Orlando eval, MR handoff |
| **6h lightweight** (new) | Offer maintenance/revalidation + MR draft refresh only — same store/worker, not a competing system |

Lightweight verify run: 9 cities maintained, 70 offers revisited.

Evaluation: 24h alone is enough for discovery breadth but slow for expiry/MR correspondence; 6h light pass closes that gap without duplicating intelligence systems.

## 6. Effectiveness tracking (permanent)
- Research education state + trials.jsonl + learned terminology
- Method + category×method yields
- Successful methods + paused sources + lessons
- MR counters (drafts, pending approvals, confirmed offers)
- Savings report promo vs amenity split + consumption meters
- This EM record

## Remaining deficiencies
1. **Merchant-direct yield still ~0%** on probed ephemeral merchants — need more specials-path depth and/or MR email confirmations (awaiting founder send).
2. **Verified monetary $ still $0** — typed % / eligibility / complimentary only; no invented reference prices.
3. **offers@ mailbox** still founder-gated (prefer `offers@luxoratravelapp.com` + MX).
4. **Customer-confirmed savings** telemetry still awaiting consented volume.
5. Some tourism hosts remain bot/robots restricted — alternate pages + MR handoff preferred over rehit.

## Policy held
No fabricated prices/codes; no autonomous merchant email send; no paid APIs; no Codemagic / store submission.
