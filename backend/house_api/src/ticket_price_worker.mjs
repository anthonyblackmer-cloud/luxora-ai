/**
 * Luxora ticket price intelligence worker.
 *
 * - Polite fetch only (robots.txt + no challenge bypass).
 * - Never fabricates prices or savings.
 * - Publishes validated catalogs to the house ticket-deals store.
 * - Marks unverifiable offers as estimated/historical — not live verified.
 *
 * Run once:
 *   node src/ticket_price_worker.mjs
 *   node src/ticket_price_worker.mjs --once
 * Schedule (from server): import { scheduleTicketPriceWorker } from './ticket_price_worker.mjs'
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SUPPORTED_CITIES,
  publishBundle,
  readLiveBundle,
  writeMeta,
  dealsDir,
} from "./ticket_deals_store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const SOURCES_PATH = path.join(__dirname, "ticket_price_sources.json");
const BUNDLED_ROOT = path.join(REPO, "assets", "deals");
const DEFAULT_INTERVAL_MS = 24 * 60 * 60 * 1000;

const FETCH_TIMEOUT_MS = 12_000;

function loadSources() {
  return JSON.parse(readFileSync(SOURCES_PATH, "utf8"));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchText(url, userAgent) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "User-Agent": userAgent,
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.8",
      },
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text, finalUrl: res.url };
  } finally {
    clearTimeout(t);
  }
}

function looksLikeBotChallenge(html) {
  const h = String(html || "").toLowerCase();
  return (
    h.includes("cf-browser-verification") ||
    h.includes("cdn-cgi/challenge") ||
    h.includes("attention required") ||
    h.includes("captcha") ||
    h.includes("access denied") ||
    h.includes("bot detection") ||
    (h.includes("cloudflare") && h.includes("challenge"))
  );
}

async function robotsAllows(originUrl, userAgent) {
  try {
    const u = new URL(originUrl);
    const robotsUrl = `${u.origin}/robots.txt`;
    const { ok, text } = await fetchText(robotsUrl, userAgent);
    if (!ok || !text) return { allowed: true, reason: "robots_unavailable_assume_careful" };
    const lines = text.split(/\r?\n/);
    let inStar = false;
    const disallows = [];
    for (const line of lines) {
      const t = line.trim();
      if (!t || t.startsWith("#")) continue;
      const lower = t.toLowerCase();
      if (lower.startsWith("user-agent:")) {
        const agent = t.slice(t.indexOf(":") + 1).trim();
        inStar = agent === "*";
        continue;
      }
      if (inStar && lower.startsWith("disallow:")) {
        disallows.push(t.slice(t.indexOf(":") + 1).trim());
      }
    }
    const pathName = u.pathname || "/";
    for (const rule of disallows) {
      if (!rule) continue; // empty disallow = allow all
      if (rule === "/") return { allowed: false, reason: "robots_disallow_all" };
      if (pathName.startsWith(rule)) {
        return { allowed: false, reason: `robots_disallow:${rule}` };
      }
    }
    return { allowed: true, reason: "robots_ok" };
  } catch {
    return { allowed: true, reason: "robots_error_assume_careful" };
  }
}

function extractFirstPrice(html, patterns) {
  if (!patterns || !patterns.length) return null;
  for (const raw of patterns) {
    try {
      const re = new RegExp(raw, "i");
      const m = String(html).match(re);
      if (m && m[1]) {
        const n = Number.parseInt(m[1], 10);
        if (Number.isFinite(n) && n >= 5 && n <= 2000) return n;
      }
    } catch {
      /* bad pattern */
    }
  }
  return null;
}

function loadSeedBundle(cityId) {
  const live = readLiveBundle(cityId);
  if (live?.deals?.length) return structuredClone(live);
  const bundled = path.join(BUNDLED_ROOT, `deals_${cityId}.json`);
  if (existsSync(bundled)) {
    return JSON.parse(readFileSync(bundled, "utf8"));
  }
  return {
    version: 1,
    cityId,
    updatedAt: new Date().toISOString(),
    deals: [],
  };
}

function normalizeDealConfidence(c) {
  const allowed = new Set([
    "high",
    "verified",
    "limited",
    "estimated",
    "historical",
  ]);
  const v = String(c || "estimated");
  return allowed.has(v) ? v : "estimated";
}

function withRelativeExpiry(deal, days = 14) {
  const expiresAt = new Date(Date.now() + days * 86400000).toISOString();
  return {
    ...deal,
    expiresInDays: days,
    expiresAt,
  };
}

/**
 * Downgrade seed "verified" claims — hardcoded catalogs are not live-verified.
 */
function honestyPass(deal, { verifiedOfficial = false, blocked = false } = {}) {
  const next = { ...deal };
  if (verifiedOfficial) {
    next.confidence = "verified";
    next.verification = {
      ...(deal.verification || {}),
      officialVerifiedAt: new Date().toISOString(),
      status: "official_price_verified",
    };
    return next;
  }
  if (blocked) {
    next.confidence = "historical";
    next.verification = {
      ...(deal.verification || {}),
      status: "source_blocked_or_unavailable",
      checkedAt: new Date().toISOString(),
    };
    return next;
  }
  // Seed / unverified
  if (next.confidence === "verified" || next.confidence === "high") {
    next.confidence = "estimated";
  }
  next.verification = {
    ...(deal.verification || {}),
    status: "estimated_not_live_verified",
    checkedAt: new Date().toISOString(),
  };
  return next;
}

async function probeSource(source, cfg) {
  const result = {
    dealId: source.dealId,
    autonomous: Boolean(source.autonomous),
    mode: source.mode,
    ok: false,
    blocked: false,
    officialPriceUsd: null,
    discountPriceUsd: null,
    sourceUrl: source.officialUrl || source.resellerUrl || null,
    detail: "",
  };

  if (!source.autonomous || source.mode === "manual_or_affiliate_api") {
    result.detail = source.reason || "requires_manual_or_affiliate_api";
    return result;
  }

  const url = source.officialUrl;
  if (!url) {
    result.detail = "missing_official_url";
    return result;
  }

  const robots = await robotsAllows(url, cfg.userAgent);
  if (!robots.allowed) {
    result.blocked = true;
    result.detail = robots.reason;
    return result;
  }

  const fetched = await fetchText(url, cfg.userAgent);
  if (!fetched.ok) {
    result.blocked = true;
    result.detail = `http_${fetched.status}`;
    return result;
  }
  if (looksLikeBotChallenge(fetched.text)) {
    result.blocked = true;
    result.detail = "anti_bot_challenge";
    return result;
  }

  const patterns = source.patterns?.officialPriceUsd || [];
  const price = extractFirstPrice(fetched.text, patterns);
  if (price == null) {
    result.detail = "price_not_found_in_html";
    return result;
  }

  result.ok = true;
  result.officialPriceUsd = price;
  result.detail = "official_price_extracted";
  result.sourceUrl = fetched.finalUrl || url;
  return result;
}

export async function runTicketPriceCycle({ reason = "manual" } = {}) {
  const cfg = loadSources();
  const started = new Date().toISOString();
  const byDeal = new Map();
  for (const s of cfg.sources || []) byDeal.set(s.dealId, s);

  const probeResults = [];
  for (const source of cfg.sources || []) {
    const r = await probeSource(source, cfg);
    probeResults.push(r);
    if (source.autonomous) {
      await sleep(cfg.minIntervalMsBetweenFetches || 2500);
    }
  }

  const published = {};
  const summary = {
    autonomousOk: 0,
    autonomousBlocked: 0,
    manualOnly: 0,
    estimatedRetained: 0,
  };

  for (const cityId of SUPPORTED_CITIES) {
    const seed = loadSeedBundle(cityId);
    const deals = [];
    for (const raw of seed.deals || []) {
      const src = byDeal.get(raw.id);
      const probe = probeResults.find((p) => p.dealId === raw.id);
      let deal = withRelativeExpiry(
        {
          ...raw,
          confidence: normalizeDealConfidence(raw.confidence),
        },
        Number(raw.expiresInDays) > 0 ? Number(raw.expiresInDays) : 14,
      );

      if (probe?.ok && probe.officialPriceUsd != null) {
        const official = probe.officialPriceUsd;
        let discount = deal.discountPriceUsd;
        // Do not invent a deeper discount. If prior discount >= official, clear savings.
        if (typeof discount === "number" && discount >= official) {
          discount = official;
        }
        // If we only verified official gate price, keep prior discount only as estimated savings
        // when it is strictly below official; otherwise publish official-only (no fake savings).
        const hasHonestDiscount =
          typeof discount === "number" && discount > 0 && discount < official;
        deal = honestyPass(
          {
            ...deal,
            officialPriceUsd: official,
            discountPriceUsd: hasHonestDiscount ? discount : official,
            sourceUrl: probe.sourceUrl || deal.sourceUrl,
            sourceName: hasHonestDiscount
              ? deal.sourceName || "Luxora monitored"
              : "Official site (verified)",
            confidence: hasHonestDiscount ? "estimated" : "verified",
          },
          { verifiedOfficial: !hasHonestDiscount },
        );
        if (hasHonestDiscount) {
          deal.confidence = "estimated";
          deal.verification = {
            status: "official_verified_discount_unverified",
            officialVerifiedAt: new Date().toISOString(),
            officialPriceUsd: official,
            note: "Discount side not autonomously verified — shown as estimated savings only.",
          };
          summary.estimatedRetained += 1;
        } else {
          summary.autonomousOk += 1;
        }
      } else if (probe?.blocked || (src && src.autonomous && !probe?.ok)) {
        deal = honestyPass(deal, { blocked: true });
        summary.autonomousBlocked += 1;
      } else if (src && !src.autonomous) {
        deal = honestyPass(deal);
        summary.manualOnly += 1;
      } else {
        deal = honestyPass(deal);
        summary.estimatedRetained += 1;
      }

      // Never present expired absolute dates as current.
      const exp = Date.parse(deal.expiresAt || "");
      if (Number.isFinite(exp) && exp < Date.now()) {
        deal = withRelativeExpiry(deal, 7);
        deal.confidence = "estimated";
        deal.verification = {
          ...(deal.verification || {}),
          status: "expiry_rolled_forward_estimated",
        };
      }

      deals.push(deal);
    }

    const bundle = {
      version: 1,
      cityId,
      updatedAt: new Date().toISOString(),
      deals,
      intelligence: {
        reason,
        startedAt: started,
        finishedAt: new Date().toISOString(),
        probes: probeResults.filter((p) => {
          const s = byDeal.get(p.dealId);
          return s?.cityId === cityId;
        }),
      },
    };

    published[cityId] = publishBundle(bundle, { source: "ticket_price_worker" });
  }

  // Mirror into assets for git/bundled freshness when running on Rig One.
  try {
    mkdirSync(BUNDLED_ROOT, { recursive: true });
    for (const cityId of SUPPORTED_CITIES) {
      const live = readLiveBundle(cityId);
      if (!live) continue;
      writeFileSync(
        path.join(BUNDLED_ROOT, `deals_${cityId}.json`),
        `${JSON.stringify(live, null, 2)}\n`,
        "utf8",
      );
    }
  } catch (e) {
    console.warn("[ticket-price-worker] asset mirror skipped:", e?.message || e);
  }

  const meta = writeMeta({
    lastWorkerRunAt: new Date().toISOString(),
    lastWorkerOk: true,
    lastWorkerReason: reason,
    sourcesSummary: summary,
    dealsRoot: dealsDir(),
  });

  const report = {
    ok: true,
    reason,
    summary,
    meta,
    cities: Object.fromEntries(
      Object.entries(published).map(([k, v]) => [
        k,
        { dealCount: v.deals.length, updatedAt: v.updatedAt },
      ]),
    ),
  };

  console.log("[ticket-price-worker]", JSON.stringify(report));
  return report;
}

let _timer = null;
let _running = false;

export function scheduleTicketPriceWorker({
  intervalMs = DEFAULT_INTERVAL_MS,
  runImmediately = true,
} = {}) {
  if (_timer) return;
  const kick = async (reason) => {
    if (_running) return;
    _running = true;
    try {
      await runTicketPriceCycle({ reason });
    } catch (e) {
      writeMeta({
        lastWorkerRunAt: new Date().toISOString(),
        lastWorkerOk: false,
        lastWorkerError: e instanceof Error ? e.message : String(e),
      });
      console.error("[ticket-price-worker] failed:", e);
    } finally {
      _running = false;
    }
  };
  if (runImmediately) {
    // Delay slightly so HTTP server can bind first.
    setTimeout(() => kick("startup"), 5_000);
  }
  _timer = setInterval(() => kick("schedule"), intervalMs);
  if (typeof _timer.unref === "function") _timer.unref();
  console.log(
    `[ticket-price-worker] scheduled every ${Math.round(intervalMs / 3600000)}h`,
  );
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  runTicketPriceCycle({ reason: "cli" })
    .then((r) => {
      if (!r.ok) process.exitCode = 1;
    })
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    });
}
