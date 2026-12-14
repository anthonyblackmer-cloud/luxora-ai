# Luxora house API (Supabase cutover)

**Status (2026-12-14):** Concierge + places overlay are **OPERATIONAL** on Rig One house `:8091` with a **worldwide public hostname** on the existing Cloudflare tunnel (no new paid service).

| Surface | Status | Evidence |
|---|---|---|
| Local `:8091` | OPERATIONAL | `GET http://127.0.0.1:8091/health` → `ok` |
| Public API | OPERATIONAL | `https://luxora-api.disciplineaiapi.com/health` → `ok` (off-LAN verified) |
| Branded `api.luxoratravelapp.com` | BLOCKED (DNS) | Vercel DNS CNAME → tunnel exists; many resolvers still hit Vercel A / edge 404–500. Keep ingress ready; do not cut customers to it until health is green worldwide. |
| Concierge | OPERATIONAL | `POST /v1/concierge/chat` with Bearer token → `source:house` |
| Places overlay | OPERATIONAL | `GET /v1/places` (token); empty seed OK — app local city packs remain primary |
| START ALL / Control Desk | CONFIGURED | `start_everything.ps1` + slot `luxora_house` |
| Logon + watchdog | CONFIGURED | `DisciplinePhoneApi` logon starts `:8091`; `LuxoraHouseApiWatchdog` every 5 min |
| Cloud trip auth/sync | Still Supabase | **Do not disable** until house auth/trips verified — see `docs/SUPABASE_REMAINING.md` |

## What runs where

| Piece | House | Notes |
|---|---|---|
| Concierge OpenAI proxy | `:8091` `POST /v1/concierge/chat` | Same prompt contract as old Edge function |
| Concierge OpenAI TTS | `:8091` `POST /v1/concierge/tts` | Neural speech (default `tts-1` for latency; optional `tts-1-hd`); returns `audio/mpeg` |
| Places overlay | `:8091` `GET /v1/places` | Optional seed file; app already has local city packs |
| Health | `:8091` `GET /health` | Public; no token |
| Public hostname (live) | `https://luxora-api.disciplineaiapi.com` | Same `discipline-phone-api` Cloudflare tunnel → `:8091` |
| Branded hostname (prep) | `https://api.luxoratravelapp.com` | Tunnel ingress + Vercel CNAME present; wait for clean worldwide DNS before mobile default |
| Discipline phone API | `:8080` | Separate — do not share ports or routes |
| Cloud trip auth/sync | Still Supabase | Auth OTP + `user_saved_trips` RLS |

## Security (standing)

- Bind `127.0.0.1` only; Cloudflare tunnel is the public ingress.
- `LUXORA_REQUIRE_TOKEN=true` on public path — Bearer / `apikey` required for Concierge + places.
- In-memory rate limit (60 req/min/IP).
- No new paid Cloudflare / Vercel / Supabase tier for this cutover.
- Do **not** disable Supabase until replacements for auth + trip sync are verified.

## Start (Rig One)

```bat
scripts\start_luxora_house_api.cmd
```

Or from Discipline repo (titled console / Control Desk):

```powershell
.\scripts\start_luxora_house_api_visible.ps1
.\scripts\start_everything.ps1   # includes Luxora after Discipline house
.\scripts\luxora_house_watchdog.ps1
```

Secrets (gitignored): `.local-luxora-server/runtime-env.json`

- `OPENAI_API_KEY` — required for Concierge
- `OPENAI_MODEL` — default `gpt-4o-mini`
- `LUXORA_HOUSE_API_TOKEN` — required when `LUXORA_REQUIRE_TOKEN=true`
- `LUXORA_PUBLIC_HOSTNAME` — advertised in `/health` (currently `https://luxora-api.disciplineaiapi.com`)
- `PORT` — default `8091`

Optional places overlay: `.local-luxora-server/places-seed.json`.

## Flutter

Local (LAN / Rig One):

```json
"LUXORA_HOUSE_API_BASE": "http://127.0.0.1:8091",
"LUXORA_HOUSE_API_TOKEN": "<same as runtime-env>"
```

Customer / off-LAN (Codemagic dart-defines — set when shipping house Concierge):

```text
LUXORA_HOUSE_API_BASE=https://luxora-api.disciplineaiapi.com
LUXORA_HOUSE_API_TOKEN=<same shared secret>
```

Keep `SUPABASE_URL` + `SUPABASE_ANON_KEY` for cloud trip backup until house auth exists.

When house base is set, Concierge/places use house first; Supabase Edge is fallback only if house is unset.

## Cloudflare tunnel

File: `C:\Users\Tony\.cloudflared\config.yml` (ingress excerpt):

- `disciplineaiapi.com` → `http://127.0.0.1:8080`
- `api.luxoratravelapp.com` → `http://127.0.0.1:8091`
- `luxora-api.disciplineaiapi.com` → `http://127.0.0.1:8091`

DNS: `luxora-api` CNAME created via `cloudflared tunnel route dns` on the Discipline zone. Branded `api` CNAME on Vercel DNS points at the same tunnel UUID (propagation / Vercel edge conflict still blocks clean branded health).

## Verify

```bash
curl https://luxora-api.disciplineaiapi.com/health
curl -H "Authorization: Bearer $TOKEN" https://luxora-api.disciplineaiapi.com/v1/places
curl -X POST https://luxora-api.disciplineaiapi.com/v1/concierge/chat \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "{\"messages\":[{\"role\":\"user\",\"content\":\"Say hello in one short sentence.\"}],\"context\":{\"cityId\":\"orlando\",\"cityName\":\"Orlando\",\"region\":\"FL\",\"locale\":\"en\"}}"
```

Expect `{"ok":true,...}`, places JSON, and a Concierge `reply` with `"source":"house"`.

## Ticket price intelligence (2026-12-14)

| Piece | Path |
|---|---|
| Public feed | `GET /v1/ticket-deals/deals_{orlando\|miami}.json` |
| Status | `GET /v1/ticket-deals/status` |
| Worker | Scheduled inside house process (24h) + `scripts/run_luxora_ticket_price_worker.ps1` |
| Store | `.local-luxora-server/ticket-deals/` (+ `history/`) |
| Flutter CDN define | `TICKET_DEALS_CDN_BASE=https://luxora-api.disciplineaiapi.com/v1/ticket-deals` (Codemagic defaults from house base) |

See `docs/TICKET_PRICE_INTELLIGENCE_2026-12-13.md`.

