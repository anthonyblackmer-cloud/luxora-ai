# Luxora open geographic discovery + knowledge growth (2026-12-14)

## Mandate
Preserve Destination Intelligence architecture. Research must not be limited to predetermined cities/neighborhoods/candidates/questions. Discover surrounds independently; recognize unknowns; set priorities; investigate; verify; incorporate into concierge. Report seeded vs discovered, unknown geo, self-questions, resolved/new deficiencies, concierge improvements; growth daily/weekly/monthly/lifetime. Never permanently complete a destination. No new spend/builds.

## Changes (existing stack)
- `geographic_taxonomy.mjs` — bootstrap checklists only; emergent area discovery; open surrounding + emerging-interest priorities; `neverComplete`
- `research_questions.mjs` — self_generated vs seed_template; raised geo question intake; load learned regions
- `corroboration.mjs` / `discovery_trail.mjs` — `discoveryOrigin` tags (`html_allowlist_discovery`, `discovery_trail`)
- `research_worker.mjs` — deeper non-Orlando fetch; learn regions; growth snapshots; deficiency resolve/new tracking; overlay reach in cycle meta
- `knowledge_store.mjs` — origin classification, learned regions, growth snapshots, concierge reach ledger
- `intelligence_center.mjs` + HTML — Knowledge growth tab/report + periods
- `server.mjs` — `/v1/intelligence/center/growth`; meter chat hints + places overlay serves

## Concierge reach path (unchanged architecture)
Verified experiences → places overlay (`intel-*`) → `/v1/places` → Flutter merge; parallel chat hints via `buildVerifiedKnowledgeHints`.

## Restrictions preserved
Allowlisted sources only · no paid research APIs · no PII in experiential · volume ≠ success · no Codemagic.
