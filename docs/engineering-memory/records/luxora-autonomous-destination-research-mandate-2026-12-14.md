# Luxora Autonomous Destination Research Mandate

**Date:** 2026-12-14  
**Authority:** Founder directive in chat  
**Contract:** `docs/engineering-memory/contracts/luxora_autonomous_destination_research_mandate_v1.json`  
**Parent:** `luxora_autonomous_travel_intelligence_v1`  
**Status:** `IMPLEMENTED` → `CONFIGURED` → `DEPLOYED` on house `:8091` → `VERIFIED` (Orlando cycle + Option A/B + eval)

## Permanent principle

Luxora Intelligence never considers destination research complete. It continuously discovers, investigates, verifies, retains, and improves expertise for every **supported** destination — popular and lesser-known — within source-access, security, privacy, resource, and spending boundaries.

## Implemented on existing infrastructure

Module: `backend/house_api\src\luxora_intelligence/` (no duplicate workers).

| Capability | Module |
|---|---|
| Geographic classes + regional maps | `geographic_taxonomy.mjs` |
| Source registry + proposal queue | `source_registry.mjs` |
| Experience profiles (unknown stays unknown) | `experience_profile.mjs` |
| Autonomous research questions | `research_questions.mjs` |
| Follow-the-trail + dedupe | `discovery_trail.mjs` |
| Lifecycle + corroboration + regional seeds | `corroboration.mjs` + `research_worker.mjs` |
| Option A/B + validator + 20-scenario eval | existing engines (continued) |
| Founder dashboard lanes | `dashboard.html` + `knowledge_store.mjs` |
| Cursor permanence | `.cursor/rules/luxora-destination-research-mandate.mdc` |

## Orlando regional model (quality validation)

Primary neighborhoods · nearby communities (Winter Garden, Apopka, …) · regional excursions (Mount Dora, DeLeon Springs, …) · extended day trips (Cocoa Beach / Space Coast) · natural attractions (Wekiwa, Mead, Kraft).

Distant experiences must not be labeled nearby (`assertNotDistantAsNearby`).

## Verification evidence (2026-12-14 house `:8091`)

| Check | Result |
|---|---|
| Mandate on dashboard | `luxora_autonomous_destination_research_mandate_v1`, `neverComplete=true` |
| Source registry | 24 entries · 2 proposals queued |
| Orlando cycle | 9 itinerary-ready · 3 source kinds · 18 autonomous questions · geo gaps tracked |
| Option A vs B | A = parks contrast · B = Mead / Kraft / Mennello (+ Mount Dora, Cocoa Beach Pier in discovery set) · validator PASS |
| 20-scenario eval | 20 intel / 0 baseline · `meaningfulImprovement=true` |
| Production cutover | **false** (not authorized) |

## Boundaries honored

No extra spend · no paid APIs without OK · no Discipline/Sentinel interference · no fabricated metadata · no research outside authorized coverage · no production planner cutover without OK.

## Success ≠ volume

Recommendation quality, factual reliability, itinerary usefulness, coverage — not record counts.
