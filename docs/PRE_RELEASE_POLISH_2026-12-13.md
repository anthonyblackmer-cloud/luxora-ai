# Luxora AI — Pre-release polish & production readiness

**Date:** 2026-12-13  
**Train:** `1.0.48+2001` (do **not** Start Codemagic until founder signs off + Luxora `.mobileprovision` is uploaded)  
**Scope:** Visual polish + mandatory defects + commercial integrity — not a rebuild

## Status summary

| Area | Status | Notes |
|---|---|---|
| Premium visual identity | IMPLEMENTED | Orbs removed; champagne gold; nav labels always on |
| Map API KEY watermark | IMPLEMENTED | Empty Mapbox token → Carto Voyager |
| Weather visibility 22,700 mi | IMPLEMENTED | Open-Meteo meters → miles + clamp |
| Lake Eola as restaurant | IMPLEMENTED | Dining pool = dining only; park → nature |
| Demo partner / Featured Partner | IMPLEMENTED | `kEnableDemoPartnerCampaigns=false` |
| Ticket savings honesty | IMPLEMENTED | Estimate / verify-on-seller copy; Disney insight uses one computed `{amount}` (removed `*2` / $120 vs $192 clash) |
| Luma / AVA photo mix-up | IMPLEMENTED | Unique Unsplash id + Google match requires name similarity (cache v3) |
| Fabricated viral metrics | IMPLEMENTED | Removed `12.4K saves` / `K views` style claims; Mood spotlight label |
| Affiliate “premium partner” | IMPLEMENTED | Copy no longer claims a live partner |
| Destination count (2577) | IMPLEMENTED | Banner uses curated-only count (OSM ~2480 was inflating) |
| Concierge / house API | VERIFIED (API) | `luxora-api.disciplineaiapi.com/health` OK; `/v1/concierge` → 401 without token |
| Screenshot pack | PARTIAL | Web surfaces captured under `docs/pre_release_screenshots_2026-12-13/` |
| Device / iPad / Android QA | PENDING | Simulator + physical still founder/CI |
| Codemagic iOS/Android | BLOCKED | Needs `.mobileprovision` + founder Start |

## Defect corrections completed

1. **Background orbs** — removed oversized translucent gold/orange circles from `LuxBackground`.
2. **Champagne gold** — Golden Ember → champagne (`#D4AF37` / `#C9A86A`); glow reduced.
3. **Bottom nav labels** — always show under all five destinations.
4. **Weather visibility** — meters→miles conversion + clamp.
5. **Map watermark** — no empty Mapbox token URLs.
6. **Lake Eola Park** — nature category; out of restaurant pool.
7. **Commercial integrity** — demo partner campaigns gated off.
8. **Ticket copy** — estimated/approximate savings honesty.
9. **Luma on Park photo** — place-specific Unsplash `BQCuGbkIPR0`; Google enrichment rejects nearest-neighbor-only matches without name overlap (fixes AVA collision on Park Ave).
10. **Viral / social proof** — fabricated save/view counts scrubbed across Orlando + city packs.
11. **Partner strip copy** — `affiliateReserve` no longer says “premium partner”.
12. **Destination counts** — Discover/Map banner uses curated count, not OSM dump size.
13. **Ticket $120 vs $192** — Disney insight no longer hardcodes 120 while displaying a doubled computed family save; message uses the same `{amount}`.

## Security verification

| Check | Result |
|---|---|
| House public health | `200` + `ok:true`, `tokenRequired:true` |
| Concierge without token | `401` |
| Privileged keys in app | House token via dart-define only; no admin secrets in tree |
| Supabase auth/trips | Preserved |
| New paid services | None in this pass |

## Open / before claiming fully production-ready

- Unique photography for remaining shared dining Unsplash pools (beyond Luma).
- Full ticket catalog vs live seller prices (honesty copy live; numbers still static).
- Concierge voice + itinerary E2E on device with production house dart-defines.
- iPad / Android layout spot-check.
- Complete screenshot pack after hot reload of latest commercial fixes.
- Upload Luxora App Store `.mobileprovision`, then Start Codemagic (iOS then Android).

## Founder gates still required

- Enable real partner campaigns only with real contracts (`kEnableDemoPartnerCampaigns`).
- Codemagic Start for iOS/Android.
- App Store / Play public release.
- Any pricing / paid dependency changes.

## Evidence paths

- Screenshots: `docs/pre_release_screenshots_2026-12-13/`
- Web preview (local): `http://127.0.0.1:7357`
- House API: `https://luxora-api.disciplineaiapi.com/health`
