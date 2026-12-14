# Luxora Conversational Itinerary Control — 2026-12-14

## Authorization

Customer authority over itinerary edits: recommendation exclusions, fatigue penalties, and diversity rules govern **unsolicited** recommendations only. Explicit select/restore always wins. Natural-language edits mutate real Agenda / DayFlow / saved itinerary state (not hypothetical chat).

## Implementation (reuse existing infra)

| Piece | Role |
|---|---|
| `RecommendationMemoryStore` | Recent recommendations + `customerForcedIds` override |
| `ItineraryEditHistoryStore` | Version snapshots for undo / restore |
| `ConciergeConversationalItineraryControl` | NL parse → validate → persist → confirm |
| `ConciergeItinerarySync.applyAfterChat` | Routes edit intents before patch/rebuild |
| `ItineraryPickContext.customerForcedIds` | Diversity / tripUsed bypass for forced IDs |
| Concierge screen + local responder | Sync triggers + conversational confirmation (voice + text) |

## Edit kinds

Undo · remove · replace · restore · move · relax day · different meal · Option A/B switch.

## Verification

Unit: `test/concierge_conversational_itinerary_control_test.dart`

- Edit intent detection
- `customerForcedIds` override of tripUsed dining block
- Remove seafood / restore previously recommended experience
- Replace + undo restores prior version across ActiveTripPlan + DayFlow
- Relax Thursday without touching other days
- Move activity to Friday
- Recommendation memory natural reference

Physical device voice FA still pending founder devices (same outstanding entry as continuous conversational concierge).

## Boundaries

No new itinerary system · no extra spend · Codemagic remains ship path · no store submit without founder OK.
