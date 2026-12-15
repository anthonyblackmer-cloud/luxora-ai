/**
 * Persistent merchant research queue + resource-aware probe budgeting.
 * Unprocessed merchants are retained across cycles — never discarded by a fixed cap.
 * Verification standards are unchanged; this only schedules authorized polite fetches.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadEducationState,
  isMerchantDirectUnderperforming,
  merchantDirectPromoPathBudget,
} from "./savings_research_education.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const QUEUE_DIR = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "savings",
  "merchant_research_queue",
);
const QUEUE_FP = path.join(QUEUE_DIR, "queue.json");
const BUDGET_FP = path.join(QUEUE_DIR, "budget_latest.json");

/** Customer-value categories that should rise when knowledge is thin. */
export const HIGH_VALUE_DEFICIENCY_CATEGORIES = Object.freeze([
  "accommodation",
  "dining",
  "recreation",
  "family_packages",
  "entertainment",
  "seasonal_promos",
]);

/** Deeper authorized promo paths for merchant-direct probes. */
export const MERCHANT_DIRECT_PROMO_PATHS = Object.freeze([
  "/specials",
  "/deals",
  "/packages",
  "/offers",
  "/promotions",
  "/promo",
  "/coupons",
  "/coupon",
  "/seasonal",
  "/rates",
  "/special-offers",
  "/visitor",
  "/partners",
  "/groupons", // rare; still public path if present
  "/stay",
  "/dining",
  "/events",
  "/calendar",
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

function merchantKey(m) {
  const host = String(m.host || "")
    .toLowerCase()
    .replace(/^www\./, "");
  const url = String(m.url || "")
    .toLowerCase()
    .split("#")[0]
    .replace(/\/$/, "");
  const city = String(m.cityId || "unknown").toLowerCase();
  return `${city}|${host || url}|${String(m.savingsCategory || "")}`;
}

function emptyQueue() {
  return {
    schema: "luxora_merchant_research_queue_v1",
    updatedAt: new Date().toISOString(),
    items: [],
    stats: {
      enqueued: 0,
      completed: 0,
      restricted: 0,
      deferred: 0,
      probedThisProcess: 0,
    },
  };
}

export function loadMerchantResearchQueue() {
  const q = readJson(QUEUE_FP, null);
  if (q?.schema === "luxora_merchant_research_queue_v1" && Array.isArray(q.items)) {
    return q;
  }
  const fresh = emptyQueue();
  writeJson(QUEUE_FP, fresh);
  return fresh;
}

export function saveMerchantResearchQueue(queue) {
  const next = {
    ...queue,
    schema: "luxora_merchant_research_queue_v1",
    updatedAt: new Date().toISOString(),
  };
  writeJson(QUEUE_FP, next);
  return next;
}

/**
 * Snapshot system + research constraints for this cycle's probe budget.
 * Soft ceilings protect infrastructure; leftovers stay queued.
 */
export function computeResourceAwareProbeBudget({
  minIntervalMs = 2500,
  softCycleBudgetMs = 12 * 60 * 1000,
  reservedCustomerMs = 90_000,
  floor = 6,
  absoluteCeiling = 120,
  concurrentResearchBusy = false,
} = {}) {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const freeRatio = totalMem > 0 ? freeMem / totalMem : 0.5;
  const load = os.loadavg?.()?.[0];
  const cpus = Math.max(1, os.cpus()?.length || 2);

  let availableMs = Math.max(60_000, softCycleBudgetMs - reservedCustomerMs);
  if (concurrentResearchBusy) availableMs = Math.floor(availableMs * 0.55);
  if (freeRatio < 0.12) availableMs = Math.floor(availableMs * 0.45);
  else if (freeRatio < 0.2) availableMs = Math.floor(availableMs * 0.7);
  if (Number.isFinite(load) && load > cpus * 1.6) {
    availableMs = Math.floor(availableMs * 0.5);
  }

  // Each merchant probe may hit homepage + several promo paths.
  const estimatedFetchPerMerchant = 1 + 3;
  const interval = Math.max(1500, Number(minIntervalMs) || 2500);
  const raw = Math.floor(availableMs / (interval * estimatedFetchPerMerchant));
  const budget = Math.max(floor, Math.min(absoluteCeiling, raw));

  const snapshot = {
    schema: "luxora_probe_budget_v1",
    atUtc: new Date().toISOString(),
    budget,
    floor,
    absoluteCeiling,
    availableMs,
    minIntervalMs: interval,
    freeMemMb: Math.round(freeMem / (1024 * 1024)),
    freeRatio: Math.round(freeRatio * 1000) / 1000,
    load1m: Number.isFinite(load) ? Math.round(load * 100) / 100 : null,
    cpus,
    concurrentResearchBusy,
    note: "Budget schedules probes; unprocessed merchants remain queued — not discarded",
  };
  writeJson(BUDGET_FP, snapshot);
  return snapshot;
}

function loadDeficiencyWeights() {
  const weights = Object.create(null);
  const fp = path.join(
    REPO,
    ".local-luxora-server",
    "intelligence",
    "savings",
    "knowledge_deficiencies.jsonl",
  );
  try {
    if (!fs.existsSync(fp)) return weights;
    const lines = fs.readFileSync(fp, "utf8").split(/\n/).filter(Boolean).slice(-200);
    for (const line of lines) {
      let row;
      try {
        row = JSON.parse(line);
      } catch {
        continue;
      }
      const city = String(row.cityId || "").toLowerCase();
      for (const cat of row.categories || []) {
        const key = `${city}|${String(cat).toLowerCase()}`;
        weights[key] = (weights[key] || 0) + 1;
      }
      if (city) weights[`${city}|*`] = (weights[`${city}|*`] || 0) + 1;
    }
  } catch {
    /* optional */
  }
  return weights;
}

function methodEffectivenessBoost(category) {
  try {
    if (isMerchantDirectUnderperforming()) return -12;
    const state = loadEducationState();
    const cm = state.categoryMethodYield || {};
    // categoryMethodYield keys are "category|method"
    let best = null;
    for (const [ck, row] of Object.entries(cm)) {
      if (!ck.startsWith(`${category}|`)) continue;
      if (!/merchant_direct/i.test(row.method || ck)) continue;
      if (!best || (row.trials || 0) > (best.trials || 0)) best = row;
    }
    if (!best || !best.trials) return 0;
    const uniqueRate =
      (best.uniqueVerified || 0) / Math.max(1, best.trials);
    if (uniqueRate > 0) return Math.round(uniqueRate * 20);
    // Zero unique yield after meaningful trials → deprioritize merchant-direct
    return best.trials >= 8 ? -8 : -2;
  } catch {
    return 0;
  }
}

/** Promo path list sized by measured merchant-direct effectiveness. */
export function activeMerchantDirectPromoPaths() {
  const n = merchantDirectPromoPathBudget();
  return MERCHANT_DIRECT_PROMO_PATHS.slice(0, Math.max(1, n));
}

/**
 * Priority for queue ordering — deficiency, demand, category value, effectiveness.
 */
export function scoreMerchantResearchPriority(merchant, { deficiencyWeights } = {}) {
  const city = String(merchant.cityId || "").toLowerCase();
  const cat = String(merchant.savingsCategory || "seasonal_promos").toLowerCase();
  const weights = deficiencyWeights || loadDeficiencyWeights();
  let score = 10;
  if (HIGH_VALUE_DEFICIENCY_CATEGORIES.includes(cat)) score += 28;
  if (/accommodation|bed|b&b|inn|lodg/i.test(`${cat} ${merchant.merchant || ""}`)) {
    score += 18;
  }
  if (/dining|restaurant/i.test(`${cat} ${merchant.merchant || ""}`)) score += 16;
  if (/mini[\s-]?golf|putt|recreation|family/i.test(`${cat} ${merchant.merchant || ""}`)) {
    score += 16;
  }
  score += Math.min(40, (weights[`${city}|${cat}`] || 0) * 8);
  score += Math.min(20, (weights[`${city}|*`] || 0) * 2);
  score += methodEffectivenessBoost(cat);
  if (merchant.needsVerification) score += 12;
  if (merchant.publicEmail) score += 6;
  if (merchant.attempts > 0) score -= Math.min(15, merchant.attempts * 3);
  // After failed merchant-direct with public email, prefer MR pipeline over re-probe
  if (merchant.preferMerchantRelations || merchant.mrHandoff) score -= 25;
  if (isMerchantDirectUnderperforming() && !merchant.publicEmail) score -= 10;
  return score;
}

/**
 * Enqueue merchants. Existing pending items are re-scored; completed hosts can re-enter after cooldown.
 */
export function enqueueMerchantsForResearch(merchants = [], { source = "discovery" } = {}) {
  const queue = loadMerchantResearchQueue();
  const byKey = new Map(queue.items.map((it) => [it.key, it]));
  const deficiencyWeights = loadDeficiencyWeights();
  const now = new Date().toISOString();
  let added = 0;
  let updated = 0;

  for (const raw of merchants) {
    if (!raw?.url && !raw?.host) continue;
    const key = merchantKey(raw);
    const existing = byKey.get(key);
    const priorityScore = scoreMerchantResearchPriority(
      { ...raw, attempts: existing?.attempts || 0 },
      { deficiencyWeights },
    );
    if (existing) {
      if (
        existing.status === "completed" ||
        existing.status === "restricted" ||
        existing.status === "mr_handoff"
      ) {
        const last = Date.parse(
          existing.cooldownUntil ||
            existing.lastAttemptAt ||
            existing.completedAt ||
            0,
        );
        const cooldownMs =
          existing.status === "mr_handoff"
            ? 30 * 86400000
            : existing.status === "restricted"
              ? 21 * 86400000
              : 14 * 86400000;
        if (Number.isFinite(last) && Date.now() - last < cooldownMs) continue;
        // Do not auto-requeue MR handoff hosts for merchant-direct thrashing
        if (existing.status === "mr_handoff" || existing.preferMerchantRelations) {
          continue;
        }
        existing.status = "pending";
        existing.attempts = existing.attempts || 0;
      }
      existing.priorityScore = priorityScore;
      existing.merchant = raw.merchant || existing.merchant;
      existing.url = raw.url || existing.url;
      existing.savingsCategory = raw.savingsCategory || existing.savingsCategory;
      existing.updatedAt = now;
      existing.source = source;
      updated += 1;
      continue;
    }
    const item = {
      id: `mrq-${Buffer.from(key).toString("base64url").slice(0, 18)}`,
      key,
      merchant: raw.merchant || raw.host || "merchant",
      url: raw.url,
      host: raw.host || null,
      cityId: raw.cityId || null,
      savingsCategory: raw.savingsCategory || "seasonal_promos",
      priorityScore,
      status: "pending",
      attempts: 0,
      enqueuedAt: now,
      updatedAt: now,
      source,
      publicEmail: raw.publicEmail || raw.email || null,
      needsVerification: Boolean(raw.needsVerification),
    };
    byKey.set(key, item);
    queue.items.push(item);
    added += 1;
    queue.stats.enqueued = (queue.stats.enqueued || 0) + 1;
  }

  saveMerchantResearchQueue(queue);
  return { added, updated, pending: queue.items.filter((i) => i.status === "pending").length };
}

/**
 * Select next merchants to probe this cycle from persistent queue + fresh discoveries.
 * Fresh discoveries are enqueued first; selection is resource-budgeted.
 */
export function selectMerchantsForResourceAwareProbe(
  discoveredMerchants = [],
  {
    minIntervalMs = 2500,
    softCycleBudgetMs,
    concurrentResearchBusy = false,
    cityId = null,
    preferCategories = HIGH_VALUE_DEFICIENCY_CATEGORIES,
  } = {},
) {
  const enqueueResult = enqueueMerchantsForResearch(discoveredMerchants, {
    source: "cycle_discovery",
  });
  const budgetSnap = computeResourceAwareProbeBudget({
    minIntervalMs,
    softCycleBudgetMs,
    concurrentResearchBusy,
  });
  const queue = loadMerchantResearchQueue();
  const deficiencyWeights = loadDeficiencyWeights();

  const nowMs = Date.now();
  const underperforming = isMerchantDirectUnderperforming();
  // When merchant-direct is underperforming, cut cycle probe budget sharply
  if (underperforming) {
    budgetSnap.budget = Math.max(
      2,
      Math.min(budgetSnap.budget, Math.floor(budgetSnap.floor / 2) || 3),
    );
    budgetSnap.merchantDirectUnderperforming = true;
    budgetSnap.note =
      "Merchant-direct underperforming — reduced probe budget; leftovers stay queued for MR / alternate methods";
  }

  const pending = queue.items
    .filter((i) => i.status === "pending" || i.status === "deferred")
    .filter((i) => !i.preferMerchantRelations && i.status !== "mr_handoff")
    .filter((i) => {
      const cool = Date.parse(i.cooldownUntil || "");
      return !Number.isFinite(cool) || cool <= nowMs;
    })
    .filter((i) => !cityId || i.cityId === cityId)
    .map((i) => ({
      ...i,
      priorityScore: scoreMerchantResearchPriority(i, { deficiencyWeights }),
    }));

  // Fair category balance within the budget
  pending.sort((a, b) => b.priorityScore - a.priorityScore);
  const byCat = new Map();
  for (const p of pending) {
    const cat = p.savingsCategory || "seasonal_promos";
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(p);
  }
  // Prefer high-value deficiency categories first in round-robin
  const cats = [
    ...preferCategories.filter((c) => byCat.has(c)),
    ...[...byCat.keys()].filter((c) => !preferCategories.includes(c)).sort(),
  ];
  const selected = [];
  const used = new Set();
  let guard = 0;
  while (selected.length < budgetSnap.budget && guard < pending.length * 2) {
    guard += 1;
    let progressed = false;
    for (const cat of cats) {
      if (selected.length >= budgetSnap.budget) break;
      const list = byCat.get(cat) || [];
      const next = list.find((m) => !used.has(m.key));
      if (!next) continue;
      used.add(next.key);
      selected.push(next);
      progressed = true;
    }
    if (!progressed) break;
  }

  // Mark selected as in_progress checkpoint
  const now = new Date().toISOString();
  for (const s of selected) {
    const item = queue.items.find((i) => i.key === s.key);
    if (!item) continue;
    item.status = "in_progress";
    item.attempts = (item.attempts || 0) + 1;
    item.lastAttemptAt = now;
    item.updatedAt = now;
  }
  queue.stats.probedThisProcess = (queue.stats.probedThisProcess || 0) + selected.length;
  saveMerchantResearchQueue(queue);

  return {
    merchants: selected.map((s) => ({
      merchant: s.merchant,
      url: s.url,
      host: s.host,
      savingsCategory: s.savingsCategory,
      cityId: s.cityId,
      queueId: s.id,
      priorityScore: s.priorityScore,
      ephemeralEval: true,
    })),
    budget: budgetSnap,
    enqueueResult,
    pendingRemaining: pending.length - selected.length,
    queuePendingTotal: queue.items.filter((i) => i.status === "pending").length,
  };
}

export function markMerchantResearchResult(
  queueIdOrKey,
  { outcome, detail, publicEmail = null, mrHandoff = false } = {},
) {
  const queue = loadMerchantResearchQueue();
  const item = queue.items.find(
    (i) => i.id === queueIdOrKey || i.key === queueIdOrKey,
  );
  if (!item) return null;
  const now = new Date().toISOString();
  item.updatedAt = now;
  item.lastAttemptAt = now;
  item.lastOutcome = outcome || null;
  item.lastDetail = detail || null;
  if (publicEmail) item.publicEmail = publicEmail;
  if (mrHandoff || outcome === "mr_handoff") {
    item.mrHandoff = true;
    item.preferMerchantRelations = true;
    item.status = "mr_handoff";
    item.completedAt = now;
    queue.stats.mrHandoff = (queue.stats.mrHandoff || 0) + 1;
    queue.stats.completed = (queue.stats.completed || 0) + 1;
  } else if (
    outcome === "verified" ||
    outcome === "completed" ||
    outcome === "empty"
  ) {
    item.status = "completed";
    item.completedAt = now;
    // Empty merchant-direct: long cooldown — do not thrash same hosts
    if (outcome === "empty") {
      item.cooldownUntil = new Date(
        Date.now() + 21 * 86400000,
      ).toISOString();
      item.preferMerchantRelations = Boolean(item.publicEmail);
    }
    queue.stats.completed = (queue.stats.completed || 0) + 1;
  } else if (outcome === "restricted" || outcome === "robots" || outcome === "bot") {
    item.status = "restricted";
    item.cooldownUntil = new Date(
      Date.now() + 21 * 86400000,
    ).toISOString();
    item.preferMerchantRelations = Boolean(item.publicEmail);
    queue.stats.restricted = (queue.stats.restricted || 0) + 1;
  } else if (outcome === "deferred") {
    item.status = "deferred";
    queue.stats.deferred = (queue.stats.deferred || 0) + 1;
  } else {
    item.status = "pending";
  }
  saveMerchantResearchQueue(queue);
  return item;
}

/**
 * Merchants that failed online research and should enter MR email verification drafts.
 */
export function listMerchantRelationsHandoffCandidates({ limit = 20 } = {}) {
  const queue = loadMerchantResearchQueue();
  return queue.items
    .filter(
      (i) =>
        (i.mrHandoff || i.preferMerchantRelations) &&
        i.publicEmail &&
        i.status !== "verified",
    )
    .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))
    .slice(0, limit)
    .map((i) => ({
      merchantName: i.merchant,
      email: i.publicEmail,
      url: i.url,
      cityId: i.cityId,
      savingsCategory: i.savingsCategory,
      onlineOutcome: i.lastOutcome || "extraction_or_interpretation_gap",
      fetchedOk: i.lastOutcome === "empty",
      claims: [],
    }));
}

export function merchantResearchQueueSnapshot() {
  const queue = loadMerchantResearchQueue();
  const byStatus = {};
  for (const it of queue.items) {
    byStatus[it.status] = (byStatus[it.status] || 0) + 1;
  }
  return {
    updatedAt: queue.updatedAt,
    total: queue.items.length,
    byStatus,
    stats: queue.stats,
    topPending: queue.items
      .filter((i) => i.status === "pending" || i.status === "deferred")
      .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))
      .slice(0, 12)
      .map((i) => ({
        merchant: i.merchant,
        cityId: i.cityId,
        category: i.savingsCategory,
        priorityScore: i.priorityScore,
        attempts: i.attempts,
      })),
    latestBudget: readJson(BUDGET_FP, null),
  };
}
