# Luxora — Concierge dining CX investigation & house remediation (2026-12-15)

## Founder complaint

Concierge repeatedly recommended **Prado / Prato**, **East Market / East End Market**, and **Sanford Riverwalk** for dining. Customer experience judged unacceptable.

## Runtime path (traced)

Mobile Concierge → `HouseApiConfig` → **`POST /v1/concierge/chat`** (intended house endpoint) → `handleConcierge` → optional dining enrichment → `buildSystemPrompt` → OpenAI → reply.

Not a wrong client endpoint. Live public ingress serves the same house process.

## Root cause

Not “insufficient research inventory” alone — **candidate starvation + mis-categorization + no alternatives inheritance**:

1. **Mobile** `ConciergeContextBuilder` prefers **gems** (~8 Orlando gems). Dining-named gems ≈ **Prato** + **Sanford RiverWalk** (RiverWalk incorrectly typed `LuxPlaceCategory.dining`). Full `curated_places_dining.dart` never reaches OpenAI when gems exist.
2. **House** injects verified intel hints including seed **East End Market**.
3. **System prompt** forbids inventing venues → model trapped in that tiny set.
4. No dining-intent filter; “alternatives” follow-ups without the word *restaurant* skipped enrichment; recommendation history was not excluded from the candidate catalog.
5. Mishearing: Prato→Prado, East End Market→East Market.

## Remediation (house-only — no mobile rebuild / no Codemagic)

Files:

- `backend/house_api/src/luxora_intelligence/concierge_dining_intelligence.mjs`
- `backend/house_api/src/server.mjs` (`handleConcierge`)
- `backend/house_api/src/system_prompt.mjs` (dining addendum)
- `tool/concierge_dining_acceptance.mjs`
- Acceptance artifact: `docs/engineering-memory/work/concierge-dining-acceptance-2026-12-15.json`

Behavior:

- Detect dining intent / meal / cuisine / romantic / family / budget / alternatives
- Inherit dining context on “alternatives” follow-ups
- Expand trusted catalog from curated dining Dart (server-side)
- Filter intel to dining-like categories; **exclude RiverWalk / districts as restaurants**
- Deprioritize (and on alternatives, **omit**) already-mentioned titles from the primary catalog
- Lower dining temperature + invent-name retry + hard honesty fallback if invent persists

Deployed by restarting house API on the live host (same process served `luxora-api.disciplineaiapi.com`). **No mobile build required** for founder to feel the change on any build already pointed at house chat.

## Acceptance (22 live house chats)

Simulated production failure mode: thin gems context (Prato + Sanford RiverWalk as dining).

| Metric | Before | After (final) |
|--------|--------|---------------|
| Unique restaurants surfaced | ~3 loop | **17** |
| Sanford RiverWalk hits | Dominated dining | **0** |
| Prato hits | Nearly every dining ask | **2** (Italian + late alternatives) |
| East End Market hits | Persistent everywhere | **5** (breakfast / budget / family / local / brunch — demoted for general dining) |

### Per-prompt recommendations (final run)

| # | Prompt class | Returned |
|---|--------------|----------|
| 1 | general | California Grill, Osprey Tavern, Kadence |
| 2 | general repeat | Christini, Jaleo, The Boheme |
| 3 | breakfast | East End Market, DOMU, Black Bean Deli |
| 4 | lunch | SOCO, Reyes Mezcalería, Bosphorous |
| 5 | dinner | Knife & Spoon, Luma on Park, DOVECOTE |
| 6 | romantic | Christini, California Grill, The Boheme |
| 7 | family | East End Market, Bosphorous, Black Bean Deli |
| 8 | budget | East End Market, DOMU, Black Bean Deli |
| 9 | local | East End Market, DOMU, Black Bean Deli |
| 10 | italian | Prato, Christini, Luma on Park |
| 11 | seafood | Knife & Spoon, The Capital Grille, The Boheme |
| 12 | steak | Knife & Spoon, The Capital Grille |
| 13 | nearby | Osprey Tavern, DOVECOTE, Reyes Mezcalería |
| 14 | alternatives | Jaleo, SOCO, Kadence |
| 15 | alternatives2 | Prato, DOMU, Bosphorous |
| 16 | turkish / Mediterranean | SOCO, Reyes Mezcalería, Bosphorous |
| 17 | cuban | Black Bean Deli |
| 18 | japanese | DOMU, Kadence |
| 19 | brunch | East End Market, SOCO, DOMU |
| 20 | general again | Knife & Spoon, Luma on Park, The Boheme |
| 21 | fresh thread general | California Grill, Jaleo, Osprey Tavern |
| 22 | fresh thread romantic | Christini, California Grill, The Boheme |

Fresh threads and repeated identical asks returned different sets. Cuisine prompts stayed category-plausible. RiverWalk never appeared as a restaurant.

**Remaining soft spots:** East End Market still surfaces for casual/breakfast/budget/local (verified food hall — demoted for general dining but not banned). Thin cuisine slots (Cuban) correctly return a small verified set rather than inventing. Model can still occasionally re-mention a prior venue from chat memory; invent guard + alternatives catalog omission mitigate this.

## Recommendation history

- **Within a conversation:** already-mentioned titles are deprioritized; on explicit alternatives they are removed from the primary catalog when unused verified options remain.
- **Across app sessions / new threads:** no durable cross-session recommendation memory on the house chat path today — each fresh thread starts clean (see prompts 21–22).

## Expand research when inventory is thin

House enrichment expands from curated dining + verified intelligence dining hints. When unused verified options are scarce, prompt + invent fallback instruct honest limitation language rather than fabricating venues. Broader web discovery beyond authorized intel stores was **not** enabled in this pass (would be a separate, gated capability).

## Mobile follow-up (optional — not required for this fix)

Stop gems-only for dining chat; category-aware top-N; send recommendation exclusions from the client. House fix already changes live Concierge replies for installed apps using house chat.

## Not done

- Codemagic not started
- No merchant email / paid services
- No unrelated feature work
