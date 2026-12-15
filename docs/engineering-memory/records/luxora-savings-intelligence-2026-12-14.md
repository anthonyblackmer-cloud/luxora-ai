# Luxora Savings Intelligence (2026-12-14)

## Objective
Continuously discover legitimate savings across supported destinations and surrounds — lodging, dining, tickets, recreation, tours, culture, entertainment, transport, shopping, packages, eligibility discounts, seasonal, free admission — without a parallel system.

## Architecture
- Extends `ticket_price_worker` + `ticket_deals_store` + existing Flutter Smart Ticket Savings / ConciergeTicketSync.
- Modules: `savings_categories.mjs`, `savings_intelligence.mjs`.
- IC tab + `/v1/intelligence/center/savings` + trip-savings-summary POST.
- Concierge: `savingsOpportunities` in system prompt (eligibility never assumed).

## Verification
- Offer fields: merchant, prices, codes (null unless sourced), dates, eligibility, fees, redemption URL, source, last verified, status.
- Expired removed from active customer feed (`customerFacing: false` / serve filter).
- Promo page candidates: awaiting_verification, no fabricated prices.

## Limitations
- Many theme-park portals remain non-autonomous (bot-gated) — estimated until affiliate/manual founder path.
- Customer-confirmed savings awaiting consented experiential instrumentation.
- Overlay/geo for place-linked deals still depends on coords/placeId quality.

## Outstanding (founder)
- Authorize affiliate / paid promo feeds if desired.
- Consent path for customer-confirmed savings telemetry.
- No Codemagic / store submit from this initiative.
