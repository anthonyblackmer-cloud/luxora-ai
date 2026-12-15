# Luxora — Discipline-style full-app l10n pass (2026-12-15)

**Tool:** `tool/luxora_l10n_discipline_pass.mjs`  
**Ship vehicle:** `1.0.56+2018` on `release`

## What the tool does

Same operating pattern as Discipline AI’s OpenAI ARB pass:

1. **Audit** ARB English mirrors, broken placeholders, mojibake, bank/cheque “savings” calques
2. **Hard-fix** known bad keys (nav Savings, itinerary savings check, etc.)
3. **OpenAI translate** remaining ARB defects (resume via `tool/l10n_discipline_progress.json`)
4. **Catalog expand** dining/lodging/wellness + all city `*_content.dart` sources (~599 phrases)
5. **Merge-translate** missing / English-mirrored catalog entries into `catalog_translations_*.dart`

```
node tool/luxora_l10n_discipline_pass.mjs --audit-only
node tool/luxora_l10n_discipline_pass.mjs
flutter gen-l10n && dart run tool/l10n_verify_ci.dart
```

## This session results

- ARB: ~333 keys repaired across locales (two rounds); bank-savings / cheque calques cleared on nav + ticket savings labels
- Catalog maps: 465 → **613** entries/locale; JA/KO catalog gaps ≈ 0 for extracted phrases
- `l10n_verify_ci`: OK (1493 keys × 11 locales)
- Remaining “catalog_gaps” on Latin locales are mostly **proper names** intentionally left in English

## Also in this build

Photography override fallback + Listenable refresh, Savings sort localization, partial destination-manifest wipe guard (from same corrective window).
