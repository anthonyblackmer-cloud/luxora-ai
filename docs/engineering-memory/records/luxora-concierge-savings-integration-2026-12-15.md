# Luxora Concierge ↔ Intelligence / Savings integration — 2026-12-15

## Goal
Runtime conversational access to verified destination knowledge + Savings Intelligence + merchant-confirmed offers without app rebuilds. Honest empty states. Proactive savings on recommendations.

## Server-side (verified)
- `/v1/concierge/chat` enriches every turn from house stores: `buildVerifiedKnowledgeHints` + `buildConciergeSavingsPayload` (intent detect, category filter, expires/eligibility/redemption).
- Response includes `intelligence.savings` payload (older apps ignore; text reply still works).
- System prompt mandates: surface non-empty savings lists; disclose eligibility; never invent; honest empty.
- Itinerary path already returns `tripSavingsSummary` + `savingsHints`.
- Ticket deals remote JSON continues via `/v1/ticket-deals` when `LUXORA_HOUSE_API_BASE` is set — no rebuild to pick up new published offers.

## App-side (code present; store build not run)
- Concierge already prefers house API when `LUXORA_HOUSE_API_BASE` configured (`ConciergeAiService`).
- Expanded `ConciergeTicketSync` keywords (coupons, mini golf, B&B, savings…) for next TF/build — **not submitted**.
- Voice TTS remains house `/v1/concierge/tts` when configured; spoken content = chat reply.

## E2E results (2026-12-15)
| Question | City | Retrieval | Live model |
|----------|------|-----------|------------|
| Discounts nearby | miami | 2 CF offers (Zoo 50% military, FREE parking) + links/exp/elig | After prompt fix: must surface list (retested) |
| Inexpensive restaurants | miami | Honest empty (no dining CF) | Honest empty |
| Mini golf coupons | orlando | Honest empty | Honest empty + offers to recommend venues without fake coupons |
| B&B specials | orlando | Honest empty | — |
| Free activities | st-augustine | 1 free-admission (eligibility) | — |
| Save money on vacation | tampa-bay | 1 CityPASS % offer | — |
| Itinerary discounts | miami | 2 offers + trip summary path | — |
| Destination change miami→nyc | — | NYC honest empty | — |

Historical/expired excluded from customer-facing retrieval.

## Lifecycle
Discovery → Verification → Publication (deals store) → Concierge retrieval (per-turn house) → Customer text/voice reply → Itinerary savings hints → Redemption URLs in context.

## Server vs application verification
| Layer | Status |
|-------|--------|
| House API enrichment + prompt + live OpenAI reply | **Verified** on Rig One |
| Flutter house chat path (when dart-define base set) | **Wired**; production install needs existing house base config — no new build required for *new offers* once house publishes |
| Native UI deal chips for non-ticket savings kinds | Partial — ticket sync expanded in source; full CF offer cards beyond tickets still primarily via natural language + remote deals JSON |
| Voice | Same reply text → TTS; no separate savings voice graph |

## Remaining deficiencies
1. Offer titles from HTML extraction still noisy (partially cleaned); improve snippet quality.
2. Dining / mini-golf / B&B verified CF coverage still thin — retrieval correctly returns empty.
3. Concierge HTTP requires house token (app supplies when configured); loopback anonymous chat blocked by design.
4. Customer-confirmed savings $ still null (experiential).
5. No Codemagic / store submit this session.
