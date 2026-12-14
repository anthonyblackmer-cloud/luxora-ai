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
  readLiveBundle,
  statusSnapshot,
  SUPPORTED_CITIES,
} from "./ticket_deals_store.mjs";
import { scheduleTicketPriceWorker } from "./ticket_price_worker.mjs";
import {
  buildDashboardPayload,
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
  loadPlacesOverlay,
  rollbackPlacesOverlay,
  buildVerifiedKnowledgeHints,
  backupIntelligenceStore,
} from "./luxora_intelligence/index.mjs";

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
const TTS_VOICES = new Set([
  "alloy",
  "ash",
  "ballad",
  "coral",
  "echo",
  "fable",
  "onyx",
  "nova",
  "sage",
  "shimmer",
  "verse",
]);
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
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    Vary: "Origin",
  };
}

function json(req, res, status, body) {
  const raw = JSON.stringify(body);
  res.writeHead(status, {
    ...corsHeaders(req),
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(raw),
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

  // Enrich context with verified Intelligence knowledge (no fabricated venues).
  let enriched = { ...context };
  try {
    const cityId = String(context.cityId || "orlando");
    const hints = buildVerifiedKnowledgeHints(cityId, { limit: 12 });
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
    }
  } catch {
    /* knowledge store optional — curated context still works */
  }

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: buildSystemPrompt(enriched) },
        ...messages.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: String(m.content ?? ""),
        })),
      ],
      max_tokens: 900,
      temperature: 0.72,
    });
    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) {
      return json(req, res, 502, { error: "Empty model response" });
    }
    return json(req, res, 200, { reply, source: "house" });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return json(req, res, 500, { error: message });
  }
}

/**
 * OpenAI neural TTS for Concierge — returns audio/mpeg bytes.
 * Body: { text, voice?, speed? }  voice ∈ OpenAI TTS ids; speed 0.75–1.25.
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

  let speed = Number(body.speed);
  if (!Number.isFinite(speed)) speed = 1;
  speed = Math.min(1.25, Math.max(0.75, speed));

  try {
    const openai = new OpenAI({ apiKey });
    const speech = await openai.audio.speech.create({
      model: TTS_MODEL,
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
      "X-Luxora-Tts-Model": TTS_MODEL,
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
    try {
      intelOverlay = persistPlacesOverlay().overlay;
    } catch {
      intelOverlay = { places: [] };
    }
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

function handleHealth(req, res) {
  const deals = statusSnapshot();
  json(req, res, 200, {
    ok: true,
    service: "luxora-house-api",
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
  if (!SUPPORTED_CITIES.includes(cityId)) {
    return json(req, res, 404, { error: "unknown_city", cityId });
  }
  const bundle = readLiveBundle(cityId);
  if (!bundle) {
    return json(req, res, 404, { error: "catalog_unavailable", cityId });
  }
  // Filter expired absolute offers so clients never treat them as current.
  const now = Date.now();
  const deals = (bundle.deals || []).filter((d) => {
    const exp = Date.parse(d.expiresAt || "");
    if (!Number.isFinite(exp)) return true;
    return exp > now;
  });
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
  if (pathname === "/v1/ticket-deals/status" && req.method === "GET") {
    return json(req, res, 200, statusSnapshot());
  }

  // Destination Intelligence dashboard — public read on house (no secrets).
  if (pathname === "/v1/intelligence/places-overlay" && req.method === "GET") {
    try {
      const overlay = loadPlacesOverlay() || persistPlacesOverlay().overlay;
      return json(req, res, 200, overlay);
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  if (pathname === "/v1/intelligence/places-overlay/refresh" && req.method === "POST") {
    try {
      const { overlay } = persistPlacesOverlay();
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
      return json(req, res, 200, {
        ...bundle,
        validation,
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

  if (pathname === "/v1/concierge/tts" && req.method === "POST") {
    return handleConciergeTts(req, res);
  }

  if (pathname === "/v1/places" && req.method === "GET") {
    return handlePlaces(req, res);
  }

  json(req, res, 404, { error: "Not found", path: pathname });
});

server.listen(PORT, "127.0.0.1", () => {
  // Bind loopback only — public reach is via Cloudflare tunnel, not LAN expose.
  console.log(
    `[luxora-house-api] listening on http://127.0.0.1:${PORT} (openai=${Boolean(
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
  // Luxora Autonomous Travel Intelligence — isolated store; fair destination schedule.
  try {
    const enrollment = ensureEnrollmentOnDisk();
    luxoraIntelligenceWorker.schedule();
    console.log(
      `[luxora-intelligence] enrolled uiSupported=${enrollment.exactUiSupportedCount} pendingMap=${enrollment.pendingCount} primary=orlando worker=scheduled`,
    );
  } catch (e) {
    console.error(
      "[luxora-intelligence] failed to schedule",
      e instanceof Error ? e.message : e,
    );
  }
});
