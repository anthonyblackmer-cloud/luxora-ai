# Luxora — Founder Build Readiness Report

**Prepared:** 2026-12-14  
**Purpose:** Complete pre-build preparation. **Founder initiates Codemagic.** No build started by agents.  
**No EAS · no intermediate builds · no public App Store / Play submit.**

---

## Ready for founder to initiate Codemagic?

# **YES — software and ops preparation complete**

Founder may start **`luxora-ios-workflow`** and **`luxora-android-workflow`** for physical-device testing when ready.

Do **not** submit to Apple App Store or Google Play public release until physical acceptance + separate founder OK.

---

## 1. Recommendation intelligence — confirmed

| Requirement | Implemented | Tested |
|---|---|---|
| Intelligent scoring | `ItineraryPlacePicker` | picker + sync tests |
| Progressive fatigue | `RecommendationMemoryStore.fatiguePenalty` | itinerary control test |
| Trip-specific memory | `setActiveTrip` + trip-scoped entries | itinerary control test |
| Diversity management | tripUsed −75 + fatigue | picker tests |
| Customer override | `customerForcedIds` | dining exclusion override test |
| Permanent vs temporary | `permanentAvoid` / `permanentPrefer` vs trip history | fatigue/prefs test |

No duplicate recommendation systems added.

---

## 2. House infrastructure — operational status

| Check | Status | Evidence |
|---|---|---|
| Process ownership | **OK** | PID 46092 `node src/server.mjs`; parent 44028 `start_luxora_house_api.mjs` |
| Watchdog | **CONFIGURED** | Task Scheduler `LuxoraHouseApiWatchdog` = Ready; logon `DisciplinePhoneApi` = Ready |
| Intelligence worker | **Running** | `luxoraIntelligence.workerRunning: true`; last cycle `2026-12-14T17:55:29Z` |
| Nine UI destinations enrolled | **OK** | dashboard `uiSupported=9`; pending map = 2 (nashville, paris) |
| Knowledge persistence | **OK** | `.local-luxora-server/intelligence/` |
| Backup / recovery | **OK** | `POST /v1/intelligence/backup` → `luxora_intelligence_backup_v1` (verified this session) |
| Local health `:8091` | **OK** | `ok: true`, openai configured, token required |
| Production hostname | **OK** | `https://luxora-api.disciplineaiapi.com/health` → ok |

Research / sentiment continue on house **independently** of mobile releases.

---

## 3. Source control

| Item | Value |
|---|---|
| Final release commit | **`f1dd1be`** (readiness docs; software cut at `8d2b361`) |
| Includes | `9973efa` (conversational itinerary) → `8d2b361` (rec memory/fatigue) → `f1dd1be` (this report) |
| Branch | `release` |
| GitHub sync | **In sync** — local HEAD = `origin/release` = `f1dd1be` (ahead/behind 0/0) |
| Force push / hook bypass | **Not used** |
| Branch protection / rulesets | **Not enabled on GitHub** (`Branch not protected`, rulesets `[]`) |

**Security note:** Changes were pushed via normal `git push` without bypassing controls. Branch protection itself is **not yet configured** on `anthonyblackmer-cloud/luxora-ai`. Founder should enable required reviews/status checks on `main`/`release` when ready — agents did **not** invent alternate unprotected publish paths.

Uncommitted local noise (not part of release): `assets/deals/*.json` worker churn, screenshots, voice sample, implementation-fidelity work folder.

---

## 4. Final release verification

### Automated regression (this session)

| Suite | Result |
|---|---|
| Conversational itinerary control | 8/8 |
| Place picker | 3/3 |
| Option A/B | 3/3 |
| Conversational research | 6/6 |
| Concierge itinerary sync | 3/3 |
| DayFlow codec | 1/1 |
| **Total** | **26/26 pass** |

### Codemagic / mobile readiness

| Item | Value |
|---|---|
| Version | **1.0.50** |
| Build number | **2005** |
| `pubspec.yaml` | `1.0.50+2005` |
| `codemagic.yaml` iOS + Android | `APP_BUILD_NAME=1.0.50` / `APP_BUILD_NUMBER=2005` |
| Workflows | `luxora-ios-workflow`, `luxora-android-workflow` |
| Signing | Existing Codemagic group `appstore_credentials` + `xcode-project use-profiles` |
| iOS TF publish | `submit_to_testflight: true` (internal TestFlight only — not public App Store) |
| Android | AAB artifact; manual internal track as configured |
| Localization | 12 locales in `AppLocalizations.supportedLocales` |
| Entitlements | Existing freemium / paywall paths preserved (no code removal) |

### Required Codemagic environment variables

Group **`appstore_credentials`** (or workflow env):

| Variable | Required | Notes |
|---|---|---|
| `LUXORA_HOUSE_API_BASE` | **Yes** | `https://luxora-api.disciplineaiapi.com` |
| `LUXORA_HOUSE_API_TOKEN` | **Yes** | Match Rig One `.local-luxora-server/runtime-env.json` |
| `UNSPLASH_ACCESS_KEY` | **Yes** | Dart-defines script fails closed if missing |
| `APP_STORE_CONNECT_*` | iOS publish | Existing ASC key trio |
| `SUPABASE_*` | Optional | Cloud trip backup only |
| `MAPBOX_ACCESS_TOKEN` / `GOOGLE_PLACES_API_KEY` | Optional | |

Script: `scripts/codemagic_write_dart_defines_json.sh`

---

## 5. Outstanding defects / limitations

1. **GitHub branch protection not enabled** — recommend founder enable before wider team pushes.  
2. Multi-city itinerary-ready depth thin vs Orlando (continuous research).  
3. Sentiment often unverified beyond mention layers.  
4. Physical device FA not yet performed.  
5. Branded `api.luxoratravelapp.com` still DNS-blocked for customers (production uses disciplineaiapi hostname).  
6. No claim of recommendation “superiority” (fair eval 1/2/17).

---

## 6. Physical-device acceptance checklist

See: `docs/engineering-memory/records/luxora-founder-physical-device-acceptance-checklist-2026-12-14.md`

Covers: voice conversation, concurrent research, recommendation memory, itinerary edit/restore/undo, Option A/B mix/swap/lock, weather, offline, restart persistence, entitlements, languages.

---

## 7. Founder-controlled build

| Action | Status |
|---|---|
| Agent starts Codemagic | **NO — not started** |
| EAS build | **Forbidden / not used** |
| Intermediate builds | **None** |
| Public store submit | **Not authorized** |

**When ready:** Founder manually starts Codemagic workflows for iOS + Android → install on devices → run acceptance checklist → separate OK for public store later.

---

## Explicit confirmation

**Luxora is ready for the founder to initiate the comprehensive Codemagic build** for physical iOS and Android testing.

Final commit: **`f1dd1be`** · Version **`1.0.50+2005`** · Branch **`origin/release`** synchronized.
