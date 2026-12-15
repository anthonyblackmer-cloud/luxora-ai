# Geographic resolution → places overlay (2026-12-14)

## Deficiency
15 itinerary-ready outside-catalog discoveries existed, but overlay intel count was reported as 0 when coords were not persisted on experience profiles and anchor lookup failed for names like "The High Line" (`the high line` vs `high line`). Chrome length rule also falsely demoted "Seaside".

## Fix
- `geo_resolution.mjs` — autonomous resolution via verified anchors + Wikimedia coordinates API; persist lat/lng onto experiences; demote generic non-places only
- Stronger `lookupVerifiedGeoAnchor` (article strip + containment)
- Research cycle runs geo resolution before `persistPlacesOverlay`
- Lifecycle reach report: acquired / verified / published / consumed / demonstrated
- IC tab + `/v1/intelligence/center/lifecycle`

## Verified runtime
- Outside-catalog verified with coords: **13 / 13** (0 missing)
- Overlay intel places: **13**
- Concierge prompt includes independently discovered places + savings
- Option A/B itineraries include East End Market, Mead, Kraft, Mennello, DeLeon Springs
- Consumed meters measured after /places + chat hint simulation
- Demonstrated: 5 outside-catalog used_in_itinerary

## Remaining deficiencies
- Live customer-session demonstration still sparse until real app traffic hits /v1/places and concierge
- Some cities still thin on verified outside-catalog inventory (miami/tampa/vegas/naples)
- Savings coverage gaps remain across destinations (continue autonomous ticket/savings worker)
- No Codemagic / no paid geocoders
