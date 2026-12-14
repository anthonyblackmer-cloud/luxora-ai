# Luxora AI — Pre-release polish & production readiness

**Date:** 2026-12-13  
**Train:** `1.0.48+2001` (do not Start Codemagic until founder signs off this pass)  
**Scope:** Visual polish + mandatory defects + commercial integrity — not a rebuild

## Status summary

| Area | Status | Notes |
|---|---|---|
| Premium visual identity | PARTIAL → IMPLEMENTED (core) | Orbs removed; champagne gold; nav labels always on |
| Map API KEY watermark | IMPLEMENTED | Empty Mapbox token falls back to Carto Voyager |
| Weather visibility 22,700 mi | IMPLEMENTED | Open-Meteo meters → miles conversion |
| Lake Eola as restaurant | IMPLEMENTED | Restaurant pool = dining only; park → nature |
| Demo partner / Featured Partner | IMPLEMENTED | Demo campaigns gated off (`kEnableDemoPartnerCampaigns=false`) |
| Ticket savings honesty | IMPLEMENTED | Copy marks estimates; verify on seller site |
| Photo identity (Luma / AVA / shared stock) | PARTIAL | Shared Unsplash stock IDs remain for many dining venues — needs Places photos or curated unique IDs |
| Ticket $120 vs $192 inconsistency | PARTIAL | Honesty copy live; catalog math still static — needs price audit pass |
| Concierge / house API | VERIFIED (API) | Public `luxora-api.disciplineaiapi.com/health` OK; token required |
| Full simulator screenshot pack | PENDING | Founder visual QA + Codemagic after profile upload |
| Android build | PENDING | Same polish; separate Codemagic start |

## Defect corrections completed

1. **Background orbs** — removed oversized translucent gold/orange circles from `LuxBackground`.
2. **Champagne gold** — default Golden Ember accent moved from amber/orange (`#FBBF24` / `#F97316`) to champagne (`#D4AF37` / `#C9A86A`); glow reduced.
3. **Bottom nav labels** — always show under all five destinations.
4. **Weather visibility** — Open-Meteo ignores `visibility_unit`; values were meters shown as miles (~22,300). Now convert `/1609.344` and clamp.
5. **Map watermark** — Mapbox URL templates no longer called with empty `MAPBOX_ACCESS_TOKEN` (fallback Carto).
6. **Lake Eola Park** — removed from restaurant pool (was `romantic` included as dining); category set to `nature`; photo ID unshared from rooftop stock.
7. **Commercial integrity** — placeholder partner campaigns no longer surface as Featured/Sponsored until founder enables real deals.
8. **Ticket copy** — subtitle/badge state estimated/approximate savings.

## Open / follow-up (before claiming production-ready)

- Unique destination photography for major dining (stop shared `_Photo.cozy` / `_Photo.fineDining` pools).
- Full ticket catalog price verification vs live sellers; flag historical rows explicitly in UI when stale.
- Destination count / radius audit across Discover.
- Concierge voice + itinerary end-to-end on device with house token dart-defines.
- iPad / Android layout spot-check.
- Screenshot pack of every major surface after web/`flutter run` verify.
- Upload Luxora App Store `.mobileprovision` then Start Codemagic.

## Security

- House API token required on public ingress; not embedded as admin credentials.
- Mobile uses dart-define house base + shared token (same pattern as prior plan).
- Supabase auth/trips preserved until house auth replacement verified.
- No new paid services introduced in this pass.

## Founder gates still required

- Enable real partner campaigns (set `kEnableDemoPartnerCampaigns` only with real contracts).
- Codemagic Start for iOS/Android.
- App Store / Play public release.
