/**
 * Luxora Merchant Relations — Gmail API transport.
 * Credentials live only under .local-luxora-server (gitignored).
 * Outbound send remains disabled until LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED
 * (or state flag) is set after mailbox verification — separate founder OK.
 *
 * Scopes (minimum): gmail.send + gmail.readonly
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_OFFERS_MAILBOX,
  merchantRelationsPaths,
  loadMrState,
  saveMrState,
  recordMrEvent,
} from "./merchant_relations_store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const CREDS_PATH = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "merchant_relations",
  "gmail_oauth.json",
);
const STATUS_PATH = path.join(
  path.dirname(CREDS_PATH),
  "gmail_status.json",
);

export const GMAIL_SCOPES = Object.freeze([
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/gmail.readonly",
]);

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

export function gmailCredentialsPath() {
  return CREDS_PATH;
}

export function loadGmailCredentials() {
  const j = readJson(CREDS_PATH, null);
  if (!j?.client_id || !j?.client_secret || !j?.refresh_token) return null;
  return {
    client_id: String(j.client_id),
    client_secret: String(j.client_secret),
    refresh_token: String(j.refresh_token),
    token_uri: j.token_uri || "https://oauth2.googleapis.com/token",
    mailbox: j.mailbox || DEFAULT_OFFERS_MAILBOX,
  };
}

export function gmailTransportStatus() {
  const creds = loadGmailCredentials();
  const status = readJson(STATUS_PATH, {}) || {};
  const state = loadMrState();
  const sendEnv = String(
    process.env.LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED || "",
  )
    .toLowerCase()
    .trim();
  const sendAuthorized =
    sendEnv === "true" ||
    sendEnv === "1" ||
    state.autonomousSend?.authorized === true;
  return {
    schema: "luxora_mr_gmail_transport_v1",
    credentialsPresent: Boolean(creds),
    credentialsPath: CREDS_PATH,
    credentialsInRepo: false,
    mailbox: creds?.mailbox || DEFAULT_OFFERS_MAILBOX,
    scopes: [...GMAIL_SCOPES],
    sendAuthorized,
    sendAuthorizedNote:
      "Outbound Gmail API send stays off until founder sets LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED after mailbox verification",
    lastTokenRefreshAt: status.lastTokenRefreshAt || null,
    lastSendAt: status.lastSendAt || null,
    lastInboxPollAt: status.lastInboxPollAt || null,
    lastError: status.lastError || null,
    readyForInboundPoll: Boolean(creds),
    readyForOutboundSend: Boolean(creds) && sendAuthorized,
  };
}

let _tokenCache = { accessToken: null, expiresAt: 0 };

export async function getGmailAccessToken({ force = false } = {}) {
  const creds = loadGmailCredentials();
  if (!creds) {
    throw new Error(
      "gmail_credentials_missing — place OAuth client_id/secret/refresh_token in gmail_oauth.json (gitignored)",
    );
  }
  if (
    !force &&
    _tokenCache.accessToken &&
    Date.now() < _tokenCache.expiresAt - 60_000
  ) {
    return _tokenCache.accessToken;
  }
  const res = await fetch(creds.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: creds.client_id,
      client_secret: creds.client_secret,
      refresh_token: creds.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) {
    const err = body.error_description || body.error || `http_${res.status}`;
    writeJson(STATUS_PATH, {
      ...readJson(STATUS_PATH, {}),
      lastError: String(err),
      lastTokenRefreshAt: new Date().toISOString(),
    });
    throw new Error(`gmail_token_refresh_failed: ${err}`);
  }
  _tokenCache = {
    accessToken: body.access_token,
    expiresAt: Date.now() + Number(body.expires_in || 3600) * 1000,
  };
  writeJson(STATUS_PATH, {
    ...readJson(STATUS_PATH, {}),
    lastTokenRefreshAt: new Date().toISOString(),
    lastError: null,
  });
  return _tokenCache.accessToken;
}

function toBase64Url(buf) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function buildRfc2822Message({
  from,
  to,
  subject,
  body,
  inReplyTo = null,
  references = null,
  messageId = null,
} = {}) {
  const mid =
    messageId ||
    `<luxora-mr-${Date.now()}.${Math.random().toString(36).slice(2)}@luxoratravelapp.com>`;
  const headers = [
    `From: Luxora Merchant Relations <${from}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 8bit`,
    `Message-ID: ${mid}`,
  ];
  if (inReplyTo) headers.push(`In-Reply-To: ${inReplyTo}`);
  if (references) headers.push(`References: ${references}`);
  return `${headers.join("\r\n")}\r\n\r\n${body}`;
}

/**
 * Send one founder-approved inquiry via Gmail API.
 * Refuses unless sendAuthorized + credentials present.
 */
export async function gmailSendApprovedMessage({
  from = DEFAULT_OFFERS_MAILBOX,
  to,
  subject,
  body,
  dryRun = false,
  inReplyTo = null,
  references = null,
} = {}) {
  const transport = gmailTransportStatus();
  if (dryRun) {
    const raw = buildRfc2822Message({ from, to, subject, body, inReplyTo, references });
    return {
      ok: true,
      dryRun: true,
      messageId: `dry-run-${Date.now()}`,
      threadId: null,
      bytes: raw.length,
      sendAuthorized: transport.sendAuthorized,
    };
  }
  if (!transport.sendAuthorized) {
    return {
      ok: false,
      error: "send_not_authorized",
      note: transport.sendAuthorizedNote,
    };
  }
  if (!transport.credentialsPresent) {
    return { ok: false, error: "gmail_credentials_missing" };
  }
  if (!to || !subject || !body) {
    return { ok: false, error: "missing_to_subject_or_body" };
  }

  const token = await getGmailAccessToken();
  const raw = buildRfc2822Message({
    from: transport.mailbox || from,
    to,
    subject,
    body,
    inReplyTo,
    references,
  });
  const res = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: toBase64Url(raw) }),
    },
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data.error?.message || `http_${res.status}`;
    writeJson(STATUS_PATH, {
      ...readJson(STATUS_PATH, {}),
      lastError: String(err),
    });
    recordMrEvent({ kind: "gmail_send_failed", error: String(err), to });
    return { ok: false, error: "gmail_send_failed", detail: String(err) };
  }

  writeJson(STATUS_PATH, {
    ...readJson(STATUS_PATH, {}),
    lastSendAt: new Date().toISOString(),
    lastError: null,
    lastMessageId: data.id || null,
    lastThreadId: data.threadId || null,
  });
  recordMrEvent({
    kind: "gmail_send_ok",
    messageId: data.id,
    threadId: data.threadId,
    to,
  });
  return {
    ok: true,
    dryRun: false,
    messageId: data.id,
    threadId: data.threadId,
  };
}

/**
 * Poll offers@ inbound (readonly). Returns normalized message stubs.
 */
export async function gmailPollOffersInbox({
  maxResults = 20,
  afterEpochSeconds = null,
  dryRun = false,
} = {}) {
  const transport = gmailTransportStatus();
  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      messages: [],
      note: "dry_run_no_live_poll",
    };
  }
  if (!transport.credentialsPresent) {
    return { ok: false, error: "gmail_credentials_missing", messages: [] };
  }

  const token = await getGmailAccessToken();
  const mailbox = transport.mailbox || DEFAULT_OFFERS_MAILBOX;
  let q = `(to:${mailbox} OR deliveredto:${mailbox}) -in:chats`;
  if (afterEpochSeconds) q += ` after:${afterEpochSeconds}`;

  const listUrl = new URL(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages",
  );
  listUrl.searchParams.set("q", q);
  listUrl.searchParams.set("maxResults", String(maxResults));

  const listRes = await fetch(listUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const listData = await listRes.json().catch(() => ({}));
  if (!listRes.ok) {
    return {
      ok: false,
      error: listData.error?.message || `http_${listRes.status}`,
      messages: [],
    };
  }

  const out = [];
  for (const stub of listData.messages || []) {
    const msgRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${stub.id}?format=full`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const msg = await msgRes.json().catch(() => null);
    if (!msg || !msgRes.ok) continue;
    out.push(normalizeGmailMessage(msg));
  }

  writeJson(STATUS_PATH, {
    ...readJson(STATUS_PATH, {}),
    lastInboxPollAt: new Date().toISOString(),
    lastError: null,
  });

  return { ok: true, dryRun: false, messages: out, query: q };
}

function headerMap(payload) {
  const map = {};
  for (const h of payload?.headers || []) {
    map[String(h.name || "").toLowerCase()] = h.value;
  }
  return map;
}

function decodeBodyData(data) {
  if (!data) return "";
  const b64 = String(data).replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(b64, "base64").toString("utf8");
}

function extractPlainText(payload) {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return decodeBodyData(payload.body.data);
  }
  for (const part of payload.parts || []) {
    const t = extractPlainText(part);
    if (t) return t;
  }
  if (payload.body?.data) return decodeBodyData(payload.body.data);
  return "";
}

export function normalizeGmailMessage(msg) {
  const headers = headerMap(msg.payload);
  return {
    gmailId: msg.id,
    threadId: msg.threadId,
    historyId: msg.historyId || null,
    internalDate: msg.internalDate ? Number(msg.internalDate) : null,
    from: headers.from || "",
    to: headers.to || "",
    subject: headers.subject || "",
    messageIdHeader: headers["message-id"] || null,
    inReplyTo: headers["in-reply-to"] || null,
    references: headers.references || null,
    snippet: msg.snippet || "",
    body: extractPlainText(msg.payload).slice(0, 20000),
    labelIds: msg.labelIds || [],
  };
}

/**
 * Founder OAuth setup instructions (no secrets).
 */
export function gmailFounderSetupInstructions() {
  return {
    schema: "luxora_mr_gmail_setup_v1",
    mailbox: DEFAULT_OFFERS_MAILBOX,
    scopes: [...GMAIL_SCOPES],
    credentialFile: CREDS_PATH,
    steps: [
      "In Google Cloud Console (Luxora project preferred — billing already enabled for Luxora): create OAuth client type Desktop or Web.",
      "Enable Gmail API on that project.",
      `Authorize scopes: ${GMAIL_SCOPES.join(" ")} for Workspace user support@disciplineaiapp.com (offers@ is an alias on that seat).`,
      "Complete OAuth consent once; save refresh_token with client_id and client_secret into gmail_oauth.json under .local-luxora-server (never commit).",
      "Example shape: { \"client_id\", \"client_secret\", \"refresh_token\", \"mailbox\": \"offers@luxoratravelapp.com\" }",
      "Inbound polling can start once credentials exist (readonly).",
      "Outbound send stays OFF until mailbox verify + separate LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED.",
    ],
    cost: "OAuth client + Gmail API on existing Luxora GCP project — no new seat or SaaS subscription.",
  };
}

export function persistMailboxStatusPatch(patch = {}) {
  const state = loadMrState();
  saveMrState({
    mailbox: {
      ...state.mailbox,
      configuredAddress: DEFAULT_OFFERS_MAILBOX,
      ...patch,
    },
  });
}
