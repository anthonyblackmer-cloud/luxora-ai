# Luxora 1.0.54+2015 — Physical device acceptance checklist

**Branch:** `release`  
**Version:** `1.0.54+2015`  
**Codemagic:** Founder-initiated only — do not auto-start from agents.

## Build variants

| Build | Dart defines | Purpose |
|-------|--------------|---------|
| **Customer / closed-test** | Default `LUXORA_DESTINATION_CHANNEL=production` (Codemagic writes this explicitly) | Nine published destinations only |
| **Acceptance preview** | `LUXORA_DESTINATION_CHANNEL=preview` + house base/token | Sees `published_preview` destinations (Frankenmuth, WI Dells, Charleston) |

Never ship a customer Codemagic workflow with `preview`.

## A. Production-channel install (nine destinations)

Install customer/closed-test binary. Confirm picker shows only the nine launch destinations (no Frankenmuth / Wisconsin Dells / Charleston).

| # | Check | Pass |
|---|-------|------|
| P1 | Destination picker: Orlando, Miami, Florida Keys, Tampa Bay, St. Augustine, Naples, Destin & 30A, Vegas, NYC | |
| P2 | Switch each of the nine; map hub recenters; no crash | |
| P3 | Concierge responds with city context; voice sheet: Nova default + Marin/Coral/Cedar/Ash previews | |
| P4 | Voice selection persists across app restart | |
| P5 | Itinerary / DayFlow open for unlocked city | |
| P6 | Savings Center loads remote deals; empty cities show honest empty (no estimated fill) | |
| P7 | IAP: product query for locked city; restore purchases does not wipe prior unlocks | |
| P8 | Localization: switch EN / ES / zh_Hant sample strings on Savings + voice sheet | |
| P9 | GPS my-location permission deny + allow paths | |
| P10 | Account delete affordance present (RPC may still need founder deploy) | |

## B. Preview-channel install (same architecture binary)

Install **the same codebase** built with `LUXORA_DESTINATION_CHANNEL=preview` (or a dedicated TestFlight with that define).

| # | Check | Pass |
|---|-------|------|
| V1 | Picker includes Frankenmuth, Wisconsin Dells, Charleston as **free** (no paywall) | |
| V2 | Select Frankenmuth → map hub ~43.33,-83.74; Concierge uses Frankenmuth context | |
| V3 | Suspend Frankenmuth in IC → force catalog refresh → city disappears without reinstall | |
| V4 | Republication preview → refresh → city returns | |
| V5 | Production-channel sibling install still never shows the three | |

## C. Fourth destination without recompilation

On the **same preview binary** already installed:

1. Intelligence Center → Enroll a fourth city (e.g. **Traverse City, Michigan**), research on, free, publish **preview only**.
2. Force app catalog refresh (kill/relaunch or pull-to-refresh if exposed).
3. Confirm the fourth city appears in the picker without a new IPA/AAB.
4. Suspend it; confirm it disappears.
5. Do **not** publish to production.

| # | Check | Pass |
|---|-------|------|
| F1 | Fourth city enroll + preview publish | |
| F2 | Appears on installed preview app without rebuild | |
| F3 | Suspend / republish works remotely | |
| F4 | Production manifest unchanged (still nine) | |

## D. Security

| # | Check | Pass |
|---|-------|------|
| S1 | Production build dart-defines: `LUXORA_DESTINATION_CHANNEL=production` | |
| S2 | Anonymous public cannot call `/v1/destinations/admin/*` | |
| S3 | Unpublished pack GET returns 404 without auth | |

## Notes

- Acceptance trio remains free + preview; research continues asynchronously (encyclopedia bootstrap → awaiting primary CVB sources).
- Primary tourism allowlists for MI/WI/SC are not yet curated; readiness will stay low until primary sources are proposed/approved — do not fabricate POIs.
