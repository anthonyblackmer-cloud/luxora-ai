# Luxora — Autonomous Photography Discovery and Improvement (2026-12-15)

## Executive disclosure (mobile build impact)

**Current binary alone cannot consume new server photo IDs.** Unsplash metadata was locked to bundled `assets/unsplash/curated.json`. New IDs rendered as gradients.

**Minimum mobile changes required for the upcoming Codemagic build** (included in this implementation):

1. Runtime merge of house `/v1/photography/manifest` into `UnsplashPhotoRegistry` (prefs cache + version).
2. Place photo assignment overrides via manifest (`place:{id}` → unsplashId).
3. Savings deal cards honor `deal.unsplashPhotoId` + remote deal assignments.
4. Destination pack `heroImageUrl` prefers `imagery.unsplashId`.

Without shipping these mobile changes, house photography autonomy remains **server/IC-only**.

**Codemagic:** not started (founder-gated).  
**Mobile ship vehicle:** included in release prep **1.0.56+2017** on `origin/release` (physical-device verification still outstanding).

## What shipped (house)

| Capability | Location |
|------------|----------|
| Photography registry + inventory | `backend/house_api/src/luxora_intelligence/photography_intelligence.mjs` |
| Continuous pass on each intelligence cycle | `research_worker.mjs` → `runPhotographyPass` (limit 3/city cycle) |
| Public versioned manifest | `GET /v1/photography/manifest` |
| IC Photography tab + founder approve/reject/restore/ask-merchant | `intelligence_center.html` + `/v1/intelligence/center/photography*` |
| Coverage metrics | requiring / authentic / generic stock / missing / awaiting / % by city |
| Merchant Relations photo ask | Inquiry email item 7 + draft `photographyRequest` policy |
| License policy | Unsplash API metadata only; merchant photos stay `awaiting_permission`; no paid stock services |

## Verification (this session)

| Check | Result |
|-------|--------|
| `rebuildPhotographyInventory` | OK — 2065 entities inventoried (catalog + overlay + deals + destinations) |
| Coverage snapshot | ~2.3% authentic (most OSM rows lack photos — honest missing) |
| Discovery pass without Unsplash key | Fails closed with `unsplash_key_missing` (no fabricated publishes) |
| Discovery pass with `config/unsplash.local.json` | OK — Miami South Beach + Vizcaya published (`improved`) |
| Live `GET /v1/photography/manifest` | OK — versioned photos + assignments |
| Live IC photography payload | OK — `unsplashConfigured: true` |
| `dart analyze` (registry, deal card, place, house config) | No issues |
| Paid photography services | None introduced |
| Destination-hardcoded photo workflows | None — queries use entity title + cityId |

## Operating notes

- Set `UNSPLASH_ACCESS_KEY` in house runtime env for autonomous Unsplash search/verify.
- Low-relevance search hits stay `awaiting_verification` (not auto-published).
- Founder can force/reject/restore from IC.
- Bundled curated.json remains offline fallback.

## Remaining limitations

1. Hotels still primarily bundled — inventory includes destinations/places/deals; dedicated hotel overlay photo map can extend later without new paid services.
2. OSM-heavy missing count is expected until discovery replaces generics/missing with verified Unsplash or merchant-authorized media.
3. Merchant photo bytes are not hosted by Luxora (compliance); merchant grants must supply permitted hotlink or Unsplash-authorized assets.
4. Physical-device confirmation of remote manifest merge outstanding after next TestFlight/internal build.
