# Luxora Android Closed Testing Package — 1.0.53 (2014)

**Audience:** ~15–20 independent Android testers  
**Build:** Founder-initiated Codemagic Android release `1.0.53` / `2014` (not auto-submitted)  
**Policy:** Genuine testing only. No fabricated reviews, guaranteed ratings, or artificial engagement.

## 1. Enrollment & install

1. Accept the Google Play closed-test invite for Luxora AI.
2. Install from the Play testing track (not sideload unless founder provides an alternate AAB/APK explicitly).
3. Report: device model, Android version, Play Services available (yes/no), free storage.

## 2. Device matrix (requested coverage)

| Class | Examples | Priority |
|-------|----------|----------|
| Modern phone | Pixel 7/8, Galaxy S23/S24 | Required |
| Mid-range | Pixel 6a, A-series | Required |
| Older / low RAM | Android 12–13, ≤6 GB | Required |
| Tablet | Large phone / small tablet | Nice-to-have |
| Foldable | If available | Nice-to-have |

## 3. Required customer journeys (complete all)

### Day 0 — First open
- [ ] Fresh install → onboarding completes without crash
- [ ] Destination unlock / paywall screens render with localized prices (sandbox)
- [ ] Home → More → **Savings Center** opens
- [ ] Concierge opens; text hello receives a reply
- [ ] Map renders for unlocked destination

### Day 1 — Concierge & itinerary
- [ ] Multi-turn text conversation (3+ turns) stays on the correct destination
- [ ] Ask for a full-day Orlando itinerary; confirm agenda updates
- [ ] Natural-language change (“swap lunch”, “remove the museum”) updates saved itinerary
- [ ] Force-close app and reopen — trip/itinerary still present
- [ ] Ask for a discount; if a card appears, open Details / Save

### Day 2 — Voice
- [ ] Grant microphone permission
- [ ] Complete a short two-way voice exchange
- [ ] Deny microphone once (or revoke) — app remains usable in text mode
- [ ] Background during TTS / resume — no freeze

### Day 3 — Savings Center
- [ ] Browse filters (dining, attractions, free, eligibility, expiring)
- [ ] Open an offer — eligibility / restrictions / link visible when claimed
- [ ] Save offer → appears in **My Savings**
- [ ] Open booking link — note this is **not** a confirmed redemption
- [ ] Download summary or coupon (label must match merchant-authorized vs informational)
- [ ] Wallet buttons: acceptable if “not configured” / unavailable — must not crash

### Day 4 — Maps & polish
- [ ] Switch destinations (if unlocked) — map and concierge knowledge switch
- [ ] External directions / browser links work
- [ ] System back navigation from nested screens
- [ ] Rotate (if supported) or resize — no permanent overlap
- [ ] Airplane mode briefly — no crash; honest offline/error messaging

### Day 5 — Account / privacy
- [ ] Settings → Privacy policy opens
- [ ] Settings → Delete account & local data clears local trip/savings data
- [ ] Restore purchases path reachable (sandbox)

## 4. Daily testing activities

Spend **20–30 minutes/day** for 5 days. Prefer real vacation-like prompts (“family of 4 near Kissimmee”, “rainy afternoon”, “military discount?”). Screenshot every failure.

## 5. Bug report template

```
Title:
Severity: P0 / P1 / P2 / P3
Device / Android:
Build number:
Steps:
Expected:
Actual:
Screenshot / screen recording:
Reproducible: always / sometimes / once
```

### Severity guide
- **P0:** Crash, data loss, payment/security/privacy failure
- **P1:** Core journey broken (concierge, itinerary save, purchases, map blank)
- **P2:** Major UX friction or wrong destination/savings presentation
- **P3:** Polish, copy, minor layout

## 6. Final questionnaire (required)

1. Would you genuinely use Luxora during a vacation?
2. What distinguishes Luxora from other travel applications?
3. Did Luxora help you discover something useful?
4. Did Luxora help you identify genuine savings?
5. Would you pay the current destination unlock price?
6. What prevented you from having a better experience?
7. What would make you recommend Luxora to another traveler?

Optional free text: language tested, voice quality rating (1–5), Savings Center clarity (1–5).

## 7. What testers must not do

- Do not post public reviews unless founder separately authorizes.
- Do not invent “verified” discounts in feedback that the app did not show.
- Do not share house API tokens or internal builds outside the test cohort.
