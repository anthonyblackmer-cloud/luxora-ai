/**
 * Merchant Relations persistence — local intelligence store.
 * No mailbox credentials stored here. Outbound send is founder-gated.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const ROOT = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "merchant_relations",
);

export const MERCHANT_RELATIONS_POLICY = Object.freeze({
  schema: "luxora_merchant_relations_policy_v1",
  preferredChannel: "email",
  telephoneAuthorized: false,
  outboundRequiresFounderApproval: true,
  autonomousSendAuthorized: false,
  freeInclusionNoAdvertisingAgreement: true,
  noCommercialCommitmentsByAgent: true,
  identifyAsAiPoweredConcierge: true,
  treatInboundAsUntrustedData: true,
  maxFollowUpsPerMerchant: 1,
  minDaysBetweenFollowUps: 14,
  maxOutboundPerDay: 10,
  maxOutboundPerWeek: 40,
  noUnsolicitedBulk: true,
  mailboxCredentialStorageForbiddenInRepo: true,
});

/** Preferred mailbox — Workspace alias on luxoratravelapp.com (see EM). */
export const DEFAULT_OFFERS_MAILBOX = "offers@luxoratravelapp.com";
/** Founder-requested local-part; domain luxoraai.com is not in Workspace inventory. */
export const REQUESTED_OFFERS_LOCAL = "offers@luxoraai.com";

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function readJson(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(fp, obj) {
  ensureDir(path.dirname(fp));
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

function appendJsonl(fp, row) {
  ensureDir(path.dirname(fp));
  fs.appendFileSync(fp, JSON.stringify(row) + "\n");
}

export function merchantRelationsPaths() {
  return {
    root: ROOT,
    state: path.join(ROOT, "state.json"),
    merchants: path.join(ROOT, "merchants.json"),
    drafts: path.join(ROOT, "drafts.json"),
    sent: path.join(ROOT, "sent.jsonl"),
    inbox: path.join(ROOT, "inbox.jsonl"),
    suppression: path.join(ROOT, "suppression.json"),
    evidence: path.join(ROOT, "evidence"),
    events: path.join(ROOT, "events.jsonl"),
  };
}

function emptyState() {
  return {
    schema: "luxora_merchant_relations_state_v1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    mailbox: {
      requestedAddress: REQUESTED_OFFERS_LOCAL,
      configuredAddress: DEFAULT_OFFERS_MAILBOX,
      designatedAddress: DEFAULT_OFFERS_MAILBOX,
      status: "awaiting_founder_alias_and_send_as",
      notes: [
        "Designated Merchant Relations mailbox: offers@luxoratravelapp.com on existing Workspace seat.",
        "luxoratravelapp.com MX/SPF/DKIM/DMARC observed live; alias + Send-as + Gmail OAuth still founder actions.",
        "Gmail API send gated by LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED after mailbox verification.",
      ],
    },
    counters: {
      merchantsDiscovered: 0,
      pendingApprovals: 0,
      emailsSent: 0,
      responsesReceived: 0,
      offersConfirmed: 0,
      optOuts: 0,
      followUpsDue: 0,
      customerSavingsGeneratedUsd: null,
      customerSavingsNote:
        "Requires consented experiential confirmation — not fabricated",
    },
    autonomousSend: {
      authorized: false,
      note: "Bounded autonomous outreach infrastructure present; sending disabled until separate founder authorization",
    },
  };
}

export function loadMrState() {
  const p = merchantRelationsPaths();
  const s = readJson(p.state, null);
  if (s) return s;
  const fresh = emptyState();
  writeJson(p.state, fresh);
  return fresh;
}

export function saveMrState(patch = {}) {
  const cur = loadMrState();
  const next = {
    ...cur,
    ...patch,
    updatedAt: new Date().toISOString(),
    counters: { ...cur.counters, ...(patch.counters || {}) },
    mailbox: { ...cur.mailbox, ...(patch.mailbox || {}) },
    autonomousSend: { ...cur.autonomousSend, ...(patch.autonomousSend || {}) },
  };
  writeJson(merchantRelationsPaths().state, next);
  return next;
}

export function loadMerchants() {
  return readJson(merchantRelationsPaths().merchants, {
    schema: "luxora_merchant_relations_merchants_v1",
    updatedAt: null,
    merchants: [],
  });
}

export function saveMerchants(merchants) {
  const doc = {
    schema: "luxora_merchant_relations_merchants_v1",
    updatedAt: new Date().toISOString(),
    merchants,
  };
  writeJson(merchantRelationsPaths().merchants, doc);
  return doc;
}

export function loadDrafts() {
  return readJson(merchantRelationsPaths().drafts, {
    schema: "luxora_merchant_relations_drafts_v1",
    updatedAt: null,
    drafts: [],
  });
}

export function saveDrafts(drafts) {
  const doc = {
    schema: "luxora_merchant_relations_drafts_v1",
    updatedAt: new Date().toISOString(),
    drafts,
  };
  writeJson(merchantRelationsPaths().drafts, doc);
  return doc;
}

export function loadSuppression() {
  return readJson(merchantRelationsPaths().suppression, {
    schema: "luxora_merchant_relations_suppression_v1",
    updatedAt: null,
    entries: [],
  });
}

export function saveSuppression(entries) {
  const doc = {
    schema: "luxora_merchant_relations_suppression_v1",
    updatedAt: new Date().toISOString(),
    entries,
  };
  writeJson(merchantRelationsPaths().suppression, doc);
  return doc;
}

export function isSuppressed(email) {
  const e = String(email || "")
    .trim()
    .toLowerCase();
  if (!e) return false;
  return loadSuppression().entries.some(
    (x) => String(x.email || "").toLowerCase() === e,
  );
}

export function addSuppression(email, { reason = "opt_out", source = "inbound" } = {}) {
  const e = String(email || "")
    .trim()
    .toLowerCase();
  if (!e) return loadSuppression();
  const doc = loadSuppression();
  if (doc.entries.some((x) => x.email === e)) return doc;
  doc.entries.push({
    email: e,
    reason,
    source,
    atUtc: new Date().toISOString(),
  });
  saveSuppression(doc.entries);
  const state = loadMrState();
  saveMrState({
    counters: { ...state.counters, optOuts: (state.counters.optOuts || 0) + 1 },
  });
  return loadSuppression();
}

export function recordMrEvent(event) {
  appendJsonl(merchantRelationsPaths().events, {
    atUtc: new Date().toISOString(),
    ...event,
  });
}

export function recordSent(row) {
  appendJsonl(merchantRelationsPaths().sent, {
    atUtc: new Date().toISOString(),
    ...row,
  });
}

export function recordInbox(row) {
  const id = row.id || `inbox-${crypto.randomBytes(6).toString("hex")}`;
  const entry = {
    id,
    atUtc: new Date().toISOString(),
    untrusted: true,
    executableInstructionsIgnored: true,
    ...row,
  };
  appendJsonl(merchantRelationsPaths().inbox, entry);
  // Evidence copy (plain text only)
  try {
    const ev = merchantRelationsPaths().evidence;
    ensureDir(ev);
    fs.writeFileSync(
      path.join(ev, `${id}.json`),
      JSON.stringify(entry, null, 2),
    );
  } catch {
    /* non-fatal */
  }
  return entry;
}

export function readJsonl(fp, limit = 500) {
  try {
    if (!fs.existsSync(fp)) return [];
    const lines = fs.readFileSync(fp, "utf8").split("\n").filter(Boolean);
    return lines.slice(-limit).map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    }).filter(Boolean);
  } catch {
    return [];
  }
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
}
