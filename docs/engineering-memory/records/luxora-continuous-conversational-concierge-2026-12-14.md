# Luxora Continuous Conversational Concierge — 2026-12-14

**Authorization add-on** to Final Integration / Release Readiness.  
**No separate concierge system. No new paid services.**

## Objective

Behave like an attentive human travel concierge: acknowledge immediately, research concurrently, ask at most one relevant clarifying question when needed, merge mid-turn preferences into the active plan, and deliver the completed recommendation without dead silence or fabricated progress.

## Implemented

| Capability | Mechanism |
|---|---|
| Immediate ack + parallel research | Existing `speakResearchAcknowledgment` concurrent with house chat |
| Concurrent clarification | Mid-research short answers **do not cancel** the in-flight chat |
| Preference merge | `ConciergeConversationalResearchSession.preferenceNotes` → enriched itinerary sync + spoken wrap |
| Intelligent follow-up | Cached phrase bank (`pace` / `companions` / `dining` / `budget`) — at most one; skips known facts |
| Progress speech | Only while stage is `researching`/`clarifying`; phrases describe checking/comparing — not fake discoveries |
| Hard cancel / redirect | `stop` / `cancel` / `never mind` / `start over` still cancel the turn |
| Cost control | Follow-ups + “got it” reuse TTS ack cache; no extra chat call for clarifiers |
| Personality | System prompt: warm, non-interrogative, one clarifying question max |

## Architecture (unified)

- `lib/services/concierge_conversational_research.dart` — session + policy
- `lib/data/concierge_voice_acknowledgments.dart` — follow-up / got-it / richer progress
- `lib/services/concierge_voice_service.dart` — `speakConversationalFollowUp` / `speakGotIt`
- `lib/screens/concierge/concierge_screen.dart` — concurrent turn management
- `backend/house_api/src/system_prompt.mjs` — conversational research guidance

## Verification

Automated (`flutter test test/concierge_conversational_research_test.dart`): **6/6 pass**

Demonstrated in logic (not physical device):

1. Complex request → research session starts  
2. Follow-up may speak while chat Future continues  
3. Clarifying answer merges preferences; chat not cancelled  
4. Final recommendation incorporates mid-turn notes into Agenda sync seed  

**Physical iOS/Android multi-turn voice** still required for founder FA (overlap, mic, background). Same device checklist as release readiness §Voice, plus: answer a follow-up mid-research and confirm preferences appear in the final spoken recommendation.

## Limitation disclosure

True streaming token-by-token house chat is **not** added (would be a material architecture change / possibly more spend). Concurrency is: **primary chat Future + cached conversational TTS + preference merge**, which meets the authorized objective without a second voice stack.

## Languages

Follow-up / got-it / progress banks cover: en, es, fr, de, it, pt, ru, zh, ja, ko, hi, tr (same set as acknowledgments).
