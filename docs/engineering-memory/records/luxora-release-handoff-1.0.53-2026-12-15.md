# Luxora release handoff — 1.0.53+2014 (pre-Codemagic)

**Date:** 2026-12-15  
**Branch:** `release` (Codemagic consume branch)  
**Version:** `1.0.53+2014`  
**Commit:** `0569de3b5d887b75989c2be5def8d89e55d45e8f` on `origin/release`

## Executive summary

Release-candidate sources for Android closed testing are prepared on `release`. Critical integrity, localization (incl. Traditional Chinese), GPS my-location controls, account-deletion RPC path, wallet honesty, and Android signing/Mapbox fail-closed CI wiring are in tree. **Physical-device verification is outstanding.** Do **not** start Codemagic / store submit / commercial outreach / live payments without founder OK.

## Automated verification (this session)

| Check | Result | Notes |
|-------|--------|-------|
| `flutter analyze` (touched paths) | Pass (1 style info) | No errors |
| `flutter gen-l10n` | Pass | `zh_Hant` in `supportedLocales` |
| `flutter test` suite | Partial | Prior suite had failures; `widget_test` fixed; CF unit tests added — re-run full suite on CI |
| Mapbox dart-defines fail-closed | Source verified | `scripts/codemagic_write_dart_defines_json.sh` |
| Secrets in commit | Excluded | `.tmp_bitunix_paper_audit/`, keystores, `.env` gitignored |

## Feature verification matrix (honest)

| Area | Implemented | Auto | Server | Device | Production |
|------|-------------|------|--------|--------|------------|
| Concierge + savings cards | Y | Partial | Y | **Outstanding** | N |
| Itinerary persistence | Y | Partial | — | **Outstanding** | N |
| Savings CF integrity | Y | Y (unit) | Y | **Outstanding** | N |
| Maps destination framing | Y | — | — | **Outstanding** | N |
| Maps GPS my-location | Y (new) | — | — | **Outstanding** | N |
| l10n + zh_Hant | Y | gen-l10n | — | **Outstanding** | N |
| IAP / restore | Y | — | Store | Sandbox **Outstanding** | N |
| Account delete RPC | Code + SQL | — | **Founder deploy** | **Outstanding** | N |
| Wallet passes | Gated off | — | 503 | N/A | N |
| Android signing | Y | CI | — | After CM build | N |

## Account deletion & privacy

- **In-app:** Settings clears local data; Cloud sheet calls trip purge + `delete_own_account` RPC then sign-out.
- **Server:** SQL at `docs/engineering-memory/work/supabase-delete-own-account-rpc.sql` — **founder must deploy** or customers get partial deletion message.
- **Web:** Settings opens `https://luxora.ai/privacy`. Apple Guideline 5.1.1(v) expects account deletion **and** often a web path if accounts exist — **confirm privacy/delete web page content** (blocker if missing).
- **PrivacyInfo.xcprivacy:** On disk **and** wired into Runner Resources in `project.pbxproj`.
- **Android Data Safety:** Founder must align Play Console declaration with location (optional GPS), mic, purchases.

## Wallet

- UI chips hidden unless `--dart-define=LUXORA_WALLET_PASSES=true`.
- Download path labels **informational summary** vs **merchant coupon**.
- Does **not** block closed testing.

## GPS / maps

- Root cause: no device location stack previously (`flutter_map` destination hub only).
- Added `geolocator` + permissions + My location control; destination changes clear GPS framing.
- Denied permission: snackbar; destination map continues.
- Mapbox still fail-closed in both Codemagic workflows via dart-defines script.

## Localization

- Savings Center + offer detail + map location strings localized.
- Locales preserved; **Traditional Chinese** added as `zh_Hant` / `繁體中文`.
- it/pt/ru/ja/ko/hi/tr new Savings strings may still carry EN for some keys until human polish (**P2**).

## Remaining defects

| Sev | Item |
|-----|------|
| P0 | Deploy `delete_own_account` before shipping OTP builds that claim full delete |
| P0 | Confirm `luxora.ai/privacy` (+ web delete request if required) |
| P1 | Physical device matrix (see smoke checklist) |
| P1 | Commit/push consumed by Codemagic (this handoff) |
| P2 | Thin CF inventory Naples/Destin; honest empty states |
| P2 | Full human translation polish for Savings on secondary locales |
| P2 | Wallet issuance (founder certs) |
| P3 | Visual polish on device |

## GO / NO-GO

- **Android closed testing:** **CONDITIONAL GO** after Codemagic build from this commit + D1–D17 smoke on ≥2 devices.
- **iOS App Store submission:** **NO-GO**. TestFlight OK after smoke.
- **Codemagic:** Do **not** start until founder authorizes; yaml already targets `1.0.53` / `2014`.

## Founder configuration checklist

1. Authorize Codemagic build on `release` at the hash below.  
2. Deploy Supabase `delete_own_account`.  
3. Confirm 9 IAP SKUs live in sandbox.  
4. Confirm Mapbox + House token in `appstore_credentials`.  
5. Confirm Play signing keystore in Codemagic Android signing.  
6. Align privacy page + Data Safety / App Privacy.  
7. Run physical smoke checklist.  
8. No wallet / commercial / payments activation without separate OK.

## Physical smoke

`docs/engineering-memory/work/physical-device-smoke-checklist-1.0.53.md`

## Related

- Pre-launch audit: `luxora-prelaunch-readiness-2026-12-15.md`
- Android tester package: `android-closed-test-package-1.0.53.md`
