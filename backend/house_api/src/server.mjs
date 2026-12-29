#!/usr/bin/env node
/**
 * Luxora house API — replaces Supabase Edge for Concierge + optional places.
 * Default port 8091 (Discipline house phone API owns :8080).
 *
 * Env (process or .local-luxora-server/runtime-env.json via start script):
 *   OPENAI_API_KEY (required for /v1/concierge/chat and /v1/concierge/tts)
 *   OPENAI_MODEL (optional, default gpt-4o-mini)
 *   OPENAI_TTS_MODEL (optional, default tts-1 — low-latency conversational;
 *                     set tts-1-hd only when quality > latency)
 *   OPENAI_TTS_VOICE (optional default voice id, default nova)
 *   PORT (optional, default 8091)
 *   LUXORA_HOUSE_API_TOKEN (required when LUXORA_REQUIRE_TOKEN=true / public ingress)
 *   LUXORA_REQUIRE_TOKEN (true|false) — enforce Bearer/apikey on mutating routes
 *   LUXORA_CORS_ORIGINS (comma list; default localhost + luxoratravelapp.com)
 */
import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import OpenAI from "openai";
import { buildSystemPrompt } from "./system_prompt.mjs";
import {
  detectUtteranceLocale,
  diningInventRetryInstruction,
  inventedNamedPlaces,
  languageRetryInstruction,
  localeMatchScore,
  localizedDiningInventFallback,
  localeLanguageName,
  localizedPlaceInventFallback,
  normalizeLocale,
  replyMatchesLocale,
} from "./concierge_locale.mjs";
import {
  adviceInventRetryInstruction,
  conciergeAsksForRecommendations,
  conciergeIntentInstruction,
} from "./concierge_intent.mjs";
import { enrichConciergeContextForDining } from "./luxora_intelligence/concierge_dining_intelligence.mjs";
import { unsupportedDiningReplyClaims } from "./luxora_intelligence/dining_venue_facts.mjs";
import {
  filterCustomerHints,
  unsupportedMaintenanceReplyClaims,
} from "./luxora_intelligence/knowledge_maintenance.mjs";
import { boundedOnDemandDiningResearch } from "./luxora_intelligence/on_demand_research.mjs";
import {
  readLiveBundle,
  statusSnapshot,
  SUPPORTED_CITIES,
  refreshSupportedCities,
  ensureCityEnrolled,
} from "./ticket_deals_store.mjs";
import {
  adminListPayload,
  enrollDestination,
  geocodeCity,
  getDestination,
  manifestForChannel,
  packPayloadFor,
  patchDestination,
  publishDestination,
  republishDestination,
  suspendDestination,
} from "./luxora_intelligence/destination_registry_store.mjs";
import { discoverDestinationSources } from "./luxora_intelligence/destination_source_discovery.mjs";
import {
  enqueueRapidOnboarding,
  onboardingStatusPayload,
} from "./luxora_intelligence/destination_onboarding.mjs";
import { assessDestinationReadiness } from "./luxora_intelligence/destination_readiness.mjs";
import { auditConversionFunnel } from "./luxora_intelligence/conversion_audit.mjs";
import {
  createVerificationScheduler,
  recordUnverifiedModelLead,
  verificationThroughputReport,
} from "./luxora_intelligence/verification_pass.mjs";
import { isIntelligenceCycleInFlight } from "./luxora_intelligence/research_worker.mjs";
import { globalVerificationBacklogMode } from "./luxora_intelligence/conversion_audit.mjs";
import { scheduleTicketPriceWorker } from "./ticket_price_worker.mjs";
import {
  buildDashboardPayload,
  buildIntelligenceOverview,
  buildDestinationIntelligence,
  searchKnowledgeLibrary,
  buildDailyBriefing,
  buildSystemReport,
  readLatestSystemReport,
  buildIntelligenceCenterBundle,
  buildKnowledgeGrowthReport,
  buildLifecycleReachReport,
  createLuxoraIntelligenceWorker,
  ensureEnrollmentOnDisk,
  runLuxoraIntelligenceCycle,
  generateOptionAB,
  markExperiencesUsedInItinerary,
  upsertExperience,
  validateOptionBundle,
  runComparativeEvaluation,
  smartSwap,
  wholeDaySwap,
  applyLocks,
  combineFromBoth,
  selectiveRegenerate,
  weatherAwareAdjust,
  todayViewProjection,
  listExperiences,
  persistPlacesOverlay,
  persistPlacesOverlayAsync,
  loadPlacesOverlay,
  rollbackPlacesOverlay,
  buildVerifiedKnowledgeHints,
  maintenanceStatus,
  runKnowledgeMaintenancePass,
  runKnowledgeMaintenanceForEligibleDestinations,
  backupIntelligenceStore,
  recordConciergeReachEvent,
  rebuildPhotographyInventory,
  runPhotographyPass,
  loadPhotoManifest,
  photographyCenterPayload,
  photographyOperationsReport,
  createPhotographyScheduler,
  founderPhotoAction,
  photographyRequestForMerchant,
} from "./luxora_intelligence/index.mjs";
import {
  buildSavingsIntelligenceReport,
  buildTripSavingsSummary,
  savingsHintsForConcierge,
  buildConciergeSavingsPayload,
  detectSavingsIntent,
  getOfferDrillDown,
  recordSavingsConsumption,
  listNormalizedOffers,
  isCustomerFacingOffer,
  normalizeOfferFields,
} from "./savings_intelligence.mjs";
import {
  walletPassConfig,
  findOfferInCity,
  buildAppleWalletPassPayload,
  buildGoogleWalletOfferPayload,
  recordWalletTelemetry,
  walletFounderSetupInstructions,
  ensureWalletConfigExample,
} from "./savings_wallet_pass.mjs";
import {
  recordSavingsCustomerEvent,
  buildSavingsCustomerTelemetryReport,
} from "./savings_customer_telemetry.mjs";
import {
  merchantResearchQueueSnapshot,
} from "./savings_merchant_research_queue.mjs";
import {
  buildMerchantRelationsReport,
  prepareInquiryDrafts,
  sendApprovedDraft,
  processInboundMailboxCycle,
  runInternalMerchantEmailE2E,
  approveDraft,
  rejectDraft,
  markDraftSent,
  ingestMerchantReply,
  publishMerchantConfirmedOffers,
  discoverMerchantsForRelations,
} from "./merchant_relations.mjs";
import {
  politeFetchText,
  politeRobotsAllows,
} from "./ticket_price_worker.mjs";
import {
  buildCommercialIntelligenceReport,
  discoverCommercialProspects,
  researchProspect,
  prepareCommercialOutreachDrafts,
  approveCommercialDraft,
  rejectCommercialDraft,
  sendCommercialDraft,
  prepareCommercialDemo,
  prepareCommercialProposal,
  prepareCommercialInvoice,
  seedCommercialResearchFixtures,
  loadProductCatalog,
  commercialFounderSetupInstructions,
  recordCommercialLearning,
} from "./commercial_intelligence.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const REPO = path.resolve(ROOT, "../..");
const LOCAL = path.join(REPO, ".local-luxora-server");

function loadRuntimeEnv() {
  const p = path.join(LOCAL, "runtime-env.json");
  if (!existsSync(p)) return {};
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return {};
  }
}

const runtime = loadRuntimeEnv();
for (const [k, v] of Object.entries(runtime)) {
  if (process.env[k] == null || String(process.env[k]).trim() === "") {
    process.env[k] = String(v);
  }
}

const PORT = Number(process.env.PORT || 8091);
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const TTS_MODEL = process.env.OPENAI_TTS_MODEL || "tts-1";
const TTS_DEFAULT_VOICE = process.env.OPENAI_TTS_VOICE || "nova";
/** Voices supported on classic `tts-1` / `tts-1-hd` Speech API. */
const TTS1_VOICES = new Set([
  "alloy",
  "ash",
  "coral",
  "echo",
  "fable",
  "onyx",
  "nova",
  "sage",
  "shimmer",
]);
/** Extra voices require gpt-4o-mini-tts (or Realtime) — not silent default. */
const TTS_PREMIUM_VOICES = new Set(["marin", "cedar", "ballad", "verse"]);
const TTS_VOICES = new Set([...TTS1_VOICES, ...TTS_PREMIUM_VOICES]);
/**
 * When true, marin/cedar requests use gpt-4o-mini-tts (higher cost) while
 * default traffic stays on OPENAI_TTS_MODEL. Founder must set explicitly —
 * never auto-enable. Realtime migration is separate and not activated here.
 */
const TTS_ALLOW_PREMIUM_VOICES =
  String(process.env.OPENAI_TTS_ALLOW_PREMIUM_VOICES || "")
    .toLowerCase()
    .match(/^(1|true|yes)$/) != null;
const TTS_PREMIUM_MODEL =
  process.env.OPENAI_TTS_PREMIUM_MODEL || "gpt-4o-mini-tts";
const TOKEN = String(process.env.LUXORA_HOUSE_API_TOKEN || "").trim();
const REQUIRE_TOKEN =
  String(process.env.LUXORA_REQUIRE_TOKEN || "").toLowerCase() === "true" ||
  String(process.env.LUXORA_REQUIRE_TOKEN || "") === "1";

const DEFAULT_ORIGINS = [
  "http://127.0.0.1:*",
  "http://localhost:*",
  "https://luxoratravelapp.com",
  "https://www.luxoratravelapp.com",
  "https://api.luxoratravelapp.com",
  "https://luxora-api.disciplineaiapi.com",
];
const CORS_ORIGINS = String(process.env.LUXORA_CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const ORIGIN_ALLOW = CORS_ORIGINS.length ? CORS_ORIGINS : DEFAULT_ORIGINS;

/** Simple per-IP sliding window (in-memory; resets on process restart). */
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 60;
const rateBuckets = new Map();

function clientIp(req) {
  const xf = String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || "");
  if (xf) return xf.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

function rateLimitOk(req) {
  const ip = clientIp(req);
  const now = Date.now();
  let b = rateBuckets.get(ip);
  if (!b || now - b.start > RATE_WINDOW_MS) {
    b = { start: now, count: 0 };
    rateBuckets.set(ip, b);
  }
  b.count += 1;
  return b.count <= RATE_MAX;
}

function originAllowed(origin) {
  if (!origin) return true; // native mobile / curl
  for (const rule of ORIGIN_ALLOW) {
    if (rule.endsWith(":*")) {
      const prefix = rule.slice(0, -2);
      if (origin.startsWith(prefix)) return true;
    } else if (origin === rule) {
      return true;
    }
  }
  return false;
}

function corsHeaders(req) {
  const origin = String(req.headers.origin || "");
  const allow = originAllowed(origin) ? origin || "*" : ORIGIN_ALLOW[0] || "*";
  return {
    "Access-Control-Allow-Origin": allow || "*",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    Vary: "Origin",
  };
}

function json(req, res, status, body, extraHeaders = {}) {
  const raw = JSON.stringify(body);
  res.writeHead(status, {
    ...corsHeaders(req),
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(raw),
    ...extraHeaders,
  });
  res.end(raw);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > 256_000) {
        reject(new Error("body_too_large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function authOk(req) {
  if (!REQUIRE_TOKEN && !TOKEN) return true;
  if (REQUIRE_TOKEN && !TOKEN) return false;
  if (!TOKEN) return true;
  const auth = String(req.headers.authorization || "");
  const apikey = String(req.headers.apikey || "");
  if (auth.toLowerCase().startsWith("bearer ") && auth.slice(7).trim() === TOKEN) {
    return true;
  }
  if (apikey === TOKEN) return true;
  return false;
}

async function handleConcierge(req, res) {
  const apiKey = String(process.env.OPENAI_API_KEY || "").trim();
  if (!apiKey) {
    return json(req, res, 503, { error: "OPENAI_API_KEY not configured on server" });
  }

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    if (String(e?.message || e) === "body_too_large") {
      return json(req, res, 413, { error: "Body too large" });
    }
    return json(req, res, 400, { error: "Invalid JSON body" });
  }

  const messages = body.messages;
  const context = body.context;
  if (!Array.isArray(messages) || !messages.length || !context) {
    return json(req, res, 400, { error: "messages and context required" });
  }

  const latestUserMsg = [...messages]
    .reverse()
    .find((m) => m?.role === "user" || !m?.role);
  const userQuery = String(latestUserMsg?.content ?? "");
  const appLocale = normalizeLocale(context.locale);
  const replyLocale = detectUtteranceLocale(userQuery, appLocale);

  // Enrich context with verified Intelligence + live Savings (no fabricated venues/offers).
  let enriched = { ...context, locale: appLocale };
  let savingsPayload = null;
  try {
    const cityId = String(context.cityId || "orlando");
    const itemTitles = Array.isArray(context.itineraryTitles)
      ? context.itineraryTitles
      : Array.isArray(context.agendaTitles)
        ? context.agendaTitles
        : [];

    let diningEnrichment = enrichConciergeContextForDining({
      cityId,
      messages,
      context,
      userQuery,
    });
    let onDemandResearch = null;
    if (diningEnrichment.applied && diningEnrichment.thinInventory) {
      try {
        onDemandResearch = await boundedOnDemandDiningResearch({ cityId });
        if (onDemandResearch?.newlyReady?.length) {
          diningEnrichment = enrichConciergeContextForDining({
            cityId,
            messages,
            context,
            userQuery,
          });
        }
      } catch {
        onDemandResearch = {
          attempted: true,
          newlyReady: [],
          customerFacingBrowseClaim: false,
          note: "Bounded on-demand corroboration failed; Concierge continues with existing verified knowledge.",
        };
      }
    }
    if (diningEnrichment.applied) {
      enriched = {
        ...enriched,
        places: diningEnrichment.places,
        verifiedIntelligencePlaces:
          diningEnrichment.verifiedIntelligencePlaces,
        diningGuidance: diningEnrichment.diningGuidance,
        onDemandResearch: onDemandResearch
          ? {
              attempted: onDemandResearch.attempted === true,
              newlyReady: onDemandResearch.newlyReady || [],
              customerFacingBrowseClaim: false,
            }
          : null,
      };
      try {
        recordConciergeReachEvent({
          kind: "concierge_dining_enrichment",
          cityId,
          diningCandidateCount: diningEnrichment.diningCandidateCount,
          thinInventory: diningEnrichment.thinInventory,
          deprioritizedN: diningEnrichment.deprioritizedTitles?.length || 0,
          sampleTitles: (diningEnrichment.places || [])
            .slice(0, 8)
            .map((p) => p.title),
          intelTitles: (diningEnrichment.places || [])
            .filter((p) => p.source === "intelligence_verified")
            .map((p) => p.title),
          intelCandidateN: (diningEnrichment.places || []).filter(
            (p) => p.source === "intelligence_verified",
          ).length,
          intent: diningEnrichment.intent,
        });
      } catch {
        /* reach metering optional */
      }
    } else {
      const hints = filterCustomerHints(
        buildVerifiedKnowledgeHints(cityId, { limit: 12 }),
        { cityId, query: userQuery },
      );
      if (hints.length) {
        enriched = {
          ...enriched,
          verifiedIntelligencePlaces: hints.map((h) => ({
            id: h.id,
            title: h.title,
            category: h.category,
            location: h.location,
            moodTags: h.moodTags,
            source: h.source,
          })),
        };
        try {
          recordConciergeReachEvent({
            kind: "concierge_chat_hints",
            cityId,
            hintsN: hints.length,
            intelHintsN: hints.filter(
              (h) => h.source === "intelligence_verified",
            ).length,
            outsideCatalogN: hints.filter((h) => h.outsideCatalog).length,
            sampleTitles: hints.slice(0, 6).map((h) => h.title),
          });
        } catch {
          /* reach metering optional */
        }
      }
    }
    try {
      const intent = detectSavingsIntent(userQuery);
      const limit = intent.isSavingsQuery ? 14 : 10;
      savingsPayload = buildConciergeSavingsPayload(cityId, {
        limit,
        query: userQuery,
        tags: context.moods || context.stylePrefs || [],
        itemTitles,
        party: {
          adults: context.adults,
          kids: context.kids,
        },
        estimatedItineraryCostUsd: context.budgetUsd ?? null,
      });
      enriched = {
        ...enriched,
        savingsOpportunities: savingsPayload.opportunities,
        tripSavingsSummary: savingsPayload.tripSavingsSummary,
        savingsHonestyNote: savingsPayload.honesty?.note || null,
        savingsIntent: savingsPayload.intent,
      };
    } catch {
      /* savings optional */
    }
  } catch {
    /* knowledge store optional — curated context still works */
  }

  try {
    const openai = new OpenAI({ apiKey });
    const system =
      buildSystemPrompt(enriched) + "\n" + conciergeIntentInstruction(userQuery);
    const wantsRecommendations = conciergeAsksForRecommendations(userQuery);
    const chatMessages = [
      { role: "system", content: system },
      ...messages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content ?? ""),
      })),
    ];
    const diningApplied = enriched.diningGuidance != null;
    const allowedTitles = new Set(
      [
        ...(enriched.places || []).map((p) => String(p.title || "")),
        ...(enriched.verifiedIntelligencePlaces || []).map((p) =>
          String(p.title || ""),
        ),
      ]
        .filter(Boolean)
        .map((t) => t.toLowerCase()),
    );

    async function completeOnce(msgs, temperature) {
      const completion = await openai.chat.completions.create({
        model: MODEL,
        messages: msgs,
        max_tokens: 900,
        temperature,
      });
      return completion.choices[0]?.message?.content?.trim() || "";
    }

    function inventedBoldNames(reply) {
      return inventedNamedPlaces(
        reply,
        allowedTitles,
        enriched.cityName || context.cityName || context.cityId || "",
      );
    }

    function retainUnverifiedModelLeads(names) {
      const cityId = String(context.cityId || "");
      if (!cityId) return;
      for (const name of names || []) {
        try {
          recordUnverifiedModelLead(cityId, name);
        } catch {
          /* lead retention must not affect customer reply honesty */
        }
      }
    }

    const locale = replyLocale;
    let reply = await completeOnce(chatMessages, diningApplied ? 0.55 : 0.72);
    if (!reply) {
      return json(req, res, 502, { error: "Empty model response" });
    }
    if (diningApplied && wantsRecommendations && allowedTitles.size === 0) {
      reply = localizedDiningInventFallback(locale, []);
    }
    let invented = inventedBoldNames(reply);
    if (invented.length) {
      retainUnverifiedModelLeads(invented);
      const unusedVerified = [...allowedTitles]
        .filter((t) => {
          const blob = chatMessages
            .filter((m) => m.role === "assistant")
            .map((m) => String(m.content || "").toLowerCase())
            .join("\n");
          return !blob.includes(t);
        })
        .slice(0, 8);
      const retryMessages = [
        ...chatMessages,
        { role: "assistant", content: reply },
        {
          role: "user",
          content: wantsRecommendations
            ? diningInventRetryInstruction(
                invented,
                unusedVerified,
                locale,
              )
            : adviceInventRetryInstruction(
                invented,
                localeLanguageName(locale),
              ),
        },
      ];
      const retry = await completeOnce(retryMessages, 0.25);
      if (retry) reply = retry;
      invented = inventedBoldNames(reply);
      // Place-list fallback is only honest when the traveler asked for places.
      // Advice, comparisons, and follow-ups keep the answered question.
      if (invented.length && !wantsRecommendations) {
        const sentences = String(reply || "")
          .split(/(?<=[.!?])\s+/)
          .filter(
            (sentence) =>
              !invented.some((name) =>
                sentence.toLowerCase().includes(String(name).toLowerCase()),
              ),
          );
        const cleaned = sentences.join(" ").trim();
        if (cleaned) reply = cleaned;
      }
      if (invented.length && wantsRecommendations) {
        const prior = chatMessages
          .filter((m) => m.role === "assistant")
          .map((m) => String(m.content || "").toLowerCase())
          .join("\n");
        const titles = [
          ...(enriched.places || []).map((p) => String(p.title || "").trim()),
          ...(enriched.verifiedIntelligencePlaces || []).map((p) =>
            String(p.title || "").trim(),
          ),
        ].filter((t) => t && !prior.includes(t.toLowerCase()));
        const uniqueTitles = [...new Set(titles)].slice(0, 6);
        reply = diningApplied
          ? localizedDiningInventFallback(locale, uniqueTitles)
          : localizedPlaceInventFallback(locale, uniqueTitles);
      }
    }
    if (!diningApplied && wantsRecommendations) {
      invented = inventedBoldNames(reply);
      if (invented.length) {
        retainUnverifiedModelLeads(invented);
        const uniqueTitles = [
          ...new Set(
            [
              ...(enriched.places || []).map((p) => String(p.title || "").trim()),
              ...(enriched.verifiedIntelligencePlaces || []).map((p) =>
                String(p.title || "").trim(),
              ),
            ].filter(Boolean),
          ),
        ].slice(0, 6);
        reply = localizedPlaceInventFallback(locale, uniqueTitles);
      }
    }
    if (diningApplied && wantsRecommendations) {
      const replyLower = String(reply || "").toLowerCase();
      const namedVerified = [...allowedTitles].some((t) => t && replyLower.includes(t));
      if (!namedVerified && allowedTitles.size > 0) {
        const recommendRetry = await completeOnce(
          [
            ...chatMessages,
            { role: "assistant", content: reply },
            {
              role: "user",
              content:
                "Recommend 2–3 restaurants from the verified dining lists already provided. Do not answer with only a clarifying question. Do not invent venues, cuisine, hours, or prices.",
            },
          ],
          0.25,
        );
        if (recommendRetry) reply = recommendRetry;
      }
      const claimIssues = [
        ...unsupportedDiningReplyClaims(reply),
        ...unsupportedMaintenanceReplyClaims(reply, String(context.cityId || "orlando")),
      ];
      if (claimIssues.length) {
        const claimRetry = await completeOnce(
          [
            ...chatMessages,
            { role: "assistant", content: reply },
            {
              role: "user",
              content:
                "Rewrite the dining reply using only verified venue facts. Do not recommend closed or rebranded restaurants. Do not claim DOMU serves sushi or weekday breakfast. Do not invent cuisine, hours, or prices.",
            },
          ],
          0.2,
        );
        if (
          claimRetry &&
          unsupportedDiningReplyClaims(claimRetry).length === 0 &&
          unsupportedMaintenanceReplyClaims(
            claimRetry,
            String(context.cityId || "orlando"),
          ).length === 0
        ) {
          reply = claimRetry;
        }
      }
      invented = inventedBoldNames(reply);
      if (invented.length) {
        const uniqueTitles = [
          ...new Set(
            [
              ...(enriched.places || []).map((p) => String(p.title || "").trim()),
              ...(enriched.verifiedIntelligencePlaces || []).map((p) =>
                String(p.title || "").trim(),
              ),
            ].filter(Boolean),
          ),
        ].slice(0, 6);
        reply = localizedDiningInventFallback(locale, uniqueTitles);
      }
    }
    if (!replyMatchesLocale(reply, locale)) {
      const langRetry = await completeOnce(
        [
          ...chatMessages,
          { role: "assistant", content: reply },
          { role: "user", content: languageRetryInstruction(locale) },
        ],
        0.2,
      );
      if (langRetry) {
        const retryInvented = inventedBoldNames(langRetry);
        const retryMatches = replyMatchesLocale(langRetry, locale);
        if (!retryInvented.length && retryMatches) {
          reply = langRetry;
        } else if (
          !retryInvented.length &&
          localeMatchScore(langRetry, locale) > localeMatchScore(reply, locale)
        ) {
          reply = langRetry;
        }
      }
    }
    // Structured savings for clients that understand it; older apps ignore and still get natural reply.
    return json(req, res, 200, {
      reply,
      source: "house",
      intelligence: {
        verifiedPlacesN: (enriched.verifiedIntelligencePlaces || []).length,
        savings: savingsPayload,
        diningEnriched: diningApplied,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return json(req, res, 500, { error: message });
  }
}

function ttsCapabilitiesPayload() {
  const baseIsPremium =
    TTS_MODEL.startsWith("gpt-4o-mini-tts") ||
    TTS_MODEL.includes("realtime");
  const voices = [...TTS_VOICES].sort().map((id) => {
    const premium = TTS_PREMIUM_VOICES.has(id);
    const available =
      !premium || baseIsPremium || TTS_ALLOW_PREMIUM_VOICES;
    return {
      id,
      available,
      requiresPremiumSpeechModel: premium && !baseIsPremium,
      gender:
        id === "ash" || id === "onyx" || id === "echo" || id === "cedar"
          ? "masculine"
          : "feminine",
    };
  });
  return {
    defaultVoice: TTS_DEFAULT_VOICE,
    speechModel: TTS_MODEL,
    premiumSpeechModel: TTS_PREMIUM_MODEL,
    allowPremiumVoices: TTS_ALLOW_PREMIUM_VOICES || baseIsPremium,
    /** Realtime migration is NOT active — requires founder OK (cost + API change). */
    realtimeMigrationEnabled: false,
    recommendedRealtimeModel: "gpt-realtime-2.1-mini",
    speechApiShutdownDate: "2027-01-06",
    voices,
    note:
      "API key stays on the house server. Client never receives OpenAI credentials.",
  };
}

function handleConciergeTtsCapabilities(req, res) {
  return json(req, res, 200, ttsCapabilitiesPayload());
}

/**
 * OpenAI neural TTS for Concierge — returns audio/mpeg bytes.
 * Body: { text, voice?, speed? }  voice ∈ OpenAI TTS ids; speed 0.75–1.25.
 * Does not switch the whole fleet to Realtime or gpt-4o-mini-tts unless env allows.
 */
async function handleConciergeTts(req, res) {
  const apiKey = String(process.env.OPENAI_API_KEY || "").trim();
  if (!apiKey) {
    return json(req, res, 503, { error: "OPENAI_API_KEY not configured on server" });
  }

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    if (String(e?.message || e) === "body_too_large") {
      return json(req, res, 413, { error: "Body too large" });
    }
    return json(req, res, 400, { error: "Invalid JSON body" });
  }

  const text = String(body.text || body.input || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) {
    return json(req, res, 400, { error: "text required" });
  }
  if (text.length > 2200) {
    return json(req, res, 413, { error: "text too long (max 2200 chars)" });
  }

  let voice = String(body.voice || TTS_DEFAULT_VOICE).trim().toLowerCase();
  if (!TTS_VOICES.has(voice)) voice = TTS_DEFAULT_VOICE;

  const needsPremium = TTS_PREMIUM_VOICES.has(voice);
  const baseIsPremium =
    TTS_MODEL.startsWith("gpt-4o-mini-tts") ||
    TTS_MODEL.includes("realtime");
  let model = TTS_MODEL;
  if (needsPremium && !baseIsPremium) {
    if (!TTS_ALLOW_PREMIUM_VOICES) {
      return json(req, res, 409, {
        error: "voice_requires_premium_tts",
        voice,
        hint:
          "Set OPENAI_TTS_ALLOW_PREMIUM_VOICES=1 to use gpt-4o-mini-tts for marin/cedar (higher cost), or pick nova/coral/ash.",
        fallbackVoice: TTS_DEFAULT_VOICE,
      });
    }
    model = TTS_PREMIUM_MODEL;
  }

  let speed = Number(body.speed);
  if (!Number.isFinite(speed)) speed = 1;
  speed = Math.min(1.25, Math.max(0.75, speed));

  try {
    const openai = new OpenAI({ apiKey });
    const speech = await openai.audio.speech.create({
      model,
      voice,
      input: text,
      response_format: "mp3",
      speed,
    });
    const buf = Buffer.from(await speech.arrayBuffer());
    res.writeHead(200, {
      ...corsHeaders(req),
      "Content-Type": "audio/mpeg",
      "Content-Length": buf.length,
      "Cache-Control": "no-store",
      "X-Luxora-Tts-Model": model,
      "X-Luxora-Tts-Voice": voice,
      "X-Luxora-Tts-Source": "openai",
    });
    res.end(buf);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return json(req, res, 500, { error: message });
  }
}

function handlePlaces(req, res) {
  // Local curated + OSM stay in the app binary. House `/v1/places` is the
  // no-app-release overlay: optional seed file + verified Intelligence bridge.
  // Never overwrites trusted catalog IDs (intel-* external ids only).
  let seedPlaces = [];
  let seedSource = null;
  const seedPath = path.join(LOCAL, "places-seed.json");
  if (existsSync(seedPath)) {
    try {
      const rows = JSON.parse(readFileSync(seedPath, "utf8"));
      seedPlaces = Array.isArray(rows) ? rows : rows.places || [];
      seedSource = "house_seed";
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : "seed parse error",
      });
    }
  }
  let intelOverlay = loadPlacesOverlay();
  if (!intelOverlay?.places?.length) {
    intelOverlay = { places: [] };
  }
  const intelPlaces = Array.isArray(intelOverlay?.places)
    ? intelOverlay.places
    : [];
  // Seed first, then intelligence (dedupe by external_id; seed wins on clash)
  const byId = new Map();
  for (const p of seedPlaces) {
    if (p?.external_id) byId.set(p.external_id, p);
  }
  for (const p of intelPlaces) {
    if (p?.external_id && !byId.has(p.external_id)) byId.set(p.external_id, p);
  }
  try {
    recordConciergeReachEvent({
      kind: "places_overlay_served",
      placeCount: byId.size,
      intelPlaceCount: intelPlaces.length,
      sampleIntelTitles: intelPlaces.slice(0, 6).map((p) => p.title || p.name),
    });
  } catch {
    /* reach metering optional */
  }
  return json(req, res, 200, {
    places: [...byId.values()],
    source: seedSource
      ? `house_seed+intelligence_overlay`
      : intelPlaces.length
        ? "intelligence_overlay"
        : "house_empty",
    intelligence: {
      placeCount: intelPlaces.length,
      atUtc: intelOverlay?.atUtc || null,
      policy: intelOverlay?.policy || null,
    },
    offlineFallbackNote:
      "App retains local curated + OSM when overlay empty or unreachable",
  });
}

const luxoraIntelligenceWorker = createLuxoraIntelligenceWorker({
  intervalMs: 45 * 60 * 1000,
});
const luxoraPhotographyScheduler = createPhotographyScheduler({
  intervalMs: 4 * 60 * 1000,
});
const luxoraVerificationScheduler = createVerificationScheduler({
  intervalMs: 4 * 60 * 1000,
  isBusy: () => {
    const bk = globalVerificationBacklogMode();
    if (bk.severe) return false;
    return isIntelligenceCycleInFlight();
  },
});

function handleHealth(req, res) {
  const deals = statusSnapshot();
  let merchantQueue = null;
  try {
    merchantQueue = merchantResearchQueueSnapshot();
  } catch {
    merchantQueue = null;
  }
  json(req, res, 200, {
    ok: true,
    service: "luxora-house-api",
    pid: process.pid,
    openaiConfigured: Boolean(String(process.env.OPENAI_API_KEY || "").trim()),
    tokenRequired: Boolean(REQUIRE_TOKEN || TOKEN),
    publicHostname: String(process.env.LUXORA_PUBLIC_HOSTNAME || "").trim() || null,
    port: PORT,
    ticketDeals: {
      cities: deals.cities,
      lastWorkerRunAt: deals.meta?.lastWorkerRunAt ?? null,
      lastWorkerOk: deals.meta?.lastWorkerOk ?? null,
    },
    luxoraIntelligence: {
      enrolled: true,
      workerRunning: luxoraIntelligenceWorker.state?.running === true,
      lastCycleAtUtc: luxoraIntelligenceWorker.state?.lastCycleAtUtc || null,
      primaryValidationCityId: "orlando",
      knowledgeMaintenance: true,
    },
    merchantResearchQueue: merchantQueue
      ? {
          total: merchantQueue.total,
          byStatus: merchantQueue.byStatus,
          pendingTop: (merchantQueue.topPending || []).slice(0, 5),
          latestBudget: merchantQueue.latestBudget?.budget ?? null,
        }
      : null,
    merchantRelations: {
      inboundPollScheduled: true,
      sendAuthorized:
        String(process.env.LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED || "")
          .toLowerCase()
          .trim() === "true",
    },
    ts: new Date().toISOString(),
  });
}

/**
 * Public pricing feed — matches Flutter TicketDealsRemoteConfig CDN shape:
 *   {TICKET_DEALS_CDN_BASE}/deals_{city}.json
 * Default CDN base for house: https://luxora-api.disciplineaiapi.com/v1/ticket-deals
 */
function handleTicketDealFile(req, res, cityId) {
  refreshSupportedCities();
  if (!SUPPORTED_CITIES.includes(cityId)) {
    return json(req, res, 404, { error: "unknown_city", cityId });
  }
  const bundle = readLiveBundle(cityId);
  if (!bundle) {
    return json(req, res, 404, { error: "catalog_unavailable", cityId });
  }
  // Active customer-facing verified savings only — include % / amenity / eligibility
  // offers without requiring a priced admission pair. Never surface historical/rejected.
  const now = Date.now();
  const seenIds = new Set();
  const seenFp = new Set();
  const deals = [];
  for (const raw of bundle.deals || []) {
    const d = normalizeOfferFields(raw, cityId);
    if (!isCustomerFacingOffer(d)) continue;
    const exp = Date.parse(d.expiresAt || "");
    if (Number.isFinite(exp) && exp <= now) continue;
    const id = String(d.id || "");
    if (id && seenIds.has(id)) continue;
    const fp = [
      String(d.merchant || d.sourceName || "")
        .toLowerCase()
        .trim(),
      String(d.title || "")
        .toLowerCase()
        .trim(),
      String(d.eligibility || "")
        .toLowerCase()
        .trim(),
      String(d.offerKind || ""),
      String(d.percentOff ?? ""),
      cityId,
    ].join("|");
    if (seenFp.has(fp)) continue;
    if (id) seenIds.add(id);
    seenFp.add(fp);
    deals.push({
      ...d,
      // Flutter catalog fields
      officialPriceUsd: d.originalPriceUsd ?? d.officialPriceUsd ?? 0,
      discountPriceUsd: d.discountedPriceUsd ?? d.discountPriceUsd ?? 0,
      sourceName: d.supportingSource || d.sourceName || d.merchant || "Official source",
      sourceUrl: d.redemptionUrl || d.sourceUrl || null,
      category: d.savingsCategory || d.category || "attractions",
      savingsCategory: d.savingsCategory || null,
      percentOff: d.percentOff ?? null,
      promoCode: d.promoCode || null,
      couponAssetUrl: d.couponAssetUrl || null,
      couponKind: d.couponKind || null,
      merchantAuthorizedCoupon: d.merchantAuthorizedCoupon === true,
      barcodePayload: d.barcodePayload || null,
      blackoutDates: d.blackoutDates || null,
      lastVerifiedAtUtc: d.lastVerifiedAtUtc || null,
      customerFacing: true,
    });
  }
  return json(req, res, 200, { ...bundle, deals });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  if (!rateLimitOk(req)) {
    return json(req, res, 429, { error: "Rate limit exceeded" });
  }

  if (pathname === "/health" || pathname === "/v1/health") {
    return handleHealth(req, res);
  }

  // Ticket deals JSON is public (consumer pricing). Auth still required for Concierge.
  const dealsFileMatch = pathname.match(
    /^\/v1\/ticket-deals\/deals_([a-z0-9-]+)\.json$/,
  );
  if (dealsFileMatch && req.method === "GET") {
    return handleTicketDealFile(req, res, dealsFileMatch[1]);
  }

  // Public photo manifest — metadata only (hotlink + attribution), versioned.
  if (
    (pathname === "/v1/photography/manifest" ||
      pathname === "/v1/photos/manifest.json") &&
    req.method === "GET"
  ) {
    // Serve the published manifest. Rebuilding the photography inventory on
    // every app fetch blocked /health for several seconds.
    return json(req, res, 200, loadPhotoManifest());
  }
  if (
    pathname === "/v1/savings/wallet/config" &&
    req.method === "GET"
  ) {
    ensureWalletConfigExample();
    return json(req, res, 200, {
      ...walletPassConfig(),
      founderSetup: walletFounderSetupInstructions(),
    });
  }
  if (
    pathname.match(/^\/v1\/savings\/wallet\/apple\/[^/]+\/[^/]+$/) &&
    req.method === "GET"
  ) {
    const parts = pathname.split("/");
    const cityId = decodeURIComponent(parts[5] || "");
    const offerId = decodeURIComponent(parts[6] || "");
    const offer = findOfferInCity(cityId, offerId);
    if (!offer) return json(req, res, 404, { error: "offer_not_found" });
    const payload = buildAppleWalletPassPayload(offer, { cityId });
    recordWalletTelemetry({
      kind: "apple_pass_request",
      cityId,
      offerId,
      readyToSign: payload.readyToSign,
    });
    if (!payload.readyToSign) {
      return json(req, res, 503, {
        error: "apple_pass_signing_not_configured",
        payload,
        note: "Founder must configure Pass Type ID + certs; informational payload returned for client display",
      });
    }
    return json(req, res, 200, payload);
  }
  if (
    pathname.match(/^\/v1\/savings\/wallet\/google\/[^/]+\/[^/]+$/) &&
    req.method === "GET"
  ) {
    const parts = pathname.split("/");
    const cityId = decodeURIComponent(parts[5] || "");
    const offerId = decodeURIComponent(parts[6] || "");
    const offer = findOfferInCity(cityId, offerId);
    if (!offer) return json(req, res, 404, { error: "offer_not_found" });
    const payload = buildGoogleWalletOfferPayload(offer, { cityId });
    recordWalletTelemetry({
      kind: "google_pass_request",
      cityId,
      offerId,
      readyToIssue: payload.readyToIssue,
    });
    if (!payload.readyToIssue) {
      return json(req, res, 503, {
        error: "google_wallet_issuer_not_configured",
        payload,
        note: "Founder authorization required before Google Wallet issuer enablement (possible expense)",
      });
    }
    return json(req, res, 200, payload);
  }
  if (pathname === "/v1/savings/telemetry" && req.method === "POST") {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw.trim() ? JSON.parse(raw) : {};
      return json(req, res, 200, recordSavingsCustomerEvent(body));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/ticket-deals/status" && req.method === "GET") {
    return json(req, res, 200, statusSnapshot());
  }

  // —— Remote destination registry ——
  // production manifest/packs: public (customer CDN-shaped).
  // preview + non-production packs: house Bearer/apikey required when token
  // configured. Channel query param alone is NOT access control.
  function destPreviewAuth(req) {
    if (TOKEN) return authOk(req);
    // Dev-only fallback when no house token is configured.
    const ra = String(req.socket?.remoteAddress || "");
    return (
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1"
    );
  }

  if (pathname === "/v1/destinations/manifest" && req.method === "GET") {
    try {
      const u = new URL(req.url || "/", "http://localhost");
      const channelRaw = (u.searchParams.get("channel") || "production")
        .trim()
        .toLowerCase();
      const channel = channelRaw === "preview" ? "preview" : "production";
      if (channel === "preview" && !destPreviewAuth(req)) {
        return json(req, res, 401, {
          error: "preview_manifest_requires_auth",
          hint: "Preview destinations require Authorization: Bearer <LUXORA_HOUSE_API_TOKEN>.",
        });
      }
      const manifest = manifestForChannel(channel);
      const etag = `"dest-v${manifest.contentVersion}-${manifest.destinations.length}-${channel}"`;
      if (req.headers["if-none-match"] === etag) {
        res.writeHead(304, { ...corsHeaders(req), ETag: etag });
        res.end();
        return;
      }
      return json(req, res, 200, manifest, {
        ETag: etag,
        "Cache-Control":
          channel === "production"
            ? "public, max-age=60"
            : "private, no-store",
      });
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  {
    const packMatch = pathname.match(/^\/v1\/destinations\/([^/]+)\/pack$/);
    if (packMatch && req.method === "GET") {
      const pack = packPayloadFor(decodeURIComponent(packMatch[1]));
      if (!pack) return json(req, res, 404, { error: "not_found" });
      const d = getDestination(pack.cityId);
      const status = d?.publicationStatus;
      // Only production-published packs are anonymously readable.
      if (status !== "published_production") {
        if (!destPreviewAuth(req)) {
          return json(req, res, 404, { error: "not_found" });
        }
      }
      return json(req, res, 200, pack, {
        "Cache-Control":
          status === "published_production"
            ? "public, max-age=60"
            : "private, no-store",
      });
    }
  }

  // Destination admin (founder) — loopback or token.
  const destAdmin =
    pathname === "/v1/destinations/admin" ||
    pathname.startsWith("/v1/destinations/admin/");
  if (destAdmin) {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
  }
  if (pathname === "/v1/destinations/admin" && req.method === "GET") {
    return json(req, res, 200, adminListPayload());
  }
  if (pathname === "/v1/destinations/admin/enroll" && req.method === "POST") {
    (async () => {
      try {
        const body = await readBody(req);
        const city = String(body.city || "").trim();
        if (!city) return json(req, res, 400, { error: "city_required" });
        let geo = body.geo;
        if (
          !geo ||
          !Number.isFinite(Number(geo.hubLat)) ||
          !Number.isFinite(Number(geo.hubLng))
        ) {
          const g = await geocodeCity({
            city,
            region: body.region,
            country: body.country || "United States",
          });
          geo = {
            hubLat: g.hubLat,
            hubLng: g.hubLng,
            radiusMiles: Number(body.radiusMiles) || 40,
          };
        }
        const record = enrollDestination({ ...body, city, geo });
        ensureEnrollmentOnDisk();
        ensureCityEnrolled(record.destinationId);
        refreshSupportedCities();
        try {
          runKnowledgeMaintenancePass(record.destinationId);
        } catch {
          /* new destinations inherit maintenance on the next worker cycle */
        }
        let onboarding = null;
        try {
          onboarding = enqueueRapidOnboarding(record.destinationId, {
            reason: "enrollment",
            actor: "admin_enroll",
          });
        } catch (e) {
          onboarding = {
            ok: false,
            reason: e instanceof Error ? e.message : String(e),
          };
        }
        let sourceDiscovery = null;
        try {
          sourceDiscovery = await discoverDestinationSources(record, {
            force: true,
          });
        } catch (e) {
          sourceDiscovery = {
            ok: false,
            reason: e instanceof Error ? e.message : String(e),
          };
        }
        return json(req, res, 201, {
          ok: true,
          destination: record,
          onboarding,
          sourceDiscovery: sourceDiscovery
            ? {
                autoUseCount: sourceDiscovery.autoUseCount,
                proposalCount: sourceDiscovery.proposalCount,
                geographicLabelsN:
                  sourceDiscovery.geographicBootstrap?.labelsN,
              }
            : null,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        const code = e?.code || msg;
        const status =
          code === "destination_exists"
            ? 409
            : msg.includes("required") || msg.includes("invalid")
              ? 400
              : 500;
        return json(req, res, status, { error: msg });
      }
    })();
    return;
  }
  {
    const publishMatch = pathname.match(
      /^\/v1\/destinations\/admin\/([^/]+)\/publish$/,
    );
    if (publishMatch && req.method === "POST") {
      (async () => {
        try {
          const body = await readBody(req);
          const id = decodeURIComponent(publishMatch[1]);
          const record = publishDestination(id, {
            channel: body.channel || "preview",
          });
          ensureCityEnrolled(record.destinationId);
          refreshSupportedCities();
          return json(req, res, 200, { ok: true, destination: record });
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          return json(req, res, msg === "not_found" ? 404 : 400, {
            error: msg,
          });
        }
      })();
      return;
    }
  }
  {
    const suspendMatch = pathname.match(
      /^\/v1\/destinations\/admin\/([^/]+)\/suspend$/,
    );
    if (suspendMatch && req.method === "POST") {
      try {
        const record = suspendDestination(decodeURIComponent(suspendMatch[1]));
        return json(req, res, 200, { ok: true, destination: record });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return json(req, res, msg === "not_found" ? 404 : 400, { error: msg });
      }
    }
  }
  {
    const republishMatch = pathname.match(
      /^\/v1\/destinations\/admin\/([^/]+)\/republish$/,
    );
    if (republishMatch && req.method === "POST") {
      (async () => {
        try {
          const body = await readBody(req);
          const record = republishDestination(
            decodeURIComponent(republishMatch[1]),
            { channel: body.channel || "preview" },
          );
          ensureCityEnrolled(record.destinationId);
          refreshSupportedCities();
          return json(req, res, 200, { ok: true, destination: record });
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          return json(req, res, msg === "not_found" ? 404 : 400, {
            error: msg,
          });
        }
      })();
      return;
    }
  }
  {
    const patchMatch = pathname.match(/^\/v1\/destinations\/admin\/([^/]+)$/);
    if (
      patchMatch &&
      patchMatch[1] !== "enroll" &&
      req.method === "PATCH"
    ) {
      (async () => {
        try {
          const body = await readBody(req);
          const record = patchDestination(
            decodeURIComponent(patchMatch[1]),
            body,
          );
          if (record.researchEnabled) {
            ensureEnrollmentOnDisk();
            ensureCityEnrolled(record.destinationId);
            refreshSupportedCities();
          }
          return json(req, res, 200, { ok: true, destination: record });
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          return json(req, res, msg === "not_found" ? 404 : 400, {
            error: msg,
          });
        }
      })();
      return;
    }
  }

  if (pathname === "/v1/intelligence/maintenance" && req.method === "GET") {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      const cityId = url.searchParams.get("cityId");
      return json(req, res, 200, maintenanceStatus(cityId || null));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/maintenance/run" && req.method === "POST") {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" || ra === "::1" || ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw ? JSON.parse(raw) : {};
      const result = body.cityId
        ? runKnowledgeMaintenancePass(body.cityId)
        : runKnowledgeMaintenanceForEligibleDestinations();
      return json(req, res, 200, result);
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  if (pathname === "/v1/intelligence/onboarding" && req.method === "GET") {
    try {
      return json(req, res, 200, onboardingStatusPayload());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname.startsWith("/v1/intelligence/readiness/") && req.method === "GET") {
    try {
      const cityId = decodeURIComponent(
        pathname.slice("/v1/intelligence/readiness/".length),
      );
      return json(req, res, 200, assessDestinationReadiness(cityId));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/conversion-audit" && req.method === "GET") {
    try {
      return json(req, res, 200, auditConversionFunnel());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/verification-throughput" && req.method === "GET") {
    try {
      return json(req, res, 200, verificationThroughputReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  if (pathname === "/v1/intelligence/open-intel/status" && req.method === "GET") {
    try {
      const { openIntelStatus } = await import(
        "./luxora_intelligence/open_intel_lifecycle.mjs"
      );
      return json(req, res, 200, openIntelStatus());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/open-intel/refresh" && req.method === "POST") {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" || ra === "::1" || ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw ? JSON.parse(raw) : {};
      const { refreshOpenIntelForCity } = await import(
        "./luxora_intelligence/open_intel_lifecycle.mjs"
      );
      const result = await refreshOpenIntelForCity(body.cityId || "orlando", {
        force: body.force === true,
        corroborateLimit: Number(body.corroborateLimit || 5),
      });
      return json(req, res, 200, result);
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  // Destination Intelligence dashboard — public read on house (no secrets).
  if (pathname === "/v1/intelligence/places-overlay" && req.method === "GET") {
    try {
      const overlay =
        loadPlacesOverlay() || (await persistPlacesOverlayAsync()).overlay;
      return json(req, res, 200, overlay);
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/places-overlay/refresh" && req.method === "POST") {
    try {
      const { overlay } = await persistPlacesOverlayAsync({ force: true });
      return json(req, res, 200, {
        ok: true,
        placeCount: overlay.placeCount,
        atUtc: overlay.atUtc,
      });
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/places-overlay/rollback" && req.method === "POST") {
    return json(req, res, 200, rollbackPlacesOverlay());
  }
  if (pathname === "/v1/intelligence/backup" && req.method === "POST") {
    try {
      return json(req, res, 200, backupIntelligenceStore({ label: "api" }));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/dashboard" && req.method === "GET") {
    try {
      return json(req, res, 200, buildDashboardPayload());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  // —— Luxora Intelligence Center (founder) ——
  const intelCenter =
    pathname === "/v1/intelligence/center" ||
    pathname.startsWith("/v1/intelligence/center/");
  if (intelCenter) {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1";
    // Founder-facing: loopback OR house token (never anonymous on public ingress).
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
  }
  if (pathname === "/v1/intelligence/center" && req.method === "GET") {
    const htmlPath = path.join(
      __dirname,
      "luxora_intelligence",
      "intelligence_center.html",
    );
    if (!existsSync(htmlPath)) {
      return json(req, res, 404, { error: "intelligence_center_missing" });
    }
    const html = readFileSync(htmlPath, "utf8");
    res.writeHead(200, {
      ...corsHeaders(req),
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(html);
    return;
  }
  if (pathname === "/v1/intelligence/center/overview" && req.method === "GET") {
    try {
      return json(req, res, 200, buildIntelligenceOverview());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/bundle" && req.method === "GET") {
    try {
      return json(req, res, 200, buildIntelligenceCenterBundle());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname.startsWith("/v1/intelligence/center/destination/") &&
    req.method === "GET"
  ) {
    const cityId = decodeURIComponent(
      pathname.slice("/v1/intelligence/center/destination/".length),
    );
    try {
      return json(req, res, 200, buildDestinationIntelligence(cityId));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/knowledge" && req.method === "GET") {
    try {
      const u = new URL(req.url || "/", "http://127.0.0.1");
      return json(
        req,
        res,
        200,
        searchKnowledgeLibrary({
          q: u.searchParams.get("q") || "",
          status: u.searchParams.get("status") || "",
          cityId: u.searchParams.get("cityId") || "",
          limit: Number(u.searchParams.get("limit") || 80),
        }),
      );
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/briefing" && req.method === "GET") {
    try {
      return json(req, res, 200, buildDailyBriefing());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/growth" && req.method === "GET") {
    try {
      return json(req, res, 200, buildKnowledgeGrowthReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/savings/customer-telemetry" &&
    req.method === "GET"
  ) {
    try {
      return json(req, res, 200, buildSavingsCustomerTelemetryReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/savings" && req.method === "GET") {
    try {
      return json(req, res, 200, buildSavingsIntelligenceReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/photography" && req.method === "GET") {
    try {
      return json(req, res, 200, photographyCenterPayload());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/photography/rebuild" &&
    req.method === "POST"
  ) {
    try {
      return json(req, res, 200, {
        ok: true,
        coverage: await rebuildPhotographyInventory(),
      });
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/photography/pass" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const body = await readBody(req);
        const result = await runPhotographyPass({
          cityId: body.cityId || null,
          discoveryLimit:
            body.discoveryLimit == null
              ? undefined
              : Math.min(24, Math.max(0, Number(body.discoveryLimit) || 0)),
        });
        return json(req, res, 200, result);
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/photography/action" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const body = await readBody(req);
        return json(
          req,
          res,
          200,
          founderPhotoAction({
            entityKey: body.entityKey,
            action: body.action,
            unsplashId: body.unsplashId || null,
          }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/photography/merchant-request" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const body = await readBody(req);
        const payload = photographyRequestForMerchant({
          merchantName: body.merchantName,
          cityId: body.cityId,
          entityKey: body.entityKey || null,
        });
        if (body.entityKey) {
          founderPhotoAction({
            entityKey: body.entityKey,
            action: "request_merchant_photo",
          });
        }
        return json(req, res, 200, { ok: true, request: payload });
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname.startsWith("/v1/intelligence/center/savings/offer/") &&
    req.method === "GET"
  ) {
    try {
      const offerId = decodeURIComponent(
        pathname.replace("/v1/intelligence/center/savings/offer/", ""),
      );
      const detail = getOfferDrillDown(offerId);
      if (!detail) return json(req, res, 404, { error: "offer_not_found" });
      return json(req, res, 200, detail);
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/savings/customer-facing" &&
    req.method === "GET"
  ) {
    try {
      const cityId = url.searchParams.get("cityId") || null;
      const offers = listNormalizedOffers({
        cityId,
        includeExpired: false,
        includeHistorical: false,
        customerFacingOnly: true,
      });
      recordSavingsConsumption({
        channel: "deals",
        cityId,
        matchedN: offers.length,
        redemptionLinkPresent: offers.some((o) => Boolean(o.redemptionUrl)),
      });
      return json(req, res, 200, {
        schema: "luxora_savings_customer_facing_v1",
        atUtc: new Date().toISOString(),
        cityId,
        offers: offers.map((o) => ({
          id: o.id,
          title: o.title,
          merchant: o.merchant,
          savingsCategory: o.savingsCategory,
          offerKind: o.offerKind || null,
          percentOff: o.percentOff ?? null,
          benefitSummary: o.offerDescription || o.complimentaryBenefit || null,
          monetarySavingsClaimable: o.monetarySavingsClaimable === true,
          originalPriceUsd: o.originalPriceUsd,
          discountedPriceUsd: o.discountedPriceUsd,
          verifiedSavingsUsd: o.verifiedSavingsUsd,
          redemptionUrl: o.redemptionUrl,
          lastVerifiedAtUtc: o.lastVerifiedAtUtc,
          customerFacing: isCustomerFacingOffer(o),
          eligibility: o.eligibility || null,
        })),
      });
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/center/lifecycle" && req.method === "GET") {
    try {
      return json(req, res, 200, buildLifecycleReachReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/merchant-relations" &&
    req.method === "GET"
  ) {
    try {
      return json(req, res, 200, buildMerchantRelationsReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial" &&
    req.method === "GET"
  ) {
    try {
      return json(req, res, 200, buildCommercialIntelligenceReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial/catalog" &&
    req.method === "GET"
  ) {
    try {
      return json(req, res, 200, {
        catalog: loadProductCatalog(),
        setup: commercialFounderSetupInstructions(),
      });
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial/seed-fixtures" &&
    req.method === "POST"
  ) {
    try {
      return json(req, res, 200, seedCommercialResearchFixtures());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial/discover" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        const result = await discoverCommercialProspects({
          cityId: body.cityId || "orlando",
          fetchText: politeFetchText,
          robotsAllows: politeRobotsAllows,
          maxHubs: Number(body.maxHubs) || 4,
        });
        return json(req, res, 200, result);
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/commercial/prepare-drafts" &&
    req.method === "POST"
  ) {
    try {
      return json(req, res, 200, prepareCommercialOutreachDrafts({ limit: 8 }));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname.startsWith("/v1/intelligence/center/commercial/prospect/") &&
    pathname.endsWith("/research") &&
    req.method === "POST"
  ) {
    try {
      const prospectId = decodeURIComponent(
        pathname
          .replace("/v1/intelligence/center/commercial/prospect/", "")
          .replace(/\/research$/, ""),
      );
      return json(req, res, 200, researchProspect(prospectId));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial/demo" &&
    req.method === "POST"
  ) {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw.trim() ? JSON.parse(raw) : {};
      return json(req, res, 200, prepareCommercialDemo(body));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial/proposal" &&
    req.method === "POST"
  ) {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw.trim() ? JSON.parse(raw) : {};
      return json(req, res, 200, prepareCommercialProposal(body));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/commercial/invoice" &&
    req.method === "POST"
  ) {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw.trim() ? JSON.parse(raw) : {};
      return json(req, res, 200, prepareCommercialInvoice(body));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname.startsWith("/v1/intelligence/center/commercial/draft/") &&
    pathname.endsWith("/approve") &&
    req.method === "POST"
  ) {
    try {
      const draftId = decodeURIComponent(
        pathname
          .replace("/v1/intelligence/center/commercial/draft/", "")
          .replace(/\/approve$/, ""),
      );
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw.trim() ? JSON.parse(raw) : {};
      return json(
        req,
        res,
        200,
        approveCommercialDraft(draftId, { founderNote: body.founderNote || null }),
      );
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname.startsWith("/v1/intelligence/center/commercial/draft/") &&
    pathname.endsWith("/reject") &&
    req.method === "POST"
  ) {
    try {
      const draftId = decodeURIComponent(
        pathname
          .replace("/v1/intelligence/center/commercial/draft/", "")
          .replace(/\/reject$/, ""),
      );
      return json(req, res, 200, rejectCommercialDraft(draftId));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname.startsWith("/v1/intelligence/center/commercial/draft/") &&
    pathname.endsWith("/send") &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const draftId = decodeURIComponent(
          pathname
            .replace("/v1/intelligence/center/commercial/draft/", "")
            .replace(/\/send$/, ""),
        );
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        const result = await sendCommercialDraft(draftId, {
          dryRun: body.dryRun !== false,
        });
        return json(req, res, 200, result);
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/commercial/learning" &&
    req.method === "POST"
  ) {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw.trim() ? JSON.parse(raw) : {};
      return json(req, res, 200, recordCommercialLearning(body));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/merchant-relations/prepare-drafts" &&
    req.method === "POST"
  ) {
    try {
      return json(req, res, 200, prepareInquiryDrafts({ limit: 8 }));
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/merchant-relations/discover" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        const result = await discoverMerchantsForRelations({
          cityId: body.cityId || "orlando",
          fetchText: politeFetchText,
          robotsAllows: politeRobotsAllows,
          userAgent:
            "LuxoraMerchantRelations/1.0 (+https://luxoratravelapp.com; research; respectful)",
          maxHubs: Number(body.maxHubs) || 3,
          // Soft schedule hint only — discoveries beyond budget remain for later cycles.
          maxMerchants: Number(body.maxMerchants) || 48,
        });
        return json(req, res, 200, result);
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname.startsWith("/v1/intelligence/center/merchant-relations/draft/") &&
    pathname.endsWith("/approve") &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const draftId = decodeURIComponent(
          pathname
            .replace("/v1/intelligence/center/merchant-relations/draft/", "")
            .replace(/\/approve$/, ""),
        );
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        return json(
          req,
          res,
          200,
          await approveDraft(draftId, {
            sendNow: Boolean(body.sendNow),
            founderNote: body.founderNote || null,
            dryRun: Boolean(body.dryRun),
          }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname.startsWith("/v1/intelligence/center/merchant-relations/draft/") &&
    pathname.endsWith("/reject") &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const draftId = decodeURIComponent(
          pathname
            .replace("/v1/intelligence/center/merchant-relations/draft/", "")
            .replace(/\/reject$/, ""),
        );
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        return json(
          req,
          res,
          200,
          rejectDraft(draftId, { reason: body.reason || "founder_rejected" }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname.startsWith("/v1/intelligence/center/merchant-relations/draft/") &&
    pathname.endsWith("/mark-sent") &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const draftId = decodeURIComponent(
          pathname
            .replace("/v1/intelligence/center/merchant-relations/draft/", "")
            .replace(/\/mark-sent$/, ""),
        );
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        return json(
          req,
          res,
          200,
          markDraftSent(draftId, { messageId: body.messageId || null }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname.startsWith("/v1/intelligence/center/merchant-relations/draft/") &&
    pathname.endsWith("/send") &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const draftId = decodeURIComponent(
          pathname
            .replace("/v1/intelligence/center/merchant-relations/draft/", "")
            .replace(/\/send$/, ""),
        );
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        return json(
          req,
          res,
          200,
          await sendApprovedDraft(draftId, {
            dryRun: Boolean(body.dryRun),
          }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/merchant-relations/poll-inbox" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        return json(
          req,
          res,
          200,
          await processInboundMailboxCycle({
            dryRun: Boolean(body.dryRun),
            autoPublish: body.autoPublish !== false,
          }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/merchant-relations/internal-e2e" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        return json(req, res, 200, await runInternalMerchantEmailE2E({}));
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/merchant-relations/inbox" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        const ingested = ingestMerchantReply({
          from: body.from,
          to: body.to,
          subject: body.subject,
          body: body.body,
          receivedAt: body.receivedAt,
        });
        let published = null;
        if (body.publish && body.cityId && ingested.claims?.length) {
          published = publishMerchantConfirmedOffers({
            cityId: body.cityId,
            merchantName: body.merchantName || body.from,
            merchantEmail: body.from,
            claims: ingested.claims,
            redemptionUrl: ingested.redemptionUrl,
            expiresAt: ingested.expiry,
            inboxId: ingested.entry?.id,
          });
        }
        return json(req, res, 200, { ...ingested, published });
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  if (
    pathname === "/v1/intelligence/center/trip-savings-summary" &&
    req.method === "POST"
  ) {
    (async () => {
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        return json(
          req,
          res,
          200,
          buildTripSavingsSummary({
            cityId: body.cityId || "orlando",
            itemTitles: body.itemTitles || [],
            tags: body.tags || [],
            estimatedItineraryCostUsd: body.estimatedItineraryCostUsd ?? null,
            party: body.party || {},
          }),
        );
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }
  // Sentinel-style: GET serves cached markdown instantly; POST rebuilds.
  if (
    pathname === "/v1/intelligence/center/system-report" &&
    req.method === "GET"
  ) {
    try {
      const cached = readLatestSystemReport();
      if (cached?.available) return json(req, res, 200, cached);
      return json(req, res, 200, buildSystemReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/system-report" &&
    req.method === "POST"
  ) {
    try {
      return json(req, res, 200, buildSystemReport());
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (
    pathname === "/v1/intelligence/center/experiential" &&
    req.method === "POST"
  ) {
    // Anonymized aggregate ingest only — no PII. Loopback/token already gated above.
    (async () => {
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        const body = raw.trim() ? JSON.parse(raw) : {};
        if (body.pii || body.userId || body.email || body.name) {
          return json(req, res, 400, {
            error: "pii_forbidden",
            note: "Do not send personal identifiers into destination intelligence.",
          });
        }
        const { appendExperientialEvent } = await import(
          "./luxora_intelligence/experiential_ingest.mjs"
        );
        return json(req, res, 200, appendExperientialEvent(body));
      } catch (e) {
        return json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })();
    return;
  }

  if (pathname === "/v1/intelligence" && req.method === "GET") {
    const htmlPath = path.join(
      __dirname,
      "luxora_intelligence",
      "dashboard.html",
    );
    if (!existsSync(htmlPath)) {
      return json(req, res, 404, { error: "dashboard_missing" });
    }
    const html = readFileSync(htmlPath, "utf8");
    res.writeHead(200, {
      ...corsHeaders(req),
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(html);
    return;
  }

  // Research trigger: auth required on public ingress; loopback OK for founder ops.
  if (pathname === "/v1/intelligence/run-once" && req.method === "POST") {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
    let body = {};
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      if (raw.trim()) body = JSON.parse(raw);
    } catch {
      body = {};
    }
    runLuxoraIntelligenceCycle({ forceCityId: body.cityId || null })
      .then((result) => json(req, res, 200, result))
      .catch((e) =>
        json(req, res, 500, {
          error: e instanceof Error ? e.message : String(e),
        }),
      );
    return;
  }

  if (pathname === "/v1/intelligence/itinerary" && req.method === "POST") {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
    (async () => {
      let body = {};
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        if (raw.trim()) body = JSON.parse(raw);
      } catch {
        body = {};
      }
      const cityId = body.cityId || "orlando";
      const profile = body.profile || {
        travelerTypes: ["couples", "preferLocal"],
        priorities: ["preferLocal", "foodie", "nature"],
        avoidThemeParks: true,
        preferLocal: true,
      };
      const bundle = generateOptionAB(cityId, profile, {
        days: body.days || 2,
      });
      const validation = validateOptionBundle(bundle, profile);
      if (body.markUsed !== false) {
        markExperiencesUsedInItinerary(
          cityId,
          bundle.distinctiveness?.discoveryExperienceIdsUsed || [],
          upsertExperience,
        );
      }
      let tripSavings = null;
      try {
        const titles = [];
        for (const opt of [bundle.optionA, bundle.optionB]) {
          for (const day of opt?.days || []) {
            for (const item of day.items || []) {
              if (item?.title) titles.push(item.title);
            }
          }
        }
        tripSavings = buildTripSavingsSummary({
          cityId,
          itemTitles: titles,
          tags: profile?.priorities || [],
        });
        recordSavingsConsumption({
          channel: "itinerary",
          cityId,
          matchedN:
            tripSavings?.applicableVerifiedOrEstimatedOffers?.length || 0,
          potentialUsd: tripSavings?.potentialSavingsUsd || 0,
          redemptionLinkPresent: (
            tripSavings?.offersRequiringCustomerAction || []
          ).some((o) => Boolean(o.redemptionUrl)),
        });
      } catch {
        tripSavings = null;
      }
      return json(req, res, 200, {
        ...bundle,
        validation,
        tripSavingsSummary: tripSavings,
        savingsHints: savingsHintsForConcierge(cityId, { limit: 8 }),
        // Founder 2026-12-14 — DayFlow/Agenda production cutover authorized.
        // On-device DayFlow uses Places overlay (intel-*) in the unified pool;
        // this Option A/B endpoint remains the house prototype + founder review path.
        productionCutover: true,
        dayFlowAgendaIntegration:
          "places_overlay_into_dayflow_agenda_pool_overwrite_false",
      });
    })().catch((e) =>
      json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      }),
    );
    return;
  }

  if (pathname === "/v1/intelligence/evaluate" && req.method === "POST") {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
    try {
      const report = runComparativeEvaluation("orlando");
      const orlando = listExperiences("orlando");
      const rejected = orlando.filter(
        (e) => e.rejected || e.status === "rejected",
      );
      const chromeRejected = rejected.filter((e) =>
        /chrome|nav/i.test(e.rejectReason || ""),
      );
      report.rejectedCandidatesReconcile = {
        currentRejectedTotal: rejected.length,
        chromeOrNavRejected: chromeRejected.length,
        chromeNames: chromeRejected.map((e) => e.name),
        note: "Initial ~12 HTML heading discoveries were nav/chrome; after purge/reclassify, durable rejected chrome records are listed here. Other early rejects may have been overwritten when the same heading reappeared or never persisted as unique files.",
        priorClaimedRejectedApprox: 12,
        priorDashboardRejected: 9,
        explanation:
          "12 ≈ first-pass chrome discoveries flagged; 9 ≈ an intermediate lane count; current durable chrome rejects are chromeOrNavRejected.",
      };
      return json(req, res, 200, report);
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  if (pathname === "/v1/intelligence/customer-ops" && req.method === "POST") {
    const ra = String(req.socket?.remoteAddress || "");
    const loopback =
      ra === "127.0.0.1" ||
      ra === "::1" ||
      ra === "::ffff:127.0.0.1";
    if (!loopback && !authOk(req)) {
      return json(req, res, 401, { error: "Unauthorized" });
    }
    (async () => {
      let body = {};
      try {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const raw = Buffer.concat(chunks).toString("utf8");
        if (raw.trim()) body = JSON.parse(raw);
      } catch {
        body = {};
      }
      const op = body.op || "today_view";
      let bundle = body.bundle;
      if (!bundle) {
        bundle = generateOptionAB(body.cityId || "orlando", body.profile || {}, {
          days: body.days || 2,
          locks: body.locks || [],
        });
      }
      const profile = body.profile || bundle.profile || {};
      let result;
      switch (op) {
        case "smart_swap":
          result = smartSwap(bundle, { ...body, profile });
          break;
        case "whole_day_swap":
          result = wholeDaySwap(bundle, body);
          break;
        case "lock_favorites":
          result = applyLocks(bundle, body);
          break;
        case "combine_from_both":
          result = combineFromBoth(bundle, body);
          break;
        case "selective_regeneration":
          result = selectiveRegenerate(bundle, body);
          break;
        case "weather_aware_adjust":
          result = weatherAwareAdjust(bundle, body);
          break;
        case "today_view":
        default:
          result = todayViewProjection(bundle, body);
          break;
      }
      return json(req, res, 200, {
        ...result,
        productionCutover: false,
      });
    })().catch((e) =>
      json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      }),
    );
    return;
  }

  if (!authOk(req)) {
    return json(req, res, 401, { error: "Unauthorized" });
  }

  if (
    (pathname === "/v1/concierge/chat" || pathname === "/functions/v1/concierge-chat") &&
    req.method === "POST"
  ) {
    return handleConcierge(req, res);
  }

  if (
    (pathname === "/v1/concierge/tts/capabilities" ||
      pathname === "/v1/concierge/tts/voices") &&
    req.method === "GET"
  ) {
    return handleConciergeTtsCapabilities(req, res);
  }

  if (pathname === "/v1/concierge/tts" && req.method === "POST") {
    return handleConciergeTts(req, res);
  }

  if (pathname === "/v1/places" && req.method === "GET") {
    return handlePlaces(req, res);
  }

  json(req, res, 404, { error: "Not found", path: pathname });
});

let mrInboundTimer = null;
let shuttingDown = false;

function gracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[luxora-house-api] ${signal} — graceful shutdown`);
  try {
    if (mrInboundTimer) clearInterval(mrInboundTimer);
  } catch {
    /* ignore */
  }
  try {
    luxoraIntelligenceWorker?.stop?.();
    luxoraPhotographyScheduler?.stop?.();
    luxoraVerificationScheduler?.stop?.();
  } catch {
    /* optional */
  }
  server.close(() => {
    console.log("[luxora-house-api] HTTP server closed");
    process.exit(0);
  });
  // Protect customer-facing availability: force-exit only after drain window.
  setTimeout(() => {
    console.warn("[luxora-house-api] shutdown timeout — exiting");
    process.exit(0);
  }, 8_000).unref?.();
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

server.listen(PORT, "127.0.0.1", () => {
  // Bind loopback only — public reach is via Cloudflare tunnel, not LAN expose.
  console.log(
    `[luxora-house-api] listening on http://127.0.0.1:${PORT} pid=${process.pid} (openai=${Boolean(
      String(process.env.OPENAI_API_KEY || "").trim(),
    )} tokenRequired=${Boolean(REQUIRE_TOKEN || TOKEN)})`,
  );
  const disableWorker =
    String(process.env.LUXORA_DISABLE_TICKET_PRICE_WORKER || "")
      .toLowerCase()
      .trim() === "true" ||
    process.env.LUXORA_DISABLE_TICKET_PRICE_WORKER === "1";
  if (!disableWorker) {
    scheduleTicketPriceWorker({ runImmediately: true });
  } else {
    console.log("[luxora-house-api] ticket price worker disabled by env");
  }
  // Merchant Relations inbound — prompt poll (15m), independent of 24h research cycle.
  // Read-only until Gmail OAuth credentials exist; send stays separately gated.
  const mrInboundMs = 15 * 60 * 1000;
  let mrInboundRunning = false;
  const kickMrInbound = async (reason) => {
    if (mrInboundRunning || shuttingDown) return;
    mrInboundRunning = true;
    try {
      const summary = await processInboundMailboxCycle({
        dryRun: false,
        autoPublish: true,
      });
      console.log(
        `[merchant-relations:inbound] ${reason} processed=${summary.processedN} dryRun=${summary.dryRun}`,
      );
    } catch (e) {
      console.warn(
        "[merchant-relations:inbound] failed:",
        e instanceof Error ? e.message : e,
      );
    } finally {
      mrInboundRunning = false;
    }
  };
  setTimeout(() => kickMrInbound("startup"), 20_000);
  mrInboundTimer = setInterval(() => kickMrInbound("schedule"), mrInboundMs);
  if (typeof mrInboundTimer.unref === "function") mrInboundTimer.unref();
  console.log("[merchant-relations] inbound poll every 15m (send still founder-gated)");
  // Luxora Autonomous Travel Intelligence — isolated store; fair destination schedule.
  try {
    const enrollment = ensureEnrollmentOnDisk();
    luxoraIntelligenceWorker.schedule();
    luxoraPhotographyScheduler.schedule();
    luxoraVerificationScheduler.schedule();
    console.log(
      `[luxora-intelligence] enrolled uiSupported=${enrollment.exactUiSupportedCount} pendingMap=${enrollment.pendingCount} primary=orlando worker=scheduled photography=scheduled verification=scheduled`,
    );
  } catch (e) {
    console.error(
      "[luxora-intelligence] failed to schedule",
      e instanceof Error ? e.message : e,
    );
  }
});
