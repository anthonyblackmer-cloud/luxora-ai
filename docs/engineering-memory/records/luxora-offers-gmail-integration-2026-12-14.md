# Luxora offers@ Gmail integration — 2026-12-14

## Decision
Merchant Relations mailbox is **`offers@luxoratravelapp.com`** on the existing Workspace seat (`support@disciplineaiapp.com`). No new seat, no `luxoraai.com` domain work, no additional recurring expense.

## DNS (verified live)
| Record | Value |
|--------|-------|
| MX | `1 smtp.google.com` |
| SPF | `v=spf1 include:_spf.google.com ~all` |
| DKIM | `google._domainkey` present |
| DMARC | `v=DMARC1; p=none;` |

Founder still completes alias + Send-as + label/filter + Gmail OAuth. Exact steps: `luxora-offers-mailbox-founder-runbook-2026-12-14.md`.

## Implementation verified
| Capability | Status |
|------------|--------|
| Gmail transport module (`merchant_relations_gmail.mjs`) | Built — OAuth file gitignored; scopes send+readonly |
| Approve → send gate | Live API send **OFF** (`sendStillGated=true`) |
| Auto mark-sent on verified API transmission | Wired |
| 15-minute inbound poll | Scheduled on house API + lightweight cycle |
| Untrusted inbound + identity gate before publish | Wired |
| Internal E2E dry-run | **PASSED** (draft → dry send → reply extract → Savings publish → STOP) |
| Online discount research | Continues independently |

## Founder blockers before live merchant email
1. Add `offers@luxoratravelapp.com` alternate email on Workspace seat.
2. Gmail Send-as + Merchant Relations label/filter.
3. Place `gmail_oauth.json` under `.local-luxora-server/.../merchant_relations/`.
4. Controlled personal send/receive test to offers@.
5. Separate OK to set `LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED=true`.

## Policy held
No autonomous external outreach; no telephone; no Codemagic/store; credentials not in git.
