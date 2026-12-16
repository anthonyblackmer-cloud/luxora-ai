# Luxora — Savings Center customer experience correction (2026-12-15)

**Cause:** Savings Center chrome assumed rich inventory. Bundled customer-facing (CF) inventory across the nine launch destinations is mostly **zero or limited** because estimated/historical priced lists are correctly gated out.

**Rule preserved:** Never fabricate discounts; never present standard admission as savings. Autonomous house research continues; presentation expands when verified inventory arrives (no rebuild).

## Customer-facing inventory (bundled assets)

| Destination | Raw rows | **CF** | Free/amenity | Coverage |
|-------------|----------|--------|--------------|----------|
| Orlando | 24 | **0** | 0 | zero |
| Miami | 18 | **3** | 2 | limited |
| Florida Keys | 5 | **1** | 0 | limited |
| Tampa Bay | 5 | **2** | 0 | limited |
| St. Augustine | 12 | **3** | 3 | limited |
| Naples | 3 | **0** | 0 | zero |
| Destin & 30A | 3 | **0** | 0 | zero |
| Las Vegas | 8 | **0** | 0 | zero |
| New York City | 5 | **0** | 0 | zero |

Audit artifact: `docs/engineering-memory/work/savings-cf-inventory-2026-12-15.json`  
Coverage demos: `docs/engineering-memory/work/savings-coverage-shots-2026-12-15/`

**No destination currently meets “substantial” (≥5 CF).** Projected substantial frame is labeled as such.

## Presentation changes

1. `SavingsPresentationPolicy` — live coverage `none` / `limited` / `substantial` from CF count
2. Hide empty filter chips; stop padding “newly discovered” with unrelated deals
3. Suppress promotional Savings eyebrow/subtitle/sort when sparse; quiet empty body when none
4. Suppress itinerary insight banner unless agenda has verified matches or coverage is substantial
5. More tile subtitle softens by coverage (still opens Savings for My Savings)
6. `PlaceVerifiedOffersSection` on attraction/dining + hotel sheets — exact `placeId` only
7. Free / permanent amenity labeled distinctly from promotional discounts
8. My Savings tab unchanged — saved offers preserved

## Research

House savings intelligence / MR / worker paths **not** interrupted by this UX change.
