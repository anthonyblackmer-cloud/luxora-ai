# Luxora Controlled Operational Activation — 2026-12-14

**Limitation disclosure (first):** House API restarted and Intelligence cycles ran across all nine UI-supported destinations. Places overlay, backup/rollback, Option A/B itineraries, fair eval, and TTS ack path were exercised with operational evidence. **Not completed:** voice acknowledgment test on an actual iOS/Android device (none connected — only Windows/Chrome/Edge). **Not claimed:** production DayFlow/Agenda cutover (founder-gated), customer-facing superiority, or community-consensus sentiment verification for discoveries. Destin & NYC allowlisted fetches returned empty/failed this run; Places overlay currently has geo-anchored Orlando intel rows only.

## 1. House API restart

| Check | Evidence |
|---|---|
| Listen | `http://127.0.0.1:8091` — `openai=true`, `tokenRequired=true` |
| Enrollment | `uiSupported=9`, `pendingMap=2`, primary=orlando, worker=scheduled |
| Health | `luxoraIntelligence.workerRunning=true` after restart |
| Discipline/Sentinel | No changes; port 8091 only |

## 2. Research across nine destinations

Forced `POST /v1/intelligence/run-once` for each eligible city. All nine returned `ok=true`.

| City | lastResearch | itinerary_ready | notes |
|---|---|---:|---|
| orlando | 2026-12-14T17:23:57Z | 10 | Primary; sentiment probe hits |
| miami | 2026-12-14T17:23:53Z | 0 | 24 awaiting corroboration |
| florida-keys | 2026-12-14T17:21:27Z | 2 | |
| tampa-bay | 2026-12-14T17:21:28Z | 0 | 15 awaiting |
| st-augustine | 2026-12-14T17:23:55Z | 1 | chrome noise still filtered |
| naples | 2026-12-14T17:21:33Z | 0 | 16 awaiting |
| destin-30a | 2026-12-14T17:21:34Z | 0 | allowlisted fetch failed/empty |
| vegas | 2026-12-14T17:21:35Z | 0 | 15 awaiting |
| nyc | 2026-12-14T17:21:36Z | 0 | allowlisted fetch failed/empty |

Worker remains on 45-minute fair schedule (Orlando weighted, not exclusive).

## 3. Places overlay without mobile rebuild

| Check | Result |
|---|---|
| `GET /v1/intelligence/places-overlay` | placeCount **5**, all `intel-*` |
| `GET /v1/places` (auth) | `source=intelligence_overlay`, same 5 rows |
| Policy | `overwriteTrustedCatalog=false`, offlineFallback=`local_curated_plus_osm` |
| Flutter merge | `PlacesRepository` `overwrite: false` (code path unchanged) |
| Auto refresh | Each research cycle calls `persistPlacesOverlay()` |

Compatible clients already pointed at the house API receive overlay updates without a new app binary. **Requires** network reachability to house/tunnel + auth.

## 4. Persistence / backup / dedupe / offline

| Check | Result |
|---|---|
| Backup | `POST /v1/intelligence/backup` → snapshot under `.local-luxora-server/intelligence/backups/…` |
| Rollback | Corrupt latest → `rollback` restored previous (placeCount 5) → refresh regenerated |
| Dedupe | Overlay external_id unique (0 dupes); seed wins on clash |
| Offline | Documented: app keeps local curated + OSM when overlay empty/unreachable |

## 5. Voice acknowledgments

| Check | Result |
|---|---|
| Flutter unit tests | **10/10 passed** (ack phrases, cache warm, speech chunking) |
| House TTS | phrase “On it — researching that for you now.” → **200**, audio/mpeg, **33408 bytes**, **~1958 ms**, voice=nova, model=tts-1 |
| Mobile device | **NOT tested** — no iOS/Android connected |
| Continuation contract | Code: research runs concurrent with `speakResearchAcknowledgment`; answer TTS when reply ready — device timing unverified |

## 6–7. Option A / B + discovery incorporation

Artifact: `docs/engineering-memory/work/luxora_option_ab_founder_review_2026-12-14.json`

- Profile: couples / preferLocal / foodie / nature / photography; avoid parks; 3 days
- `productionCutover: false`
- `optionBUsesDiscoveries: true`
- Discovery IDs used in itinerary: Mead Botanical Garden, Kraft Azalea Garden, East End Market, DeLeon Springs State Park, Mennello Museum
- Both options include independently researched outside-catalog places as scheduled stops — not database-only

## 8. Sentiment / expertise strengthening (continued)

- Added `probeSentimentMentions` (allowlisted local pubs / community; **mention_only**, not consensus)
- Orlando probe: 2 sources, 2 mention hits (DeLeon Springs, Lake Eola)
- Tightened `assessCorroborationLayers` so single mention ≠ `sentimentVerified`
- Expanded local-publication allowlist for St. Augustine, Naples, Destin/30A, Vegas, NYC
- Honest scan: community-consensus sentiment still largely **unverified** across destinations

## 9. Fair comparative evaluations

`luxora_intelligence_comparative_eval_v2_fair` — 20 scenarios:

| Metric | Value |
|---|---:|
| intelligenceWins | 1 |
| baselineWins | 2 |
| ties | 17 |
| meaningfulImprovement | **false** |
| holdout (5) | intel 2 / baseline 0 / ties 3 |
| productionCutover | false |

Prior 20–0 bias remains documented; this run does **not** claim superiority.

## Remaining limitations

1. No physical mobile voice ack→answer timing evidence  
2. DayFlow / Agenda production cutover still founder-gated  
3. Places overlay geo anchors Orlando-centric (5 intel places); other cities lack verified coords → held out of overlay  
4. Destin & NYC discovery fetches empty/failed this activation  
5. Many non-Orlando candidates still awaiting corroboration  
6. Sentiment mentions ≠ verified community consensus  
7. St. Augustine still admits weak chrome-like titles into ready lane occasionally (e.g. “Family Fun”) — quality filter needs more work  
8. Fair eval does not show meaningful overall improvement yet  

## Boundaries

No additional spending · no duplicate infrastructure · no Discipline/Sentinel interference · no DayFlow cutover.
