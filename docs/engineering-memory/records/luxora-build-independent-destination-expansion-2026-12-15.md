# Luxora — Build-independent destination expansion audit

**Date:** 2026-12-15  
**Acceptance-test destination (not published):** Frankenmuth, Michigan (`frankenmuth` proposed cityId)  
**Question:** Can the founder add an entirely new destination via Intelligence Center and have Luxora research/verify/prepare it for customers **without** another iOS/Android build?

## Executive verdict

**No — not end-to-end today.**

| Layer | Without app rebuild? |
|-------|----------------------|
| House research / knowledge / Savings offers for an enrolled city | **Partial yes** (once city is research-eligible) |
| Places overlay (`intel-*` via `/v1/places`) for an already-active city | **Yes** |
| Ticket/Savings JSON for a deals-enrolled city | **Yes** (remote refresh) |
| New destination appearing in pickers / maps / itinerary / paywall | **No — requires mobile catalog + usually store IAP product** |
| Intelligence Center “enter city + country → publish free/premium” | **No — UI/API for founder enrollment/publish not built** |

**Frankenmuth cannot be customer-published build-independently with current architecture.** It can be used as a **house-side research spike** only after manual enrollment plumbing; customers would not see it until a release that ships remote destination catalog (or hardcodes the pack).

---

## Intended vs actual architecture

### Intended (founder ask)
1. Enter city + country in Intelligence Center  
2. Assign research, monitor readiness  
3. Set free vs premium  
4. Approve publication  
5. Existing installs refresh destinations remotely (IAP permitting)

### Actual
- **Enrollment source of truth is duplicated and mostly static:**
  - Mobile: `CityPackUiCatalog.uiVisibleCityIds`, `PaywallCatalog.offers`, `IapProductCatalog`, `CityPackRegistry` asset/Dart merges  
  - House: `destination_registry.mjs` → `UI_SUPPORTED_DESTINATIONS` (mirrors UI)  
- Research runs only for **`researchEligibleCityIds()` = UI_SUPPORTED_DESTINATIONS**  
- On-disk `city_pack_*.json` auto-enrolls as **`enrolled_pending_map`** with **`researchEligible: false`** until UI-supported  
- Intelligence Center Destinations tab is **visibility + drill-down**, not founder create/publish  
- No remote city-pack catalog endpoint consumed by Flutter

---

## Lifecycle audit

### 1. Remote destination registration & discovery
| Status | Detail |
|--------|--------|
| Incomplete | No IC form / API to register `frankenmuth` + country |
| Partial | Disk discovery of `assets/city_packs/city_pack_*.json` → pending-map only |
| Hardcoded | `UI_SUPPORTED_DESTINATIONS` in `destination_registry.mjs` |

### 2. Autonomous research & continuous maintenance
| Status | Detail |
|--------|--------|
| Functional (enrolled cities) | Research worker, geographic taxonomy, allowlisted sources, knowledge store, maintenance |
| Blocked for new city | Not research-eligible until added to UI-supported list (code change on house + mobile alignment) |
| Open geo | Surrounds/emergent areas work **within** enrolled destinations — not a substitute for new city enrollment |

### 3. Imagery, descriptions, localization
| Status | Detail |
|--------|--------|
| Hardcoded | Paywall heroes (`PaywallCityOffer` Unsplash ids), city descriptions in packs/Dart merges |
| Incomplete | No remote CMS for destination marketing copy / localized city names |
| l10n | Many city-specific strings (Orlando parks, Miami beach intel, etc.) — new city has no strings until added |

### 4. Maps & geographic boundaries
| Status | Detail |
|--------|--------|
| Hardcoded | Hub lat/lng per city in `CityPack` / Dart merges (`mapCenterLat/Lng`) |
| Partial | Verified geo anchors + Wikimedia resolution for **experiences** |
| Incomplete | No remote map boundary / hub publish for unknown cities; Florida Keys still special-cased in registry load |

### 5. Concierge destination awareness
| Status | Detail |
|--------|--------|
| Functional | Chat + verified knowledge hints for **active** enrolled city; house system prompt city context |
| Incomplete | Switching to Frankenmuth impossible until pack is active in `CityPackRegistry` |

### 6. Itinerary generation
| Status | Detail |
|--------|--------|
| Functional | Planner uses unified places pool + overlay for active city |
| Incomplete | No places catalog / hub for Frankenmuth without pack + content |

### 7. Savings Center
| Status | Detail |
|--------|--------|
| Functional without rebuild | Live deals for cities in house `SUPPORTED_CITIES` / worker publish → app refresh |
| Hardcoded mobile list | `TicketDealsRemoteConfig._houseCities` (9 ids) — new city won’t be polled until that list is dynamic or expanded in app |
| House | `ensureCityEnrolled` can add deal cities at publish time — ahead of mobile poll list |

### 8. Free vs premium entitlement
| Status | Detail |
|--------|--------|
| Incomplete | No IC toggle for free/premium publication |
| Mobile | Entitlements = SharedPreferences unlock set + IAP grants; no remote entitlement catalog |
| Free | No first-class “published free destination” flag in IC; bypass is debug-oriented |

### 9. Apple / Google IAP
| Status | Detail |
|--------|--------|
| Hardcoded | `IapProductCatalog` maps each cityId → store product id |
| Store console | **New SKU must be created in App Store Connect / Play Console** before paid unlock works — **cannot be invented by IC alone** |
| Free destination | Could avoid new SKU **if** app supports remote free unlock without product id — **not implemented** |
| Pricing | `PaywallCatalog.defaultPriceUsd` / localized store price when product exists |

### 10. Mobile catalog refresh & offline cache
| Status | Detail |
|--------|--------|
| City packs | **Bundled assets + Dart merges only** — no remote pack fetch/cache |
| Deals | Remote + SharedPreferences cache — good pattern to copy |
| Places | Local catalog + house `/v1/places` overlay merge — overlay only helps cities the app already knows |

---

## Hardcoded destination dependencies (mobile)

Primary lists to treat as blockers for Frankenmuth:

1. **`lib/data/city_pack_ui_catalog.dart`** — `uiVisibleCityIds` (9 cities)  
2. **`lib/data/paywall_catalog.dart`** — `offers` map (includes nashville/paris hidden from UI)  
3. **`lib/data/iap_product_catalog.dart`** — store product ids per city  
4. **`lib/services/city_pack_registry.dart`** — asset path allowlist; Dart `_merge*FromDartCatalog`; Florida/Nevada/NY state packs; Keys special-case  
5. **`lib/services/ticket_deals_remote_config.dart`** — `_houseCities`  
6. **`lib/data/ticket_deals_resolver.dart`** — city switch / legacy catalogs  
7. **Per-city Dart content trees** — e.g. `lib/data/naples/`, Miami, Orlando, Vegas, NYC, …  
8. **Assets** — `assets/city_packs/city_pack_*.json`, `assets/deals/deals_*.json`  
9. **City-specific l10n / UI** — Orlando theme-park prompts, Miami nightlife/beach, Tampa mood routes, etc.  
10. **House mirror** — `destination_registry.mjs` `UI_SUPPORTED_DESTINATIONS` (must stay aligned)

Paris/Nashville prove the gap: pack or paywall entry can exist while **UI/research remain gated**.

---

## What already works without a rebuild (for *existing* cities)

- Verified experiences → places overlay → itinerary/DayFlow boost  
- Concierge knowledge hints from house  
- Savings / ticket deal publication + client refresh  
- Continuous research/maintenance on enrolled destinations  
- Geo resolution for new POIs inside enrolled geos  

These do **not** equal “add Frankenmuth from IC.”

---

## Frankenmuth acceptance-test path (honest)

**Do not publish.** Proposed dry-run only:

| Step | Today | Needed |
|------|-------|--------|
| Enter “Frankenmuth, MI” in IC | Missing | Enrollment API + IC form |
| Research assign/monitor | Blocked | Add to research-eligible set (currently code) |
| Map hub + pack | Missing | Remote or bundled `CityPack` |
| Show in picker | Missing | Remote UI catalog or app change |
| Free unlock | Missing | Free flag + entitlement grant without SKU |
| Premium unlock | Missing | App Store/Play product + catalog entry |
| Savings poll | Missing | Dynamic city list or app update |
| Customer refresh | N/A | Remote destination manifest + cache |

---

## Should any of this land in the upcoming release?

**Recommend include (architecture, not Frankenmuth publish):**

1. **Remote destination manifest** (house) — cityId, name, country/region, hub lat/lng, free/premium, readiness, hero media URL, researchEligible, published  
2. **Flutter remote catalog client** — merge manifest into picker/`CityPackRegistry` with offline cache (mirror deals pattern)  
3. **Dynamic deals city list** from house capabilities (stop hardcoding `_houseCities`)  
4. **IC: create destination + readiness + free/premium + publish** (founder-gated; no auto-public Frankenmuth)  
5. **IAP policy** — premium cities still require store SKU creation (document as founder/store step); free cities unlock without SKU  

**Defer / do not block closed-test RC:**

- Full removal of all Dart per-city content trees  
- Publishing Frankenmuth  
- Paid SKU creation for Frankenmuth  

**Closed-test note:** Shipping (1)–(3) in the next customer build is the minimum to make “publish without another build” true for **future** destinations after that release. Until then, every new destination remains a **mobile release item**.

---

## Cost / disruption

- No Codemagic, no store submit, no Frankenmuth public publish in this audit  
- No new paid APIs required for the architecture above (reuse house + existing Unsplash/Mapbox patterns)  
- Existing nine destinations undisturbed if remote catalog is additive merge

---

## Bottom line

Luxora can **enrich** destinations that are already in the app without rebuilds. It **cannot** yet onboard **Frankenmuth** (or any net-new city) solely through the Intelligence Center for customer use. Closing that gap is a deliberate product/architecture release (remote catalog + IC publish + IAP/free rules), not a configuration toggle.
