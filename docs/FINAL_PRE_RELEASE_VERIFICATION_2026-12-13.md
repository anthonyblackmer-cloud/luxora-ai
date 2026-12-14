# Luxora AI — Final pre-release verification

**Date:** 2026-12-14  
**Train prepared:** `1.0.49+2002` (TestFlight — Codemagic Start after push)  
**Visual direction:** Founder approved — no redesign this pass

## 1. Map API key

| Item | Result |
|---|---|
| Provider | **CARTO Voyager / OSM / CARTO light-dark** (authorized free tiles) |
| Mapbox | Optional only when `MAPBOX_ACCESS_TOKEN` present; otherwise skins hidden and URLs fall back to CARTO |
| Watermark | Empty Mapbox token no longer used → no “API KEY REQUIRED” |
| Default | `MapBasemapSkin.voyager` |

No new paid map service.

## 2. Destination count 2,577 → 97

| Pool | Count | Role |
|---|---|---|
| OSM Orlando-metro import | ~2,480 | Still loaded; map pins **capped** (`mapPlacesWithinRadius` osmCap=50) |
| Curated editorial places | ~97 within 50 mi (banner) | Customer-facing Discover/Map **count** |
| House migration | N/A for places | Places remain app-local city packs; house places overlay optional/empty |

**No destination data deleted.** Banner previously summed OSM+curated (~2,577), which read as fabricated scale. Banner now reports **curated** count only. OSM remains for search/map density.

## 3. Restaurant / hotel / photo integrity

| Check | Status |
|---|---|
| Lake Eola miscategorized as restaurant | Fixed earlier (nature; dining pool dining-only) |
| Luma / AVA photo collision | Unique Unsplash id + Google Places **name** match (cache v3) |
| Shared dining stock photos | Still partial for some venues — Unsplash attribution shown; Google photo preferred when configured |
| Operating status / closed businesses | Enrichment when Places key present; full closure audit remains ongoing (no fabrication) |
| Image rights | Unsplash hotlink + attribution; Google Places attribution when used |

## 4. Unsupported viral / partner / crowd claims

| Change | Status |
|---|---|
| Fabricated K-saves / views | Removed |
| Demo partner campaigns | Gated off |
| Affiliate / “premium partner” strip | Hidden unless real campaigns enabled |
| Fake `isLive` feed badges | Cleared |
| Crowd “prediction” marketing | Softened to editorial **timing tips** |
| Viral aesthetic label | Mood spotlight |

## 5. House ticket pricing

| Check | Status |
|---|---|
| Public feed | `https://luxora-api.disciplineaiapi.com/v1/ticket-deals/deals_orlando.json` **200** |
| Worker | Publishes estimated/historical honestly; no invented discounts |
| Expired offers | Filtered at serve + client |
| Family vs body copy | Disney insight uses one computed `{amount}` (no $120 vs $192 split) |
| Seed “verified” | Downgraded to estimated until live verify |

## 6. Developer terminology

Customer strings no longer mention Supabase, OPENAI_API_KEY, bright-processor, or “dev setup”. Concierge errors are traveler-facing.

## 7. Weather timing

Open-Meteo `forecast_days: 2`. Today dashboard uses live/near-term only. Trip list copy clarifies live weather is for **today**, not months-ahead itineraries.

## 8. Concierge UX

Quick prompts + voice + hold-to-speak remain. Error paths cleaned. Full device E2E (keyboard dismiss / scroll) → verify on TestFlight build `2002`.

## 9. Purchases / auth / trips

Restore purchases, city unlocks, Supabase trip sync preserved (cloud backup still Supabase until house auth). No customer data migration/wipe.

## 10. House cellular + secrets

| Check | Status |
|---|---|
| Public hostname | `luxora-api.disciplineaiapi.com` health OK |
| App secrets | Shared `LUXORA_HOUSE_API_TOKEN` dart-define only — **not** OpenAI/admin keys |
| Deals JSON | Public (no privileged credential) |
| Outage | Concierge errors graceful; map/itinerary local |

## Founder gates

- **Start Codemagic** iOS TestFlight workflow for `1.0.49+2002` (after push)
- Luxora `.mobileprovision` must be present in Codemagic signing
- No App Store public submit without separate OK
- No new paid services
