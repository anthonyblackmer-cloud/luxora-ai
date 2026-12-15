# Luxora — Autonomous destination source discovery

**Date:** 2026-12-15  
**Scope:** House-only (does not block founder Codemagic `1.0.54+2015`)  
**Acceptance cities:** Frankenmuth, Wisconsin Dells, Charleston — remain **free** + **published_preview** (not production)

## What changed

1. **`destination_source_discovery.mjs`** — On enroll / research cycle, Luxora:
   - Uses Wikipedia + Wikivoyage as **discovery starters only**
   - Extracts outbound HTTPS links
   - Classifies tourism / municipal / attraction / dining / lodging / savings candidates
   - Auto-registers high-authority+relevant sources under `SOURCE_POLICY` (polite GET)
   - Queues lower-confidence sources via `proposeSource`
   - Bootstraps `learned_regions` from city/region anchors + wiki geo labels
2. **Research worker** merges discovered auto-use sources ahead of encyclopedia starters; preserves learned geography across cycles.
3. **Preview authorization** — `GET /v1/destinations/manifest?channel=preview` and non-production packs require house **Bearer token** when `LUXORA_HOUSE_API_TOKEN` is set. Query param alone is insufficient. Production manifest stays public.
4. **Intelligence Center** destination drill-down shows discovered primary sources, proposals, geo readiness, lane counts.

## Verification (local house)

| Check | Result |
|-------|--------|
| Preview manifest without token | **401** `preview_manifest_requires_auth` |
| Preview manifest with token | **200**, includes acceptance trio |
| Production manifest anonymous | **200**, **9** cities, **0** acceptance leak |
| Classification unit tests | Pass |
| Registry store tests | Pass |

### Acceptance research snapshot (post-discovery)

| City | Auto-use sources | Proposed | Geo bootstrapped | itinerary_ready | Notable primaries |
|------|------------------|----------|------------------|-----------------|-------------------|
| Frankenmuth | 6 | 10 | yes | 0 | michigan.org (tourism), michigan.gov |
| Wisconsin Dells | 10 | 10 | yes | 0 | wisconsin.gov, dnr.wisconsin.gov, nps.gov |
| Charleston | 3 | 10 | yes | 0 | visittheusa.com, charleston municipal candidates |

Remaining gaps: `nearbyCommunities` coverage, category facets, **0 itinerary_ready** (honest — encyclopedia name-match does not promote readiness). Continuous worker continues; primary CVB pages improve over cycles as better links are discovered.

No Frankenmuth / Wisconsin Dells / Charleston **hardcoded** allowlist entries were added.

## Limits

- Discovery quality depends on wiki external-link quality; some auto-use hits are state-level `.gov` rather than city CVB until better links appear.
- No paid search APIs.
- Preview mobile builds must send `LUXORA_HOUSE_API_TOKEN` (already via house config headers).

## Codemagic

Not started. Mobile binary unchanged by this server work.
