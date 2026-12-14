# Luxora Autonomous Travel Intelligence — Activation

**Date:** 2026-12-14  
**Authority:** Founder clarification + implementation authorization  
**Contract:** `docs/engineering-memory/contracts/luxora_autonomous_travel_intelligence_v1.json`

## Destination registry audit

| Layer | Count | IDs |
|---|---|---|
| UI-supported (map + unlock pickers) | **9** | orlando, miami, florida-keys, tampa-bay, st-augustine, naples, destin-30a, vegas, nyc |
| City pack JSON on disk | 10 | UI nine + paris |
| Paywall offers | 11 | UI nine + nashville + paris |

Founder estimate “~10” matches **9 UI-supported** destinations. Those nine are **enrolled and research-eligible**. Nashville and Paris are enrolled as **pending map** (no research cycles until UI/map support).

## Architecture

- Isolated store: `.local-luxora-server/intelligence/`
- Shared worker (not 9 concurrent engines); Orlando weighted for quality validation
- Allowlisted fetches: tourism authorities **plus** local publications, state parks, community public pages, operator/encyclopedia corroboration
- Chrome/nav heading rejection; multi-source corroboration; outside-catalog detection vs curated Dart + OSM titles
- Itinerary engine Option A (classic park-forward) vs Option B (verified local discoveries)
- Independent validator; 20-scenario comparative evaluation
- Dashboard: `http://127.0.0.1:8091/v1/intelligence`

## Orlando lifecycle evidence (VERIFIED 2026-12-14)

| Lane | Example |
|---|---|
| Rejected | Homepage chrome (“Things To Do”, “Interactive Map”, …) |
| Itinerary-ready outside catalog | East End Market, Mead Botanical Garden, Kraft Azalea Garden, Mennello Museum, Orlando Museum of Art |
| Showcase | **East End Market** — why: Audubon Park food hall / local vendors; suitability tags; public sentiment patterns; allowlisted corroboration |
| Option B | Incorporates verified discoveries; validator PASS for local/couples profile |
| 20-scenario eval | Intelligence **20** wins / Baseline **0** / meaningfulImprovement **true** |

Evidence file: `.local-luxora-server/intelligence/evaluations/orlando_lifecycle_demo_latest.json`

## Status

| Item | State |
|---|---|
| Enrollment + worker + dashboard | OPERATIONAL |
| Expanded sources + corroboration | OPERATIONAL |
| Option A/B + validator | OPERATIONAL (prototype) |
| 20-scenario bake-off | COMPLETE |
| Production planner cutover | **NOT** done — founder OK required |

## Boundaries honored

No Discipline/Sentinel trading interference · no extra spend · no fabricated reviews · no unauthorized access bypass · no production cutover.
