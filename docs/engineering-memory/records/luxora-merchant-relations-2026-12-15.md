# Luxora Merchant Relations — 2026-12-15

## Mailbox investigation

| Question | Finding |
|----------|---------|
| Can `offers@luxoraai.com` be provisioned at $0? | **Not on current Workspace plan.** Documented Luxora mail domain is **`luxoratravelapp.com`**, verified as a Google Workspace secondary domain on the single Business Standard seat. **`luxoraai.com` is not in the multi-brand email inventory.** |
| Zero-cost path | Add **`offers@luxoratravelapp.com`** as an **alternate email / alias** on `support@disciplineaiapp.com` — expected **$0** incremental (same policy as other aliases). |
| Send/receive today? | **Inbound not live yet** — Luxora MX/SPF/DKIM/DMARC still **founder-gated** (Activate Gmail not published). Alias alone cannot receive until MX is approved. |
| Resend? | Transactional only; not for merchant correspondence. Do not use for this without separate OK. |

Authority: `multi-brand-google-workspace-email-2026-12-07.md`, FOUNDER_DECISIONS 22/22b.

### Founder actions required
1. Confirm mailbox identity: **prefer `offers@luxoratravelapp.com`** (or authorize adding `luxoraai.com` as a new secondary domain — ownership + DNS + Admin — separate OK).
2. Google Admin → add `offers@luxoratravelapp.com` alias on the existing seat.
3. Approve/publish **luxoratravelapp.com MX/SPF/DKIM/DMARC** (still gated).
4. Gmail Send-as + label/filter for Merchant Relations.
5. Use IC → Merchant Relations to **approve** drafts; send from the offers mailbox; **Mark sent**.
6. Do **not** enable autonomous SMTP (`LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED`) without a separate authorization.

## Implementation (verified in code)
- `merchant_relations_store.mjs` / `merchant_relations.mjs` — discovery, public email extract, personalized drafts, approval queue, manual mark-sent, inbox ingest (untrusted), opt-out STOP, publish typed offers into Savings store.
- IC tab **Merchant Relations** + APIs under `/v1/intelligence/center/merchant-relations*`.
- Autonomous send **OFF**; telephone **OFF**; free inclusion / no ad agreement language in templates.
- Evidence retained under `.local-luxora-server/intelligence/merchant_relations/`.

## Not done / blocked on founder
- Live send/receive until alias + MX complete.
- Autonomous outbound (intentionally disabled).
- Customer savings $ from merchant channel (awaiting confirmed offers + experiential instrumentation).
