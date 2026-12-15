# Luxora Concierge intelligence presentation — 2026-12-14

## Mandate
Server conversational retrieval was verified; finish customer-facing presentation + physical verification matrix. Preserve typed verification; no Codemagic / store / unauthorized outreach.

## Verified implementation results

### 1. Universal intelligence access (runtime)
- House chat injects `verifiedIntelligencePlaces` + `savingsOpportunities` per turn from live ticket-deals / knowledge store.
- Flutter `ConciergeAiService.chatDetailed` consumes `intelligence.savings.opportunities` (previously discarded).
- New offers published by workers appear on next chat turn without an app rebuild (runtime JSON store).

### 2. Interactive savings cards
- `ConciergeOfferCard` in chat (text + voice share the same message pipeline).
- Fields shown only when verified: merchant, title/description, location, benefit, eligibility, restrictions, expiration, last verified, redemption link, add-to-itinerary, save offer.
- `TicketDeal` / catalog JSON expanded for Savings Intelligence categories + eligibility / amenity / up-to %.
- Local `SavedOffersStore` for Save offer (no conversation PII).
- `dart analyze` clean on offer card after LuxColors fix.

### 3. Proactive savings
- Server `detectSavingsIntent.proactiveSavings` when lodging/dining/attractions/activities discussed.
- Weather/traffic/directions excluded.
- Client `ConciergeTicketSync.wantsProactiveSavings` aligned.
- System prompt: weave matching offers only; cards stay consistent with spoken/text benefits.

### 4. Title quality
- `cleanCustomerFacingTitle` strips HTML entities/chrome; prefers compact `% off` / `FREE …` benefits; keeps `sourceTitleRaw` evidence.
- Applied at claim extraction + `normalizeOfferFields`; live deals retitled (e.g. `50% off`, `up to 55% off`, `FREE Parking`).
- Concierge payload dedupes near-identical merchant+title+eligibility rows.

### 5. Knowledge deficiency feedback
- Empty savings queries record generalized gaps (`category` + `cityId` only) to:
  - `.local-luxora-server/intelligence/savings/knowledge_deficiencies.jsonl`
  - Destination Intelligence `pushDeficiency` (influences research priorities)
- Privacy: no conversation text / PII retained.
- Live E2E: NYC miniature-golf query → deficiency `recreation` recorded with `conversationTextRetained: false`.

### 6. Verification matrix (status)

| Scenario | Source impl | Automated / server | Physical device |
|----------|-------------|--------------------|-----------------|
| Text conversation + savings | Done | Live `/v1/concierge/chat` Miami Zoo → 50% military + FREE Parking | Pending on-device |
| Voice conversation + cards | Same chat path as text | Server OK | Pending STT/TTS device |
| Interactive offer cards | Done | Parser from house opportunities; analyze clean | Pending |
| Redemption links | Done | `url: true` on Miami offers | Pending open in browser |
| Destination change | Runtime cityId in context | Per-city bundles (orlando/miami/nyc/…) | Pending |
| Multi-turn follow-up | House history | Prior E2E | Pending |
| Eligibility restrictions | Prompt + card fields | Reply discloses military eligibility | Pending |
| Expired offers | Maintenance marks historical/non-CF | 0 expired leaked in CF payload | Pending |
| Itinerary add | Card CTA → enrich plan | Wired | Pending |
| New offers without rebuild | Live deals store | Confirmed architecture | Pending |
| House API down / honest fallback | `ConciergeAiException` path | Existing | Pending |
| Internal MR fixtures hidden | `isCustomerFacingOffer` filter | Orlando dining no longer returns Internal MR Test | Pending |

**Distinguish:** Source + server verification **done**. Physical device verification **outstanding** (no Codemagic / store submit).

## Live server checks (2026-12-15)
- House `:8091` healthy; ticket worker last run OK; Intelligence enrolled + worker running.
- Miami Zoo discounts: eligibility-restricted 50% off + FREE Parking; reply discloses military restriction.
- NYC mini golf: honest empty + privacy-safe deficiency recorded.
- Weather intent: not proactive.

## Remaining deficiencies
1. Physical device matrix not yet run on a phone/TestFlight build.
2. Store-level duplicate promo rows still exist in some city JSON; runtime concierge dedupe masks them for cards.
3. Orlando dining may be empty after filtering Internal MR Test — needs real verified dining offers.
4. Tampa may surface extra %-off noise until next verification pass.
5. Save-offer UI is local-only (no cross-device sync).
6. Merchant Relations Gmail send still founder-gated (separate initiative).

## Continues (not interrupted)
Autonomous geographic discovery, destination research, Savings Intelligence workers, Merchant Relations inbound poll, experiential learning — no competing systems introduced; no Codemagic / store / unauthorized outreach.
