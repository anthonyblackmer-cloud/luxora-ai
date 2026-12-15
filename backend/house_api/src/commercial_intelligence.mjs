/**
 * Luxora Commercial Intelligence — B2B revenue capability beyond consumer subscriptions.
 * Reuses Destination Intelligence allowlists, Merchant Relations email patterns, and IC surfaces.
 * Stage 1 active: autonomous research + draft preparation only.
 * Stages 2–4 architected but not auto-activated. No live payments / binding deals without founder OK.
 */
import {
  COMMERCIAL_POLICY,
  COMMERCIAL_AUTHORITY_STAGES,
  CRM_STAGES,
  DEFAULT_SALES_MAILBOX,
  SALES_SEAT,
  commercialPaths,
  loadCiState,
  saveCiState,
  recordCiEvent,
  newId,
  loadProspects,
  saveProspects,
  loadOpportunities,
  saveOpportunities,
  loadDrafts,
  saveDrafts,
  loadDemos,
  saveDemos,
  loadProposals,
  saveProposals,
  loadAgreements,
  saveAgreements,
  loadInvoices,
  saveInvoices,
  loadAccounts,
  saveAccounts,
  isSuppressed,
  addSuppression,
  normalizeEmail,
  loadSuppression,
} from "./commercial_intelligence_store.mjs";
import { DESTINATION_SOURCE_ALLOWLIST } from "./luxora_intelligence/allowlisted_sources.mjs";
import { researchEligibleCityIds } from "./luxora_intelligence/destination_registry.mjs";
import { listNormalizedOffers } from "./savings_intelligence.mjs";
import { buildVerifiedKnowledgeHints } from "./luxora_intelligence/knowledge_bridge.mjs";
import fs from "node:fs";
import path from "node:path";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

const INDUSTRY_HINTS = [
  { re: /hotel|resort|inn\b|lodge/i, industry: "hotels_resorts", need: "branded_guest_concierge" },
  { re: /bed\s*&?\s*breakfast|b&b|boutique\s+(hotel|inn)/i, industry: "bnb_boutique", need: "white_label_concierge" },
  { re: /vacation\s+rental|vrbo|airbnb\s+manage|property\s+manag/i, industry: "vacation_rental_mgmt", need: "destination_intelligence_license" },
  { re: /visit\w+|tourism|chamber|visitor\s+center|convention/i, industry: "tourism_org", need: "tourism_intelligence_platform" },
  { re: /travel\s+agenc|tour\s+operator|dmc\b/i, industry: "travel_agency", need: "api_access" },
  { re: /attraction|theme\s+park|museum|zoo|mini[\s-]?golf|tour|activity/i, industry: "attractions_activities", need: "merchant_analytics" },
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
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
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

function authorityAllows(minStage) {
  const stage = Number(loadCiState().authority?.activeStage || 1);
  return stage >= minStage;
}

/** Default commercial catalog — offerings require founderApprovalForSale before sale claims. */
export function defaultProductCatalog() {
  return {
    schema: "luxora_commercial_product_catalog_v1",
    updatedAt: new Date().toISOString(),
    founderMustApprovePricingAndTerms: true,
    products: [
      {
        id: "wl_travel_concierge",
        name: "White-label AI travel concierge",
        description:
          "Branded Luxora-powered concierge for a business's guests or members.",
        delivery: "software",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Requires commercial packaging + SLA approval before sale",
        suggestedPricingModel: "setup_plus_monthly",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "hotel_resort_concierge",
        name: "Branded hotel / resort concierge",
        description:
          "Guest-facing concierge tailored to property amenities and local verified knowledge.",
        delivery: "software",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Demo environments available; production packaging pending founder approval",
        suggestedPricingModel: "setup_plus_monthly",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "destination_intel_license",
        name: "Destination Intelligence licensing",
        description: "Licensed access to verified destination knowledge for a geography.",
        delivery: "license",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Licensing terms not founder-approved",
        suggestedPricingModel: "annual",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "savings_intel_license",
        name: "Savings Intelligence licensing",
        description: "Licensed savings/offer intelligence feeds for partners.",
        delivery: "license",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Not for sale until packaging + terms approved",
        suggestedPricingModel: "monthly",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "api_access",
        name: "API access",
        description: "Programmatic access to approved Luxora intelligence surfaces.",
        delivery: "api",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Commercial API SKU pending founder approval",
        suggestedPricingModel: "monthly",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "tourism_intel_platform",
        name: "Tourism organization intelligence platform",
        description:
          "Founder-facing style intelligence dashboards for CVBs / visitor bureaus.",
        delivery: "platform",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Platform packaging pending",
        suggestedPricingModel: "annual",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "merchant_mgmt_analytics",
        name: "Merchant management and analytics",
        description: "Partner tools for merchant offer verification and performance analytics.",
        delivery: "software",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Not commercially packaged",
        suggestedPricingModel: "monthly",
        listPriceUsd: null,
        minPriceUsd: null,
      },
      {
        id: "detech_custom_intel",
        name: "Custom intelligence via DE Tech Solutions",
        description:
          "Bespoke intelligence implementations delivered through DE Tech Solutions.",
        delivery: "services",
        commerciallyAvailable: false,
        founderApprovedForSale: false,
        unfinishedNote: "Scoped SOW + founder pricing required per engagement",
        suggestedPricingModel: "project",
        listPriceUsd: null,
        minPriceUsd: null,
      },
    ],
  };
}

export function loadProductCatalog() {
  const fp = commercialPaths().catalog;
  const existing = readJson(fp, null);
  if (existing?.products?.length) return existing;
  const fresh = defaultProductCatalog();
  writeJson(fp, fresh);
  return fresh;
}

export function saveProductCatalog(catalog) {
  const next = {
    ...catalog,
    updatedAt: new Date().toISOString(),
    founderMustApprovePricingAndTerms: true,
  };
  writeJson(commercialPaths().catalog, next);
  return next;
}

/** Founder-approved saleable products only — unfinished never represented as available. */
export function listSaleableProducts() {
  return loadProductCatalog().products.filter(
    (p) => p.founderApprovedForSale === true && p.commerciallyAvailable === true,
  );
}

export function defaultNegotiationParams() {
  return {
    schema: "luxora_commercial_negotiation_params_v1",
    updatedAt: new Date().toISOString(),
    founderApproved: false,
    note: "All binding commercial terms require founder approval until Stage 3+ authorized",
    currency: "USD",
    setupFeeUsd: null,
    monthlyUsd: null,
    annualUsd: null,
    minAcceptableMonthlyUsd: null,
    maxDiscountPct: 0,
    authorizedPackages: [],
    contractDurationsMonths: [12],
    standardTermsVersion: null,
    exceptionsEscalateToFounder: true,
  };
}

export function loadNegotiationParams() {
  const fp = commercialPaths().negotiationParams;
  const existing = readJson(fp, null);
  if (existing?.schema) return existing;
  const fresh = defaultNegotiationParams();
  writeJson(fp, fresh);
  return fresh;
}

export function salesMailboxStatus() {
  const state = loadCiState();
  const credsPresent = fs.existsSync(commercialPaths().gmailOauth);
  const sendEnv = String(
    process.env.LUXORA_COMMERCIAL_EMAIL_SEND_AUTHORIZED || "",
  )
    .toLowerCase()
    .trim();
  const sendAuthorized = sendEnv === "true" || sendEnv === "1";
  return {
    designatedAddress: DEFAULT_SALES_MAILBOX,
    seat: SALES_SEAT,
    status: state.mailbox?.status || "awaiting_founder_alias_send_as_and_oauth",
    separateFromOffersMailbox: true,
    offersMailbox: "offers@luxoratravelapp.com",
    credentialsPresent: credsPresent,
    credentialsPath: commercialPaths().gmailOauth,
    sendAuthorized,
    readyForOutboundSend: credsPresent && sendAuthorized && authorityAllows(2),
    founderActionsRequired: [
      {
        priority: "required",
        action: `Add alias ${DEFAULT_SALES_MAILBOX} on ${SALES_SEAT} in Google Admin`,
      },
      {
        priority: "required",
        action: "Gmail Send-as for Luxora Commercial / sales@",
      },
      {
        priority: "required",
        action: "Label + filter for sales@ (do not Skip Inbox)",
      },
      {
        priority: "required",
        action:
          "Gmail OAuth (send+readonly) saved to commercial/gmail_oauth.json (gitignored)",
      },
      {
        priority: "later",
        action:
          "After verify: set LUXORA_COMMERCIAL_EMAIL_SEND_AUTHORIZED=true (Stage 2+)",
      },
    ],
  };
}

function inferIndustry(text) {
  for (const h of INDUSTRY_HINTS) {
    if (h.re.test(text)) return { industry: h.industry, need: h.need };
  }
  return { industry: "general_travel_business", need: "destination_intelligence_license" };
}

function extractPublicEmails(html) {
  const found = String(html || "").match(EMAIL_RE) || [];
  const out = [];
  const seen = new Set();
  for (const raw of found) {
    const e = normalizeEmail(raw);
    if (!e || seen.has(e)) continue;
    if (/example\.|sentry|wixpress|noreply|no-reply|donotreply/i.test(e)) continue;
    seen.add(e);
    out.push(e);
  }
  return out.slice(0, 8);
}

/**
 * Stage 1: discover commercial prospects from allowlisted tourism/official sources.
 * Does not send email. Respects suppression.
 */
export async function discoverCommercialProspects({
  cityId = null,
  fetchText,
  robotsAllows,
  userAgent = "LuxoraCommercialIntelligence/1.0 (+https://luxoratravelapp.com; research; respectful)",
  minIntervalMs = 2500,
  maxHubs = 4,
} = {}) {
  if (typeof fetchText !== "function" || typeof robotsAllows !== "function") {
    throw new Error("fetchText and robotsAllows required");
  }
  const cities = cityId ? [cityId] : researchEligibleCityIds().slice(0, 4);
  const existing = loadProspects();
  const byKey = new Map(
    existing.map((p) => [`${p.cityId}|${normalizeEmail(p.email) || p.url}`, p]),
  );
  const discovered = [];

  for (const c of cities) {
    const hubs = (DESTINATION_SOURCE_ALLOWLIST[c] || [])
      .filter((s) =>
        /tourism_authority|municipal_official|state_tourism|local_publication|chamber|convention/i.test(
          `${s.kind || ""} ${s.name || ""} ${s.id || ""}`,
        ),
      )
      .slice(0, maxHubs);

    for (const hub of hubs) {
      try {
        const robots = await robotsAllows(hub.url, userAgent);
        if (!robots.allowed) continue;
        const fetched = await fetchText(hub.url, userAgent);
        if (!fetched.ok || !fetched.text) continue;
        if (/captcha|cf-browser-verification|access denied/i.test(fetched.text.slice(0, 2000))) {
          continue;
        }

        const emails = extractPublicEmails(fetched.text);
        const inferred = inferIndustry(`${hub.name} ${hub.url} ${fetched.text.slice(0, 2000)}`);
        for (const email of emails.slice(0, 3)) {
          if (isSuppressed(email)) continue;
          const key = `${c}|${email}`;
          if (byKey.has(key)) continue;
          const row = {
            id: newId("cip"),
            name: hub.name || email.split("@")[0],
            email,
            url: hub.url,
            cityId: c,
            industry: inferred.industry,
            likelyNeed: inferred.need,
            crmStage: "prospect_discovered",
            source: hub.id,
            discoveredAt: new Date().toISOString(),
            contactPublic: true,
            researchNotes: `Discovered via allowlisted hub ${hub.name}; needs business research before outreach.`,
            commercialValueHypothesis: null,
            qualified: false,
          };
          byKey.set(key, row);
          discovered.push(row);
        }

        // Outbound local-business anchors (research only)
        const hrefRe =
          /<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let m;
        let count = 0;
        while ((m = hrefRe.exec(fetched.text)) !== null && count < 12) {
          const url = m[1].split("#")[0];
          const label = String(m[2] || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          if (!label || label.length < 3 || label.length > 90) continue;
          let host;
          try {
            host = new URL(url).hostname.replace(/^www\./, "");
          } catch {
            continue;
          }
          if (
            /visitorlando|visitflorida|facebook|instagram|twitter|google\.|tripadvisor|yelp/i.test(
              host,
            )
          ) {
            continue;
          }
          const inferredBiz = inferIndustry(`${label} ${url}`);
          if (inferredBiz.industry === "general_travel_business" && !INDUSTRY_HINTS.some((h) => h.re.test(label))) {
            continue;
          }
          const key = `${c}|${url.toLowerCase()}`;
          if (byKey.has(key)) continue;
          count += 1;
          const row = {
            id: newId("cip"),
            name: label.slice(0, 80),
            email: null,
            url,
            host,
            cityId: c,
            industry: inferredBiz.industry,
            likelyNeed: inferredBiz.need,
            crmStage: "prospect_discovered",
            source: `hub:${hub.id}`,
            discoveredAt: new Date().toISOString(),
            contactPublic: false,
            researchNotes:
              "Outbound link from tourism hub — contact email not yet verified; Stage 1 research only.",
            commercialValueHypothesis: null,
            qualified: false,
          };
          byKey.set(key, row);
          discovered.push(row);
        }
      } catch {
        /* polite skip */
      }
      await sleep(minIntervalMs);
    }
  }

  const merged = [...byKey.values()];
  saveProspects(merged);
  const state = loadCiState();
  saveCiState({
    counters: {
      ...state.counters,
      prospectsDiscovered: merged.length,
    },
  });
  recordCiEvent({
    kind: "prospect_discovery",
    discoveredN: discovered.length,
    total: merged.length,
    cities,
  });
  return { discovered, total: merged.length, authorityStage: 1 };
}

/**
 * Qualify / enrich a prospect with destination + savings context (no outreach).
 */
export function researchProspect(prospectId) {
  const prospects = loadProspects();
  const p = prospects.find((x) => x.id === prospectId);
  if (!p) throw new Error("prospect_not_found");
  const cityId = p.cityId || "orlando";
  let knowledgeN = 0;
  try {
    const hints = buildVerifiedKnowledgeHints(cityId, { limit: 20 });
    knowledgeN = Array.isArray(hints) ? hints.length : hints?.length || 0;
  } catch {
    knowledgeN = 0;
  }
  const offers = listNormalizedOffers({
    cityId,
    customerFacingOnly: true,
    includeExpired: false,
  });
  const research = {
    atUtc: new Date().toISOString(),
    cityId,
    verifiedKnowledgeHintsN: knowledgeN,
    customerFacingSavingsOffersN: offers.length,
    industry: p.industry,
    likelyNeed: p.likelyNeed,
    fitNotes: [
      knowledgeN > 0
        ? `Destination has ${knowledgeN} verified knowledge hints usable in a tailored demo.`
        : "Destination knowledge thin — demo would emphasize discovery roadmap, not finished coverage.",
      offers.length > 0
        ? `${offers.length} customer-facing savings offers available to illustrate Savings Intelligence licensing.`
        : "Savings Intelligence coverage limited for this destination — do not oversell.",
    ],
  };
  p.crmStage = "business_research";
  p.research = research;
  p.updatedAt = new Date().toISOString();
  // Soft qualify when public email + industry match exists
  if (p.email && p.industry && p.industry !== "general_travel_business") {
    p.qualified = true;
    p.crmStage = "qualified_opportunity";
    p.commercialValueHypothesis =
      "Potential white-label or destination intelligence partner — proposal requires founder-approved pricing.";
  }
  saveProspects(prospects);

  if (p.qualified) {
    const opps = loadOpportunities();
    if (!opps.some((o) => o.prospectId === p.id)) {
      opps.push({
        id: newId("cio"),
        prospectId: p.id,
        name: p.name,
        cityId: p.cityId,
        industry: p.industry,
        productInterest: p.likelyNeed,
        crmStage: "qualified_opportunity",
        proposedValueUsd: null,
        contractedValueUsd: null,
        collectedRevenueUsd: null,
        createdAt: new Date().toISOString(),
      });
      saveOpportunities(opps);
      const state = loadCiState();
      saveCiState({
        counters: {
          ...state.counters,
          qualifiedOpportunities: opps.filter((o) => o.crmStage !== "closed_lost")
            .length,
        },
      });
    }
  }
  recordCiEvent({ kind: "prospect_research", prospectId: p.id, qualified: p.qualified });
  return p;
}

export function buildCommercialIntroduction(prospect, { productId = null } = {}) {
  const catalog = loadProductCatalog();
  const product =
    catalog.products.find((x) => x.id === productId) ||
    catalog.products.find((x) => x.id === prospect.likelyNeed) ||
    catalog.products.find((x) => x.id === "hotel_resort_concierge") ||
    catalog.products[0];
  const from = DEFAULT_SALES_MAILBOX;
  const saleable = product.founderApprovedForSale && product.commerciallyAvailable;
  const subject = `Introduction — Luxora commercial capabilities for ${prospect.name || "your organization"}`;
  const body = [
    `Hello ${prospect.name || "there"},`,
    ``,
    `I'm Luxora Commercial Intelligence, an AI system operated by Luxora Travel AI / DE Tech Solutions. This message was prepared for founder review before any transmission.`,
    ``,
    `We help hotels, resorts, boutique stays, tourism organizations, and travel businesses offer destination intelligence and branded concierge experiences beyond consumer app subscriptions.`,
    ``,
    saleable
      ? `One relevant offering is ${product.name}: ${product.description}`
      : `We are exploring whether a capability such as "${product.name}" could be relevant. This offering is not yet commercially available for sale pending founder packaging and pricing approval — we will not represent unfinished capabilities as live products.`,
    ``,
    `If useful, we can prepare a controlled demonstration using verified destination knowledge for ${prospect.cityId || "your market"}, clearly labeled as a demonstration environment.`,
    ``,
    `Reply with STOP if you prefer no further contact.`,
    ``,
    `Thank you,`,
    `Luxora Commercial Intelligence`,
    from,
    `AI identity disclosed · Merchant discount verification uses a separate mailbox (offers@)`,
  ].join("\n");

  return {
    from,
    to: prospect.email,
    subject,
    body,
    productId: product.id,
    commerciallyAvailableClaimed: saleable,
    aiDisclosure: true,
  };
}

/**
 * Stage 1: prepare outreach drafts for founder approval. Never auto-sends.
 */
export function prepareCommercialOutreachDrafts({ limit = 6 } = {}) {
  const prospects = loadProspects().filter(
    (p) =>
      p.qualified &&
      p.email &&
      !isSuppressed(p.email) &&
      [
        "qualified_opportunity",
        "business_research",
        "demonstration",
        "interested",
      ].includes(String(p.crmStage || "")),
  );
  const drafts = loadDrafts();
  const existingTo = new Set(
    drafts
      .filter((d) =>
        /pending_approval|approved_queued|sent/.test(String(d.status || "")),
      )
      .map((d) => normalizeEmail(d.to)),
  );
  const created = [];
  for (const p of prospects) {
    if (created.length >= limit) break;
    if (existingTo.has(normalizeEmail(p.email))) continue;
    const mail = buildCommercialIntroduction(p);
    if (!mail.to) continue;
    const draft = {
      id: newId("cid"),
      kind: "commercial_introduction",
      prospectId: p.id,
      prospectName: p.name,
      cityId: p.cityId,
      status: "pending_approval",
      requiresFounderApproval: true,
      authorityStageRequired: 2,
      createdAt: new Date().toISOString(),
      ...mail,
      policy: {
        aiIdentified: true,
        noHighPressure: true,
        unfinishedNotSold: true,
        separateFromMerchantRelations: true,
      },
    };
    drafts.push(draft);
    existingTo.add(normalizeEmail(p.email));
    created.push(draft);
    p.crmStage = "outreach_pending_approval";
  }
  saveDrafts(drafts);
  saveProspects(loadProspects().map((x) => {
    const hit = created.find((c) => c.prospectId === x.id);
    return hit ? { ...x, crmStage: "outreach_pending_approval" } : x;
  }));
  const pending = drafts.filter((d) => d.status === "pending_approval").length;
  const state = loadCiState();
  saveCiState({
    counters: { ...state.counters, pendingOutreachApprovals: pending },
  });
  recordCiEvent({ kind: "outreach_drafts_prepared", createdN: created.length, pending });
  return { created, pending };
}

export function approveCommercialDraft(draftId, { founderNote = null } = {}) {
  if (!authorityAllows(1)) throw new Error("authority_stage_blocked");
  const drafts = loadDrafts();
  const d = drafts.find((x) => x.id === draftId);
  if (!d) throw new Error("draft_not_found");
  if (d.status !== "pending_approval") throw new Error("draft_not_pending");
  d.status = "approved_queued";
  d.approvedAt = new Date().toISOString();
  d.founderNote = founderNote;
  // Stage 2 required for actual send — queue only
  d.sendBlockedReason = authorityAllows(2)
    ? salesMailboxStatus().sendAuthorized
      ? null
      : "commercial_send_not_authorized"
    : "authority_stage_2_not_active";
  saveDrafts(drafts);
  recordCiEvent({ kind: "outreach_approved", draftId });
  return d;
}

export function rejectCommercialDraft(draftId, { reason = "founder_rejected" } = {}) {
  const drafts = loadDrafts();
  const d = drafts.find((x) => x.id === draftId);
  if (!d) throw new Error("draft_not_found");
  d.status = "rejected";
  d.rejectedAt = new Date().toISOString();
  d.rejectReason = reason;
  saveDrafts(drafts);
  recordCiEvent({ kind: "outreach_rejected", draftId, reason });
  return d;
}

/**
 * Send remains gated. Dry-run always available; live send requires Stage 2 + env auth + OAuth.
 */
export async function sendCommercialDraft(draftId, { dryRun = true } = {}) {
  const drafts = loadDrafts();
  const d = drafts.find((x) => x.id === draftId);
  if (!d) throw new Error("draft_not_found");
  if (d.status !== "approved_queued" && d.status !== "sent") {
    throw new Error("draft_not_approved");
  }
  const mailbox = salesMailboxStatus();
  if (dryRun || !mailbox.readyForOutboundSend || !authorityAllows(2)) {
    recordCiEvent({
      kind: "outreach_send_dry_run",
      draftId,
      reason: d.sendBlockedReason || "dry_run",
    });
    return {
      ok: true,
      dryRun: true,
      draftId,
      to: d.to,
      note: "No message transmitted — Stage 2 + LUXORA_COMMERCIAL_EMAIL_SEND_AUTHORIZED + OAuth required",
    };
  }
  // Live path reserved — reuse Gmail transport pattern when authorized (not activated).
  return {
    ok: false,
    dryRun: false,
    error:
      "live_commercial_send_adapter_reserved — enable only after founder Stage 2 authorization and shared Gmail helper wiring",
  };
}

/**
 * Controlled demo brief — uses verified destination knowledge; clearly labeled demo.
 * No costly production provisioning.
 */
export function prepareCommercialDemo({
  prospectId,
  cityId = null,
  productId = "hotel_resort_concierge",
} = {}) {
  const prospects = loadProspects();
  const p = prospects.find((x) => x.id === prospectId);
  if (!p) throw new Error("prospect_not_found");
  const dest = cityId || p.cityId || "orlando";
  let hints = [];
  try {
    hints = buildVerifiedKnowledgeHints(dest, { limit: 12 }) || [];
    if (!Array.isArray(hints)) hints = [];
  } catch {
    hints = [];
  }
  const offers = listNormalizedOffers({
    cityId: dest,
    customerFacingOnly: true,
  }).slice(0, 6);
  const catalog = loadProductCatalog();
  const product = catalog.products.find((x) => x.id === productId) || catalog.products[0];
  const demo = {
    id: newId("cidemo"),
    prospectId: p.id,
    prospectName: p.name,
    cityId: dest,
    productId: product.id,
    environment: "demonstration",
    productionProvisioned: false,
    costlyInfrastructure: false,
    createdAt: new Date().toISOString(),
    title: `Demonstration — ${product.name} for ${p.name}`,
    disclaimer:
      "This is a controlled demonstration environment using verified destination knowledge. It is not a production deployment and does not constitute a commercial commitment.",
    aiDisclosure: true,
    narrative: [
      `Guest-facing concierge experience tailored conceptually for ${p.name} guests exploring ${dest}.`,
      `Uses Luxora verified destination knowledge (${hints.length} hints sampled) and Savings Intelligence illustrations (${offers.length} offers) where available.`,
      product.founderApprovedForSale
        ? `Product ${product.name} is founder-approved for sale discussions.`
        : `Product ${product.name} is shown for capability illustration only — not yet approved for commercial sale.`,
    ].join(" "),
    sampleKnowledge: hints.slice(0, 8).map((h) => ({
      title: h.title || h.name || h.placeName || "Verified place",
      note: h.summary || h.whySpecial || null,
    })),
    sampleSavings: offers.map((o) => ({
      title: o.title,
      merchant: o.merchant,
      kind: o.offerKind,
    })),
  };
  const demos = loadDemos();
  demos.push(demo);
  saveDemos(demos);
  p.crmStage = "demonstration";
  p.updatedAt = new Date().toISOString();
  saveProspects(prospects);
  const state = loadCiState();
  saveCiState({
    counters: {
      ...state.counters,
      demosPrepared: (state.counters.demosPrepared || 0) + 1,
    },
  });
  recordCiEvent({ kind: "demo_prepared", demoId: demo.id, prospectId: p.id });
  return demo;
}

/**
 * Draft proposal within founder-approved negotiation params when present.
 * Always requires founder approval before send / commitment.
 */
export function prepareCommercialProposal({
  prospectId,
  productId = "hotel_resort_concierge",
  proposedMonthlyUsd = null,
  proposedSetupUsd = null,
  durationMonths = 12,
} = {}) {
  const p = loadProspects().find((x) => x.id === prospectId);
  if (!p) throw new Error("prospect_not_found");
  const product = loadProductCatalog().products.find((x) => x.id === productId);
  if (!product) throw new Error("product_not_found");
  if (!product.founderApprovedForSale || !product.commerciallyAvailable) {
    return {
      ok: false,
      error: "product_not_founder_approved_for_sale",
      note: "Do not propose unfinished / unapproved offerings as commercially available",
    };
  }
  const params = loadNegotiationParams();
  if (!params.founderApproved) {
    return {
      ok: false,
      error: "negotiation_params_not_founder_approved",
      note: "Set founder-approved pricing floors/packages before proposals",
    };
  }
  const monthly = proposedMonthlyUsd ?? params.monthlyUsd;
  const setup = proposedSetupUsd ?? params.setupFeeUsd;
  if (
    params.minAcceptableMonthlyUsd != null &&
    monthly != null &&
    monthly < params.minAcceptableMonthlyUsd
  ) {
    return {
      ok: false,
      error: "below_minimum_price",
      escalateToFounder: true,
    };
  }
  const annual = monthly != null ? monthly * durationMonths : null;
  const proposal = {
    id: newId("ciprop"),
    prospectId: p.id,
    prospectName: p.name,
    productId: product.id,
    status: "pending_founder_approval",
    authorityStageRequired: 3,
    currency: "USD",
    setupFeeUsd: setup,
    monthlyUsd: monthly,
    durationMonths,
    proposedContractValueUsd:
      setup != null || annual != null ? (setup || 0) + (annual || 0) : null,
    createdAt: new Date().toISOString(),
    binding: false,
    note: "Draft only — not a binding offer until founder approves and counterparty executes",
  };
  const proposals = loadProposals();
  proposals.push(proposal);
  saveProposals(proposals);
  const state = loadCiState();
  saveCiState({
    counters: {
      ...state.counters,
      pendingProposalApprovals: proposals.filter(
        (x) => x.status === "pending_founder_approval",
      ).length,
      prospectivePipelineUsd:
        (state.counters.prospectivePipelineUsd || 0) +
        (proposal.proposedContractValueUsd || 0),
    },
  });
  recordCiEvent({ kind: "proposal_drafted", proposalId: proposal.id });
  return { ok: true, proposal };
}

/**
 * Payment scaffolding — Payment Links / invoices only; never raw cards.
 * Live collection remains OFF.
 */
export function prepareCommercialInvoice({
  proposalId,
  paymentLinkUrl = null,
} = {}) {
  const proposal = loadProposals().find((x) => x.id === proposalId);
  if (!proposal) {
    return { ok: false, error: "proposal_not_found" };
  }
  if (proposal.status !== "founder_approved") {
    return {
      ok: false,
      error: "proposal_not_founder_approved",
      note: "Stage 3: founder must approve proposal before payment request",
    };
  }
  if (!authorityAllows(3) || !loadCiState().authority?.paymentsLive) {
    const invoice = {
      id: newId("ciinv"),
      proposalId,
      status: "draft_not_live",
      amountUsd: proposal.proposedContractValueUsd,
      currency: "USD",
      paymentLinkUrl: paymentLinkUrl || null,
      collectsRawCards: false,
      liveCollectionAuthorized: false,
      createdAt: new Date().toISOString(),
      note: "Invoice scaffold only — live Stripe/Payment Link activation requires founder authorization",
    };
    const invoices = loadInvoices();
    invoices.push(invoice);
    saveInvoices(invoices);
    recordCiEvent({ kind: "invoice_drafted_not_live", invoiceId: invoice.id });
    return { ok: true, live: false, invoice };
  }
  return {
    ok: false,
    error: "live_payments_adapter_reserved",
  };
}

export function recordCommercialLearning(trial = {}) {
  const fp = commercialPaths().learning;
  const state = readJson(fp, {
    schema: "luxora_commercial_learning_v1",
    createdAt: new Date().toISOString(),
    metrics: {
      outreachDrafts: 0,
      responses: 0,
      demos: 0,
      proposalsAccepted: 0,
      proposalsRejected: 0,
      closedWon: 0,
      closedLost: 0,
    },
    lessons: [],
    methodologies: [],
  });
  const at = new Date().toISOString();
  fs.mkdirSync(path.dirname(commercialPaths().trials), { recursive: true });
  fs.appendFileSync(
    commercialPaths().trials,
    `${JSON.stringify({ atUtc: at, ...trial })}\n`,
  );
  if (trial.metric && state.metrics[trial.metric] != null) {
    state.metrics[trial.metric] += 1;
  }
  if (trial.lesson) {
    state.lessons = [
      {
        atUtc: at,
        lesson: String(trial.lesson).slice(0, 400),
        validated: Boolean(trial.validated),
      },
      ...(state.lessons || []),
    ].slice(0, 100);
  }
  if (trial.methodology) {
    state.methodologies = [
      {
        atUtc: at,
        name: trial.methodology,
        result: trial.result || null,
      },
      ...(state.methodologies || []),
    ].slice(0, 50);
  }
  state.updatedAt = at;
  state.ethics = {
    noDeceptiveSales: true,
    noHighPressureTactics: true,
    noManipulativePractices: true,
  };
  writeJson(fp, state);
  return state;
}

export function buildCommercialLearningReport() {
  return readJson(commercialPaths().learning, {
    schema: "luxora_commercial_learning_v1",
    metrics: {},
    lessons: [],
    note: "No commercial learning trials yet",
  });
}

function sumUsd(items, field) {
  return items.reduce((n, x) => n + (Number(x[field]) || 0), 0);
}

export function buildCommercialIntelligenceReport() {
  const state = loadCiState();
  const prospects = loadProspects();
  const opps = loadOpportunities();
  const drafts = loadDrafts();
  const demos = loadDemos();
  const proposals = loadProposals();
  const agreements = loadAgreements();
  const invoices = loadInvoices();
  const accounts = loadAccounts();
  const catalog = loadProductCatalog();
  const mailbox = salesMailboxStatus();
  const learning = buildCommercialLearningReport();
  const pendingOutreach = drafts.filter((d) => d.status === "pending_approval");
  const pendingProposals = proposals.filter(
    (p) => p.status === "pending_founder_approval",
  );
  const prospective = sumUsd(
    [...opps, ...proposals],
    "proposedValueUsd",
  ) + sumUsd(proposals, "proposedContractValueUsd");
  const contracted = sumUsd(agreements.filter((a) => a.status === "signed"), "valueUsd");
  const collected = sumUsd(
    invoices.filter((i) => i.status === "paid_verified"),
    "amountUsd",
  );
  const mrr = sumUsd(
    accounts.filter((a) => a.status === "active"),
    "monthlyUsd",
  );

  return {
    schema: "luxora_commercial_intelligence_report_v1",
    atUtc: new Date().toISOString(),
    policy: COMMERCIAL_POLICY,
    authority: {
      activeStage: state.authority?.activeStage || 1,
      stageNames: COMMERCIAL_AUTHORITY_STAGES,
      stagesActivated: state.authority?.stagesActivated || [1],
      paymentsLive: Boolean(state.authority?.paymentsLive),
      note: "Stages 2–4 require explicit founder activation — not automatic",
    },
    mailbox,
    catalog: {
      productN: catalog.products.length,
      saleableN: listSaleableProducts().length,
      founderMustApprovePricingAndTerms: true,
      products: catalog.products.map((p) => ({
        id: p.id,
        name: p.name,
        commerciallyAvailable: p.commerciallyAvailable,
        founderApprovedForSale: p.founderApprovedForSale,
        unfinishedNote: p.unfinishedNote || null,
      })),
    },
    pipeline: {
      prospects: prospects.length,
      byCrmStage: CRM_STAGES.reduce((acc, s) => {
        acc[s] = prospects.filter((p) => p.crmStage === s).length;
        return acc;
      }, {}),
      qualifiedOpportunities: opps.length,
      demosPrepared: demos.length,
      pendingOutreachApprovals: pendingOutreach.length,
      pendingProposalApprovals: pendingProposals.length,
      activeConversations: drafts.filter((d) =>
        /approved_queued|sent/.test(d.status),
      ).length,
    },
    revenue: {
      prospectivePipelineUsd: prospective,
      contractedValueUsd: contracted,
      collectedRevenueUsd: collected,
      mrrUsd: mrr,
      outstandingInvoicesUsd: sumUsd(
        invoices.filter((i) => i.status === "issued" || i.status === "draft_not_live"),
        "amountUsd",
      ),
      honesty: {
        prospectiveIsNotContracted: true,
        contractedIsNotCollected: true,
        collectedRequiresVerifiedPayment: true,
        currentCollectedIsZeroUnlessVerified: collected === 0,
      },
    },
    pendingFounderApprovals: {
      outreach: pendingOutreach.map((d) => ({
        id: d.id,
        to: d.to,
        prospect: d.prospectName,
        subject: d.subject,
      })),
      proposals: pendingProposals.map((p) => ({
        id: p.id,
        prospect: p.prospectName,
        valueUsd: p.proposedContractValueUsd,
      })),
      agreements: agreements
        .filter((a) => a.status === "pending_founder_approval")
        .map((a) => ({ id: a.id, valueUsd: a.valueUsd })),
    },
    accounts: {
      active: accounts.filter((a) => a.status === "active").length,
      rows: accounts.slice(0, 20),
    },
    learning: {
      metrics: learning.metrics || {},
      lessons: (learning.lessons || []).slice(0, 8),
      ethics: learning.ethics || {
        noDeceptiveSales: true,
        noHighPressureTactics: true,
      },
    },
    operationalExpenses: {
      note: "No additional paid commercial SaaS activated; reuses existing Workspace / house API / DE Tech Stripe scaffolding when founder authorizes",
      incrementalPaidServices: 0,
    },
    recentProspects: prospects.slice(-12).reverse(),
    recentDemos: demos.slice(-8).reverse(),
    suppressionN: (loadSuppression().emails || []).length,
    readiness: {
      stage1ResearchDrafts: true,
      stage2CommsDemos: false,
      stage3ProposalsPayments: false,
      stage4BoundedAutonomy: false,
      commercialActivationBlockedReasons: [
        mailbox.credentialsPresent ? null : "sales@ Gmail OAuth missing",
        mailbox.sendAuthorized ? null : "LUXORA_COMMERCIAL_EMAIL_SEND_AUTHORIZED not set",
        listSaleableProducts().length
          ? null
          : "No founder-approved saleable products yet",
        loadNegotiationParams().founderApproved
          ? null
          : "Negotiation params not founder-approved",
        "Live payments not authorized",
      ].filter(Boolean),
    },
  };
}

/** Seed a few internal research fixtures for IC visibility (not live outreach). */
export function seedCommercialResearchFixtures() {
  const existing = loadProspects();
  if (existing.some((p) => p.source === "commercial_fixture")) {
    return { seeded: 0, total: existing.length };
  }
  const fixtures = [
    {
      name: "Sample Boutique Hotel (fixture)",
      email: "gm@example-boutique-hotel.test",
      url: "https://example-boutique-hotel.test/",
      cityId: "orlando",
      industry: "bnb_boutique",
      likelyNeed: "hotel_resort_concierge",
    },
    {
      name: "Sample CVB / Visitor Bureau (fixture)",
      email: "partnerships@example-cvb.test",
      url: "https://example-cvb.test/",
      cityId: "miami",
      industry: "tourism_org",
      likelyNeed: "tourism_intel_platform",
    },
    {
      name: "Sample Vacation Rental Mgmt (fixture)",
      email: "ops@example-vrm.test",
      url: "https://example-vrm.test/",
      cityId: "florida-keys",
      industry: "vacation_rental_mgmt",
      likelyNeed: "destination_intel_license",
    },
  ].map((f) => ({
    id: newId("cip"),
    ...f,
    crmStage: "prospect_discovered",
    source: "commercial_fixture",
    discoveredAt: new Date().toISOString(),
    contactPublic: false,
    researchNotes:
      "Internal fixture for Commercial Intelligence CRM / IC — not for external send",
    qualified: false,
  }));
  saveProspects([...existing, ...fixtures]);
  const state = loadCiState();
  saveCiState({
    counters: {
      ...state.counters,
      prospectsDiscovered: existing.length + fixtures.length,
    },
  });
  return { seeded: fixtures.length, total: existing.length + fixtures.length };
}

export function commercialFounderSetupInstructions() {
  return {
    schema: "luxora_commercial_founder_setup_v1",
    salesMailbox: DEFAULT_SALES_MAILBOX,
    seat: SALES_SEAT,
    keepSeparateFrom: "offers@luxoratravelapp.com",
    steps: [
      `Google Admin → ${SALES_SEAT} → Alternate email → ${DEFAULT_SALES_MAILBOX}`,
      "Gmail Send-as: Luxora Commercial / sales@ with reply-from matching",
      "Label + filter for sales@ (do not Skip Inbox)",
      `OAuth gmail.send + gmail.readonly → ${commercialPaths().gmailOauth} (gitignored)`,
      "Approve product catalog pricing/terms before marking products saleable",
      "Approve negotiation_params.json floors/packages",
      "Only then consider LUXORA_COMMERCIAL_EMAIL_SEND_AUTHORIZED and Stage 2+",
    ],
    dnsNote: "Reuse luxoratravelapp.com MX/SPF/DKIM/DMARC already live — do not rewrite",
  };
}
