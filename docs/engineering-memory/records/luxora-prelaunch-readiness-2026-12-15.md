# Luxora Pre-Launch Readiness & QA — 2026-12-15

**Proposed release:** `1.0.53` (build `2014`)  
**Branch HEAD (local):** `f682d66` + large uncommitted Savings/Intelligence/QA delta  
**House API:** verified healthy on Rig One `:8091` during audit  

**Verification legend:** S = source implemented · A = automated/script · H = house/server verified · D = physical device · P = production store  

---

## Executive summary

Luxora’s customer-facing Savings Center, house Savings Intelligence hardening, concierge savings cards, and Codemagic **1.0.53/2014** prep are in source. Critical integrity defects found in this audit were **fixed in source and house data** (estimated demotion of typed offers, duplicate CF records, Orlando beachhead eligibility offers, educator/membership eligibility, account-deletion affordance, iOS PrivacyInfo file, pubspec↔Codemagic version sync).

**Physical-device verification has not been completed in this session.** Wallet signing and mailbox OAuth remain founder-blocked. Traditional Chinese is not a separate locale.

### Recommendations

| Track | Decision | Why |
|-------|----------|-----|
| **Android closed testing** | **CONDITIONAL GO** | Ready for founder-initiated Codemagic Android RC after commit/push of this delta + 2-device smoke. Not production Play rollout. |
| **iOS App Store submission** | **NO-GO** | PrivacyInfo must be confirmed in Xcode target; full device matrix, StoreKit restore, voice, and l10n QA outstanding. TestFlight internal only after same smoke. |

Do **not** store-submit, start Codemagic, enable commercial outreach, or incur new spend without founder authorization.

---

## Feature verification matrix

| Area | Status | Evidence level | Notes |
|------|--------|----------------|-------|
| AI Concierge text | Implemented; house-backed | S/H | System prompt forbids fabrication; savings injected from CF list |
| Concierge voice | Implemented | S | Device STT/TTS + optional house OpenAI TTS — **D outstanding** |
| Multi-turn / destination switch | Implemented | S | **D outstanding** |
| Itinerary NL edits + persistence | Implemented | S | Conversational control + local persist — **D outstanding** |
| Savings Center UI | Implemented | S | `/savings-center`, filters, My Savings, detail actions |
| Live server offers | Implemented | S/H | House feed; CF gate tightened this audit |
| Coupons / Wallet | Scaffold | S/H | Informational vs merchant coupon labeled; Apple/Google **503 until founder certs** |
| Maps | flutter_map + Mapbox skins | S | Codemagic fails closed if `MAPBOX_ACCESS_TOKEN` empty |
| Device GPS | Not used for map center | S | No `ACCESS_FINE_LOCATION` / no iOS location string — intentional unless nearby GPS added |
| Destinations (9) | Enrolled | S/H | Orlando CF restored; Naples/Destin thin; Keys/NYC eligibility offers |
| Languages | 12 locales | S | `zh` = Simplified only; new Savings/delete keys seeded EN fallbacks in other arbs — **professional translation P2** |
| Purchases / restore | IAP present | S | Sandbox **D** required |
| Account deletion | Added this audit | S | Local clear + privacy link — **D** + cloud delete path if Supabase sign-in used |
| Android release | Codemagic ready | S | Permissions: INTERNET + RECORD_AUDIO |
| iOS release | Codemagic ready | S | Mic + speech strings; PrivacyInfo.xcprivacy added on disk — **confirm Xcode membership (D)** |
| House reliability | Running | H | Duplicate-process start script; research queue; graceful offline paths in app services |
| MR / Commercial Stage 1 | Research/drafts only | S/H | Send unauthorized; payments gated |
| Security isolation offers@ vs sales@ | Designed | S | Separate OAuth files; labels ≠ security boundary — founder OAuth outstanding |

---

## Defects discovered & corrected (this audit)

| ID | Sev | Finding | Fix |
|----|-----|---------|-----|
| QA-01 | P1 | Typed verified offers demoted to `estimated_not_live_verified` by `honestyPass`, yet still presented via offerKind | `honestyPass` preserves typed verified; `isCustomerFacingOffer` rejects estimated |
| QA-02 | P1 | Duplicate CF fingerprints (e.g. Miami 50%/parking ×2) | Server `publishBundle` fingerprint dedupe |
| QA-03 | P1 | Orlando commercial market had **0** CF offers | Authorized OSC + Canaveral NPS probes; eligibility-correct CF offers published |
| QA-04 | P1 | OSC % / free admission missing educator/member eligibility | Eligibility detector expanded; offers republished |
| QA-05 | P1 | Destin newspaper retail ad shown as destination savings | Previously rejected; retail-ad noise filter retained |
| QA-06 | P1 | `pubspec` 1.0.52 vs Codemagic 1.0.53 | Synced to **1.0.53+2014** |
| QA-07 | P1 | No in-app account/data deletion affordance | Settings: privacy link + delete local data |
| QA-08 | P2 | Missing iOS privacy manifest file | Added `ios/Runner/PrivacyInfo.xcprivacy` (wire into Xcode target if not auto-picked) |
| QA-09 | P2 | Savings Center strings only in EN | Seeded EN fallbacks into other arbs; translation pass still due |
| QA-10 | P0 | Android Codemagic: `flutter clean` wiped dart-defines; workflow lacked `appstore_credentials` (Mapbox/House) | Removed clean-after-write; `test -f` defs; added `appstore_credentials` group |
| QA-11 | P0 | Paywall/onboarding copy still sold Disney/Universal as a **separate** paid pack while code includes parks in Orlando | EN copy aligned; city picker uses `canAccessThemeParks()` ([purchases audit](c8e6b4d6-0c32-43ea-858d-8892c723ceb8)) |
| QA-12 | P0 | Cloud OTP sign-in without account deletion | Cloud sheet delete + Settings delete calls trip purge + `delete_own_account` RPC; SQL at `docs/engineering-memory/work/supabase-delete-own-account-rpc.sql` |
| QA-13 | P1 | No Settings restore purchases | Added Settings → Restore purchases |
| QA-14 | P0 | Android `release` signed with debug keys; Codemagic keystore unused | `build.gradle.kts` wires `CM_KEYSTORE_*` / `key.properties` ([release audit](10212ca1-4ada-42fa-be20-009526e82e13)) |
| QA-15 | P1 | Android 11+ STT package visibility missing | Added `RecognitionService` to manifest `<queries>` |
| QA-16 | P0 | Empty remote → Dart **estimated** catalog fallback in customer browse | Resolver uses repo only; no estimated Dart fallback for browse ([Savings integrity audit](c8754fbc-ec0d-4d83-b4ca-d642fa79eec0)) |
| QA-17 | P0 | Featured `deal-*` IDs intersected away live `promo-ver-*` offers | `allDealsForActive` drops featured allowlist; CF gate only |
| QA-18 | P0 | Bundled/cache path skipped CF / Internal MR filters | Repository `_applyBundle` runs `CustomerFacingOffer.filterCustomerFacing` |
| QA-19 | P1 | Soft-dedupe Concierge-only; Keys meta hard id collision | `publishBundle` + public feed soft+hard dedupe; Keys FREE admission unique id; client soft-dedupe |
| QA-20 | P1 | Wallet chips implied ready; My Savings no re-gate | Wallet chips behind `LUXORA_WALLET_PASSES=false`; My Savings save/active re-gated |
| QA-21 | P1 | Maps had no GPS / my-location path | `geolocator` + My location control; destination switch clears GPS framing |
| QA-22 | P1 | Savings UI English-only; no Traditional Chinese | Savings/detail/map strings localized; `zh_Hant` locale added |
| QA-23 | P1 | PrivacyInfo not in Xcode Resources | Wired into `Runner.xcodeproj` Resources |

See also `luxora-release-handoff-1.0.53-2026-12-15.md` + `physical-device-smoke-checklist-1.0.53.md`.

---

## Destination coverage (honest)

| City | CF offers (post-repair) | Thin areas |
|------|-------------------------|------------|
| Orlando | 4 (OSC educator/member + Canaveral fee-free) | Theme-park promos still blocked/estimated — expected |
| Miami | 2 (Zoo Miami military 50% + free parking) | Depth beyond zoo thin |
| Florida Keys | 1 (Dry Tortugas Senior/Golden Age 50%) | Fee-free companion may need re-publish |
| Tampa Bay | 2 | Limited |
| St. Augustine | 3 | Castillo-centric |
| Naples | 0 | Botanical 403; CVB empty extract |
| Destin/30A | 0 | After ad rejection |
| Vegas | 1 | Thin |
| NYC | 1 (NPS fee-free) | nycgo historically blocked |

Continuous research remains active; do not halt non-Orlando discovery.

---

## Android readiness

- Signing / Play track: Codemagic groups `google_play` + `appstore_credentials` (Mapbox/House token shared with iOS); gradle uses `CM_KEYSTORE_*` for release AABs.
- **Fixed this pass:** Android workflow no longer `flutter clean` after writing `dart_defines.json`; fails closed if defs file missing; loads `appstore_credentials` so Mapbox is present (audit: [Mapbox CI audit](81fa84b8-7f7a-493f-9322-0b8b3dd27877)). Release signing no longer hard-wired to debug ([release audit](10212ca1-4ada-42fa-be20-009526e82e13)).
- targetSdk: Flutter toolchain default (confirm on CI log).
- Permissions: mic for voice; no location permission (maps are destination-centric, not GPS).
- Tester package: `docs/engineering-memory/work/android-closed-test-package-1.0.53.md`
- Google Wallet: not issuer-ready (founder expense/approval).
- Data Safety: review against actual collected data before Play listing update (**founder**).

## iOS readiness

- TestFlight path prepared in Codemagic; **submission NO-GO**.
- PrivacyInfo on disk; confirm target membership.
- Account deletion UI added; verify Guideline 5.1.1(v) expectations on device.
- Apple Wallet: Pass Type ID / certs outstanding.

## House / intelligence

- Startup/recovery and duplicate prevention: start script behavior verified historically.
- Offer maintenance now content-aware + volatility scheduled (prior SI work).
- Merchant-direct underperforming → MR handoff (prior SI work).
- Customer telemetry distinguishes actors; link open ≠ redemption.
- Isolation: do not share Gmail OAuth between offers@, sales@, and Discipline support.

## Security & privacy (summary)

- House token required on public ingress.
- No new paid security services.
- Saved offers / My Savings: **device-local SharedPreferences** — lost on reinstall; cross-device sync would need founder-approved infrastructure.
- Prompt-injection: merchant/email paths remain founder-gated for send.

## Performance

- Not measured on device this session. Startup/ANR/memory: **D outstanding**.

## Outstanding deficiencies (open)

| Sev | Item |
|-----|------|
| P1 | Physical device matrix (Android closed-test smoke + iOS TF) |
| P1 | Confirm PrivacyInfo in Xcode Runner target |
| P1 | Commit/push release delta before Codemagic can build this QA state |
| P2 | Professional translations for Savings/delete strings; Traditional Chinese locale absent |
| P2 | Naples/Destin CF inventory still empty |
| P2 | Wallet live issuance blocked on founder certs |
| P2 | Cross-device My Savings persistence (intentionally not added — no new paid infra) |
| P3 | Visual polish walkthrough on device |

## Founder actions required

1. Review & commit/push release candidate sources (not done by agent).  
2. Start Codemagic **Android** `1.0.53/2014` when ready for closed test — **no Play production submit**.  
3. Optional: Codemagic iOS → TestFlight internal only (not App Store submit).  
4. Confirm all **9 city IAP product IDs** are Active in ASC + Play for the closed-test tracks (`IapProductCatalog.cityProducts`). Legacy `addon.orlando_theme_parks` may remain for restore only — do not sell as a new SKU.  
5. Deploy Supabase RPC from `docs/engineering-memory/work/supabase-delete-own-account-rpc.sql` if cloud OTP is enabled in store builds.  
6. Complete `offers@` / `sales@` OAuth when enabling MR/CI mail.  
7. Apple Pass Type ID / Google Wallet issuer only with explicit OK.  
8. Confirm `luxora.ai/privacy` page matches Data Safety / App Privacy answers.  
9. Recruit 15–20 Android testers using the package doc; require questionnaire.  
10. Florida travel-selling review before booking commissions / payments.

## Tester package

See `docs/engineering-memory/work/android-closed-test-package-1.0.53.md`.

## GO / NO-GO

- **Android closed testing:** **CONDITIONAL GO** — founder build + smoke on ≥2 real devices; use tester package; no production rollout.  
- **iOS submission:** **NO-GO** — TestFlight-only after smoke; App Store submit blocked until PrivacyInfo/target, device QA, and privacy questionnaire alignment.

---

*Consolidates prior authorized work: Savings Center, SI efficiency, Merchant Relations Stage 1, Commercial Intelligence Stage 1 (inactive outreach), Codemagic 1.0.53 prep.*
