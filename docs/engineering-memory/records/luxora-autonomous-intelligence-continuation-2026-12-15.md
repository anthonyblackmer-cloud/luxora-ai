# Luxora autonomous intelligence continuation — 2026-12-15

## Mandate
Remove arbitrary research caps; improve merchant-direct effectiveness; finish offers@ technical prep; deficiency-first prioritization; house API reliability; continue existing initiatives. No spend / unauthorized outreach / phone / Codemagic / store submits.

## Verified implementation results

### 1. Resource-aware merchant research (fixed caps removed)
- New module: `savings_merchant_research_queue.mjs`
  - Persistent queue under `.local-luxora-server/intelligence/savings/merchant_research_queue/`
  - Budget from free memory, load, soft cycle time, rate interval, concurrent-research flag
  - Unprocessed merchants retained (`pending` / `deferred`) — not discarded
  - Priority scoring: BnB/dining/recreation/family + privacy-safe deficiency counts + method effectiveness
- Orlando eval + ticket worker no longer use fixed `maxMerchants: 24` as a hard discard ceiling
- Measured verify: 45 enqueued → budget-selected 9 → **36 remained pending** (not dropped)

### 2. Merchant-direct methodology (standards held)
- Expanded `MERCHANT_DIRECT_PROMO_PATHS` (specials/deals/packages/coupons/seasonal/partners/visitor/events/…)
- New education method: `merchant_direct_promo_paths` (tracked separately from homepage direct)
- Hypotheses retained: resource-aware queue, promo-path depth, deficiency-first customer value
- **Verification standards unchanged** — no fabricated prices/codes to inflate yield
- Merchant-direct yield remains the effectiveness problem to solve; deeper paths + queue coverage are the levers (not lower bars)

### 3. Merchant Relations readiness
- DNS already LIVE
- `gmail_oauth.json` **still missing** → inbound/outbound API not ready
- Send authorization remains **false**
- Exact outstanding founder steps refreshed in `luxora-offers-mailbox-founder-runbook-2026-12-14.md`
- Priority drafts prepared for approval (not sent): BnB, dining, mini-golf/recreation, family (Orlando/Miami/NYC)

### 4. Autonomous research prioritization
- City ranking now boosts privacy-safe concierge deficiencies
- Measured: **NYC** rose to top (score 346) after mini-golf recreation gaps
- `CUSTOMER_VALUE_DEFICIENCY_FOCUS`: accommodation, dining, recreation, family_packages
- MR `prepareInquiryDrafts` sorts those categories first

### 5. House API reliability
- Root cause of “restart failures”: intentional Stop-Process during iterative code reloads (exit `4294967295` / killed), not worker corruption
- Fixes shipped (load on next process start):
  - Start script refuses duplicate start when `:8091` already healthy (`--force` override)
  - Graceful `SIGTERM`/`SIGINT` drain in `server.mjs`
  - Health payload extended with `pid`, merchant queue summary, MR send gate
- **Did not restart** the healthy live instance after these changes (mandate)
- Live check: health `ok=true`, `lastWorkerOk=true`; duplicate start refused

### 6. Continues (not replaced)
Geographic discovery, destination research, experiential learning, Savings Intelligence, Merchant Relations inbound schedule, concierge savings cards — preserved; no competing systems.

## Measurable improvements
| Metric | Before | After |
|--------|--------|-------|
| Merchant probe policy | Fixed cap 8→24 discard | Resource budget + persistent queue |
| Leftover merchants | Discarded | Retained pending |
| Promo path depth (merchant-direct) | 4 paths | 17 authorized path hints |
| City priority | Coverage gaps only | + customer deficiency demand |
| Pending MR drafts (priority cats) | 1–2 samples | 5 pending_approval (BnB/dining/recreation/family) |
| Duplicate house start | Possible | Refused when healthy |

## Remaining deficiencies
1. Merchant-direct verified yield still historically ~0% until deeper paths prove out on real hosts (next comprehensive cycle after process reload).
2. offers@ Steps 1–5 founder mailbox/OAuth still outstanding; no API send.
3. New server reliability + health queue fields require **one** graceful reload when founder chooses — not done this pass while healthy.
4. Priority MR seeds use placeholder `.test` addresses for draft-queue readiness — replace with public-email discoveries before any approve→send.
5. Verified monetary customer-facing $ still $0 (typed % / eligibility / amenities only).
6. Intelligence `lastCycleAtUtc` may still be null depending on worker due window — monitor, do not thrash-restart.

## Policy held
No fabricated offers; no autonomous merchant email; no paid APIs; no Codemagic / store submission; healthy house API left running.
