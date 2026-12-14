# Remaining Supabase dependencies (Luxora house migration)

**Policy:** Do **not** disable or delete Supabase project, Edge functions, or keep-alive until each row below has a verified house replacement. Concierge Edge may stay deployed as fallback.

**As of 2026-12-14**

| Dependency | Used by | House status | Safe to retire? | What migration requires |
|---|---|---|---|---|
| Auth (email OTP / GoTrue) | `cloud_trips_auth_service.dart` | None | **No** | House auth (OTP or OAuth) + session tokens + phone secure storage; migrate `auth.users` or re-link accounts without data loss |
| `user_saved_trips` table + RLS | `cloud_trips_sync_service.dart` | None | **No** | House Postgres (or Discipline `:5433` schema) + authenticated CRUD + export/import of existing rows; dual-write window recommended |
| `places` table + RLS (overlay) | `places_remote_repository.dart` (fallback) | House `GET /v1/places` + local city packs | **Not yet** | Confirm production apps never rely on Supabase overlay; seed house `places-seed.json` if remote overlays matter; then stop Edge/table reads |
| Edge `bright-processor` / `concierge-chat` | `concierge_ai_service.dart` fallback | House Concierge **OPERATIONAL** public | **Not yet** | Ship mobile/desktop builds with `LUXORA_HOUSE_API_BASE` + token; verify Concierge off-LAN; keep Edge until store builds proven |
| GitHub `keep-supabase-alive.yml` | Free-tier pause prevention | N/A | Keep while any Supabase dep remains | Remove only after Auth + trips + places fallbacks are gone |
| Codemagic `SUPABASE_*` dart-defines | Store / TestFlight builds | Parallel to house defines | Keep | Add `LUXORA_HOUSE_API_*` for Concierge; retain Supabase defines for cloud trips |

## Already on house (do not roll back without founder OK)

- Concierge OpenAI proxy → `:8091` / `luxora-api.disciplineaiapi.com`
- Places overlay endpoint → house (may be empty; local packs are primary)
- Recovery → START ALL, logon script, `LuxoraHouseApiWatchdog`

## Customer functionality matrix

| Feature | Primary path today | Offline / local |
|---|---|---|
| Map / itinerary / city packs | On-device | Yes |
| Concierge chat | House API (when `LUXORA_HOUSE_API_BASE` set); else Supabase Edge | Needs network |
| Places remote overlay | House first, then Supabase | Local catalog always |
| Cloud trip backup / sign-in | **Supabase only** | Local saved trips without sync |
| IAP / city pack entitlement | Store / local | Yes |

## Recommended cutover order (no data loss)

1. **Done:** House Concierge + public tunnel + token + START ALL / watchdog.
2. **Next:** Bake public `LUXORA_HOUSE_API_BASE` + token into mobile builds; founder off-LAN Concierge verify on cellular.
3. Keep Supabase Auth + `user_saved_trips` until a house sync design is approved (schema + auth + dual-write).
4. Only then: stop Edge Concierge; later pause keep-alive; last delete tables after export verified.

## Explicit non-goals (this phase)

- No new paid Supabase / Cloudflare / Vercel SKUs
- No GCP billing
- No disabling Supabase “to finish” migration early
