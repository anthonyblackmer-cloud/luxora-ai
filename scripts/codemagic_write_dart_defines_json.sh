#!/usr/bin/env bash
# Codemagic: write build/dart_defines.json for `flutter build ipa --dart-define-from-file=...`
# Always emits string values (never bare --dart-define=KEY with no value).
#
# Required in group `appstore_credentials` (or workflow env):
#   UNSPLASH_ACCESS_KEY
#   LUXORA_HOUSE_API_BASE — public house Concierge (https://luxora-api.disciplineaiapi.com)
#   LUXORA_HOUSE_API_TOKEN — must match Rig One .local-luxora-server/runtime-env.json
# Optional (legacy / cloud-trip backup — leave empty if unused):
#   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_CONCIERGE_FUNCTION
#   MAPBOX_ACCESS_TOKEN — required (pk.…); empty token ships broken Mapbox skins
#   GOOGLE_PLACES_API_KEY — optional
#   ALLOW_MISSING_LUXORA_KEYS=1 — write empty strings instead of failing

set -euo pipefail

ROOT="${CM_BUILD_DIR:-$PWD}"
export ROOT
mkdir -p "$ROOT/build"

python3 << 'PY'
import json, os, sys

root = os.environ.get("ROOT") or os.getcwd()
unsplash = (os.environ.get("UNSPLASH_ACCESS_KEY") or "").strip()
supabase_url = (os.environ.get("SUPABASE_URL") or "").strip()
supabase_anon = (os.environ.get("SUPABASE_ANON_KEY") or "").strip()
mapbox = (os.environ.get("MAPBOX_ACCESS_TOKEN") or "").strip()
google_places = (os.environ.get("GOOGLE_PLACES_API_KEY") or "").strip()
concierge_fn = (
    os.environ.get("SUPABASE_CONCIERGE_FUNCTION") or "bright-processor"
).strip()
house_base = (os.environ.get("LUXORA_HOUSE_API_BASE") or "").strip()
house_token = (os.environ.get("LUXORA_HOUSE_API_TOKEN") or "").strip()
ticket_cdn = (os.environ.get("TICKET_DEALS_CDN_BASE") or "").strip()
# Customer / closed-test builds ALWAYS consume production destination manifests.
# Preview catalog (acceptance cities) requires an explicit founder override:
#   LUXORA_DESTINATION_CHANNEL=preview
# Never default Codemagic to preview — unpublished destinations must not leak.
dest_channel = (os.environ.get("LUXORA_DESTINATION_CHANNEL") or "production").strip().lower()
if dest_channel not in ("production", "preview"):
    dest_channel = "production"
allow = (os.environ.get("ALLOW_MISSING_LUXORA_KEYS") or "").strip().lower() in (
    "1",
    "true",
    "yes",
)

# Default public house hostname when token is set but base was omitted.
if house_token and not house_base:
    house_base = "https://luxora-api.disciplineaiapi.com"
# Ticket deals feed on the same house API (public JSON).
if not ticket_cdn and house_base:
    ticket_cdn = house_base.rstrip("/") + "/v1/ticket-deals"

out = os.path.join(root, "build", "dart_defines.json")
payload = {
    "UNSPLASH_ACCESS_KEY": unsplash,
    "SUPABASE_URL": supabase_url,
    "SUPABASE_ANON_KEY": supabase_anon,
    "SUPABASE_CONCIERGE_FUNCTION": concierge_fn,
    "MAPBOX_ACCESS_TOKEN": mapbox,
    "GOOGLE_PLACES_API_KEY": google_places,
    "LUXORA_HOUSE_API_BASE": house_base,
    "LUXORA_HOUSE_API_TOKEN": house_token,
    "TICKET_DEALS_CDN_BASE": ticket_cdn,
    "LUXORA_DESTINATION_CHANNEL": dest_channel,
}
with open(out, "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False)

print("=== Luxora dart-define file (lengths only) ===")
for k, v in payload.items():
    print(f"{k} length:", len(v))
print("wrote:", out)

# House Concierge is primary. Supabase is optional (cloud trip backup only).
missing = [
    k
    for k in (
        "UNSPLASH_ACCESS_KEY",
        "LUXORA_HOUSE_API_BASE",
        "LUXORA_HOUSE_API_TOKEN",
        "MAPBOX_ACCESS_TOKEN",
    )
    if not payload[k]
]
if missing and not allow:
    print(
        f"\nMissing required env: {', '.join(missing)}.\n"
        "Codemagic → Environment variables → group `appstore_credentials`.\n"
        "Set LUXORA_HOUSE_API_BASE=https://luxora-api.disciplineaiapi.com and matching TOKEN.\n"
        "Set MAPBOX_ACCESS_TOKEN to a public pk.… token (URL restrictions: allow all / blank for mobile).\n"
        "SUPABASE_* is optional when Concierge runs on the house API.\n"
        "Do NOT add bare `--dart-define=MAPBOX_ACCESS_TOKEN` in the UI — use this script + yaml.\n"
        "Temporary bypass: ALLOW_MISSING_LUXORA_KEYS=1",
        file=sys.stderr,
    )
    sys.exit(1)
if allow and missing:
    print("ALLOW_MISSING_LUXORA_KEYS set — continuing with empty defines.", file=sys.stderr)
PY
