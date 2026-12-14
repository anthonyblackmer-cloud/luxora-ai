# Luxora — Autonomous Ticket Price Intelligence

**Date:** 2026-12-14  
**Status:** IMPLEMENTED (house feed + worker) · VERIFIED locally + public tunnel · OPERATIONAL for publish path  
**Train note:** Next mobile build must include house `TICKET_DEALS_CDN_BASE` / `LUXORA_HOUSE_API_BASE` (Codemagic script now defaults CDN from house).

## What shipped

| Layer | What |
|---|---|
| House API | Public `GET /v1/ticket-deals/deals_{city}.json` + `/v1/ticket-deals/status`; health includes `ticketDeals` |
| Store | `.local-luxora-server/ticket-deals/` live JSON + history snapshots (audit) |
| Worker | `backend/house_api/src/ticket_price_worker.mjs` — polite robots-aware probes; daily schedule from house process |
| Ops | `scripts/run_luxora_ticket_price_worker.ps1` · Discipline `scripts/luxora_ticket_price_watchdog.ps1` |
| App | Prefers house CDN base; confidence `estimated` / `historical`; seed catalogs no longer claim live “verified” |
| Codemagic | Auto-sets `TICKET_DEALS_CDN_BASE={house}/v1/ticket-deals` when house base is present |

## Evidence (2026-12-14)

- `GET http://127.0.0.1:8091/v1/ticket-deals/deals_orlando.json` → 14 deals, `publishedBy: ticket_price_worker`
- `GET https://luxora-api.disciplineaiapi.com/v1/ticket-deals/deals_orlando.json` → same (public tunnel)
- Worker summary: `autonomousOk:0`, `autonomousBlocked:3`, `manualOnly:4`, `estimatedRetained:21`
- SeaWorld Fun Card marked `historical` after anti-bot / unparseable response (not fabricated)

## Source capability matrix

| Source class | Autonomous today? | Notes |
|---|---|---|
| Official Disney / Universal ticket stores | **No** | JS/session + bot gates; ToS. Needs authorized affiliate API or manual verification. |
| Undercover Tourist / ParkSavers HTML | **No** | Reseller ToS typically forbid scraping. Affiliate feed/API = founder approval. |
| SeaWorld / Aquatica public tickets HTML | **Attempted** | Polite fetch; currently blocked/unparseable → `historical`, not invented. |
| Kennedy Space Center tickets HTML | **Attempted** | Listed as polite probe; quality depends on page structure. |
| Vizcaya tickets HTML | **Attempted** | Same polite HTML path for Miami. |
| Hardcoded Dart seed | **Not “live verified”** | Downgraded to `estimated` / rolled expiry; UI labels honesty. |

## Integrity rules (enforced)

- Never invent official or discount prices.
- If only official gate price can be verified, do not invent a deeper discount.
- Expired absolute offers are filtered at serve time; worker rolls windows as `estimated` when needed.
- Anti-bot / robots deny → record blocked; keep prior as `historical`.
- Hardcoded fallback must not display as live verified.

## Founder actions still useful (not weekly price typing)

1. Approve any **affiliate API** credentials if you want Disney/Universal autonomous later.
2. Register Task Scheduler (optional belt):  
   `powershell -File D:\Beta build\leverage_position_calculator\scripts\luxora_ticket_price_watchdog.ps1` daily — house process also self-schedules every 24h.
3. Next Codemagic build picks up `TICKET_DEALS_CDN_BASE` automatically when house env is set — then phones refresh without IPA for price JSON updates.
4. No public App Store release authorization implied by this work.

## Cybersecurity

- Loopback bind only; Cloudflare tunnel ingress.
- Deals JSON is public consumer pricing (no privileged secrets).
- Worker uses identifiable User-Agent; respects robots.txt; does not bypass challenges/CAPTCHAs.
- No new paid services.
