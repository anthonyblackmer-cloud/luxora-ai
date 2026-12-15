# Luxora — Final release preparation 1.0.56+2017

**Date:** 2026-12-15  
**Branch:** `release`  
**Version:** `1.0.56+2017` (iOS + Android Codemagic workflows)  
**Codemagic / store submit:** Founder-initiated only — **not** started by agents.  
**Feature freeze:** Soft — founder authorized corrective updates through tonight’s ship window. No Codemagic / preview publish / merchant send / spend from agents.

## What this ship includes

1. **Photography intelligence (mobile + house)** — remote `/v1/photography/manifest` merge into `UnsplashPhotoRegistry`; place/deal assignment overrides; Unsplash hotlink + attribution + download tracking; generic-stock never treated as authentic business photography; merchant/tourism imagery path via `awaiting_permission` without another mobile build.
2. **Localization** — outstanding catalog + UI locale updates, including warmer Savings Center empty-state copy across EN + all shipped locales.
3. **Both Codemagic workflows** bumped to `1.0.56` / `2017`.

## Verification (prep session)

| Requirement | Status |
|-------------|--------|
| Remote photography assignments override bundled placeholders on customer-facing surfaces (places, deal cards, registry merge) | Met in code |
| Image updates without recompilation / reinstall | Met via cached remote manifest + prefs |
| Generic stock never misrepresented as authentic business photography | Met — `generic_stock` / `DEFAULT_GENERIC_IDS` classification; IC metrics separate authentic vs generic |
| Unsplash attribution, hotlinking, download tracking, API requirements | Met — hotlink-only widgets, `UnsplashAttribution`, `UnsplashDownloadTracker` |
| Future authorized merchant / tourism org imagery without another mobile build | Met — manifest assignments + `awaiting_permission` / founder approve path |
| Permissions, provenance, attribution retained | Met — assignment + photo metadata in manifest / prefs |
| Broken images, offline, cache, rollback | Met — bundled curated fallback, prefs cache, founder reject/restore |
| Destination / purchase / concierge / itinerary / map / savings intact | No intentional regressions in this prep; physical smoke still required |
| Photography + localization in both mobile workflows | Met — shared `pubspec` + both `APP_BUILD_*` vars |

## Working tree hygiene

- Acceptance / local deals JSON under `assets/deals/` **not** committed for this release prep
- No Codemagic start, no preview destination publish, no external merchant email send, no new paid services

## Physical device

Checklist: `docs/engineering-memory/work/physical-device-checklist-1.0.56.md`  
Outstanding until founder Codemagic + device smoke.

## Remaining limitations

1. Physical-device confirmation of remote photo manifest merge and Savings empty-state copy still required after TestFlight / internal install.
2. Hotels remain largely bundled; inventory can extend via house without paid stock.
3. Merchant photo bytes are not hosted by Luxora; written permission required before publish.
4. Preview acceptance destinations remain research-incomplete; do not fabricate readiness.
5. Feature freeze holds until 1.0.56 ships or a release blocker is found.
