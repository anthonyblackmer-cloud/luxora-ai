# Luxora Savings Intelligence — continuation 2026-12-15

## Mandate
Correct reporting integrity; expand merchant discovery; fair geographic research; verify customer-facing paths; continuous maintenance; founder drill-down. Preserve Destination Intelligence + ticket architecture. No fabricated savings, unauthorized scraping, paid APIs, Codemagic, or store submits.

## Reporting integrity (audited)
Prior dashboard mixed lanes: **52** rows presented as “lifetime active,” including **40** unverified + **10** historical, and **~$476** “potential” that included unverified price deltas.

Honest lanes after fix (`luxora_savings_intelligence_report_v2`):

| Lane | Count (post-cycle) |
|------|--------------------|
| Lifetime discoveries | 65 |
| Verified active | 2 |
| Unverified candidates | 48 |
| Historical | 15 |
| Expired | 0 |
| Rejected | 0 |

- **Customer-facing verified savings USD: $0** (verified offers are official-price-verified with no honest discount below gate).
- **Research-only estimated price Δ: ~$412** (unverified bundles — not a customer claim). Prior ~$476 figure was the inflated research mix.
- `activeN` now equals verified active only.

## Merchant / geo discovery
- New module: `backend/house_api/src/savings_merchant_discovery.mjs` — deficiency-first city ranking, derived specials paths from allowlisted hubs, merchant mention extraction, maintenance pass.
- Worker deep-discovery this cycle prioritized: tampa-bay, destin-30a, vegas, nyc, florida-keys (fair rotation; no offer quotas).
- Results: promo candidates +2 merchant candidates; vegas 1→7 rows; tampa/destin/keys grew; maintenance revisited 122 offer stamps.
- Added polite probe seeds: Tampa Aquarium/Zoo, Naples Botanical, Grayton Beach, Zoo Miami, Vizcaya, Orlando Science Center, Fountain of Youth.

## Customer-facing integration (verified on loopback)
- Concierge: `savingsHintsForConcierge` → system prompt proactive savings rules (verified only).
- Deals listing: `/v1/intelligence/center/savings/customer-facing`.
- Trip summary: `luxora_trip_savings_summary_v2` (unverified not counted).
- Itinerary: `/v1/intelligence/itinerary` returns `tripSavingsSummary` + `savingsHints`.
- Consumption meters live after exercise: concierge/deals/itinerary/trip_summary hits + redemption link presence.
- Flutter trip rollup counts only `verified`/`high` confidence discounts.

## Founder reporting
- IC Savings tab: separate lanes, CF $ vs research Δ, throughput/maintenance, consumption, per-offer Detail drill-down → `/v1/intelligence/center/savings/offer/:id`.

## Remaining deficiencies (honest)
1. **Verified discount savings still $0** — autonomous probes verify some official prices but rarely both sides of a true discount without affiliate/manual confirmation (founder-gated).
2. **7/9 destinations still lack verified_active offers** — research allocated fairly; verification standards not lowered.
3. **Category gaps remain** for accommodation, dining, shopping, transport, family packages across most cities — candidates exist; priced verification incomplete.
4. **Merchant discovery yield is thin** on bot-gated tourism pages; replacements for expired promos not yet auto-linked.
5. **Customer-confirmed savings** telemetry still awaiting consented experiential instrumentation volume.
6. Bundled `assets/deals/*.json` mirrored on worker publish; app store builds not requested.

## Policy held
No fabricated prices/codes; no unauthorized scraping; no paid APIs; no Codemagic / store submission.
