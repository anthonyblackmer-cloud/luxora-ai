# Luxora 1.0.56+2017 — Physical device verification checklist

**Branch:** `release`  
**Version:** `1.0.56+2018`  
**Codemagic:** Founder-initiated only — agents must not start builds.

Carry forward outstanding items from `physical-device-acceptance-checklist-1.0.54.md`, plus photography and Savings empty-state checks below.

## A. Photography intelligence (new for 1.0.56)

| # | Check | Pass |
|---|-------|------|
| PH1 | After install, places/deals that have house assignments show remote Unsplash IDs (not stuck on bundled placeholder when assignment exists) | |
| PH2 | Kill network → previously cached photos still render from prefs/bundled fallback; no crash | |
| PH3 | Restore network → manifest refresh picks up new assignments without reinstall | |
| PH4 | Attribution visible on Unsplash-backed images (feed + lightbox) | |
| PH5 | Generic / fallback stock imagery is not labeled as a specific business’s authentic photo | |
| PH6 | Broken / missing remote ID falls back gracefully (gradient or prior bundled), no blank crash | |
| PH7 | Founder reject in IC + restore: after refresh, assignment rolls back without new IPA | |

## B. Savings Center empty state

| # | Check | Pass |
|---|-------|------|
| SV1 | City / filter with zero verified deals shows warmer empty title + body (not a blank panel) | |
| SV2 | Sample locales (EN, ES, de, zh_Hant at minimum) render empty copy correctly | |

## C. Regression smoke (unchanged product surfaces)

| # | Check | Pass |
|---|-------|------|
| R1 | Destination picker / unlock / IAP restore | |
| R2 | Map hub recenter + place sheets | |
| R3 | Concierge + voice selection persist | |
| R4 | Itinerary / DayFlow | |
| R5 | Savings Center with deals still lists and opens sources | |
| R6 | Purchase / ticket flows unchanged | |

## D. Channel isolation (still required)

| # | Check | Pass |
|---|-------|------|
| C1 | Production binary never shows preview-only destinations | |
| C2 | Preview binary (if built) can enroll a further city without recompilation | |

## Notes

- Do not publish preview destinations to production from this checklist.
- Do not send merchant photography request emails from agents; founder-gated only.
