/**
 * Privacy-preserving customer Savings Center telemetry.
 * No conversation text / PII — event kinds + cityId + offerId hashes only.
 *
 * Distinguishes customer vs internal_test vs automated_verification actors.
 * redemption_link_open = link displayed/opened — NOT a successful redemption
 * or confirmed customer savings.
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
  "savings",
  "customer_telemetry",
);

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

const ALLOWED = new Set([
  "offer_view",
  "offer_save",
  "offer_unsave",
  "offer_share",
  "offer_download_coupon",
  "offer_download_summary",
  "wallet_apple_request",
  "wallet_google_request",
  "redemption_link_open",
  "redemption_link_displayed",
  "itinerary_add",
  "directions_open",
  "offer_redeemed_mark",
  "savings_confirmed",
  "center_open",
  "center_refresh",
  "filter_applied",
]);

const ACTORS = new Set([
  "customer",
  "internal_test",
  "automated_verification",
]);

export function recordSavingsCustomerEvent({
  kind,
  cityId = null,
  offerId = null,
  meta = null,
  actor = "customer",
} = {}) {
  if (!ALLOWED.has(String(kind || ""))) {
    return { ok: false, error: "unknown_event_kind" };
  }
  const resolvedActor = ACTORS.has(String(actor || ""))
    ? String(actor)
    : "customer";
  ensureDir(ROOT);
  const row = {
    schema: "luxora_savings_customer_event_v2",
    atUtc: new Date().toISOString(),
    kind,
    actor: resolvedActor,
    cityId: cityId || null,
    offerIdHash: offerId
      ? crypto.createHash("sha256").update(String(offerId)).digest("hex").slice(0, 16)
      : null,
    meta: meta && typeof meta === "object" ? meta : null,
    privacy: {
      conversationTextRetained: false,
      piiRetained: false,
      offerIdHashed: true,
    },
    semantics: {
      redemptionLinkOpenIsNotRedemption: true,
      savingsConfirmedIsCustomerAttestedOnly: true,
    },
  };
  fs.appendFileSync(path.join(ROOT, "events.jsonl"), `${JSON.stringify(row)}\n`);

  const counters = readJson(path.join(ROOT, "counters.json"), {
    schema: "luxora_savings_customer_counters_v2",
    byKind: {},
    byActor: {},
    byActorKind: {},
  });
  counters.byKind = counters.byKind || {};
  counters.byActor = counters.byActor || {};
  counters.byActorKind = counters.byActorKind || {};
  counters.schema = "luxora_savings_customer_counters_v2";
  counters.byKind[kind] = (counters.byKind[kind] || 0) + 1;
  counters.byActor[resolvedActor] = (counters.byActor[resolvedActor] || 0) + 1;
  const ak = `${resolvedActor}|${kind}`;
  counters.byActorKind[ak] = (counters.byActorKind[ak] || 0) + 1;
  counters.updatedAt = row.atUtc;
  writeJson(path.join(ROOT, "counters.json"), counters);
  return { ok: true, recorded: true, actor: resolvedActor };
}

export function buildSavingsCustomerTelemetryReport() {
  const counters = readJson(path.join(ROOT, "counters.json"), {
    schema: "luxora_savings_customer_counters_v2",
    byKind: {},
    byActor: {},
    byActorKind: {},
  });
  const byKind = counters.byKind || {};
  const customerKinds = {};
  const testKinds = {};
  const autoKinds = {};
  for (const [ak, n] of Object.entries(counters.byActorKind || {})) {
    const [actor, kind] = ak.split("|");
    const bucket =
      actor === "internal_test"
        ? testKinds
        : actor === "automated_verification"
          ? autoKinds
          : customerKinds;
    bucket[kind] = (bucket[kind] || 0) + n;
  }

  return {
    schema: "luxora_savings_customer_telemetry_report_v2",
    atUtc: new Date().toISOString(),
    counters: byKind,
    byActor: counters.byActor || {},
    customerActivity: customerKinds,
    internalTestActivity: testKinds,
    automatedVerificationActivity: autoKinds,
    redemptionSemantics: {
      redemption_link_open:
        "Link opened/displayed — NOT a successful redemption",
      redemption_link_displayed: "Offer UI showed a redemption URL",
      offer_redeemed_mark: "Customer self-marked redeemed (unverified)",
      savings_confirmed: "Customer-attested savings amount only",
      doNotCountLinkAsSavings: true,
    },
    privacy: {
      conversationTextRetained: false,
      piiRetained: false,
      offerIdsHashed: true,
    },
    researchFeedbackNote:
      "Customer (not test/auto) views/saves/downloads inform Savings research priorities without retaining private conversations",
  };
}
