# Luxora Concierge voice selection + OpenAI TTS continuity

**Date:** 2026-12-15  
**Scope:** Customer-selectable OpenAI voices; prerecorded previews; Jan 2027 Speech API shutdown audit.  
**Not done:** Codemagic, store submit, Realtime cutover, enabling premium TTS spend.

---

## Current production path (exact)

| Item | Value |
|------|--------|
| Client | `ConciergeOpenAiTtsClient` → `POST {HOUSE}/v1/concierge/tts` |
| House handler | `handleConciergeTts` in `backend/house_api/src/server.mjs` |
| OpenAI call | `openai.audio.speech.create` → **`POST /v1/audio/speech`** |
| Model (default) | **`tts-1`** via `OPENAI_TTS_MODEL` (optional override) |
| Default voice | **`nova`** via `OPENAI_TTS_VOICE` |
| Credentials | **`OPENAI_API_KEY` on house only** — never shipped in the app |
| Fallback | On-device `flutter_tts` if house/OpenAI fails |

Device STT remains `speech_to_text` (not OpenAI Whisper).

---

## Implementation results (this change)

1. **Selectable voices:** Nova (default), Marin, Coral, Cedar, Ash — with feminine/masculine labels.  
2. **Settings + Concierge:** Existing voice sheet (Settings + Concierge entry) now leads with “Natural AI voices”.  
3. **Persistence:** `luxora_concierge_openai_voice_v1` in SharedPreferences — does **not** clear chat or itinerary.  
4. **Languages:** Voice id is language-agnostic; OpenAI TTS already speaks the reply text in the active UI language. Locale personas remain for on-device TTS.  
5. **Prerecorded previews:** `assets/voice_previews/{nova,coral,ash,marin,cedar}.mp3` — preview taps use `AssetSource` (no Speech API call). Regenerator: `tool/generate_voice_previews.mjs`.  
6. **AI disclosure:** Localized string in the voice sheet.  
7. **Compatibility gating:**  
   - Coral + Ash work on current **`tts-1`**.  
   - Marin + Cedar need **`gpt-4o-mini-tts`** (or Realtime) — house returns `409 voice_requires_premium_tts` unless founder sets `OPENAI_TTS_ALLOW_PREMIUM_VOICES=1`.  
   - Capabilities: `GET /v1/concierge/tts/capabilities`.  
8. **Default preserved:** Nova + `tts-1` unchanged unless env overrides.

---

## OpenAI shutdown / migration audit

### Deprecation (OpenAI docs)

| Model | Status | Shutdown |
|-------|--------|----------|
| `tts-1` | Deprecated | **2027-01-06** |
| `tts-1-hd` | Deprecated | **2027-01-06** |
| `gpt-4o-mini-tts` (+ snapshots) | Deprecated | **2027-01-06** |
| Named replacement | **`gpt-realtime-2.1-mini`** via **Realtime API** | — |

**Critical:** `gpt-realtime-2.1-mini` is **not** a drop-in model for `/v1/audio/speech`. Migration is a **workflow change** (WebSocket/WebRTC Realtime session + `response.create` with empty input / speak instructions), not an env rename.

### Can house absorb this without a mobile update?

| Approach | App update needed? | Notes |
|----------|--------------------|-------|
| Keep `POST /v1/concierge/tts` returning `audio/mpeg` | **No**, if house synthesizes via Realtime server-side and still returns MP3/PCM the app already plays | Preferred — client already consumes opaque MP3 bytes |
| Move Realtime WebSocket into the app | **Yes** | Exposes more surface; not required if house proxies |
| Silent swap to Realtime now | **Forbidden without founder OK** | Cost + fidelity risk (Realtime may paraphrase unless tightly instructed) |

**Verdict:** Migration **can** be house-only (same mobile TTS client) **if** house implements a Realtime→MP3 bridge behind the existing endpoint. That work is **not** enabled in this change.

### Voice compatibility after migration

Realtime built-ins include: alloy, ash, ballad, coral, echo, sage, shimmer, verse, **marin**, **cedar**.  
Docs warn: **`nova` / `fable` / `onyx` are Speech-API-oriented** — plan remaps (e.g. keep Nova until cutover, then map default → Marin or Coral). Ash, Coral, Marin, Cedar align with Realtime.

### Latency / mobile

- Current: chunked house MP3 → `audioplayers` (works offline-fallback).  
- Realtime bridge: higher connection overhead per utterance unless house keeps a warm pool; mobile stays simple if house returns MP3.  
- Full duplex Realtime in-app would need WebRTC/WebSocket, mic routing changes — larger mobile change.

### Estimated operating cost (list prices, Dec 2026 — confirm on OpenAI dashboard)

Assumptions: ~750 characters ≈ 1 minute spoken; ~150–400 char Concierge replies.

| Path | Metering | Rough order of magnitude |
|------|----------|---------------------------|
| **Current `tts-1`** | **$15 / 1M characters** | ~**$0.011 / spoken minute** (~$0.002–0.006 per short reply) |
| `tts-1-hd` | $30 / 1M chars | ~2× `tts-1` |
| `gpt-4o-mini-tts` (Marin/Cedar today) | $0.60 / 1M text tokens + **$12 / 1M audio tokens** | Usually **higher** than `tts-1` for speech; enable only with `OPENAI_TTS_ALLOW_PREMIUM_VOICES` |
| **`gpt-realtime-2.1-mini`** | Audio out **$20 / 1M tokens** + text $0.60 / $2.40 | Typically **materially higher** than `tts-1` character pricing for read-aloud TTS; Exact $/minute depends on audio tokens/sec (not published as a single figure) |

**Do not enable premium voices or Realtime cutover without founder approval** — both increase OpEx vs current `tts-1`+Nova.

---

## Release blockers / founder actions

| Priority | Item |
|----------|------|
| P1 (product) | Device QA of voice picker + bundled previews |
| P1 (continuity) | Plan house Realtime→MP3 bridge **before 2027-01-06**; schedule founder cost review |
| P2 | Remap default `nova` before Speech API shutdown |
| Optional | `OPENAI_TTS_ALLOW_PREMIUM_VOICES=1` only if Marin/Cedar live spend is approved |
| None for closed test | Voice selection is additive; wallet/Codemagic/store not required for this feature |

---

## Files touched (high level)

- `lib/models/concierge/openai_concierge_voice.dart`
- `lib/services/concierge_voice_settings_store.dart` / `concierge_voice_service.dart` / `concierge_openai_tts_client.dart`
- `lib/widgets/concierge/concierge_voice_settings_sheet.dart`
- `backend/house_api/src/server.mjs` (voices, premium gate, capabilities)
- `assets/voice_previews/*.mp3`, `tool/generate_voice_previews.mjs`
- l10n keys for disclosure + voice names
