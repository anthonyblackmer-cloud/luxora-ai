/**
 * Purpose-driven autonomous research lifecycle.
 * Curated sources are starting points, not boundaries.
 * Security gates live in secure_public_fetch.mjs.
 */
import fs from "node:fs";
import path from "node:path";
import {
  INTELLIGENCE_ROOT,
  cityDir,
  listExperiences,
  writeJson,
  coverageForCity,
  classifyDiscoveryOrigin,
  listConciergeReachEvents,
} from "./knowledge_store.mjs";
import { hostnameLooksInternal, researchResourceSnapshot } from "./secure_public_fetch.mjs";
import { classifyDiscoveredUrl } from "./destination_source_discovery.mjs";
import { isChromeCandidate, looksLikePlaceName, pageLooksUnusableEvidence } from "./candidate_quality.mjs";
import { classifyExperienceCategory } from "./experience_category.mjs";
import { appendJsonlWithRetention } from "./jsonl_retention.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import {
  detectOperatingSignals,
  isExcludedFromCustomerRecommendations,
  upsertMaintenanceFact,
} from "./knowledge_maintenance.mjs";
import { researchEligibleCityIds, destinationById } from "./destination_registry.mjs";
import {
  canonicalDestination,
  coordinatesBelongToDestination,
  pageFitsDestination,
} from "./destination_identity.mjs";
import {
  alternativeAuthorizedUrls,
  isAccessBlocked,
  isCurrentlyInaccessibleUrl,
  isLeadOnlyVerificationUrl,
  officialWebsiteFromWikidataPayload,
} from "./alternative_sources.mjs";
import {
  isAuthoritativePrimary,
  isAuthoritativeListingPrimary,
  isAuthorizedBusinessListingUrl,
  isGenericBrandHubUrl,
  hasRecoverableNewEvidence,
  isGenericChainVenueName,
  nameMatchesHost,
  officialWebsiteHost,
  verificationDecision,
  verifiedFactLedger,
} from "./verification_policy.mjs";
import { fetchReassessmentSnapshot } from "./fetch_reassessment.mjs";

const PROPOSALS_PATH = () =>
  path.join(INTELLIGENCE_ROOT, "source_proposals", "queue.jsonl");
const ASSESS_PATH = () =>
  path.join(INTELLIGENCE_ROOT, "source_proposals", "assessments.json");
const LEDGER_PATH = () =>
  path.join(INTELLIGENCE_ROOT, "research_method_ledger.json");
const FETCH_LEDGER_PATH = () =>
  path.join(INTELLIGENCE_ROOT, "fetch_ledger.jsonl");

const BLOCKED_LEAD_HOSTS =
  /facebook\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|youtube\.com|youtu\.be|linkedin\.com|pinterest\.com|apps\.apple\.com|play\.google\.com|doubleclick|googletagmanager|google\.com|maps\.google|web\.archive\.org|archive\.org/i;

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function readJsonl(fp) {
  if (!fs.existsSync(fp)) return [];
  return fs
    .readFileSync(fp, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function recordFetchEvent(event) {
  const row = {
    schema: "luxora_research_fetch_v1",
    atUtc: new Date().toISOString(),
    ...event,
  };
  fs.mkdirSync(INTELLIGENCE_ROOT, { recursive: true });
  appendJsonlWithRetention(FETCH_LEDGER_PATH(), row, { maxLines: 50_000 });
  return row;
}

export function loadAllProposals() {
  return readJsonl(PROPOSALS_PATH());
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

export function assessProposalSafety(proposal, meta = {}) {
  const url = String(proposal?.url || "");
  let u;
  try {
    u = new URL(url);
  } catch {
    return {
      ...proposal,
      assessment: "rejected_unsafe",
      assessmentReason: "invalid_url",
      autoUseAllowed: false,
      researchLeadAllowed: false,
    };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return {
      ...proposal,
      assessment: "rejected_unsafe",
      assessmentReason: "unsupported_protocol",
      autoUseAllowed: false,
      researchLeadAllowed: false,
    };
  }
  if (u.username || u.password || hostnameLooksInternal(u.hostname)) {
    return {
      ...proposal,
      assessment: "rejected_unsafe",
      assessmentReason: "internal_or_credentialed_url",
      autoUseAllowed: false,
      researchLeadAllowed: false,
    };
  }
  const host = hostOf(url);
  if (BLOCKED_LEAD_HOSTS.test(host)) {
    return {
      ...proposal,
      assessment: "rejected_access_policy",
      assessmentReason: "platform_requires_separate_access_review",
      autoUseAllowed: false,
      researchLeadAllowed: false,
    };
  }
  if (/\.(pdf|docx?|xlsx?|zip)(\?|$)/i.test(u.pathname)) {
    return {
      ...proposal,
      assessment: "rejected_unsupported_type",
      assessmentReason: "document_not_html_research_page",
      autoUseAllowed: false,
      researchLeadAllowed: false,
    };
  }
  const classified = classifyDiscoveredUrl(url, {
    city: meta.city,
    region: meta.region,
  });
  const relevantHint =
    classified ||
    /visit|tourism|travel|restaurant|dining|chamber|news|times|weekly|gov|museum|park|hotel|guide|magazine/i.test(
      `${host} ${u.pathname}`,
    );
  if (!relevantHint) {
    return {
      ...proposal,
      assessment: "rejected_not_relevant",
      assessmentReason: "Public URL lacks destination or hospitality research relevance",
      autoUseAllowed: false,
      researchLeadAllowed: false,
    };
  }
  const kind = classified?.kind || proposal.kind || "public_web_lead";
  return {
    ...proposal,
    kind,
    assessment: "approved_research_lead",
    assessmentReason:
      "Ordinary safe public lead — founder approval not required; not automatic evidence",
    autoUseAllowed: true,
    researchLeadAllowed: true,
    policySatisfied: true,
    evidenceAuthority: classified?.authorityScore ?? 0.4,
    assessedAtUtc: new Date().toISOString(),
    status: "approved_research_lead",
  };
}

export function processProposalQueue({ cityMetaById = {} } = {}) {
  const proposals = loadAllProposals();
  const byUrl = new Map();
  for (const p of proposals) {
    const key = String(p.url || "").replace(/\/$/, "").toLowerCase();
    if (!key) continue;
    byUrl.set(key, p);
  }
  const assessed = [];
  for (const p of byUrl.values()) {
    const meta = cityMetaById[p.cityId] || destinationById(p.cityId) || {};
    assessed.push(
      assessProposalSafety(p, {
        city: meta.city || meta.cityName,
        region: meta.region,
      }),
    );
  }
  const summary = {
    schema: "luxora_source_proposal_assessments_v1",
    atUtc: new Date().toISOString(),
    inputN: proposals.length,
    uniqueUrlsN: assessed.length,
    approvedLeadN: assessed.filter((a) => a.researchLeadAllowed).length,
    rejectedN: assessed.filter((a) => !a.researchLeadAllowed).length,
    founderApprovalRequiredForOrdinaryLeads: false,
    assessments: assessed,
  };
  writeJson(ASSESS_PATH(), summary);
  return summary;
}

export function loadApprovedResearchLeads(cityId) {
  const doc = readJson(ASSESS_PATH(), null);
  if (!doc?.assessments) return [];
  return doc.assessments
    .filter(
      (a) =>
        a.researchLeadAllowed === true &&
        a.url &&
        (!cityId || a.cityId === cityId || a.cityId === "*"),
    )
    .map((a) => ({
      id: a.id || `lead_${hostOf(a.url)}`,
      name: a.name || hostOf(a.url),
      url: a.url,
      kind: a.kind || "public_web_lead",
      use: a.use || ["general"],
      discoveryOrigin: "assessed_proposal_lead",
      researchLeadOnly: true,
      note: a.assessmentReason,
    }));
}

export function loadMethodLedger() {
  return (
    readJson(LEDGER_PATH(), null) || {
      schema: "luxora_research_method_ledger_v1",
      methods: {},
      urls: {},
      questions: {},
    }
  );
}

export function saveMethodLedger(doc) {
  writeJson(LEDGER_PATH(), { ...doc, atUtc: new Date().toISOString() });
}

export function recordMethodOutcome({ method, url, question, ok, useful, cityId }) {
  const ledger = loadMethodLedger();
  const bump = (bag, key) => {
    if (!key) return;
    const cur = bag[key] || {
      attempts: 0,
      successes: 0,
      useful: 0,
      failures: 0,
      lastAtUtc: null,
      lastOkAtUtc: null,
    };
    cur.attempts += 1;
    if (ok) {
      cur.successes += 1;
      cur.lastOkAtUtc = new Date().toISOString();
    } else {
      cur.failures += 1;
    }
    if (useful) cur.useful += 1;
    cur.lastAtUtc = new Date().toISOString();
    cur.cityId = cityId || cur.cityId || null;
    bag[key] = cur;
  };
  bump(ledger.methods, method);
  bump(ledger.urls, url);
  bump(ledger.questions, question);
  saveMethodLedger(ledger);
  return ledger;
}

export function shouldSkipFailedUrl(url, { freshnessDays = 14 } = {}) {
  const ledger = loadMethodLedger();
  const row = ledger.urls?.[url];
  if (!row) return false;
  if (row.successes > 0 && row.useful > 0) return false;
  if (row.failures < 3) return false;
  const lastOk = row.lastOkAtUtc ? Date.parse(row.lastOkAtUtc) : 0;
  if (lastOk && Date.now() - lastOk < freshnessDays * 86400000) return false;
  const last = row.lastAtUtc ? Date.parse(row.lastAtUtc) : 0;
  if (last && Date.now() - last > freshnessDays * 86400000) return false;
  return true;
}

export function adaptiveFetchBudget({
  cityId,
  awaitingN = 0,
  readyN = 0,
  globalBacklogMode = false,
} = {}) {
  const snap = researchResourceSnapshot();
  if (globalBacklogMode) {
    return {
      sourceFetches: 2,
      corroborationFetches: Math.max(12, Math.min(16, 8 + Math.ceil(awaitingN / 12))),
      linkFollows: snap.rssMb > 900 ? 2 : 4,
      conversionFirst: true,
      globalBacklogMode: true,
      resource: snap,
    };
  }
  let budget = 8;
  if (awaitingN >= 12) budget += 3;
  if (readyN < 3) budget += 2;
  if (cityId && cityId !== "orlando") budget += 1;
  if (snap.rssMb > 900 || snap.heapUsedMb > 550) budget = Math.min(budget, 6);
  const conversionFirst = awaitingN >= 12;
  return {
    sourceFetches: conversionFirst
      ? Math.max(4, Math.min(budget - 2, 10))
      : Math.max(6, Math.min(budget, 14)),
    corroborationFetches: conversionFirst
      ? Math.max(8, Math.min(14, 6 + Math.ceil(awaitingN / 20)))
      : Math.max(4, Math.min(8, 3 + Math.ceil(awaitingN / 20))),
    linkFollows: snap.rssMb > 900 ? 2 : 4,
    conversionFirst,
    resource: snap,
  };
}

export function pickFairNextCity(eligible, lastByCity = {}) {
  if (!eligible.length) return null;
  const now = Date.now();
  const scored = eligible.map((id) => {
    const last = lastByCity[id] ? Date.parse(lastByCity[id]) : 0;
    const ageHrs = Number.isFinite(last) && last > 0 ? (now - last) / 3600000 : 999;
    const coverage = coverageForCity(id);
    const awaiting = coverage.laneCounts?.awaiting_corroboration || 0;
    const ready = coverage.laneCounts?.itinerary_ready || 0;
    const never = !lastByCity[id] ? 8 : 0;
    const thinReady = ready < 2 ? 3 : 0;
    const corroborationNeed = Math.min(4, awaiting / 12);
    return {
      id,
      score: ageHrs * 2 + never + thinReady + corroborationNeed + Math.random() * 0.01,
    };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].id;
}

export function buildResearchPlan({
  cityId,
  cityName,
  questions = [],
  sources = [],
  leads = [],
}) {
  const actionable = [];
  const deferred = [];
  for (const q of questions.slice(0, 8)) {
    const text = String(q.question || "");
    if (!text) continue;
    const cat = String(q.category || q.origin || "");
    let method = "discover_and_acquire";
    if (/corroborat|pending/i.test(text + cat)) method = "corroborate_pending";
    else if (
      /actionable_enrichment|enrich_existing|operating hours|admission|dietary|accessibility|reservation/i.test(
        text + cat + String(q.origin || "") + String(q.methodHint || ""),
      )
    ) {
      method = "enrich_existing_destination";
    } else if (/dining|eat|restaurant/i.test(text + cat)) method = "dining_leads";
    else if (/town|district|excursion|geographic/i.test(text + cat)) {
      method = "geographic_leads";
    } else if (/rainy/i.test(text + cat)) method = "indoor_leads";
    const matching = [...sources, ...leads].filter((s) => {
      const blob = `${s.kind || ""} ${s.url || ""} ${s.name || ""}`.toLowerCase();
      if (method === "dining_leads") {
        return /dining|restaurant|food|cafe|publication|tourism|community/.test(blob);
      }
      if (method === "geographic_leads") {
        return /tourism|municipal|regional|publication|gov/.test(blob);
      }
      if (method === "corroborate_pending") {
        return /tourism|visit|travel|dining|restaurant|publication|chamber|attraction|park|operator|community/.test(
          blob,
        );
      }
      if (method === "enrich_existing_destination") {
        return /tourism|visit|travel|dining|restaurant|publication|chamber|attraction|park|operator|community|municipal|official|hours|ticket|admission/.test(
          blob,
        );
      }
      return /tourism|visit|travel|dining|restaurant|publication|chamber|park|municipal|regional/.test(
        blob,
      );
    });
    if (!matching.length && method !== "corroborate_pending") {
      deferred.push({
        question: text,
        status: "cannot_pursue_yet",
        reason: "No currently approved public research lead matches this question",
        method,
      });
      continue;
    }
    actionable.push({
      question: text,
      status: "actionable",
      method,
      leadUrls: matching
        .slice(0, 6)
        .map((s) => s.url)
        .filter(Boolean)
        .filter((url) => {
          if (!/naples/i.test(cityName)) return true;
          return !/visitnaples\.eu|usembassy\.gov\/.*naples|italia\.it|comune\.napoli/i.test(url);
        }),
      generationKind: q.generationKind || "self_generated",
      origin: q.origin || null,
    });
  }
  return {
    schema: "luxora_research_plan_v1",
    cityId,
    cityName,
    atUtc: new Date().toISOString(),
    actionable,
    deferred,
    dashboardOnly: false,
  };
}

export function extractHttpLinks(html, baseUrl) {
  if (!html) return [];
  const out = [];
  const re = /href=["']([^"'#]+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    try {
      const abs = new URL(m[1].replace(/&amp;/g, "&"), baseUrl).href;
      if (/\{\{|%7B%7B|%7D%7D|\}\}/i.test(abs)) continue;
      if (/^https?:/i.test(abs)) out.push(abs);
    } catch {
      /* skip */
    }
  }
  return [...new Set(out)];
}

export function findCandidateEvidenceUrls(html, baseUrl, name, { limit = 3 } = {}) {
  if (!html || !name) return [];
  const tokens = normalizeMatchText(name)
    .split(/\s+/)
    .filter((t) => t.length > 2);
  const slug = tokens.join("-");
  const compact = tokens.join("");
  const hits = [];
  const re = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    const label = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    let abs;
    try {
      abs = new URL(m[1].replace(/&amp;/g, "&"), baseUrl).href;
    } catch {
      continue;
    }
    if (/\{\{|%7B%7B|%7D%7D|\}\}/i.test(abs)) continue;
    if (/\/w\/index\.php|Special:(CreateAccount|UserLogin|Userlogout|Search)/i.test(abs)) continue;
    const blob = normalizeMatchText(`${abs} ${label}`);
    const tokenHits = tokens.filter((t) => blob.includes(t)).length;
    if (
      blob.includes(normalizeMatchText(name)) ||
      (slug && blob.includes(slug.replace(/-/g, " "))) ||
      (compact.length >= 6 && blob.replace(/\s+/g, "").includes(compact)) ||
      (tokens.length && tokenHits >= Math.ceil(tokens.length * 0.7))
    ) {
      hits.push(abs);
    }
    if (hits.length >= limit) break;
  }
  return [...new Set(hits)].sort((a, b) => {
    const score = (u) => (/\/listing\//i.test(u) ? 0 : 1);
    return score(a) - score(b);
  });
}

const OPERATOR_SKIP_HOST =
  /wikipedia|wikivoyage|wikidata|facebook|instagram|twitter|x\.com|linkedin|youtube|google|tiktok|reddit|unpkg|doubleclick|typekit|fonts\.net|simpleview|w3\.org|schema\.org|cloudflare|gstatic|googleapis|visittheusa|tripadvisor|yelp|opentable|bestoforlando|orlandomeeting|gtranslate/i;

export function findOperatorUrls(html, baseUrl, name, { limit = 2 } = {}) {
  if (!html || !name || !baseUrl) return [];
  const baseHost = hostOf(baseUrl);
  const tokens = normalizeMatchText(name)
    .split(/\s+/)
    .filter((t) => t.length > 3 && !/^(cafe|restaurant|winery|hotel|inn|the|and)$/.test(t));
  const hits = [];
  const labeled = [];
  const re = /<a\b([^>]+)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html)))) {
    const attrs = m[1];
    const href = attrs.match(/href=["']([^"'#]+)["']/i)?.[1];
    if (!href) continue;
    let abs;
    try {
      abs = new URL(href.replace(/&amp;/g, "&"), baseUrl).href;
    } catch {
      continue;
    }
    const host = hostOf(abs);
    if (!host || host === baseHost || OPERATOR_SKIP_HOST.test(host)) continue;
    const label = `${attrs} ${m[2].replace(/<[^>]+>/g, " ")}`.toLowerCase();
    if (/visit website|official (web)?site|view website/.test(label)) labeled.push(abs);
  }
  for (const abs of [...labeled, ...extractHttpLinks(html, baseUrl)]) {
    const host = hostOf(abs);
    if (!host || host === baseHost || OPERATOR_SKIP_HOST.test(host)) continue;
    const compact = host.replace(/[^a-z0-9]/g, "");
    const labeledHit = labeled.includes(abs);
    if (labeledHit || tokens.some((t) => compact.includes(t))) hits.push(abs);
    if (hits.length >= limit) break;
  }
  return [...new Set(hits)];
}

export function selectFollowLinks(html, baseUrl, { city, region, limit = 4 } = {}) {
  const links = extractHttpLinks(html, baseUrl);
  const picked = [];
  for (const link of links) {
    if (/\.(css|js|mjs|png|jpe?g|gif|svg|ico|webp|woff2?|ttf|map|pdf)(\?|$)/i.test(link)) {
      continue;
    }
    const row = classifyDiscoveredUrl(link, { city, region });
    if (!row && !/restaurant|dining|food-drink|food\/|visit|tourism|chamber|\.gov/i.test(link)) {
      continue;
    }
    picked.push({
      url: link,
      kind: row?.kind || "followed_public_link",
      id: row?.id || `follow_${hostOf(link)}`,
      name: row?.name || hostOf(link),
      discoveryOrigin: "followed_relevant_link",
    });
    if (picked.length >= limit) break;
  }
  return picked;
}

export function decodeHtmlEntities(s) {
  return String(s || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&ndash;/g, "-")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"');
}

export function normalizeMatchText(s) {
  return decodeHtmlEntities(s)
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function pagePlain(html) {
  return decodeHtmlEntities(
    String(html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  ).replace(/\s+/g, " ");
}

function hasBoundedPhrase(plain, needle) {
  if (!plain || !needle) return false;
  const escaped = String(needle).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^| )${escaped}(?: |$)`).test(plain);
}

export function pageMentionsName(html, name) {
  if (!html || !name) return false;
  const plain = normalizeMatchText(pagePlain(html));
  const needle = normalizeMatchText(name);
  if (!needle) return false;
  if (hasBoundedPhrase(plain, needle)) return true;
  const tokens = needle.split(/\s+/).filter((t) => t.length > 2);
  if (tokens.length < 2) return false;
  return tokens.every((t) => hasBoundedPhrase(plain, t));
}

export function pageMentionsDestination(html, dest) {
  const city = normalizeMatchText(dest?.city || dest?.cityName || "");
  if (!city) return false;
  return hasBoundedPhrase(normalizeMatchText(pagePlain(html)), city);
}

export function extractJsonLdFacts(html) {
  const facts = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    try {
      const parsed = JSON.parse(m[1]);
      const rows = Array.isArray(parsed) ? parsed : parsed["@graph"] || [parsed];
      for (const row of rows) {
        if (!row || typeof row !== "object") continue;
        const type = String(row["@type"] || "");
        const geo = row.geo || {};
        facts.push({
          type,
          name: row.name || null,
          telephone: row.telephone || null,
          address: row.address || null,
          lat: Number(geo.latitude),
          lng: Number(geo.longitude),
          url: row.url || null,
        });
      }
    } catch {
      /* untrusted page — ignore invalid JSON-LD */
    }
  }
  return facts;
}

export function inferExperienceCategory(name, sourceKind, jsonLd = []) {
  return classifyExperienceCategory({
    name,
    category: sourceKind,
    sourceKind,
    jsonLd,
  });
}

export function operationalSignals(html, name) {
  const jsonLd = extractJsonLdFacts(html);
  const named = jsonLd.find(
    (j) => j.name && pageMentionsName(String(j.name), name),
  );
  const plain = pagePlain(html);
  const hasAddress = Boolean(
    named?.address ||
      /\b\d{1,5}\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\s+(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Boulevard|Dr|Drive|Way|Ln|Lane)\b/.test(
        plain,
      ),
  );
  const hasPhone = Boolean(
    named?.telephone || /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(plain),
  );
  const hasHours = /\b(hours|open|daily|monday|tuesday)\b/i.test(plain);
  return {
    jsonLd,
    namedJsonLd: named || null,
    hasAddress,
    hasPhone,
    hasHours,
    operatingSignal: Boolean(named || hasAddress || hasPhone || hasHours),
    geo:
      named && Number.isFinite(named.lat) && Number.isFinite(named.lng)
        ? { lat: named.lat, lng: named.lng, coordSource: "operator_jsonld" }
        : jsonLd.find((j) => Number.isFinite(j.lat) && Number.isFinite(j.lng))
          ? {
              lat: jsonLd.find((j) => Number.isFinite(j.lat)).lat,
              lng: jsonLd.find((j) => Number.isFinite(j.lng)).lng,
              coordSource: "page_jsonld",
            }
          : null,
  };
}

function hostIndependent(a, b) {
  const ha = hostOf(a);
  const hb = hostOf(b);
  if (!ha || !hb) return false;
  return ha !== hb && !ha.endsWith(`.${hb}`) && !hb.endsWith(`.${ha}`);
}

export async function corroborateDiscoveredCandidate({
  candidate,
  cityName,
  cityId = null,
  dest = null,
  fetchedPages = [],
  fetchText,
  extraUrls = [],
  maxFetches = 3,
} = {}) {
  const name = String(candidate?.name || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  if (
    !name ||
    isChromeCandidate(name) ||
    !looksLikePlaceName(name) ||
    isGenericChainVenueName(name)
  ) {
    return {
      ...candidate,
      rejected: true,
      status: "rejected",
      rejectReason: "chrome_or_non_place_heading",
      itineraryReady: false,
      operationalFactsVerified: false,
    };
  }
  if (isClosedOrStaleDiningName(name) || isExcludedFromCustomerRecommendations(name, cityId, candidate)) {
    return {
      ...candidate,
      name,
      rejected: true,
      status: "rejected",
      rejectReason: isClosedOrStaleDiningName(name)
        ? "closed_or_stale_dining_name"
        : "maintenance_excluded",
      recommendable: false,
      retainedHistorically: true,
      itineraryReady: false,
      operationalFactsVerified: false,
    };
  }

  const evidence = [...(candidate.evidence || [])];
  const pages = [...fetchedPages].filter((p) => !pageLooksUnusableEvidence(p.html));
  for (const ev of candidate.evidence || []) {
    if (ev?.ok !== true || !ev.url) continue;
    if (pages.some((p) => p.url === ev.url)) continue;
    if (isLeadOnlyVerificationUrl(ev.url) || isCurrentlyInaccessibleUrl(ev.url)) continue;
    const { readCachedSource } = await import("./source_cache.mjs");
    const cached = readCachedSource(ev.url, { ttlMs: 8 * 24 * 60 * 60 * 1000 });
    if (cached?.text && !pageLooksUnusableEvidence(cached.text)) {
      pages.push({
        url: ev.url,
        html: cached.text,
        kind: ev.kind || "stored_evidence_replay",
        cacheHit: true,
      });
    }
  }
  if (candidate.verificationIsolated === true) {
    if (!hasRecoverableNewEvidence(candidate)) {
      return {
        ...candidate,
        name,
        corroborationFetches: 0,
        note:
          candidate.note ||
          "Isolated from verification queue after repeated unresolved attempts.",
      };
    }
    candidate.verificationIsolated = false;
    candidate.verificationReopenedAtUtc = new Date().toISOString();
    candidate.verificationAttempts = Math.min(Number(candidate.verificationAttempts) || 6, 3);
    candidate.note = `${candidate.note || ""} Reopened for verification after new evidence.`;
  }
  const priorAttempts = Number(candidate.verificationAttempts) || 0;
  const openDataOnly =
    isLeadOnlyVerificationUrl(candidate.discoverySourceUrl || "") &&
    !officialWebsiteHost(candidate);
  if (openDataOnly && priorAttempts >= 5) {
    return {
      ...candidate,
      name,
      rejected: true,
      status: "rejected",
      rejectReason: "open_data_lead_unresolved",
      verificationIsolated: true,
      retainedHistorically: true,
      itineraryReady: false,
      operationalFactsVerified: false,
      recommendable: false,
      corroborationFetches: 0,
      evidence,
    };
  }

  let fetches = 0;
  const attemptedUrls = new Set(pages.map((p) => p.url).filter(Boolean));
  const identity =
    canonicalDestination(dest) || (cityId ? destinationById(cityId) : null);

  function buildCandidateOutcome(pageList) {
    const mentions = [];
    let primary = null;
    let signals = null;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    for (const page of pageList) {
      if (identity && pageFitsDestination(page.html, identity) !== true) continue;
      if (!pageMentionsName(page.html, name)) continue;
      const host = hostOf(page.url);
      const encyclopedia = /wikipedia\.org|wikivoyage\.org|wikidata\.org|wikiquote\.org/.test(host);
      const sig = operationalSignals(page.html, name);
      const title =
        String(page.html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
      const identityMatch =
        Boolean(sig.namedJsonLd) ||
        pageMentionsName(title, name) ||
        (slug.length >= 5 && String(page.url || "").toLowerCase().includes(slug));
      const destOnPage = identity ? pageMentionsDestination(page.html, identity) : true;
      const locationSignal = Boolean(sig.hasAddress || sig.geo || destOnPage);
      mentions.push({
        url: page.url,
        host,
        encyclopedia,
        kind: page.kind || null,
        identityMatch,
        operatingSignal: sig.operatingSignal === true,
      });
      if (!encyclopedia && identityMatch && sig.operatingSignal && !primary) {
        primary = page;
        signals = sig;
      } else if (
        !primary &&
        isAuthorizedBusinessListingUrl(page.url) &&
        identityMatch &&
        locationSignal
      ) {
        primary = page;
        signals = sig;
      } else if (!signals) {
        signals = sig;
      }
    }

    const independentHosts = [
      ...new Set(mentions.filter((m) => !m.encyclopedia).map((m) => m.host)),
    ];
    const independentPair =
      mentions.filter((m) => !m.encyclopedia).length >= 2 &&
      mentions.some((a, i) =>
        mentions
          .slice(i + 1)
          .some(
            (b) =>
              !a.encyclopedia && !b.encyclopedia && hostIndependent(a.url, b.url),
          ),
      );

    const primaryTitle =
      String(primary?.html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
    const primaryIdentityMatch = Boolean(
      primary &&
        (operationalSignals(primary.html, name).namedJsonLd ||
          pageMentionsName(primaryTitle, name) ||
          (slug.length >= 5 && String(primary.url || "").toLowerCase().includes(slug))),
    );
    const primaryHost = hostOf(primary?.url);
    const officialH = officialWebsiteHost(candidate);
    const isOfficialPage = Boolean(
      officialH &&
        primaryHost &&
        (primaryHost === officialH || primaryHost.endsWith(`.${officialH}`)),
    );
    const listingPage = primary && isAuthorizedBusinessListingUrl(primary.url);
    const destinationMentioned = Boolean(
      identity && pageList.some((page) => pageMentionsDestination(page.html, identity)),
    );
    const officialHostMatch = Boolean(
      primary &&
        (nameMatchesHost(name, primaryHost) ||
          (officialH &&
            (primaryHost === officialH || primaryHost.endsWith(`.${officialH}`)))),
    );
    const locationSignal = Boolean(
      signals?.hasAddress ||
        signals?.geo ||
        destinationMentioned ||
        officialHostMatch ||
        (candidate.geo?.lat != null && candidate.geo?.lng != null),
    );
    const primaryOk = Boolean(
      primary &&
        (signals?.operatingSignal ||
          (primaryIdentityMatch && isOfficialPage) ||
          (listingPage && primaryIdentityMatch && locationSignal)),
    );
    const authoritativePrimary = isAuthoritativePrimary({
      url: primary?.url,
      name,
      candidate,
      sourceKind: candidate.sourceKind || primary?.kind,
      identityMatch: primaryIdentityMatch,
      operatingSignal: signals?.operatingSignal === true,
    });
    const authoritativeListing = isAuthoritativeListingPrimary({
      url: primary?.url,
      name,
      identityMatch: primaryIdentityMatch,
      locationSignal,
    });
    const geoOnDestination =
      !identity ||
      (signals?.geo?.lat != null &&
        signals?.geo?.lng != null &&
        coordinatesBelongToDestination(signals.geo.lat, signals.geo.lng, identity, {
          slackMiles: 8,
        })) ||
      ((signals?.geo?.lat == null || signals?.geo?.lng == null) &&
        (destinationMentioned || officialHostMatch || listingPage));
    const pageBlob = pageList.map((p) => String(p.html || "")).join("\n");
    const closureSignal = detectOperatingSignals(pageBlob, name);
    if (
      closureSignal.status === "closed" ||
      closureSignal.status === "relocated" ||
      closureSignal.status === "rebranded"
    ) {
      return { kind: "closure", closureSignal, mentions, primary, signals, evidence };
    }
    const decision = verificationDecision({
      primaryOk,
      authoritativePrimary,
      authoritativeListing,
      independentPair,
      independentHostCount: independentHosts.length,
      geoOnDestination,
      locationSignal,
    });
    return {
      kind: "verdict",
      decision,
      verified: decision.verified === true,
      mentions,
      primary,
      signals,
      independentHosts,
      geoOnDestination,
      locationSignal,
      authoritativePrimary,
      authoritativeListing,
    };
  }

  function materializeOutcome(outcome) {
    const decision = outcome.decision;
    const verified = outcome.verified === true;
    const awaiting = outcome.mentions.length >= 1 && !verified;
    const category = classifyExperienceCategory({
      name,
      category: candidate.category,
      sourceKind: candidate.sourceKind || candidate.category,
      jsonLd: outcome.signals?.jsonLd || [],
      html: outcome.primary?.html || "",
      website: outcome.primary?.url || candidate.practical?.website || "",
      lodgingLead: candidate.category === "lodging" || candidate.category === "hotel",
    });
    const factLedger = verifiedFactLedger({
      identityVerified: decision.identityVerified === true,
      locationVerified: decision.locationVerified === true,
    });
    return {
      ...candidate,
      name,
      category,
      status: verified
        ? "itinerary_ready"
        : awaiting
          ? "awaiting_corroboration"
          : candidate.status || "discovered",
      lifecycle: verified ? "itinerary_eligible" : awaiting ? "investigated" : "discovered",
      operationalFactsVerified: verified,
      itineraryReady: verified,
      recommendable: verified ? true : candidate.recommendable,
      sentimentVerified: false,
      hoursVerified: false,
      pricesVerified: false,
      wikipediaRequired: false,
      confidence: verified
        ? decision.standard
        : awaiting
          ? "awaiting_independent_corroboration"
          : "candidate_unverified",
      verificationStandard: decision.standard,
      verifiedFacts: factLedger,
      geo: outcome.signals?.geo
        ? { ...(candidate.geo || {}), ...outcome.signals.geo }
        : candidate.geo || null,
      practical: {
        ...(candidate.practical || {}),
        website:
          (outcome.authoritativePrimary || outcome.authoritativeListing
            ? outcome.primary?.url
            : null) ||
          candidate.practical?.website ||
          null,
        hoursSnippet: null,
        feeSnippet: null,
        hoursVerified: false,
        pricesVerified: false,
      },
      evidence: [
        ...evidence,
        {
          kind: "discovered_candidate_corroboration",
          mentions: outcome.mentions,
          independentHosts: outcome.independentHosts,
          primaryUrl: outcome.primary?.url || null,
          wikipediaRequired: false,
          atUtc: new Date().toISOString(),
          authoritativePrimary: outcome.authoritativePrimary,
          authoritativeListing: outcome.authoritativeListing,
          verificationStandard: decision.standard,
          note: verified ? decision.note : decision.note,
        },
      ],
      note: verified
        ? `Verified for recommendations (${decision.standard}). Hours, menu, pricing, and sentiment are unknown — not fabricated.`
        : decision.standard === "geo_mismatch"
          ? `Geo mismatch for ${name}; not recommendation-ready.`
          : `Awaiting corroboration for ${name}. Prior evidence reused when sufficient.`,
    };
  }

  let early = buildCandidateOutcome(pages);
  if (early?.kind === "closure") {
    const closureSignal = early.closureSignal;
    if (cityId) {
      try {
        upsertMaintenanceFact(cityId, {
          canonicalTitle: name,
          status: closureSignal.status,
          recommendable: false,
          successorTitle: closureSignal.successorTitle || null,
          evidence: closureSignal.evidence,
          checkedAt: new Date().toISOString().slice(0, 10),
          source: "corroboration_evidence",
          retainedHistorically: true,
        });
      } catch {
        /* optional */
      }
    }
    return {
      ...candidate,
      name,
      rejected: true,
      status: "rejected",
      rejectReason: `operating_status_${closureSignal.status}`,
      operatingStatus: closureSignal.status,
      recommendable: false,
      retainedHistorically: true,
      itineraryReady: false,
      operationalFactsVerified: false,
      evidence,
      corroborationFetches: 0,
    };
  }
  if (early?.kind === "verdict" && early.verified === true) {
    return { ...materializeOutcome(early), corroborationFetches: 0 };
  }

  async function fetchCorroborationUrl(url, kind) {
    if (!url || fetches >= maxFetches) return null;
    if (attemptedUrls.has(url) || pages.some((p) => p.url === url)) return null;
    if (/\/w\/index\.php|Special:(CreateAccount|UserLogin|Search)/i.test(url)) {
      attemptedUrls.add(url);
      evidence.push({
        kind: "skipped_non_evidence_or_inaccessible_source",
        url,
        reason: "non_evidence_navigation_url",
        bypassAttempted: false,
        atUtc: new Date().toISOString(),
      });
      return null;
    }
    if (isLeadOnlyVerificationUrl(url) || isCurrentlyInaccessibleUrl(url)) {
      attemptedUrls.add(url);
      evidence.push({
        kind: "skipped_non_evidence_or_inaccessible_source",
        url,
        reason: isLeadOnlyVerificationUrl(url)
          ? "lead_only_source"
          : "recently_inaccessible_respecting_access_restriction",
        bypassAttempted: false,
        atUtc: new Date().toISOString(),
      });
      if (kind !== "alternative_authorized_source") {
        const alternatives = alternativeAuthorizedUrls({
          candidate: { ...candidate, name },
          failedUrl: url,
          cityId,
          limit: 3,
        });
        evidence.push({
          kind: "alternative_authorized_source_pursuit",
          failedUrl: url,
          reason: isLeadOnlyVerificationUrl(url)
            ? "lead_only_source"
            : "recently_inaccessible_respecting_access_restriction",
          alternatives,
          bypassAttempted: false,
          atUtc: new Date().toISOString(),
        });
        for (const alt of alternatives) {
          if (fetches >= maxFetches) break;
          await fetchCorroborationUrl(alt, "alternative_authorized_source");
        }
      }
      return null;
    }
    attemptedUrls.add(url);
    const fetched = (await fetchText(url)) || { ok: false, reason: "empty_fetch" };
    fetches += 1;
    const unusable = fetched.ok === true && pageLooksUnusableEvidence(fetched.text);
    evidence.push({
      kind,
      url,
      ok: fetched.ok === true && !unusable,
      status: fetched.status || null,
      reason: unusable ? "unusable_or_hijacked_page" : fetched.reason || null,
      robotsDenied: fetched.robotsDenied === true,
      atUtc: new Date().toISOString(),
      untrustedContent: true,
      accessRespected: true,
    });
    if (fetched.ok && !unusable) {
      pages.push({ url, html: fetched.text, kind });
      if (/wikidata\.org\/w\/api\.php/i.test(url)) {
        try {
          const parsed = JSON.parse(fetched.text);
          const hit = officialWebsiteFromWikidataPayload(parsed, name);
          if (hit?.wikipediaUrl) extraUrls.push(hit.wikipediaUrl);
        } catch {
          /* untrusted JSON */
        }
      }
      return fetched;
    }
    if ((isAccessBlocked(fetched) || unusable) && kind !== "alternative_authorized_source") {
      const alternatives = alternativeAuthorizedUrls({
        candidate: { ...candidate, name },
        failedUrl: url,
        cityId,
        limit: 3,
      });
      evidence.push({
        kind: "alternative_authorized_source_pursuit",
        failedUrl: url,
        reason: fetched.reason || null,
        alternatives,
        bypassAttempted: false,
        atUtc: new Date().toISOString(),
      });
      for (const alt of alternatives) {
        if (fetches >= maxFetches) break;
        await fetchCorroborationUrl(alt, "alternative_authorized_source");
      }
    }
    return fetched;
  }

  for (const url of extraUrls) {
    if (fetches >= maxFetches) break;
    await fetchCorroborationUrl(url, "corroboration_fetch");
  }

  for (let pass = 0; pass < 2; pass += 1) {
    const followUrls = [];
    for (const page of pages) {
      followUrls.push(
        ...findCandidateEvidenceUrls(page.html, page.url, name, { limit: 2 }),
        ...findOperatorUrls(page.html, page.url, name, { limit: 1 }),
      );
    }
    for (const url of [...new Set(followUrls)]) {
      if (fetches >= maxFetches) break;
      await fetchCorroborationUrl(url, "operator_or_listing_follow");
    }
  }

  const outcome = buildCandidateOutcome(pages);
  if (outcome?.kind === "closure") {
    const closureSignal = outcome.closureSignal;
    if (cityId) {
      try {
        upsertMaintenanceFact(cityId, {
          canonicalTitle: name,
          status: closureSignal.status,
          recommendable: false,
          successorTitle: closureSignal.successorTitle || null,
          evidence: closureSignal.evidence,
          checkedAt: new Date().toISOString().slice(0, 10),
          source: "corroboration_evidence",
          retainedHistorically: true,
        });
      } catch {
        /* optional */
      }
    }
    return {
      ...candidate,
      name,
      rejected: true,
      status: "rejected",
      rejectReason: `operating_status_${closureSignal.status}`,
      operatingStatus: closureSignal.status,
      recommendable: false,
      retainedHistorically: true,
      itineraryReady: false,
      operationalFactsVerified: false,
      evidence,
      corroborationFetches: fetches,
    };
  }
  return { ...materializeOutcome(outcome), corroborationFetches: fetches };
}

function normTitle(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function conversionFunnelFromStore() {
  const overlay = readJson(
    path.join(INTELLIGENCE_ROOT, "overlays", "places_overlay_latest.json"),
    { places: [] },
  );
  const intelOverlay = (overlay.places || []).filter((p) =>
    String(p.external_id || "").startsWith("intel-"),
  );
  const overlayByCityName = new Set(
    intelOverlay.map((p) => {
      const cityId =
        p.luxora_intelligence?.cityId ||
        p.city_pack_id ||
        String(p.external_id || "").replace(/^intel-/, "").split("-")[0] ||
        "";
      return `${cityId}|${normTitle(p.title)}`;
    }),
  );
  let independentlyDiscovered = 0;
  let independentlyVerified = 0;
  let independentlyPublished = 0;
  let awaitingOrUnverified = 0;
  let rejected = 0;
  const publishedNames = new Set();
  const byCity = {};
  for (const cityId of researchEligibleCityIds()) {
    const city = {
      independentlyDiscovered: 0,
      independentlyVerified: 0,
      independentlyPublished: 0,
    };
    const seen = new Set();
    for (const exp of listExperiences(cityId)) {
      if (classifyDiscoveryOrigin(exp) !== "independently_discovered") continue;
      const key = `${cityId}|${normTitle(exp.name)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      independentlyDiscovered += 1;
      city.independentlyDiscovered += 1;
      if (exp.rejected) {
        rejected += 1;
        continue;
      }
      const verified = exp.itineraryReady === true || exp.operationalFactsVerified === true;
      if (!verified) {
        awaitingOrUnverified += 1;
        continue;
      }
      independentlyVerified += 1;
      city.independentlyVerified += 1;
      if (overlayByCityName.has(key)) {
        independentlyPublished += 1;
        city.independentlyPublished += 1;
        publishedNames.add(normTitle(exp.name));
      }
    }
    byCity[cityId] = city;
  }

  const reach = listConciergeReachEvents(400);
  const consumedTitles = new Set();
  let customerPathEvents = 0;
  for (const e of reach) {
    const titles = [
      ...(Array.isArray(e.intelTitles) ? e.intelTitles : []),
      ...(Array.isArray(e.sampleTitles) ? e.sampleTitles : []),
      ...(Array.isArray(e.consumedIntelTitles) ? e.consumedIntelTitles : []),
    ];
    const hits = titles.map(normTitle).filter((t) => publishedNames.has(t));
    if (hits.length) {
      customerPathEvents += 1;
      for (const t of hits) consumedTitles.add(t);
    }
  }

  return {
    independentlyDiscovered,
    awaitingOrUnverified,
    rejected,
    independentlyVerified,
    independentlyPublished,
    customerConsumedIndependentTitles: consumedTitles.size,
    customerPathEvents,
    byCity,
    verified: independentlyVerified,
    publishedOverlay: independentlyPublished,
    discoveryToVerifiedPct: independentlyDiscovered
      ? Math.round((1000 * independentlyVerified) / independentlyDiscovered) / 10
      : 0,
    verifiedToPublishedPct: independentlyVerified
      ? Math.round((1000 * independentlyPublished) / independentlyVerified) / 10
      : 0,
    publishedToCustomerPct: independentlyPublished
      ? Math.round((1000 * consumedTitles.size) / independentlyPublished) / 10
      : 0,
    note: "Counts independent discoveries only. Publication requires verification and in-radius coordinates. Customer consumption is measured from concierge candidate/hint titles that match published independent discoveries. Unverified leads are never auto-promoted.",
  };
}

let _honestMetricsCache = { atMs: 0, value: null };
const HONEST_METRICS_TTL_MS = 15_000;

export function honestResearchMetrics() {
  const now = Date.now();
  if (
    _honestMetricsCache.value &&
    now - _honestMetricsCache.atMs < HONEST_METRICS_TTL_MS
  ) {
    return _honestMetricsCache.value;
  }
  const cycles = readJsonl(path.join(INTELLIGENCE_ROOT, "cycles.jsonl"));
  const fetchLedger = readJsonl(FETCH_LEDGER_PATH());
  const events = fetchLedger.length
    ? fetchLedger
    : cycles.flatMap((c) =>
        (c.sourceResults || []).map((s) => ({
          url: s.url,
          ok: s.ok,
          cityId: c.cityId,
          method: s.purpose || s.kind || "cycle_fetch",
        })),
      );

  const attempted = new Set();
  const acquired = new Set();
  const domains = new Set();
  let repeats = 0;
  let failed = 0;
  const seen = new Map();
  const urlStats = new Map();
  let cacheHitRepeats = 0;
  let okNetworkRepeats = 0;
  for (const e of events) {
    const url = String(e.url || "");
    if (!url) continue;
    attempted.add(url);
    try {
      domains.add(new URL(url).hostname);
    } catch {
      /* skip */
    }
    const n = (seen.get(url) || 0) + 1;
    seen.set(url, n);
    if (n > 1) repeats += 1;
    const st = urlStats.get(url) || { ok: 0, fail: 0 };
    if (e.ok) {
      acquired.add(url);
      st.ok += 1;
      if (n > 1) {
        if (e.cacheHit) cacheHitRepeats += 1;
        else okNetworkRepeats += 1;
      }
    } else {
      failed += 1;
      st.fail += 1;
    }
    urlStats.set(url, st);
  }
  let alwaysFailUrls = 0;
  let alwaysFailEvents = 0;
  for (const st of urlStats.values()) {
    if (st.ok === 0 && st.fail > 0) {
      alwaysFailUrls += 1;
      alwaysFailEvents += st.fail;
    }
  }

  const registry = readJson(path.join(INTELLIGENCE_ROOT, "source_registry.json"), {});
  let independentlyDiscovered = 0;
  let hardcodedSeeds = 0;
  let verifiedDiscoveries = 0;
  let verifiedNonSeed = 0;
  let publishedDiscoveries = 0;
  const overlay = readJson(
    path.join(INTELLIGENCE_ROOT, "overlays", "places_overlay_latest.json"),
    { places: [] },
  );
  publishedDiscoveries = (overlay.places || []).filter((p) =>
    String(p.external_id || "").startsWith("intel-"),
  ).length;

  for (const cityId of researchEligibleCityIds()) {
    for (const exp of listExperiences(cityId)) {
      const origin = classifyDiscoveryOrigin(exp);
      if (origin === "originally_seeded") hardcodedSeeds += 1;
      if (origin === "independently_discovered") independentlyDiscovered += 1;
      if (exp.itineraryReady || exp.operationalFactsVerified) {
        verifiedDiscoveries += 1;
        if (origin !== "originally_seeded") verifiedNonSeed += 1;
      }
    }
  }

  const reach = listConciergeReachEvents(400);
  const consumed = reach.filter((e) =>
    /concierge_dining_enrichment|concierge_chat_hints/.test(String(e.kind || "")),
  ).length;
  const improved = reach.filter(
    (e) =>
      (e.outsideCatalogN || 0) > 0 ||
      (e.recommendedIntelN || 0) > 0 ||
      (Array.isArray(e.consumedIntelTitles) && e.consumedIntelTitles.length > 0),
  ).length;

  let reassessment = { available: false };
  try {
    reassessment = fetchReassessmentSnapshot();
  } catch {
    reassessment = { available: false };
  }

  const value = {
    schema: "luxora_honest_research_metrics_v1",
    registeredSources: registry.entryCount || (registry.entries || []).length || 0,
    uniqueUrlsAttempted: attempted.size,
    uniqueUrlsSuccessfullyAcquired: acquired.size,
    uniqueDomainsInvestigated: domains.size,
    repeatFetches: repeats,
    failedFetches: failed,
    efficiency: {
      alwaysFailUrls,
      alwaysFailEvents,
      cacheHitRepeatEvents: cacheHitRepeats,
      okNetworkRepeatEvents: okNetworkRepeats,
      note: "alwaysFail* = unsuccessful acquisition loops. cacheHit repeats = productive freshness reuse. okNetwork repeats may be redundant re-fetch when cache miss/expiry.",
    },
    fetchReassessment: reassessment,
    independentlyDiscoveredCandidates: independentlyDiscovered,
    hardcodedSeeds,
    verifiedDiscoveries,
    verifiedNonSeedDiscoveries: verifiedNonSeed,
    publishedDiscoveries,
    customerConsumedDiscoveries: consumed,
    demonstratedCustomerImprovements: improved,
    conversionFunnel: conversionFunnelFromStore(),
    dashboardMustNotEquateRegistryToDiscovery: true,
    note: "Registered curated sources are not evidence of autonomous discovery. Hardcoded seeds are reported separately. Research volume ≠ customer effectiveness.",
  };
  _honestMetricsCache = { atMs: Date.now(), value };
  return value;
}

export function extractNamedDiningCandidates(html, limit = 8) {
  const names = [];
  for (const fact of extractJsonLdFacts(html)) {
    if (/restaurant|foodestablishment|cafe|bakery/i.test(String(fact.type || "")) && fact.name) {
      names.push(String(fact.name).trim());
    }
  }
  const plain = pagePlain(html);
  const list = plain.match(
    /(?:restaurants?|dining)\s*:\s*([A-Z][^.]{8,160})/i,
  );
  if (list?.[1]) {
    for (const part of list[1].split(/,| and /)) {
      const n = part.replace(/\band more\b/i, "").trim();
      if (n) names.push(n);
    }
  }
  const including = plain.match(
    /(?:including|openings?:)\s+([A-Z][^.]{8,180})/i,
  );
  if (including?.[1]) {
    for (const part of including[1].split(/,| and /)) {
      const n = part.replace(/\b(eight more|and more|more)\b/gi, "").trim();
      if (n) names.push(n);
    }
  }
  const re = /<a[^>]+href=["'][^"']*(?:restaurant|dining|cafe|bistro)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || ""))) && names.length < limit * 2) {
    const label = m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (label) {
      names.push(
        label
          .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
          .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
          .replace(/&amp;/g, "&"),
      );
    }
  }
  return [...new Set(names)]
    .filter((n) => looksLikePlaceName(n) && !isChromeCandidate(n))
    .filter((n) => !/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(n))
    .filter((n) => !/^\d{4}$/.test(n))
    .filter((n) => !/^best\b/i.test(n))
    .filter((n) => !/\b(closings?|openings?|events?|reviews?)\b/i.test(n))
    .slice(0, limit);
}

export function persistQuestionActions(cityId, plan) {
  writeJson(path.join(cityDir(cityId), "research_queue", "action_plan.json"), plan);
  return plan;
}
