# Luxora — Final release preparation 1.0.54+2015

**Date:** 2026-12-15  
**Branch:** `release`  
**Version:** `1.0.54+2015` (iOS + Android Codemagic workflows)  
**Codemagic / store submit:** Founder-initiated only — **not** started by agents.

## Acceptance destinations (research status)

| City | Tier | Publication | Research | Cycles | Records | itinerary_ready | verified | awaiting | rejected | Prod leak |
|------|------|-------------|----------|--------|---------|-----------------|----------|----------|----------|-----------|
| Frankenmuth, MI | free | published_preview | on | forced + worker | ~35 | **0** | **0** | ~21 | ~14 | none |
| Wisconsin Dells, WI | free | published_preview | on | forced + worker | ~36 | **0** | **0** | ~23 | ~13 | none |
| Charleston, SC | free | published_preview | on | forced + worker | ~34 | **0** | **0** | ~23 | ~11 | none |

**Initial discoveries:** Generic Wikipedia/Wikivoyage fallbacks now fetch for any city without a curated allowlist (destination-neutral). Title extractors previously promoted wiki chrome; chrome filter expanded; **encyclopedia-only matches no longer set `itinerary_ready`**.

**Remaining deficiencies (honest):**
- `geographic_gap_region_map_missing`
- ~27 category gaps per city
- No primary CVB/tourism-authority allowlist entries yet for MI/WI/SC — content stays `awaiting_corroboration` until primary sources are proposed/approved
- Savings deal counts = 0 for all three (worker enrolled empty catalogs)
- Overlay placeCount remains dominated by legacy verified cities (~13)

**Never fabricate readiness.** Continuous worker remains scheduled; acceptance cities stay in the eligible rotation.

## Preview isolation

- Customer Codemagic dart-defines **force** `LUXORA_DESTINATION_CHANNEL=production`
- Preview cities only on `?channel=preview` manifest
- Production manifest count = **9**; preview = **12** (9 + acceptance trio)
- Flutter default channel = production (`DestinationChannelConfig`)
- Automated: `test/destination_channel_isolation_test.dart` + registry store tests

## Working tree hygiene

- Includes prior voice selection commit + destination architecture
- Acceptance `assets/deals/deals_{frankenmuth,wisconsin-dells,charleston}.json` **not committed** (live store only under `.local-luxora-server`)
- No credentials / `.env` / keystores / customer PII staged
- Runtime registry lives in gitignored `.local-luxora-server/intelligence/`

## Automated verification

| Check | Result |
|-------|--------|
| `node --test …/destination_registry_store.test.mjs` | Pass 3/3 |
| `flutter test` remote catalog + channel isolation | Pass 3/3 |
| `flutter analyze` (destination touch set, prior session) | Clean |
| Production leak of acceptance cities | **0** |

## Physical device

Checklist: `docs/engineering-memory/work/physical-device-acceptance-checklist-1.0.54.md`  
Includes fourth-destination publish to the **same** preview binary without recompilation.

## Remaining limitations

1. **Primary-source depth** for net-new geos lags until official CVB URLs are proposed into the source registry (generic encyclopedia is bootstrap only).
2. **Premium dynamic IAP** still needs App Store / Play console SKU creation (not an app rebuild).
3. **Legacy Dart trees** remain for the nine launch cities (offline richness); net-new cities are pack + overlay only.
4. **Preview binary** must be built with the preview dart-define; production builds cannot see preview destinations by design.
5. **Account delete RPC** / privacy web page still founder-ops (pre-existing).
6. **Physical matrix** outstanding until founder Codemagic + device smoke.
7. Wikipedia title extraction still noisy; chrome rejection helps but CVB allowlists will produce higher-quality discoveries.

## What still requires a mobile build?

Shipping **1.0.54+2015** once (remote catalog + voice). After install, destination adds/suspends/republishes are house-only (preview or production channel as configured).
