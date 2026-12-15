/**
 * Luxora Commercial Intelligence persistence.
 * Isolated from Merchant Relations (offers@) — sales@ is a separate identity.
 * No mailbox secrets in repo. Live sales/payments stay founder-gated.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const ROOT = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "commercial",
);

export const DEFAULT_SALES_MAILBOX = "sales@luxoratravelapp.com";
export const SALES_SEAT = "support@disciplineaiapp.com";

/** Graduated authority — architecture supports 1–4; only Stage 1 is active by default. */
export const COMMERCIAL_AUTHORITY_STAGES = Object.freeze({
  1: "autonomous_research_and_draft_preparation",
  2: "founder_approved_communications_and_demonstrations",
  3: "founder_approved_proposals_agreements_and_payment_requests",
  4: "bounded_autonomous_commercial_operations",
});

export const COMMERCIAL_POLICY = Object.freeze({
  schema: "luxora_commercial_intelligence_policy_v1",
  channel: "email_preferred",
  telephoneAuthorized: false,
  activeAuthorityStage: 1,
  stagesActivated: [1],
  outboundRequiresFounderApproval: true,
  proposalsRequireFounderApproval: true,
  agreementsRequireFounderApproval: true,
  paymentsLiveAuthorized: false,
  autonomousCommercialOpsAuthorized: false,
  identifyAsAi: true,
  noDeceptiveSales: true,
  noHighPressureTactics: true,
  noUnsolicitedBulk: true,
  respectOptOuts: true,
  separateFromMerchantRelations: true,
  merchantMailbox: "offers@luxoratravelapp.com",
  salesMailbox: DEFAULT_SALES_MAILBOX,
  neverStoreRawCardData: true,
  unfinishedCapabilitiesNotForSale: true,
  noBindingCommitmentsWithoutFounder: true,
});

export const CRM_STAGES = Object.freeze([
  "prospect_discovered",
  "business_research",
  "qualified_opportunity",
  "outreach_pending_approval",
  "outreach_sent",
  "interested",
  "demonstration",
  "proposal_draft",
  "proposal_pending_founder",
  "negotiation",
  "agreement_pending_founder",
  "payment_pending",
  "payment_verified",
  "onboarding",
  "active_account",
  "renewal",
  "closed_lost",
  "suppressed",
]);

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
  fs.appendFileSync(fp, `${JSON.stringify(row)}\n`);
}

export function commercialPaths() {
  return {
    root: ROOT,
    state: path.join(ROOT, "state.json"),
    catalog: path.join(ROOT, "product_catalog.json"),
    prospects: path.join(ROOT, "prospects.json"),
    opportunities: path.join(ROOT, "opportunities.json"),
    drafts: path.join(ROOT, "drafts.json"),
    demos: path.join(ROOT, "demos.json"),
    proposals: path.join(ROOT, "proposals.json"),
    agreements: path.join(ROOT, "agreements.json"),
    invoices: path.join(ROOT, "invoices.json"),
    accounts: path.join(ROOT, "accounts.json"),
    negotiationParams: path.join(ROOT, "negotiation_params.json"),
    suppression: path.join(ROOT, "suppression.json"),
    learning: path.join(ROOT, "learning", "state.json"),
    trials: path.join(ROOT, "learning", "trials.jsonl"),
    events: path.join(ROOT, "events.jsonl"),
    gmailOauth: path.join(ROOT, "gmail_oauth.json"),
    gmailStatus: path.join(ROOT, "gmail_status.json"),
  };
}

export function newId(prefix = "ci") {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
}

function emptyState() {
  return {
    schema: "luxora_commercial_intelligence_state_v1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    policy: { ...COMMERCIAL_POLICY },
    mailbox: {
      designatedAddress: DEFAULT_SALES_MAILBOX,
      seat: SALES_SEAT,
      status: "awaiting_founder_alias_send_as_and_oauth",
      notes: [
        "sales@luxoratravelapp.com is a separate identity from offers@ (Merchant Relations).",
        "Reuse existing Workspace seat + DNS; alias + Send-as + OAuth are founder actions.",
        "Commercial send gated separately from merchant discount verification.",
      ],
    },
    authority: {
      activeStage: 1,
      stagesActivated: [1],
      stage4RequiresSeparateFounderOk: true,
      paymentsLive: false,
    },
    counters: {
      prospectsDiscovered: 0,
      qualifiedOpportunities: 0,
      pendingOutreachApprovals: 0,
      pendingProposalApprovals: 0,
      pendingAgreementApprovals: 0,
      demosPrepared: 0,
      outreachSent: 0,
      interested: 0,
      proposalsSent: 0,
      agreementsSigned: 0,
      invoicesIssued: 0,
      paymentsVerified: 0,
      activeAccounts: 0,
      closedLost: 0,
      optOuts: 0,
      prospectivePipelineUsd: 0,
      contractedValueUsd: 0,
      collectedRevenueUsd: 0,
      mrrUsd: 0,
    },
    revenueHonesty: {
      prospectiveIsNotContracted: true,
      contractedIsNotCollected: true,
      collectedRequiresVerifiedPayment: true,
    },
  };
}

export function loadCiState() {
  const s = readJson(commercialPaths().state, null);
  if (s?.schema) return s;
  const fresh = emptyState();
  writeJson(commercialPaths().state, fresh);
  return fresh;
}

export function saveCiState(patch = {}) {
  const prev = loadCiState();
  const next = {
    ...prev,
    ...patch,
    policy: { ...prev.policy, ...(patch.policy || {}) },
    mailbox: { ...prev.mailbox, ...(patch.mailbox || {}) },
    authority: { ...prev.authority, ...(patch.authority || {}) },
    counters: { ...prev.counters, ...(patch.counters || {}) },
    updatedAt: new Date().toISOString(),
  };
  writeJson(commercialPaths().state, next);
  return next;
}

export function recordCiEvent(row) {
  appendJsonl(commercialPaths().events, {
    atUtc: new Date().toISOString(),
    ...row,
  });
}

function loadList(fp, key) {
  const j = readJson(fp, { [key]: [] });
  return Array.isArray(j[key]) ? j[key] : [];
}

function saveList(fp, key, items) {
  writeJson(fp, { schema: `luxora_commercial_${key}_v1`, updatedAt: new Date().toISOString(), [key]: items });
}

export function loadProspects() {
  return loadList(commercialPaths().prospects, "prospects");
}
export function saveProspects(items) {
  saveList(commercialPaths().prospects, "prospects", items);
}
export function loadOpportunities() {
  return loadList(commercialPaths().opportunities, "opportunities");
}
export function saveOpportunities(items) {
  saveList(commercialPaths().opportunities, "opportunities", items);
}
export function loadDrafts() {
  return loadList(commercialPaths().drafts, "drafts");
}
export function saveDrafts(items) {
  saveList(commercialPaths().drafts, "drafts", items);
}
export function loadDemos() {
  return loadList(commercialPaths().demos, "demos");
}
export function saveDemos(items) {
  saveList(commercialPaths().demos, "demos", items);
}
export function loadProposals() {
  return loadList(commercialPaths().proposals, "proposals");
}
export function saveProposals(items) {
  saveList(commercialPaths().proposals, "proposals", items);
}
export function loadAgreements() {
  return loadList(commercialPaths().agreements, "agreements");
}
export function saveAgreements(items) {
  saveList(commercialPaths().agreements, "agreements", items);
}
export function loadInvoices() {
  return loadList(commercialPaths().invoices, "invoices");
}
export function saveInvoices(items) {
  saveList(commercialPaths().invoices, "invoices", items);
}
export function loadAccounts() {
  return loadList(commercialPaths().accounts, "accounts");
}
export function saveAccounts(items) {
  saveList(commercialPaths().accounts, "accounts", items);
}

export function loadSuppression() {
  return readJson(commercialPaths().suppression, {
    schema: "luxora_commercial_suppression_v1",
    emails: [],
  });
}

export function isSuppressed(email) {
  const e = String(email || "").trim().toLowerCase();
  if (!e) return false;
  return (loadSuppression().emails || []).some(
    (x) => String(x.email || "").toLowerCase() === e,
  );
}

export function addSuppression(email, reason = "opt_out") {
  const doc = loadSuppression();
  const e = String(email || "").trim().toLowerCase();
  if (!e) return doc;
  if (!(doc.emails || []).some((x) => String(x.email).toLowerCase() === e)) {
    doc.emails = [
      ...(doc.emails || []),
      { email: e, reason, atUtc: new Date().toISOString() },
    ];
    writeJson(commercialPaths().suppression, doc);
    const state = loadCiState();
    saveCiState({
      counters: {
        ...state.counters,
        optOuts: (state.counters.optOuts || 0) + 1,
      },
    });
  }
  return doc;
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}
