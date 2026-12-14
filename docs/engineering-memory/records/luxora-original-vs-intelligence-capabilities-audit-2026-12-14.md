# Original Luxora vs Luxora Intelligence — Capabilities Audit

**Date:** 2026-12-14  
**Authority:** Founder request — evidence-based comparison  
**Method:** Source code, Git history, workers, catalogs, tool outputs, house store — not docs alone.

## Verdict (one line)

Original Luxora was a **curated + OSM + OpenAI-over-catalog** concierge. It did **not** operate continuous autonomous destination research. Luxora Intelligence (house `:8091`, 2026-12-14) is the **first** scheduled internet research + permanent knowledge store — still **prototype / no production cutover**.

## Capability matrix

| Capability | Original Luxora | Status label | New Luxora Intelligence |
|---|---|---|---|
| Autonomous internet research | No continuous worker. Optional Wikipedia in offline CLI only | **Never continuous** | Scheduled allowlisted fetches (`research_worker.mjs`) |
| Scheduled destination research workers | Only `ticket_price_worker.mjs` (deals, not places) | **Different domain** | `createLuxoraIntelligenceWorker` on house API |
| Independent discovery of new locations | OSM one-shot import + hand catalogs; not ongoing discovery | **Partial / manual refresh** | HTML candidates + investigation seeds + trail; chrome-filtered |
| Restaurant / attraction research | Curated Dart + OSM amenity dump | **Manually maintained + batch OSM** | Ongoing allowlisted tourism/local sources |
| Local favorites / hidden gems | Hand-authored `gem_discoveries.dart` (+ per-city gem files) | **Manually curated** | Targets underrepresented places; not yet customer-facing cutover |
| Public sentiment / review analysis | Not implemented as a system | **Never** | Layered operational vs reputation; sentiment mostly **hypothesis** today |
| Permanent destination knowledge store | App assets + Dart constants (+ optional Supabase `places`) | **Static ship-time** | `.local-luxora-server/intelligence/` per-city JSON |
| Automatic metadata updates | Google Places **enrichment** of known IDs (photos/web); OSM re-run is manual | **Partial enrichment only** | Corroboration refreshes hours/fees snippets when sources respond |
| Research across supported cities | City packs curated per city; OSM tool Orlando bbox | **Manual per pack** | Fair-scheduled across 9 UI destinations |
| Discoveries → customer itineraries | Itinerary picks from `PlacesRepository` pool (curated+OSM) | **Catalog-only integration** | Prototype Option A/B on `/v1/intelligence/*` — **not** DayFlow cutover |
| Continuous improvement without founder | Preference personalization yes; catalog growth no | **No for knowledge growth** | Worker scheduled; still needs founder for cutover/spend |

## Original information sources (evidence)

| Source | Mechanism | Retained? | Evidence |
|---|---|---|---|
| Static curated catalogs | `lib/data/curated_places_*.dart`, city `*_curated_places.dart` | Yes — in app binary | Git; `PlacesRepository._loadLocal` |
| Hand-curated hidden gems | `lib/data/gem_discoveries.dart` (+ city gem files) | Yes | File header: “Curated secret discoveries” |
| OpenStreetMap | `tool/import_osm_places.dart` → Overpass → `assets/places/osm_places.json` (~2480 venues, Orlando bbox) | Yes — baked asset | Tool comment: “no runtime network”; last asset write ~2026-05-30; commit 2026-05-28 |
| Google Places API | Enrichment of **existing** LuxPlace rows (photo/website/maps) | Device prefs cache | `google_places_enrichment_service.dart` |
| OpenAI | Concierge chat/TTS; **must recommend from curated list** | Chat ephemeral; itinerary built in-app from suggestions + rules | `system_prompt.mjs` lines 7–12, 58–63 |
| Offline moments “research” CLI | Scans **existing** curated seeds; optional Wikipedia opensearch; writes draft JSON/Dart for **editorial review** | Drafts under `tool/generated/`; production only after human merge | `tool/research_city_experience_moments.dart` header |
| House/Supabase places overlay | Optional `GET /v1/places` or Supabase `places` table | If populated remotely | `places_remote_repository.dart` |
| Scheduled internet destination research | **Not found** | N/A | No pre-2026-12-14 destination research worker in tree; `luxora_intelligence/` **untracked / never committed** (`git ls-files` count 0) |

Customer-facing itineraries: `ItineraryPlacePicker` / `SmartItineraryRuleEngine` / `DayFlowPlanner` select from the **in-memory place pool** — diversity-aware scoring over catalogs, not live web discovery.

## Historical operational evidence

### What did run on a schedule
- **`ticket_price_worker.mjs`** — house scheduled deal probes (`scheduleTicketPriceWorker`). Logs under `logs/luxora_ticket_prices/`. Domain = ticket pricing, not destination discovery. Doc note: `autonomousOk:0` for some park sources.

### What did not run as continuous destination research
- No historical execution logs for a destination research worker prior to 2026-12-14.
- OSM import: **developer-invoked** CLI, not a daemon.
- Moments research: **developer-invoked** CLI (`dart run tool/research_city_experience_moments.dart`); outputs dated ~2026-06-02 under `tool/generated/experience_moments/`.
- `luxora_intelligence` lastCycle / store only exists after house activation this session.

### Did anything get disconnected or removed?
- No evidence of a removed continuous destination-research daemon in Git history.
- Product language (“hidden gems”, “live discovery”, “insider discoveries”) described **curated UX + preference filtering**, which can be mistaken for autonomous web research.
- Fictional venues were **replaced** with real curated venues (`ee1384c`) — editorial correction, not an abandoned crawler.

## Side-by-side comparison

| Dimension | Original | New Intelligence |
|---|---|---|
| Architecture | Flutter catalogs + rule itinerary + OpenAI over prompt context | House Node worker + JSON knowledge store + prototype itinerary/validator |
| Research autonomy | Human/editor + one-shot tools | Scheduled cycles; deficiency-driven questions |
| Source diversity | Curated + OSM (+ optional Google enrich) | Tourism, municipal, parks, local pubs, encyclopedia, community (allowlist) |
| Geographic coverage | Pack-authored; OSM Orlando-centric | Regional taxonomy per destination (depth still uneven) |
| Discovery | Finite catalogs | Open-ended candidates with lifecycle |
| Permanent knowledge | Ship-time assets | Growing `.local-luxora-server/intelligence/` |
| Sentiment | Marketing/copy in gems; no review pipeline | Explicit non-promo consensus rules; mostly unverified yet |
| Verification | Editorial + OSM tags | Multi-source operational corroboration |
| Freshness | Manual re-import / app release | Per-cycle fetch; field freshness policy defined |
| Itinerary integration | **Production** DayFlow / Agenda | **Prototype only** — cutover forbidden until founder OK |
| Personalization | Strong (onboarding, moods, gates) | Profile-aware Option A/B (prototype) |
| Independent validation | In-app rule engine / prompt guardrails | Separate `itinerary_validator.mjs` |
| Continuous learning | Preference memory; not place corpus growth | Intended never-complete research |
| Costs | OSM keyless; Google Places if keyed; OpenAI chat/TTS | House CPU + allowlisted HTTP; no new paid research APIs |

### What new can do that original could not
1. Continuously fetch allowlisted public sources without a release.
2. Persist researched candidates with lifecycle, provenance, geo class.
3. Distinguish operational corroboration from reputation hypotheses.
4. Surface founder dashboard lanes and fair comparative eval artifacts.
5. Propose new sources to a queue when policy blocks auto-use.

### What original still does that new does not (yet)
1. Ship discoveries into the **customer** Map / Agenda / DayFlow.
2. Provide thousands of OSM coordinates for search/save/route.
3. Run the production personalization + rule repair stack.

## Duplication / disconnected systems

| System | Role | Action |
|---|---|---|
| Curated Dart + city packs | Production place truth for concierge/itinerary | **Preserve** |
| `assets/places/osm_places.json` | Bulk real venues | **Preserve**; refresh via existing import tool when needed |
| `gem_discoveries*.dart` | Editorial insider cards | **Preserve**; Intelligence may later propose candidates for editorial promotion |
| `tool/research_city_experience_moments.dart` | Offline editorial assistant over **existing** seeds | **Preserve** — complementary, not a competing live worker |
| `ticket_price_worker.mjs` | Deal pricing | **Preserve** — different mandate |
| `luxora_intelligence/*` | New research + prototype itinerary | **Extend this**; do **not** create a third research stack |
| Risk | Intelligence store disconnected from `PlacesRepository` / DayFlow | Wire via verified → overlay/catalog promotion **only after founder cutover OK** |

**Do not rebuild** OSM import, curated catalogs, or ticket pricing inside Intelligence. Intelligence should **feed** them.

## Claims audit (designed vs implemented vs operational)

| Claim / impression | Assessment |
|---|---|
| “Luxora independently discovers places” (product copy) | **Designed intent / marketing**; implementation was curated + OSM + LLM over catalog |
| Moments “research” tooling | **Implemented** as offline CLI; **not** autonomous continuous ops |
| OSM “thousands of real venues” | **Operational** as baked asset; refresh is manual |
| Concierge “discovers” via chat | OpenAI constrained to curated list — **retrieval/selection**, not web research |
| Ticket “autonomous” pricing | Partial; doc shows many paths blocked / manual |
| Engineering memory “20–0 meaningfulImprovement” (2026-12-14 AM) | **Implemented eval was biased**; fair re-eval shows mostly ties — claim **overstated operational superiority** |
| Luxora Intelligence autonomous research | **Implemented + house-operational (prototype)** as of 2026-12-14; **not** production itinerary |

## Bottom line for the founder

Your recollection matches the **product intent**. The shipped original system fulfilled that intent primarily through **human curation, a one-shot OSM bake, and an LLM told to stay inside the catalog** — not through a always-on destination research brain. Luxora Intelligence is the first real attempt at that brain; it must **reuse** catalogs/OSM/itinerary rules and earn cutover with fair evidence, not replace them with a disconnected parallel app.
