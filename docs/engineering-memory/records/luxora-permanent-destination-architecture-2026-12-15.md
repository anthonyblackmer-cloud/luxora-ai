# Luxora — Permanent build-independent destination architecture

**Date:** 2026-12-15  
**Release target:** `1.0.54+2015` (architecture binary — subsequent destinations do not require another mobile rebuild)  
**Acceptance destinations:** Frankenmuth MI, Wisconsin Dells WI, Charleston SC — **preview only, not production**

## Founder objective (satisfied)

House is the authoritative destination registry. Founders enroll any city in the Intelligence Center, assign research independently of publication, set free/premium, publish preview or production, suspend/republish without deleting research. Mobile apps refresh a remote manifest; new destinations do not require Dart trees, asset packs, or hardcoded allowlist edits.

## Architecture

| Layer | Role |
|-------|------|
| `.local-luxora-server/intelligence/destination_registry.json` | Durable SoT (`luxora_destination_registry_v1`) |
| `destination_registry_store.mjs` | Seed once from legacy nine; admin mutate; manifests/packs |
| `GET /v1/destinations/manifest?channel=` | Public mobile catalog (`production` \| `preview`) |
| `GET /v1/destinations/{id}/pack` | CityPack-compatible JSON |
| `/v1/destinations/admin/*` | Enroll / patch / publish / suspend / republish (loopback or token) |
| Intelligence Center Destinations tab | Full management UI |
| `RemoteDestinationCatalog` (Flutter) | Cache, ETag, rollback, channel via `LUXORA_DESTINATION_CHANNEL` |
| `researchEligibleCityIds()` | `researchEnabled === true` — **not** publication |

```
IC enroll → registry.json → research worker
                ↓
         publish preview/production
                ↓
         mobile manifest refresh → picker/maps/concierge/itinerary/savings
```

## Hardcoded dependencies — removed as SoT / isolated as legacy fallback

| Former SoT | Now |
|------------|-----|
| `UI_SUPPORTED_DESTINATIONS` | Seed-only; live reads registry file |
| `CityPackUiCatalog.uiVisibleCityIds` | `legacyVisibleCityIds` offline fallback; UI uses remote when loaded |
| `TicketDealsRemoteConfig._houseCities` | Manifest-driven `supportedCityIds` |
| `PaywallCatalog` / `IapProductCatalog` | Merge remote offers + product IDs |
| Research gate = UI list | `researchEnabled` flag |

**Retained as offline richness (not enrollment blockers):** Orlando/Miami/… Dart content trees, bundled `city_pack_*.json`, map-screen city polish branches. Net-new cities use overlay + registry hub — no Dart tree required.

## Free vs premium

- **Free + published:** client unlocks without App Store / Play product; no fake purchase written to restore storage.
- **Premium:** remote `iap.iosProductId` / `androidProductId` queried dynamically; **store console SKU creation remains required** for paid unlock — that is a platform step, not an app rebuild.
- Existing nine SKUs and restore paths preserved.

## Acceptance results (this session)

| Step | Result |
|------|--------|
| Enroll Frankenmuth / Wisconsin Dells / Charleston | OK via `tool/enroll_acceptance_destinations.mjs` |
| Research enabled, status research_only then preview | OK |
| Free tier | OK |
| Preview publish | All three on preview manifest |
| Production leak check | **0** acceptance cities on production manifest |
| Suspend Frankenmuth → disappears from preview | OK |
| Republication → returns | OK |
| Same house process; no production publish | Confirmed |

**Physical device (outstanding):** install `1.0.54+2015` with `--dart-define=LUXORA_DESTINATION_CHANNEL=preview` + house base/token; confirm picker shows Frankenmuth; maps hub; concierge city context; savings poll; suspend refresh. Repeat WI Dells + Charleston. Production customers must **not** use preview channel.

## Automated tests

| Suite | Result |
|-------|--------|
| `node --test backend/house_api/test/destination_registry_store.test.mjs` | Pass (3) |
| `flutter test test/remote_destination_catalog_test.dart` | Pass (2) |

## Security

- Admin mutating routes: loopback or house token
- Manifest public read (no secrets); unpublished packs 404 without auth
- Audit: `.local-luxora-server/intelligence/destination_admin_audit.jsonl`
- Imagery/content validated as structured JSON; no fabricated readiness POIs

## Platform limitations (honest)

1. **Premium IAP:** Apple/Google still require store-console product creation before purchase works.
2. **One-time mobile build:** this architecture client (`1.0.54+2015`) must ship once; after that, new destinations are registry-only.
3. **Legacy Dart polish** for Orlando et al. remains richer until content is fully remote; new cities are destination-neutral via overlay + pack metadata.
4. **Preview channel** is a dart-define on the binary — acceptance testers need a preview-channel build (or TestFlight with that define), not a second destination hardcode.

## What still requires a mobile build?

**Only shipping the remote-catalog client itself** (this release). Adding Frankenmuth, Wisconsin Dells, Charleston, or the next 250 cities does **not** require another iOS/Android rebuild once `1.0.54+2015` is installed — provided publication uses the house registry and premium SKUs exist in the stores when needed.

## Founder ops

1. Intelligence Center → Destinations → Enroll (city / region / country).
2. Assign research (independent of publish).
3. Monitor readiness / deficiencies on drill-down.
4. Set free or premium (+ IAP product IDs if premium).
5. Publish **preview** for acceptance; **production** only with explicit OK.
6. Suspend / republish without deleting research.
7. Acceptance enroll script: `node tool/enroll_acceptance_destinations.mjs [--preview-publish]`

## Regression — existing nine

Production manifest still lists the nine legacy destinations as `published_production` / premium with existing IAP IDs. Bundled packs + Dart merges unchanged for offline. No production publication of acceptance trio.

## Contracts

- `docs/engineering-memory/contracts/luxora_destination_registry_v1.json`

## Codemagic

- `pubspec` + `codemagic.yaml` → **1.0.54 / 2015**
- Do not start Codemagic until founder authorizes
- No store submit in this workstream
