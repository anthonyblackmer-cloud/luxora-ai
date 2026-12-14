# Luxora — Founder Physical-Device Acceptance Checklist

**Build under test:** `1.0.50+2005` (TestFlight + Play internal after founder starts Codemagic)  
**House:** `https://luxora-api.disciplineaiapi.com`  
**Date prepared:** 2026-12-14  

Mark each row Pass / Fail / N/A. Do not claim customer readiness without evidence.

---

## A. Install & entitlements

| # | Check | iOS | Android |
|---|---|---|---|
| A1 | Install from TestFlight / internal Play | | |
| A2 | Destination select works for unlocked cities | | |
| A3 | Paywall / purchase / restore entitlements behave correctly | | |
| A4 | Existing customer entitlements still unlock expected cities/features | | |

## B. Personalized itinerary

| # | Check | iOS | Android |
|---|---|---|---|
| B1 | Complete onboarding → Agenda / DayFlow populates | | |
| B2 | Multi-day plan looks coherent (meals + experiences) | | |
| B3 | Map pins / Agenda / DayFlow show the same trip | | |

## C. Option A/B

| # | Check | iOS | Android |
|---|---|---|---|
| C1 | Agenda shows Option A/B card | | |
| C2 | Select Option A → Agenda updates | | |
| C3 | Select Option B → Agenda updates | | |
| C4 | Mix / swap a stop | | |
| C5 | Lock a stop → regen unlocked keeps lock | | |

## D. Natural voice + concurrent research

| # | Check | iOS | Android |
|---|---|---|---|
| D1 | Voice mic works; spoken request received | | |
| D2 | Spoken acknowledgment starts quickly (~1s) | | |
| D3 | Research continues while follow-up can be answered | | |
| D4 | Mid-turn preference (“more relaxing”) merges into final plan | | |
| D5 | Final spoken answer without re-asking the same question | | |
| D6 | Interrupt / cancel mid-utterance — no stuck speech | | |
| D7 | No overlapping / duplicate TTS | | |
| D8 | Background / resume does not double-speak | | |
| D9 | EN + one secondary language | | |

## E. Recommendation scoring & memory

| # | Check | iOS | Android |
|---|---|---|---|
| E1 | Unsolicited repeats of the same restaurant feel reduced across days | | |
| E2 | After remove “I don’t like X”, X is less likely to reappear unsolicited | | |
| E3 | “Put [yesterday’s place] back” restores despite prior exclusion | | |
| E4 | Kill app → reopen → recommendation memory still resolves restores | | |

## F. Conversational itinerary editing

| # | Check | iOS | Android |
|---|---|---|---|
| F1 | Typed: replace a day’s lunch with a named place | | |
| F2 | Voice: same replace request | | |
| F3 | Move an activity to another day | | |
| F4 | Remove a stop; unrelated stops stay | | |
| F5 | Undo last change restores prior version | | |
| F6 | Restore previously recommended experience | | |
| F7 | Locked stop is preserved when relaxing / regenerating | | |
| F8 | After edit, Concierge confirmation matches Agenda/DayFlow | | |

## G. Weather, offline, persistence

| # | Check | iOS | Android |
|---|---|---|---|
| G1 | Weather bar / rain reshape offers sensible indoor alternatives | | |
| G2 | Airplane mode: app opens; last itinerary / local catalogs usable | | |
| G3 | Kill app → reopen → itinerary restored | | |
| G4 | Device reboot → itinerary still present | | |

## H. Sign-off

| Field | Value |
|---|---|
| Tester | |
| Build installed | 1.0.50+2005 |
| Date | |
| Overall | Pass / Fail |
| Blockers | |
| Founder public-store OK | **Not yet** — separate authorization required |

---

**Note:** Destination research and sentiment continue on house `:8091` independently of this mobile build.
