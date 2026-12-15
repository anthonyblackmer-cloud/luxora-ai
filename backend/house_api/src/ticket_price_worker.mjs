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
  refreshSupportedCities,
  ensureCityEnrolled,
} from "./ticket_deals_store.mjs";
import {
  extractPromoCandidates,
  tourismPromoSourcesForCity,
  normalizeOfferFields,
  recordSavingsResearchEvent,
  isCustomerFacingOffer,
} from "./savings_intelligence.mjs";
import {
  prioritizeCitiesForSavingsResearch,
  discoverMerchantsForCity,
  maintainExistingOffers,
  isOfferDueForMaintenance,
} from "./savings_merchant_discovery.mjs";
import {
  extractVerifiedPromoClaims,
  claimsToDealRows,
  diagnoseDiscoveryOutcome,
} from "./savings_promo_verification.mjs";
import {
  recordResearchTrial,
  shouldSkipSource,
  buildEducationReport,
  isMerchantDirectUnderperforming,
} from "./savings_research_education.mjs";
import { runOrlandoSurroundsEvaluation } from "./savings_orlando_evaluation.mjs";
import { inferSavingsCategory } from "./savings_categories.mjs";
import { researchEligibleCityIds } from "./luxora_intelligence/destination_registry.mjs";
import {
  handoffOnlineResearchGapsToMerchantRelations,
  extractPublicEmails,
} from "./merchant_relations.mjs";
import { listMerchantRelationsHandoffCandidates } from "./savings_merchant_research_queue.mjs";

const GEO_DEFICIENCY_CITIES = Object.freeze([
  "florida-keys",
  "naples",
  "destin-30a",
  "nyc",
]);

/**
 * Re-fetch due offer sources and return content checks for maintenance.
 * Resource-efficient: only offers due by volatility schedule; capped per city.
 */
async function collectMaintenanceContentChecks(
  deals,
  { userAgent, minIntervalMs = 2500, maxFetches = 8 } = {},
) {
  const due = (deals || []).filter((d) => isOfferDueForMaintenance(d));
  const checks = [];
  let fetches = 0;
  for (const deal of due) {
    if (fetches >= maxFetches) break;
    const url = deal.redemptionUrl || deal.sourceUrl;
    if (!url || shouldSkipSource(url)) continue;
    try {
      const robots = await robotsAllows(url, userAgent);
      if (!robots.allowed) {
        checks.push({ offerId: deal.id, unavailable: true });
        continue;
      }
      const fetched = await fetchText(url, userAgent);
      fetches += 1;
      if (!fetched.ok || looksLikeBotChallenge(fetched.text)) {
        checks.push({ offerId: deal.id, unavailable: true });
      } else {
        checks.push({ offerId: deal.id, text: fetched.text });
      }
      await sleep(minIntervalMs);
    } catch {
      checks.push({ offerId: deal.id, unavailable: true });
    }
  }
  return checks;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const SOURCES_PATH = path.join(__dirname, "ticket_price_sources.json");
const BUNDLED_ROOT = path.join(REPO, "assets", "deals");
/** Full comprehensive cycle (discovery + verification + maintenance + Orlando eval). */
const DEFAULT_INTERVAL_MS = 24 * 60 * 60 * 1000;
/** Lightweight pass: offer revalidation + Merchant Relations draft processing only. */
const LIGHTWEIGHT_INTERVAL_MS = 6 * 60 * 60 * 1000;

const FETCH_TIMEOUT_MS = 12_000;

function loadSources() {
  return JSON.parse(readFileSync(SOURCES_PATH, "utf8"));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function politeFetchText(url, userAgent) {
  return fetchText(url, userAgent);
}

export async function politeRobotsAllows(originUrl, userAgent) {
  return robotsAllows(originUrl, userAgent);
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

const TYPED_VERIFIED_KINDS = new Set([
  "verified_monetary_discount",
  "verified_percentage_discount",
  "verified_complimentary_benefit",
  "verified_promotional_package",
  "verified_selection_dependent",
  "eligibility_restricted_offer",
  "free_experience",
  "permanent_free_amenity",
]);

/**
 * Downgrade seed "verified" claims — hardcoded catalogs are not live-verified.
 * Never demote typed Savings Intelligence promotions / amenities that were
 * already verified from official source evidence.
 */
function honestyPass(deal, { verifiedOfficial = false, blocked = false } = {}) {
  const next = { ...deal };
  const kind = String(next.offerKind || "");
  const st = String(next.verification?.status || next.verificationStatus || "");
  const alreadyTypedVerified =
    TYPED_VERIFIED_KINDS.has(kind) &&
    (st === "verified_active" ||
      next.confidence === "verified" ||
      next.customerFacing === true);

  if (verifiedOfficial) {
    // Do not overwrite a typed promo with gate-price-only status
    if (alreadyTypedVerified && kind !== "official_standard_pricing") {
      return next;
    }
    next.confidence = "verified";
    next.verification = {
      ...(deal.verification || {}),
      officialVerifiedAt: new Date().toISOString(),
      status: "official_price_verified",
    };
    return next;
  }
  if (blocked) {
    // Preserve typed verified promos even if a parallel admission seed is blocked
    if (alreadyTypedVerified) return next;
    next.confidence = "historical";
    next.verification = {
      ...(deal.verification || {}),
      status: "source_blocked_or_unavailable",
      checkedAt: new Date().toISOString(),
    };
    return next;
  }
  if (alreadyTypedVerified) {
    next.confidence = "verified";
    next.customerFacing = true;
    next.verification = {
      ...(deal.verification || {}),
      status: "verified_active",
      checkedAt: new Date().toISOString(),
    };
    return next;
  }
  // Seed / unverified admission rows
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
    promoClaims: [],
    promoDeals: [],
    discoveryOutcome: null,
    sourceUrl: source.officialUrl || source.resellerUrl || null,
    detail: "",
  };

  if (!source.autonomous || source.mode === "manual_or_affiliate_api") {
    result.detail = source.reason || "requires_manual_or_affiliate_api";
    result.discoveryOutcome = "source_access_restrictions_manual_or_affiliate";
    return result;
  }

  const url = source.officialUrl;
  if (!url) {
    result.detail = "missing_official_url";
    return result;
  }

  if (shouldSkipSource(url)) {
    result.blocked = true;
    result.detail = "paused_after_repeated_failures";
    result.discoveryOutcome = "source_access_restrictions_paused";
    return result;
  }

  const robots = await robotsAllows(url, cfg.userAgent);
  if (!robots.allowed) {
    result.blocked = true;
    result.detail = robots.reason;
    result.discoveryOutcome = diagnoseDiscoveryOutcome({ robotsDenied: true });
    recordResearchTrial({
      method: "ticket_probe_official",
      sourceUrl: url,
      dealId: source.dealId,
      robotsDenied: true,
      fetchedOk: false,
    });
    return result;
  }

  try {
    const fetched = await fetchText(url, cfg.userAgent);
    if (!fetched.ok) {
      result.blocked = true;
      result.detail = `http_${fetched.status}`;
      result.discoveryOutcome = diagnoseDiscoveryOutcome({
        fetchedOk: false,
        blocked: true,
      });
      recordResearchTrial({
        method: "ticket_probe_official",
        sourceUrl: url,
        dealId: source.dealId,
        fetchedOk: false,
        blocked: true,
      });
      return result;
    }
    if (looksLikeBotChallenge(fetched.text)) {
      result.blocked = true;
      result.detail = "anti_bot_challenge";
      result.discoveryOutcome = diagnoseDiscoveryOutcome({
        fetchedOk: true,
        botChallenge: true,
      });
      recordResearchTrial({
        method: "ticket_probe_official",
        sourceUrl: url,
        dealId: source.dealId,
        fetchedOk: true,
        botChallenge: true,
      });
      return result;
    }

    // Typed promo verification (%, complimentary, packages, monetary pairs)
    const claims = extractVerifiedPromoClaims(fetched.text, {
      cityId: source.cityId,
      sourceId: source.dealId,
      sourceUrl: fetched.finalUrl || url,
      merchant: source.title || source.dealId,
    });
    result.promoClaims = claims;
    result.promoDeals = claimsToDealRows(claims, { cityId: source.cityId });
    // Public emails only — for Merchant Relations handoff when online promo verify fails
    result.publicEmails = extractPublicEmails(fetched.text).slice(0, 3);
    result.outcome = null; // filled below via discoveryOutcome

    const patterns = source.patterns?.officialPriceUsd || [];
    const price = extractFirstPrice(fetched.text, patterns);
    if (price == null) {
      result.detail =
        claims.length > 0 ? "promo_claims_without_gate_price" : "price_not_found_in_html";
      result.ok = claims.length > 0;
      result.sourceUrl = fetched.finalUrl || url;
      result.discoveryOutcome = diagnoseDiscoveryOutcome({
        fetchedOk: true,
        claims,
        priceNotFound: true,
      });
      recordResearchTrial({
        method: "ticket_probe_official",
        sourceUrl: url,
        dealId: source.dealId,
        fetchedOk: true,
        claims,
        priceNotFound: true,
      });
      return result;
    }

    result.ok = true;
    result.officialPriceUsd = price;
    result.detail =
      claims.length > 0
        ? "official_price_and_promo_claims"
        : "official_price_extracted";
    result.sourceUrl = fetched.finalUrl || url;
    result.discoveryOutcome = diagnoseDiscoveryOutcome({
      fetchedOk: true,
      claims,
      officialPriceOnly: claims.length === 0,
    });
    recordResearchTrial({
      method: "ticket_probe_official",
      sourceUrl: url,
      dealId: source.dealId,
      fetchedOk: true,
      claims,
      officialPriceOnly: claims.length === 0,
    });
    return result;
  } catch (e) {
    result.blocked = true;
    result.detail =
      e?.name === "AbortError" || /aborted/i.test(String(e?.message || e))
        ? "fetch_timeout"
        : `fetch_error:${e instanceof Error ? e.message : String(e)}`;
    result.discoveryOutcome = diagnoseDiscoveryOutcome({
      fetchedOk: false,
      blocked: true,
    });
    recordResearchTrial({
      method: "ticket_probe_official",
      sourceUrl: url,
      dealId: source.dealId,
      fetchedOk: false,
      blocked: true,
      detail: result.detail,
    });
    return result;
  }
}

async function discoverTourismPromoCandidates(cityId, cfg) {
  const found = [];
  const sources = tourismPromoSourcesForCity(cityId).slice(0, 3);
  for (const src of sources) {
    try {
      const robots = await robotsAllows(src.url, cfg.userAgent);
      if (!robots.allowed) continue;
      const fetched = await fetchText(src.url, cfg.userAgent);
      if (!fetched.ok || looksLikeBotChallenge(fetched.text)) continue;
      const cands = extractPromoCandidates(fetched.text, {
        cityId,
        sourceId: src.id,
        sourceUrl: src.url,
      });
      found.push(...cands);
    } catch {
      /* polite skip */
    }
    await sleep(cfg.minIntervalMsBetweenFetches || 2500);
  }
  return found;
}

function researchRotateOffset() {
  // Day-of-year rotation so every destination gets fair deep-discovery turns
  const start = Date.UTC(new Date().getUTCFullYear(), 0, 0);
  const now = Date.now();
  return Math.floor((now - start) / 86400000);
}

export async function runTicketPriceCycle({ reason = "manual" } = {}) {
  refreshSupportedCities();
  // Auto-enroll every research-eligible / UI destination into savings lane
  for (const cityId of researchEligibleCityIds()) {
    ensureCityEnrolled(cityId);
  }
  refreshSupportedCities();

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
    promoCandidatesDiscovered: 0,
    merchantCandidatesDiscovered: 0,
    merchantsNamed: 0,
    expiredRemovedFromActive: 0,
    maintenanceRevisited: 0,
    verifiedPromoOffersPublished: 0,
    verifiedMonetaryPublished: 0,
    verifiedNonMonetaryPublished: 0,
    orlandoEval: null,
    merchantRelationsHandoff: null,
    deepDiscoveryCities: [],
    cycleMode: reason.startsWith("lightweight") ? "lightweight" : "comprehensive",
  };

  // Fair multi-destination deep discovery (deficiency-first, rotate daily)
  const prioritized = prioritizeCitiesForSavingsResearch({
    maxCities: SUPPORTED_CITIES.length,
    rotateOffset: researchRotateOffset(),
  });
  // Deep discovery: highest-deficiency cities + hard geographic gaps (Keys/Naples/Destin/NYC)
  const deepCityIds = new Set(
    prioritized.slice(0, Math.min(5, prioritized.length)).map((p) => p.cityId),
  );
  for (const g of GEO_DEFICIENCY_CITIES) {
    if (SUPPORTED_CITIES.includes(g)) deepCityIds.add(g);
  }
  summary.deepDiscoveryCities = [...deepCityIds];
  summary.geoDeficiencyFocus = [...GEO_DEFICIENCY_CITIES];
  summary.merchantDirectUnderperforming = isMerchantDirectUnderperforming();
  summary.prioritySnapshot = prioritized.map((p) => ({
    cityId: p.cityId,
    deficiencyScore: p.deficiencyScore,
    verifiedActive: p.verifiedActive,
    missingPriorityCategories: p.missingPriorityCategories,
  }));

  for (const cityId of SUPPORTED_CITIES) {
    ensureCityEnrolled(cityId);
    const seed = loadSeedBundle(cityId);
    // Ensure every city-scoped source has a seed row so probes can publish
    const seedDeals = [...(seed.deals || [])];
    const seedIds = new Set(seedDeals.map((d) => d.id));
    for (const s of cfg.sources || []) {
      if (s.cityId !== cityId || seedIds.has(s.dealId)) continue;
      seedDeals.push({
        id: s.dealId,
        title: s.title || s.dealId,
        category: "attractions",
        savingsCategory: s.savingsCategory || null,
        officialPriceUsd: 0,
        discountPriceUsd: 0,
        sourceName: "Official site",
        sourceUrl: s.officialUrl || null,
        expiresInDays: 14,
        confidence: "estimated",
        itineraryTags: [s.savingsCategory || "savings"].filter(Boolean),
        familyFriendly: true,
        popularityScore: 45,
        milesFromOrlando: 0,
        verification: {
          status: "awaiting_verification",
          note: "Seeded from ticket_price_sources — awaiting polite probe",
        },
      });
      seedIds.add(s.dealId);
    }
    const deals = [];
    const seenIds = new Set();
    for (const raw of seedDeals) {
      const src = byDeal.get(raw.id);
      const probe = probeResults.find((p) => p.dealId === raw.id);
      let deal = withRelativeExpiry(
        {
          ...raw,
          confidence: normalizeDealConfidence(raw.confidence),
          savingsCategory:
            raw.savingsCategory ||
            inferSavingsCategory(
              `${raw.title || ""} ${raw.category || ""}`,
              raw.category,
            ),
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
        // Monetary pair only when seed discount is strictly below live official — still unverified discount side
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
            offerKind: hasHonestDiscount
              ? deal.offerKind || "admission_or_experience"
              : "official_standard_pricing",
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
          // Gate price only — not a customer-facing discount
          deal.customerFacing = false;
          deal.offerKind = "official_standard_pricing";
          summary.autonomousOk += 1;
        }
      } else if (probe?.ok && (probe.promoDeals || []).length) {
        // Promo claims without gate price — still progress
        summary.autonomousOk += 1;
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

      // Expired → keep in history lane, exclude from active customer recommendations
      const exp = Date.parse(deal.expiresAt || "");
      if (Number.isFinite(exp) && exp < Date.now()) {
        deal.confidence = "historical";
        deal.verification = {
          ...(deal.verification || {}),
          status: "expired",
          checkedAt: new Date().toISOString(),
          note: "Expired — removed from active customer recommendations",
        };
        summary.expiredRemovedFromActive += 1;
      }

      deal = normalizeOfferFields(deal, cityId);
      if (deal.officialPriceUsd == null) deal.officialPriceUsd = 0;
      if (deal.discountPriceUsd == null) deal.discountPriceUsd = 0;
      if (
        !deal.officialPriceUsd ||
        deal.verificationStatus === "expired" ||
        deal.verification?.status === "expired"
      ) {
        deal.customerFacing = false;
      }

      if (seenIds.has(deal.id)) continue;
      seenIds.add(deal.id);
      deals.push(deal);
    }

    // Content-aware maintenance: fetch due sources, detect term changes / expiry
    const contentChecks = await collectMaintenanceContentChecks(deals, {
      userAgent: cfg.userAgent,
      minIntervalMs: cfg.minIntervalMsBetweenFetches || 2500,
      maxFetches: deepCityIds.has(cityId) ? 10 : 4,
    });
    const maintained = maintainExistingOffers(deals, {
      cityId,
      contentChecks,
    });
    deals.length = 0;
    deals.push(...maintained.deals);
    summary.maintenanceRevisited += maintained.maintenance.revisitedN || 0;
    summary.maintenanceContentChecked =
      (summary.maintenanceContentChecked || 0) +
      (maintained.maintenance.contentCheckedN || 0);
    summary.maintenanceTermsChanged =
      (summary.maintenanceTermsChanged || 0) +
      (maintained.maintenance.termsChangedN || 0);
    summary.maintenanceExpirations =
      (summary.maintenanceExpirations || 0) +
      (maintained.maintenance.expirationsDetectedN || 0);

    // Merge prior live bundle: retain verified promos/amenities + historical/candidates
    try {
      const prior = readLiveBundle(cityId);
      for (const d of prior?.deals || []) {
        if (seenIds.has(d.id)) continue;
        const laneStatus = d.verification?.status || d.verificationStatus;
        const typedVerified =
          laneStatus === "verified_active" ||
          [
            "verified_monetary_discount",
            "verified_percentage_discount",
            "verified_complimentary_benefit",
            "verified_promotional_package",
            "verified_selection_dependent",
            "eligibility_restricted_offer",
            "permanent_free_amenity",
            "free_experience",
          ].includes(String(d.offerKind || ""));
        const retain =
          typedVerified ||
          d.confidence === "historical" ||
          laneStatus === "expired" ||
          laneStatus === "awaiting_verification" ||
          d.offerKind === "merchant_promo_candidate" ||
          d.offerKind === "promo_page_candidate";
        if (!retain) continue;
        const kept = normalizeOfferFields(d, cityId);
        if (
          kept.verificationStatus === "expired" ||
          kept.confidence === "historical"
        ) {
          kept.customerFacing = false;
        } else if (typedVerified) {
          // Preserve typed verification — do not demote to estimated across cycles
          kept.confidence = "verified";
          kept.customerFacing = true;
          kept.verification = {
            ...(kept.verification || {}),
            status: "verified_active",
            lastRetainedAt: new Date().toISOString(),
          };
        }
        seenIds.add(kept.id);
        deals.push(kept);
      }
    } catch {
      /* optional */
    }

    // Autonomous promo + merchant discovery (fair: deep on priority cities)
    let promoCands = [];
    let merchantCands = [];
    let merchantsNamed = [];
    if (deepCityIds.has(cityId)) {
      promoCands = await discoverTourismPromoCandidates(cityId, cfg);
      const merchantResult = await discoverMerchantsForCity(cityId, {
        fetchText,
        robotsAllows,
        userAgent: cfg.userAgent,
        minIntervalMs: cfg.minIntervalMsBetweenFetches || 2500,
        maxSources: 5,
      });
      merchantCands = merchantResult.candidates || [];
      merchantsNamed = merchantResult.merchants || [];
      summary.merchantsNamed += merchantsNamed.length;
      for (const row of merchantResult.verifiedDeals || []) {
        if (seenIds.has(row.id)) continue;
        seenIds.add(row.id);
        deals.push(normalizeOfferFields(row, cityId));
        summary.verifiedPromoOffersPublished += 1;
        if (row.monetarySavingsClaimable) summary.verifiedMonetaryPublished += 1;
        else summary.verifiedNonMonetaryPublished += 1;
      }
    } else {
      // Light pass: tourism hubs only (1 source) so thin cities still get research
      const light = tourismPromoSourcesForCity(cityId).slice(0, 1);
      for (const src of light) {
        try {
          const robots = await robotsAllows(src.url, cfg.userAgent);
          if (!robots.allowed) continue;
          const fetched = await fetchText(src.url, cfg.userAgent);
          if (!fetched.ok || looksLikeBotChallenge(fetched.text)) continue;
          promoCands = extractPromoCandidates(fetched.text, {
            cityId,
            sourceId: src.id,
            sourceUrl: src.url,
          });
        } catch {
          /* skip */
        }
        await sleep(cfg.minIntervalMsBetweenFetches || 2500);
      }
    }

    for (const cand of [...promoCands, ...merchantCands]) {
      if (seenIds.has(cand.id)) continue;
      const side = normalizeOfferFields(
        {
          ...cand,
          officialPriceUsd: 0,
          discountPriceUsd: 0,
          confidence: "estimated",
          expiresInDays: 14,
          expiresAt: new Date(Date.now() + 14 * 86400000).toISOString(),
        },
        cityId,
      );
      side.customerFacing = false;
      side.verification = {
        ...(cand.verification || {}),
        status: "awaiting_verification",
        checkedAt: new Date().toISOString(),
        note:
          cand.verification?.note ||
          "Promo/merchant language only — prices not extracted; not shown as savings math",
      };
      seenIds.add(side.id);
      deals.push(side);
      if (cand.offerKind === "merchant_promo_candidate") {
        summary.merchantCandidatesDiscovered += 1;
      } else {
        summary.promoCandidatesDiscovered += 1;
      }
    }

    // Publish typed verified promo claims from official probes (no invented $)
    for (const probe of probeResults) {
      const s = byDeal.get(probe.dealId);
      if (s?.cityId !== cityId) continue;
      for (const row of probe.promoDeals || []) {
        if (seenIds.has(row.id)) continue;
        const normalized = normalizeOfferFields(row, cityId);
        seenIds.add(normalized.id);
        deals.push(normalized);
        summary.verifiedPromoOffersPublished += 1;
        if (normalized.monetarySavingsClaimable) {
          summary.verifiedMonetaryPublished += 1;
        } else {
          summary.verifiedNonMonetaryPublished += 1;
        }
      }
    }

    // Deep discovery pages: extract typed verified claims (not just awaiting candidates)
    if (deepCityIds.has(cityId)) {
      const merchantResultPages = [];
      try {
        // Re-use tourism promo fetch HTML via a short second pass on hubs
        const hubs = tourismPromoSourcesForCity(cityId).slice(0, 2);
        for (const src of hubs) {
          if (shouldSkipSource(src.url)) continue;
          const robots = await robotsAllows(src.url, cfg.userAgent);
          if (!robots.allowed) {
            recordResearchTrial({
              method: "tourism_hub_promo_verify",
              sourceUrl: src.url,
              cityId,
              robotsDenied: true,
              fetchedOk: false,
            });
            continue;
          }
          const fetched = await fetchText(src.url, cfg.userAgent);
          if (!fetched.ok || looksLikeBotChallenge(fetched.text)) {
            recordResearchTrial({
              method: "tourism_hub_promo_verify",
              sourceUrl: src.url,
              cityId,
              fetchedOk: fetched.ok,
              botChallenge: looksLikeBotChallenge(fetched.text || ""),
              blocked: true,
            });
            await sleep(cfg.minIntervalMsBetweenFetches || 2500);
            continue;
          }
          const claims = extractVerifiedPromoClaims(fetched.text, {
            cityId,
            sourceId: src.id,
            sourceUrl: fetched.finalUrl || src.url,
            merchant: src.name,
          });
          recordResearchTrial({
            method: "tourism_hub_promo_verify",
            sourceUrl: src.url,
            cityId,
            fetchedOk: true,
            claims,
          });
          for (const row of claimsToDealRows(claims, { cityId })) {
            if (seenIds.has(row.id)) continue;
            seenIds.add(row.id);
            deals.push(normalizeOfferFields(row, cityId));
            summary.verifiedPromoOffersPublished += 1;
            if (row.monetarySavingsClaimable) summary.verifiedMonetaryPublished += 1;
            else summary.verifiedNonMonetaryPublished += 1;
          }
          merchantResultPages.push(src.url);
          await sleep(cfg.minIntervalMsBetweenFetches || 2500);
        }
      } catch {
        /* non-fatal */
      }
    }

    // Controlled Orlando + surrounds evaluation (ephemeral merchants — not hardcoded permanently)
    if (cityId === "orlando") {
      try {
        const evalResult = await runOrlandoSurroundsEvaluation({
          fetchText,
          robotsAllows,
          userAgent: cfg.userAgent,
          minIntervalMs: cfg.minIntervalMsBetweenFetches || 2500,
          maxTourismPages: 4,
          // Resource-aware budget replaces fixed maxMerchants; leftovers stay queued.
          softCycleBudgetMs: 12 * 60 * 1000,
          concurrentResearchBusy: false,
        });
        summary.orlandoEval = {
          merchantsDiscovered: evalResult.summary.merchantsDiscovered,
          merchantsProbed: evalResult.summary.merchantsProbed,
          probeLimit: evalResult.summary.probeLimit,
          probeLimitReason: evalResult.summary.probeLimitReason,
          probeBudget: evalResult.summary.probeBudget,
          queue: evalResult.summary.queue,
          legacyFixedCapRemoved: evalResult.summary.legacyFixedCapRemoved,
          categoryAllocation: evalResult.summary.categoryAllocation,
          verifiedOfferN: evalResult.summary.verifiedOfferN,
          verifiedMonetaryN: evalResult.summary.verifiedMonetaryN,
          outcomes: evalResult.summary.outcomes,
          mrHandoffCandidates: evalResult.summary.mrHandoffCandidates || [],
          merchantDirectUnderperforming:
            evalResult.summary.merchantDirectUnderperforming,
          promoPathBudget: evalResult.summary.promoPathBudget,
          sampleOffers: (evalResult.summary.verifiedOffers || []).slice(0, 12),
        };
        for (const row of evalResult.dealRows || []) {
          if (seenIds.has(row.id)) continue;
          seenIds.add(row.id);
          deals.push(normalizeOfferFields(row, cityId));
          summary.verifiedPromoOffersPublished += 1;
          if (row.monetarySavingsClaimable) summary.verifiedMonetaryPublished += 1;
          else summary.verifiedNonMonetaryPublished += 1;
        }
      } catch (e) {
        summary.orlandoEval = {
          error: e instanceof Error ? e.message : String(e),
        };
      }
    }

    // Final structural maintenance (content already checked earlier this cycle)
    const finalMaint = maintainExistingOffers(deals, { cityId });
    const finalDeals = finalMaint.deals;

    const bundle = {
      version: 1,
      cityId,
      updatedAt: new Date().toISOString(),
      deals: finalDeals,
      savingsIntelligence: {
        schema: "luxora_savings_bundle_meta_v2",
        activeCustomerOfferN: finalDeals.filter((d) =>
          isCustomerFacingOffer(normalizeOfferFields(d, cityId)),
        ).length,
        promoCandidatesN: promoCands.length,
        merchantCandidatesN: merchantCands.length,
        merchantsNamedN: merchantsNamed.length,
        deepDiscoveryThisCycle: deepCityIds.has(cityId),
        researchNeverComplete: true,
      },
      intelligence: {
        reason,
        startedAt: started,
        finishedAt: new Date().toISOString(),
        probes: probeResults.filter((p) => {
          const s = byDeal.get(p.dealId);
          return s?.cityId === cityId;
        }),
        savingsPromoDiscovery: {
          candidates: promoCands.length,
          merchantCandidates: merchantCands.length,
          merchantsNamed: merchantsNamed.slice(0, 20).map((m) => m.merchant),
          deepDiscovery: deepCityIds.has(cityId),
          note: "Allowlisted tourism + derived specials paths — no fabricated prices/codes",
        },
      },
    };

    published[cityId] = publishBundle(bundle, {
      source: "ticket_price_worker+savings_intelligence",
    });
  }

  // Merchant Relations handoff: when online research cannot establish discounts,
  // prepare personalized inquiry drafts for founder approval (never auto-send).
  try {
    const gaps = [];
    for (const probe of probeResults) {
      const claims = probe.promoClaims || [];
      const outcome =
        probe.discoveryOutcome ||
        diagnoseDiscoveryOutcome({
          fetchedOk: probe.ok,
          blocked: probe.blocked,
          botChallenge: probe.botChallenge,
          robotsDenied: probe.robotsDenied,
          claims,
          officialPriceOnly: claims.length === 0 && probe.officialPriceUsd != null,
          priceNotFound: !probe.ok && !probe.blocked,
        });
      const hasPromo = (claims || []).some(
        (c) =>
          c.offerKind &&
          c.offerKind !== "official_standard_pricing" &&
          c.offerKind !== "permanent_free_amenity",
      );
      if (hasPromo) continue;
      if (
        !/promotion_not_discovered|extraction_or_interpretation|source_access|official_standard/.test(
          String(outcome),
        ) &&
        probe.ok
      ) {
        continue;
      }
      const src = byDeal.get(probe.dealId);
      const emails = probe.publicEmails || [];
      if (!emails.length) continue;
      gaps.push({
        merchantName: src?.title || src?.name || probe.dealId,
        email: emails[0],
        url: probe.sourceUrl || src?.officialUrl || null,
        cityId: src?.cityId || null,
        savingsCategory: inferSavingsCategory(
          `${src?.title || ""} ${probe.sourceUrl || ""}`,
        ),
        onlineOutcome: outcome,
        fetchedOk: Boolean(probe.ok),
        claims,
      });
    }
    if (summary.orlandoEval?.outcomes || summary.orlandoEval?.queue) {
      summary.orlandoProbeDiagnosis = {
        merchantsDiscovered: summary.orlandoEval.merchantsDiscovered,
        merchantsProbed: summary.orlandoEval.merchantsProbed,
        limitation: "resource_aware_schedule",
        priorFixedCaps: { v1: 8, v2: 24 },
        currentBudget: summary.orlandoEval.probeLimit,
        queuePending: summary.orlandoEval.queue?.pendingRemaining ?? null,
        note: "Fixed maxMerchants removed; unprocessed merchants persist in merchant_research_queue",
      };
    }
    // Include Orlando merchant-direct empties + persistent queue MR handoff candidates
    for (const g of summary.orlandoEval?.mrHandoffCandidates || []) {
      gaps.push(g);
    }
    try {
      for (const g of listMerchantRelationsHandoffCandidates({ limit: 12 })) {
        gaps.push(g);
      }
    } catch {
      /* optional */
    }
    if (gaps.length) {
      summary.merchantRelationsHandoff =
        handoffOnlineResearchGapsToMerchantRelations({
          gaps,
          prepareDrafts: true,
          draftLimit: 8,
        });
    } else {
      summary.merchantRelationsHandoff = {
        accepted: [],
        draftsPrepared: 0,
        pendingApprovals: 0,
        autonomousSend: false,
        note: "No public-email gaps from this cycle's probes",
      };
    }
  } catch (e) {
    summary.merchantRelationsHandoff = {
      error: e instanceof Error ? e.message : String(e),
      autonomousSend: false,
    };
  }

  let education = null;
  try {
    education = buildEducationReport();
  } catch {
    education = null;
  }

  recordSavingsResearchEvent({
    kind: "ticket_price_cycle",
    reason,
    summary,
    education,
    cities: Object.keys(published),
  });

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
let _lightTimer = null;
let _running = false;

/**
 * Lightweight cycle: maintain/revalidate existing offers + Merchant Relations
 * draft preparation — no full Orlando merchant crawl or deep multi-city discovery.
 * Shares the same store/worker; does not create a competing intelligence system.
 */
export async function runLightweightSavingsCycle({ reason = "lightweight" } = {}) {
  refreshSupportedCities();
  const started = new Date().toISOString();
  const summary = {
    cycleMode: "lightweight",
    reason,
    citiesMaintained: 0,
    offersRevisited: 0,
    merchantRelationsHandoff: null,
  };

  const cfg = loadSources();
  for (const cityId of SUPPORTED_CITIES) {
    const live = readLiveBundle(cityId);
    if (!live?.deals?.length) continue;
    const contentChecks = await collectMaintenanceContentChecks(live.deals, {
      userAgent: cfg.userAgent,
      minIntervalMs: cfg.minIntervalMsBetweenFetches || 2500,
      maxFetches: GEO_DEFICIENCY_CITIES.includes(cityId) ? 6 : 3,
    });
    const maint = maintainExistingOffers(live.deals, {
      cityId,
      contentChecks,
    });
    summary.citiesMaintained += 1;
    summary.offersRevisited += maint.maintenance?.revisitedN || 0;
    summary.contentChecked =
      (summary.contentChecked || 0) + (maint.maintenance?.contentCheckedN || 0);
    summary.termsChanged =
      (summary.termsChanged || 0) + (maint.maintenance?.termsChangedN || 0);
    summary.expirationsDetected =
      (summary.expirationsDetected || 0) +
      (maint.maintenance?.expirationsDetectedN || 0);
    summary.skippedNotDue =
      (summary.skippedNotDue || 0) + (maint.maintenance?.skippedNotDueN || 0);
    publishBundle(
      {
        ...live,
        deals: maint.deals,
        updatedAt: new Date().toISOString(),
        savingsIntelligence: {
          ...(live.savingsIntelligence || {}),
          lastLightweightAt: new Date().toISOString(),
          lastContentMaintenanceAt: new Date().toISOString(),
        },
      },
      { source: "ticket_price_worker_lightweight" },
    );
  }

  try {
    const gaps = listMerchantRelationsHandoffCandidates({ limit: 8 });
    summary.merchantRelationsHandoff =
      handoffOnlineResearchGapsToMerchantRelations({
        gaps,
        prepareDrafts: true,
        draftLimit: 4,
      });
  } catch (e) {
    summary.merchantRelationsHandoff = {
      error: e instanceof Error ? e.message : String(e),
      autonomousSend: false,
    };
  }

  // Prompt merchant inbound processing (not waiting for 24h comprehensive cycle)
  try {
    const { processInboundMailboxCycle } = await import(
      "./merchant_relations.mjs"
    );
    summary.merchantRelationsInbound = await processInboundMailboxCycle({
      dryRun: false,
      autoPublish: true,
    });
  } catch (e) {
    summary.merchantRelationsInbound = {
      error: e instanceof Error ? e.message : String(e),
    };
  }

  writeMeta({
    lastLightweightRunAt: new Date().toISOString(),
    lastLightweightOk: true,
    lastLightweightReason: reason,
  });
  recordSavingsResearchEvent({
    kind: "savings_lightweight_cycle",
    reason,
    summary,
    startedAt: started,
    finishedAt: new Date().toISOString(),
  });
  console.log("[ticket-price-worker:lightweight]", JSON.stringify(summary));
  return { ok: true, summary };
}

export function scheduleTicketPriceWorker({
  intervalMs = DEFAULT_INTERVAL_MS,
  lightweightIntervalMs = LIGHTWEIGHT_INTERVAL_MS,
  runImmediately = true,
} = {}) {
  if (_timer) return;
  const kick = async (reason) => {
    if (_running) return;
    _running = true;
    try {
      if (String(reason).startsWith("lightweight")) {
        await runLightweightSavingsCycle({ reason });
      } else {
        await runTicketPriceCycle({ reason });
      }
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
  // Separate lightweight cadence for maintenance + correspondence drafts
  _lightTimer = setInterval(
    () => kick("lightweight_schedule"),
    lightweightIntervalMs,
  );
  if (typeof _lightTimer.unref === "function") _lightTimer.unref();
  console.log(
    `[ticket-price-worker] comprehensive every ${Math.round(intervalMs / 3600000)}h; lightweight every ${Math.round(lightweightIntervalMs / 3600000)}h`,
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
