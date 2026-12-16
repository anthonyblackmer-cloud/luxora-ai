# Luxora — Concierge dining CX investigation & house remediation (2026-12-15)

## Founder complaint

Concierge repeatedly recommended **Prado / Prato**, **East Market / East End Market**, and **Sanford Riverwalk** for dining.

## Root cause (runtime-traced)

Not “insufficient research inventory” alone — **candidate starvation + mis-categorization**:

1. **Mobile** `ConciergeContextBuilder` prefers **gems** (~8 Orlando gems). Dining-named gems ≈ **Prato** + **Sanford RiverWalk** (incorrectly typed `LuxPlaceCategory.dining`). Full `curated_places_dining.dart` never reaches OpenAI when gems exist.
2. **House** injects verified intel hints including seed **East End Market**.
3. **System prompt** forbids inventing venues → model is trapped in that tiny set.
4. **No dining-intent filter**, no chat-level “something else” exclusion, recommendation fatigue not wired into house chat.
5. Live path **is** intended house endpoint: `POST /v1/concierge/chat` via `HouseApiConfig`.

Mishearing: Prato→Prado, East End Market→East Market.

## Remediation (house-only — no mobile rebuild / no Codemagic)

`backend/house_api/src/luxora_intelligence/concierge_dining_intelligence.mjs` + `handleConcierge` enrichment:

- Detect dining intent / meal / cuisine / romantic / family / budget / alternatives
- Expand trusted catalog from curated dining Dart (server-side parse)
- Filter intel to dining-like categories; **exclude RiverWalk / districts as restaurants**
- Deprioritize titles already in the conversation
- Dining-specific system-prompt addendum; never invent when unused verified set is thin

Deployed by restarting house API on the live host (same process served `luxora-api.disciplineaiapi.com`).

## Acceptance (22 live house chats, thin gems context simulated)

Artifact: `docs/engineering-memory/work/concierge-dining-acceptance-2026-12-15.json`

| Metric | Before (failure mode) | After (round 1) |
|--------|------------------------|-----------------|
| Unique restaurants surfaced | ~3 (Prato / East End / RiverWalk loop) | **17** |
| Sanford RiverWalk hits | Dominated dining | **0** |
| Prato hits | Nearly every dining ask | **2** (Italian/local) |
| East End Market hits | Persistent | 5 (breakfast/budget/family — demoted further in round 2) |

Alternatives / fresh threads returned different sets (e.g. DOVECOTE / Boheme / Kadence after Christini / California Grill / Osprey).

**Caveat:** One late-thread “alternatives” reply briefly invented off-list names when the conversation had exhausted unused titles — mitigated with stronger “never invent / say thin honestly” guidance + always retaining a broad verified pool in context. Re-test after that patch.

## Mobile follow-up (not required for this fix)

Long-term: stop gems-only for dining chat; category-aware top-N; send recommendation exclusions. Optional — house fix already changes live Concierge replies.

## Not done

- Codemagic not started
- No merchant email / paid services
- Feature freeze otherwise held for this investigation
