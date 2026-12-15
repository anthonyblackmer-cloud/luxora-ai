# Luxora Savings Center — completion report (2026-12-15)

## Objective
Customer-facing Savings Center: browse/filter live verified offers, detail actions, downloadable coupons, wallet scaffolding, My Savings, concierge integration, telemetry, Codemagic prep — without unauthorized store submit or paid wallet issuer spend.

## Server vs native (audit)

| Capability | Delivery |
|------------|----------|
| Live verified offer feed (all cities) | **Server** `/v1/ticket-deals/deals_{city}.json` — fixed to use `isCustomerFacingOffer` (no longer requires priced admission) |
| New offers without rebuild | **Server** + app refresh/cache (already architecture) |
| Apple/Google signed passes | **Server scaffold** + founder Pass Type ID / Google issuer config; app calls house |
| Savings Center UI, filters, My Savings, detail sheet, concierge actions | **Native app** (requires new IPA/AAB) |
| Privacy telemetry | **Server** `/v1/savings/telemetry` + IC counters |
| MR coupon authorization asks | **Server** inquiry email template |

## Completed (source)

### Mobile
- `SavingsCenterScreen` at `/savings-center` and `/ticket-savings`
- Filters: destination context, nearby, stays/B&B, restaurants, attractions, recreation/mini golf, entertainment, transport, shopping, family, free, eligibility, new, expiring
- Live refresh via `TicketDealsRepository` for **all** house cities (fixed bundled-only refresh bug)
- Offer detail: merchant, benefit, code, eligibility, restrictions/blackouts, verified date, redeem, directions, save, itinerary, share, download coupon/summary, Apple/Google Wallet request, mark redeemed + optional confirmed $
- My Savings: saved, downloaded, expiring, redeemed, confirmed savings separate from potential
- Concierge cards: Details / Download / Wallet / Save via My Savings
- More grid → Savings Center (prominent travel-tools entry)
- Codemagic prepared: **1.0.53 (2014)** iOS + Android — **not submitted**

### House API
- Customer feed filters CF verified offers including % / amenity / eligibility
- Wallet config + Apple/Google payload endpoints (503 until founder certs/issuer)
- Customer telemetry endpoint + counters
- MR emails request authorized coupon PDF/code/barcode + redistribution permission
- Wallet config example under `.local-luxora-server/intelligence/savings/wallet/`

## Founder actions required
1. **Codemagic**: Manual start `luxora-ios-workflow` + Android workflow at 1.0.53/2014 when ready to TestFlight/Play internal — no auto store submit assumed beyond existing yaml
2. **Apple Wallet**: Create Pass Type ID on existing Luxora Apple membership; export signing cert + WWDR; fill `wallet/config.json`; set `generationEnabled: true`
3. **Google Wallet**: Issuer registration may involve review/fees — **do not enable without expense OK**; then service account + issuerId
4. Confirm no merchant is told Luxora passes are accepted unless they authorized that redemption method
5. Optional: one house API reload so wallet/telemetry routes load on running process

## Remaining limitations
- Signed `.pkpass` / live Google save-to-wallet not production-ready until founder wallet config
- Without merchant `couponAssetUrl` / authorized barcode, downloads are **informational summaries** (clearly labeled)
- l10n: new arb keys added in EN; other locales fall back until gen-l10n / translations
- Physical device matrix (Wallet UI, coupon file open, share sheet) still pending on-device
- No store submission performed

## Policy held
No fabricated codes/barcodes; no unpaid Google issuer spend; no unauthorized merchant partnership claims; no Codemagic store submit without founder start; potential ≠ confirmed savings.
