# Luxora Destination Intelligence

**Status:** OPERATIONAL under permanent research mandate  
**Contracts:** `luxora_autonomous_travel_intelligence_v1` + `luxora_autonomous_destination_research_mandate_v1`  
**Not yet:** Production planner cutover (founder OK required)

## Permanent principle

Research is **never complete**. Luxora continuously discovers, corroborates, and maintains destination expertise for all supported maps — popular and lesser-known — as a regional travel concierge (not municipal-only, not catalog-only).

## Destinations

| Set | Count |
|---|---|
| UI-supported (research-eligible) | **9** |
| Paywall pending map | **2** (nashville, paris) |

Orlando = primary quality validation · fair schedule across all nine.

## Endpoints (house `:8091`)

| Path | Use |
|---|---|
| `GET /v1/intelligence` | Founder dashboard |
| `GET /v1/intelligence/dashboard` | JSON (lanes, geo gaps, sources, eval, lifecycle) |
| `POST /v1/intelligence/run-once` | `{ "cityId": "orlando" }` |
| `POST /v1/intelligence/itinerary` | Option A/B from verified discoveries |
| `POST /v1/intelligence/evaluate` | Fair 20-scenario + 5 holdout comparative evaluation |
| `POST /v1/intelligence/customer-ops` | Prototype swaps / locks / combine / weather / Today View |

## Status lanes

Discovered · Awaiting corroboration · Verified · Rejected · Itinerary-ready · Used in itineraries

Geographic classes: primary · nearby · regional excursion · extended day trip.

## Store

`.local-luxora-server/intelligence/` — isolated from Discipline Sentinel trading memory (gitignored runtime).

**Persistence:** local JSON destinations + overlays; `POST /v1/intelligence/backup` snapshots; restore via `restoreIntelligenceBackup`. Offline app fallback remains curated + OSM in the binary.

## Unified knowledge integration (controlled)

| Path | Role |
|---|---|
| `knowledge_bridge.mjs` | Verified-only → Places overlay (`intel-*` ids) |
| `GET /v1/places` | Seed + Intelligence overlay for PlacesRepository (no app release) |
| `GET /v1/intelligence/places-overlay` | Overlay inspection / refresh |
| Concierge system prompt | **Verified destination knowledge** (not curated-list-only) |
| Flutter `PlacesRepository` | Merges house overlay with `overwrite: false` |

Trusted catalogs are never overwritten by unverified research. Production DayFlow planner cutover remains **founder-gated**.

## Fair evaluation note

The early **20–0** score was invalid (park-only baseline + intelligence-only bonuses). Fair eval v2 uses identical category criteria and a preference-respecting catalog baseline. Current honest result is mostly **ties** — discovery quality is not yet a decisive customer-facing win. Full audit: `.local-luxora-server/intelligence/evaluations/orlando_fair_eval_audit.md`. **Do not cite 20–0 as proof of superior itinerary quality.**

## Status ladder (honest)

| Capability | State |
|---|---|
| Continuous research worker (9 destinations) | Implemented + house-scheduled when API runs |
| Verified → Places overlay | Implemented + demoed |
| Concierge verified-knowledge prompt | Implemented |
| Option A/B / swaps (prototype APIs) | Implemented on `/v1/intelligence/*` |
| DayFlow / Agenda production cutover | **Not cut over** — founder OK required |
| Customer-verified recommendation superiority | **Not claimed** — fair eval mostly ties |

## Boundaries

No paid review APIs · no access bypass · no fabricated fields · no production cutover without founder OK · no Discipline/Sentinel interference · research volume ≠ success.
