# Founder runbook — `sales@luxoratravelapp.com` Commercial Intelligence

**Designated address:** `sales@luxoratravelapp.com`  
**Seat:** `support@disciplineaiapp.com` (same Workspace seat as offers@)  
**Keep separate from:** `offers@luxoratravelapp.com` (Merchant Relations / discount verification)  
**Cost:** expected **$0** incremental (second alias on existing seat + existing DNS)  
**Do not:** create a new Workspace seat, rewrite DNS, enable live commercial send, or activate Stage 2–4 without separate OK.

---

## Exact outstanding steps

### 1 — Alias
Google Admin → Users → `support@disciplineaiapp.com` → Alternate email → **`sales@luxoratravelapp.com`**.

### 2 — Send-as
Gmail → Settings → Accounts → Send mail as → **Luxora Commercial** / `sales@luxoratravelapp.com` → reply-from matching.

### 3 — Label + filter
Label: `Luxora Travel AI/Commercial`. Filter To: `sales@luxoratravelapp.com` → apply label only (do **not** Skip Inbox).

### 4 — Gmail OAuth (gitignored)
Luxora GCP project → Gmail API → OAuth (send + readonly) as `support@disciplineaiapp.com`.  
Save only:

`D:\Beta build\luxora_ai\.local-luxora-server\intelligence\commercial\gmail_oauth.json`

```json
{
  "client_id": "….apps.googleusercontent.com",
  "client_secret": "…",
  "refresh_token": "…",
  "mailbox": "sales@luxoratravelapp.com"
}
```

Never commit. Never paste secrets into chat. Prefer a **separate** OAuth client/token from offers@ so merchant and sales traffic stay isolatable.

### 5 — Product + pricing approval
IC → Commercial Intelligence → approve catalog items for sale + `negotiation_params.json` floors/packages before any proposal claims.

### 6 — Stage / send authorization (later, separate OK)
Only after 1–5:

- Activate Stage 2 (comms/demos) explicitly in commercial state / policy.
- Set `LUXORA_COMMERCIAL_EMAIL_SEND_AUTHORIZED=true` and reload house API once.
- Stage 3 (proposals/payments) and Stage 4 (bounded autonomy) remain off until further founder authorization.
- Live Stripe / Payment Links require separate payment activation — never store raw cards.

DNS for `luxoratravelapp.com` is already live (MX/SPF/DKIM/DMARC) — verify only; do not rewrite.
