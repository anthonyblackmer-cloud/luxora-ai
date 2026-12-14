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

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: buildSystemPrompt(context) },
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
  // App already ships curated city packs locally. House places is a stable
  // overlay endpoint (empty until a seed file is added) so Flutter can leave
  // Supabase Postgres places entirely when ready.
  const seedPath = path.join(LOCAL, "places-seed.json");
  if (existsSync(seedPath)) {
    try {
      const rows = JSON.parse(readFileSync(seedPath, "utf8"));
      return json(req, res, 200, {
        places: Array.isArray(rows) ? rows : rows.places || [],
        source: "house_seed",
      });
    } catch (e) {
      return json(req, res, 500, {
        error: e instanceof Error ? e.message : "seed parse error",
      });
    }
  }
  return json(req, res, 200, { places: [], source: "house_empty" });
}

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
});
