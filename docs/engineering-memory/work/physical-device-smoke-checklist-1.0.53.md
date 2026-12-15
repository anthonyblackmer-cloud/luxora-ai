# Luxora 1.0.53+2014 — Physical device smoke checklist

**Source verification ≠ device verification.** Items below require hardware or founder participation unless marked otherwise.

## Founder / hardware required

| # | Scenario | Who | Pass criteria |
|---|----------|-----|---------------|
| D1 | Cold start on Android phone + tablet / foldable | Tester | No crash/ANR; first frame < ~5s on mid-range |
| D2 | Cold start on iPhone + iPad | Founder TF | Safe areas / Dynamic Island OK |
| D3 | Account create (OTP) + sign-out + sign-in | Tester + founder sandbox | Session persists across background |
| D4 | Map tiles (Mapbox) render | Tester | Destination hub visible; no blank/API-key tiles |
| D5 | My location (GPS) | Tester | Permission prompt; recenter works; deny still shows destination |
| D6 | Destination switch | Tester | Map reframes to new city — **not** to GPS |
| D7 | Voice STT + TTS round-trip | Tester | Mic permission; spoken reply; Android 11+ STT |
| D8 | Multi-turn concierge + savings cards | Tester | Continuity; cards open detail |
| D9 | Itinerary create / NL modify / reopen app | Tester | Persists; locked stops honored |
| D10 | Savings Center browse + My Savings | Tester | Only verified offers; empty destinations honest |
| D11 | Download summary vs coupon labeling | Tester | Copy distinguishes informational vs merchant coupon |
| D12 | Redemption / official link | Tester | Opens browser; not claimed as confirmed savings |
| D13 | IAP sandbox purchase + restore | Founder | Play/App Store sandbox SKUs |
| D14 | Account deletion (signed-in) | Founder | After `delete_own_account` RPC deployed: auth user gone |
| D15 | Background / resume | Tester | Concierge + map recover |
| D16 | Kill house API / airplane mode | Tester | Graceful empty/error — no crash, no fabricated offers |
| D17 | Language switch incl. 简体 + 繁體 | Tester | Savings strings localized; no raw keys |
| D18 | Rotate / fold / large font | Tester | No clipping of primary CTAs |

## Source / automated already done (do not mark as device-passed)

- CF offer gating, dedupe, no estimated Dart fallback
- Wallet chips gated (`LUXORA_WALLET_PASSES` default false)
- Codemagic dart-defines fail-closed for Mapbox + House token
- Android release signing via `CM_KEYSTORE_*`
- PrivacyInfo file in Xcode Runner resources
- Localization generated for all supported locales + `zh_Hant`

## Severity if fail

- Crash / payment / privacy / data loss → **P0** block closed test
- Core journey broken (map blank, voice dead, savings shows estimated) → **P1**
- Polish / clipping / thin inventory → **P2/P3** document only
