# Founder runbook — `offers@luxoratravelapp.com` Merchant Relations

**Designated address:** `offers@luxoratravelapp.com`  
**Seat:** existing Google Workspace user `support@disciplineaiapp.com` (Business Standard ×1)  
**Cost:** expected **$0** incremental (alias + existing Luxora secondary domain)  
**Do not:** create a new Workspace seat, touch `disciplineaiapp.com` / `getdetech.com` DNS for this task, enable autonomous external outreach, or set `LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED` until mailbox verify completes.

Authority: multi-brand Workspace email (2026-12-07), FOUNDER_DECISIONS 22/22b, this mandate.

---

## Status snapshot (2026-12-15)

| Item | Status |
|------|--------|
| DNS MX / SPF / DKIM / DMARC for `luxoratravelapp.com` | **LIVE** (do not rewrite) |
| House API MR modules (draft → approve → gated send → inbound) | **Ready** |
| `gmail_oauth.json` on Rig One | **MISSING** — blocks API inbound/outbound |
| Alias `offers@` on `support@disciplineaiapp.com` | **Founder action required** |
| Gmail Send-as + label/filter | **Founder action required** |
| `LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED` | **Must stay false** until Steps 1–5 pass |
| Pending founder-approval drafts | Prepared (BnB / dining / recreation / family priority) — **not sent** |

---

## Exact outstanding founder steps (do these in order)

### Step 1 — Alias (Google Admin) — REQUIRED
1. Open [Google Admin → Users](https://admin.google.com/ac/users).
2. Open **`support@disciplineaiapp.com`**.
3. **User information → Alternate email addresses → Add Alternate email**.
4. Enter: **`offers@luxoratravelapp.com`** → Save.
5. Confirm it appears under Alternate emails.
6. If Admin refuses because domain/Gmail not ready: Domains → `luxoratravelapp.com` → activate Gmail against existing MX (do **not** change nameservers / Vercel ALIAS / CAA). Do **not** add a second paid user.

### Step 2 — Gmail Send-as — REQUIRED
1. Sign in to Gmail as `support@disciplineaiapp.com`.
2. Settings → **See all settings** → **Accounts**.
3. **Send mail as** → **Add another email address**.
4. Name: `Luxora Merchant Relations`
5. Email: `offers@luxoratravelapp.com`
6. Treat as an alias / skip SMTP if Workspace offers alias path.
7. Complete any verification Google sends.
8. Enable **Reply from the same address the message was sent to**.

### Step 3 — Label + filter — REQUIRED
1. Gmail → Create label: **`Luxora Travel AI/Merchant Relations`**.
2. Settings → Filters → **Create a new filter**.
3. **To:** `offers@luxoratravelapp.com`  
   (Optionally: Has the words `deliveredto:offers@luxoratravelapp.com`).
4. Create filter → **Apply the label** only.
5. **Do not** check Skip Inbox, Delete, or Mark as read.

### Step 4 — Gmail API OAuth (Rig One, gitignored) — REQUIRED
1. Google Cloud Console → **Luxora** project (billing already enabled for Luxora).
2. Enable **Gmail API**.
3. Create OAuth client (Desktop app is fine).
4. Consent scopes (minimum):
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.readonly`
5. Complete one-time OAuth as `support@disciplineaiapp.com`.
6. Save **only** under Rig One (gitignored):

`D:\Beta build\luxora_ai\.local-luxora-server\intelligence\merchant_relations\gmail_oauth.json`

```json
{
  "client_id": "….apps.googleusercontent.com",
  "client_secret": "…",
  "refresh_token": "…",
  "mailbox": "offers@luxoratravelapp.com"
}
```

7. Never commit this file. Never paste secrets into chat.

### Step 5 — Controlled internal verify (before any merchant) — REQUIRED
1. Luxora IC → Merchant Relations → **Internal email E2E** (or `POST /v1/intelligence/center/merchant-relations/internal-e2e`).
2. From a personal non-Workspace address, send one message **to** `offers@luxoratravelapp.com`.
3. Confirm: arrives in Gmail, label applied, Reply works with **From: offers@…**.
4. Optional: confirm SPF/DKIM pass on headers.
5. Only then consider authorizing API send.

### Step 6 — Authorize API send (separate OK) — NOT YET
After Steps 1–5 pass, set in `.local-luxora-server/runtime-env.json` and restart house API **once**:

```text
LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED=true
```

Until then: drafts stay founder-gated; **no external transmission**.

---

## Live DNS (already published — verify only)

| Type | Host | Value | Status |
|------|------|-------|--------|
| MX | `@` / `luxoratravelapp.com` | `1 smtp.google.com.` | **LIVE** |
| TXT (SPF) | `@` | `v=spf1 include:_spf.google.com ~all` | **LIVE** |
| TXT (DKIM) | `google._domainkey` | present | **LIVE** |
| TXT (DMARC) | `_dmarc` | `v=DMARC1; p=none;` | **LIVE** |

**Rollback:** delete only mistaken mail TXT/MX; leave website ALIAS/CAA/NS.

---

## What agents already implemented
- Designated mailbox locked to `offers@luxoratravelapp.com`
- Gmail transport module (send gated; inbound poll ready when OAuth present)
- Approve → gated send → auto mark-sent on verified API transmission
- 15-minute inbound processing cycle
- Internal E2E dry-run harness
- Priority deficiency draft prep (BnB / dining / recreation / family) while mailbox steps pending
- Online discount research continues without waiting on mailbox
