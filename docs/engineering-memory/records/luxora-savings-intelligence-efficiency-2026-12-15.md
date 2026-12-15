# Luxora Savings Intelligence — efficiency, yield honesty, maintenance, geo (2026-12-15)

## Audit findings (pre-fix)

| Signal | Measured | Interpretation |
|--------|----------|----------------|
| Merchant-direct | **0 unique / 171+ trials** (`orlando_eval_merchant_direct` + promo paths) | Methodology underperforming — not a temporary miss |
| Ticket probe raw yield | ~48% verified trials (was reported ~32% on earlier window) | **Inflated** by repeat re-verifications of the same source fingerprints |
| Ticket unique knowledge growth | **16 unique / 81 trials → 19.8% unique yield** | Honest growth metric |
| Overall unique vs repeat | **20 unique verified fingerprints; 23+ repeats** | Raw verified-trial % ≠ knowledge growth |
| Maintenance | 877 revisits, 0 term changes, 0 expirations | Pass only stamped timestamps — did **not** re-fetch source content |

## Implementations shipped

### 1. Research efficiency (merchant-direct)
- Marked `orlando_eval_merchant_direct` **underperforming** after ≥40 trials with 0 verified.
- Reduced promo-path budget (1 path when underperforming).
- Cut resource-aware probe budget when underperforming.
- Longer cooldowns (14–21d) after empty/restricted; pause merchant-direct hosts after 2 gaps.
- Empty probes with public email → **`mr_handoff`** queue status + founder-gated MR draft pipeline (no autonomous send).
- Lessons persisted in research education report v3.

### 2. Verification / knowledge-growth statistics
- Education report now tracks **uniqueNewlyVerifiedOffers**, **repeatVerifications**, **uniqueVerifiedYield** per method.
- Primary success metric documented as unique new verified offers — not raw verified trial %.
- Historical trials backfilled into unique fingerprint store (20 unique).

### 3. Maintenance effectiveness
- `maintainExistingOffers` now:
  - Skips offers not due (volatility schedule).
  - Accepts **contentChecks** from live source fetches.
  - Counts `contentCheckedN` vs `timestampOnlyN` separately.
  - Flags `termsChanged` only on content/source fingerprint diffs.
  - Sets `nextMaintenanceDueAt` by offer kind / near-expiry / reliability.
- Ticket worker comprehensive + lightweight cycles fetch due offer URLs before maintenance.

### 4. Geographic deficiencies
- **Naples** allowlist was duplicated/overwritten — fixed and expanded (Paradise Coast, botanical, Collier-Seminole, Daily News).
- **Florida Keys / Destin / NYC** allowlists expanded with tourism specials + NPS/state park official pages.
- `tourismPromoSourcesForCity` now includes `park_authority` / `official_state_park`.
- Deep discovery always includes Keys, Naples, Destin/30A, NYC.
- New ticket sources: Dry Tortugas NPS, Collier-Seminole, Statue of Liberty NPS, Central Park Conservancy.
- **Published customer-facing (eligibility-correct):**
  - Florida Keys: Senior/Golden Age Pass 50% + NPS fee-free dates (Dry Tortugas fees page)
  - NYC: NPS fee-free dates (Statue of Liberty fees page)
- Naples botanical still 403 to research bot; Paradise Coast pages returned no extractable promos this pass → MR handoff path.
- Rejected Destin `up to 50% off` from NW Florida Daily News (Zenni retail ad) — not destination savings; added retail-ad noise filter.

### 5. Eligibility extraction hardening
- Pass-holder / fee-free-date eligibility detection expanded so NPS % discounts are not shown as open promotional 50% off.

### 6. Consumption reporting
- Telemetry + consumption distinguish `customer` / `internal_test` / `automated_verification`.
- `redemption_link_open` / displayed explicitly **not** successful redemption or confirmed savings.
- Customer-confirmed `$` tracked separately.

### 7. Savings Center (customer-facing)
- Booking chip copy: “Open booking link”; telemetry meta notes not-a-redemption.
- Actor field on app telemetry posts (`customer` default).
- Prior Savings Center native UI + Codemagic 1.0.53/2014 prep unchanged — still needs founder-initiated build.

### 8. Commercial / Merchant Relations
- MR handoff from merchant-direct empties + queue candidates wired into draft prep (founder approval still required).
- Outstanding founder actions unchanged: `offers@` + `sales@` alias/send-as/OAuth; no autonomous external send; no Stage 3–4 commercial activation.

## Founder actions required
1. Complete `offers@luxoratravelapp.com` mailbox alias + Gmail OAuth (see offers mailbox runbook).
2. Complete `sales@luxoratravelapp.com` alias + OAuth (commercial runbook) when ready — Stage 1 only.
3. Start Codemagic iOS/Android **1.0.53 (2014)** when ready for TestFlight/Play internal — **do not store-submit** without OK.
4. Apple Pass Type ID / signing (optional) before live `.pkpass`; Google Wallet issuer only with expense OK.
5. Approve/reject MR inquiry drafts — Luxora will not send autonomously.

## Remaining deficiencies
- Merchant-direct unique yield still ~0% — now deprioritized, not abandoned.
- Naples / Destin deep verified promotional inventory still thin (bot blocks + empty tourism HTML).
- NYC beyond NPS fee-free dates still thin (nycgo historically blocked).
- Content-aware maintenance needs ongoing cycles to accumulate real term-change/expiry signals.
- Signed Apple/Google Wallet issuance still founder-blocked.
- Non-EN l10n for newest Savings Center strings still needs gen-l10n pass.
- No additional spend, outreach, or store submission performed.
