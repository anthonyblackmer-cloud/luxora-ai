/**
 * On-disk ticket deal catalogs served by the Luxora house API.
 * Live files:   .local-luxora-server/ticket-deals/deals_{city}.json
 * History:      .local-luxora-server/ticket-deals/history/{city}/{iso}.json
 * Meta:         .local-luxora-server/ticket-deals/meta.json
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
  readdirSync,
  copyFileSync,
  unlinkSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const LOCAL = path.join(REPO, ".local-luxora-server");
const DEALS_ROOT = path.join(LOCAL, "ticket-deals");
const HISTORY_ROOT = path.join(DEALS_ROOT, "history");
const BUNDLED_ROOT = path.join(REPO, "assets", "deals");

/** Base cities always supported; UI destinations auto-enroll when seed/live exists. */
const BASE_SUPPORTED_CITIES = ["orlando", "miami"];

function discoverDealCities() {
  const ids = new Set(BASE_SUPPORTED_CITIES);
  try {
    const {
      UI_SUPPORTED_DESTINATIONS,
    } = requireCompatibleRegistry();
    for (const d of UI_SUPPORTED_DESTINATIONS || []) {
      if (d?.cityId) ids.add(d.cityId);
    }
  } catch {
    /* registry optional at cold import */
  }
  // Include any on-disk live or bundled catalogs
  for (const root of [DEALS_ROOT, BUNDLED_ROOT]) {
    try {
      if (!existsSync(root)) continue;
      for (const f of readdirSync(root)) {
        const m = /^deals_([a-z0-9-]+)\.json$/i.exec(f);
        if (m) ids.add(m[1]);
      }
    } catch {
      /* ignore */
    }
  }
  return [...ids];
}

function requireCompatibleRegistry() {
  // ESM sync import via createRequire pattern avoided — dynamic read of registry file
  // is done lazily in getter; for module load use static UI list mirror.
  return {
    UI_SUPPORTED_DESTINATIONS: [
      { cityId: "orlando" },
      { cityId: "miami" },
      { cityId: "florida-keys" },
      { cityId: "tampa-bay" },
      { cityId: "st-augustine" },
      { cityId: "naples" },
      { cityId: "destin-30a" },
      { cityId: "vegas" },
      { cityId: "nyc" },
    ],
  };
}

/** Mutable list refreshed when dealsDir() / publish runs. */
export let SUPPORTED_CITIES = discoverDealCities();

export function refreshSupportedCities() {
  SUPPORTED_CITIES = discoverDealCities();
  return SUPPORTED_CITIES;
}

export function ensureCityEnrolled(cityId) {
  refreshSupportedCities();
  if (!SUPPORTED_CITIES.includes(cityId)) {
    SUPPORTED_CITIES = [...SUPPORTED_CITIES, cityId];
  }
  // Seed empty live bundle if missing so publish/worker can proceed
  const p = livePath(cityId);
  if (!existsSync(p) && !existsSync(path.join(BUNDLED_ROOT, `deals_${cityId}.json`))) {
    const seed = {
      version: 1,
      cityId,
      updatedAt: new Date().toISOString(),
      deals: [],
      savingsIntelligence: {
        enrolledAtUtc: new Date().toISOString(),
        note: "Auto-enrolled for Savings Intelligence — offers populate via ticket_price_worker",
      },
    };
    writeFileSync(p, `${JSON.stringify(seed, null, 2)}\n`, "utf8");
  }
  return cityId;
}

export function dealsDir() {
  mkdirSync(DEALS_ROOT, { recursive: true });
  mkdirSync(HISTORY_ROOT, { recursive: true });
  return DEALS_ROOT;
}

export function livePath(cityId) {
  return path.join(dealsDir(), `deals_${cityId}.json`);
}

export function metaPath() {
  return path.join(dealsDir(), "meta.json");
}

export function readMeta() {
  const p = metaPath();
  if (!existsSync(p)) {
    return {
      lastWorkerRunAt: null,
      lastPublishAt: null,
      lastWorkerOk: null,
      sourcesSummary: {},
    };
  }
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return {
      lastWorkerRunAt: null,
      lastPublishAt: null,
      lastWorkerOk: null,
      sourcesSummary: {},
    };
  }
}

export function writeMeta(patch) {
  const next = { ...readMeta(), ...patch, updatedAt: new Date().toISOString() };
  writeFileSync(metaPath(), `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

export function readLiveBundle(cityId) {
  const p = livePath(cityId);
  if (existsSync(p)) {
    try {
      return JSON.parse(readFileSync(p, "utf8"));
    } catch {
      return null;
    }
  }
  const bundled = path.join(BUNDLED_ROOT, `deals_${cityId}.json`);
  if (existsSync(bundled)) {
    try {
      return JSON.parse(readFileSync(bundled, "utf8"));
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Atomically publish a city bundle and keep an audit copy.
 * Does not invent deals — caller must supply the validated payload.
 */
/** Collapse duplicate customer offers (hard id + soft merchant/benefit fingerprint). */
function dedupeDeals(deals = []) {
  const byId = new Map();
  const byFp = new Map();
  const out = [];
  for (const raw of deals) {
    if (!raw || typeof raw !== "object") continue;
    const id = String(raw.id || "");
    if (id && byId.has(id)) continue;
    const fp = [
      String(raw.merchant || raw.sourceName || "")
        .toLowerCase()
        .trim(),
      String(raw.title || "")
        .toLowerCase()
        .trim(),
      raw.percentOff ?? "",
      raw.offerKind || "",
      String(raw.eligibility || "")
        .toLowerCase()
        .trim(),
      String(raw.cityId || ""),
    ].join("|");
    // Soft-dedupe all rows — not only typed kinds — so public feed matches Concierge.
    if (byFp.has(fp)) continue;
    if (id) byId.set(id, true);
    byFp.set(fp, true);
    out.push(raw);
  }
  return out;
}

export function publishBundle(bundle, { source = "worker" } = {}) {
  if (!bundle || !bundle.cityId || !Array.isArray(bundle.deals)) {
    throw new Error("invalid_bundle");
  }
  const cityId = String(bundle.cityId);
  ensureCityEnrolled(cityId);
  if (!SUPPORTED_CITIES.includes(cityId)) {
    throw new Error(`unsupported_city:${cityId}`);
  }

  const stamped = {
    ...bundle,
    deals: dedupeDeals(bundle.deals),
    version: bundle.version ?? 1,
    updatedAt: bundle.updatedAt || new Date().toISOString(),
    publishedBy: source,
  };

  const target = livePath(cityId);
  const tmp = `${target}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(stamped, null, 2)}\n`, "utf8");
  renameSync(tmp, target);

  const histDir = path.join(HISTORY_ROOT, cityId);
  mkdirSync(histDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  copyFileSync(target, path.join(histDir, `${stamp}.json`));
  trimHistory(cityId, 60);

  writeMeta({
    lastPublishAt: new Date().toISOString(),
    [`lastPublish_${cityId}`]: stamped.updatedAt,
  });

  return stamped;
}

export function trimHistory(cityId, keep = 60) {
  const histDir = path.join(HISTORY_ROOT, cityId);
  if (!existsSync(histDir)) return;
  const files = readdirSync(histDir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  while (files.length > keep) {
    const drop = files.shift();
    try {
      unlinkSync(path.join(histDir, drop));
    } catch {
      break;
    }
  }
}

export function statusSnapshot() {
  refreshSupportedCities();
  const meta = readMeta();
  const cities = {};
  for (const cityId of SUPPORTED_CITIES) {
    const live = readLiveBundle(cityId);
    cities[cityId] = live
      ? {
          dealCount: Array.isArray(live.deals) ? live.deals.length : 0,
          updatedAt: live.updatedAt || null,
          publishedBy: live.publishedBy || null,
        }
      : { dealCount: 0, updatedAt: null, publishedBy: null };
  }
  return {
    ok: true,
    root: DEALS_ROOT,
    meta,
    cities,
  };
}
