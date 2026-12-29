# Luxora verification methodology correction (2026-12-29)

## Problem

~6 verified vs ~3,251 attempts in 7d — conversion failure, not scheduler idle time.

## Methodology

- Verify **identity and location** per fact; official site or authorized listing (Yelp `/biz/`, OpenTable `/r/`, Maps place, etc.) when consistent with destination.
- Hours, menu, pricing, sentiment stay **unknown** (`verifiedFacts` ledger); never fabricated.
- Reuse cached evidence; skip network when sufficient.
- After repeated `insufficient_corroboration`, mark **`verificationIsolated`** (not deleted).
- **`hasRecoverableNewEvidence`**: isolated records re-enter queue when new `ok` evidence lands after `verificationIsolatedAtUtc`.

## Ops

- Backlog runner: `luxora_verification_backlog_runner.mjs` (lock file).
- Overnight chain: `luxora_verification_backlog_overnight.mjs`.
- Daily founder status: `luxora_verification_daily_status.mjs` → `luxora-verification-daily-status.json`.

## Metrics that matter

`itineraryReady`, `awaitingCorroboration`, `verifiedLast24h`, isolated + recoverable counts — not raw attempt volume.