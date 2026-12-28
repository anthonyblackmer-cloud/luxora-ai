/**
 * Secure public GET for Luxora Intelligence.
 * Lawful public pages only. Robots, SSRF, redirect, size, and access-denial
 * checks run before any research widening.
 */
import dns from "node:dns/promises";
import { URL } from "node:url";

export const INTELLIGENCE_USER_AGENT =
  "LuxoraIntelligenceBot/1.0 (+https://luxoratravelapp.com; research; respectful)";

const MAX_BYTES = 2_500_000;
const MAX_REDIRECTS = 5;
const MIN_HOST_INTERVAL_MS = 1200;
const MAX_HOST_CONCURRENCY = 2;
const MAX_GLOBAL_CONCURRENCY = 4;
const ROBOTS_TTL_MS = 6 * 60 * 60 * 1000;

const SAFE_CONTENT_TYPES =
  /^(text\/html|application\/xhtml\+xml|text\/plain|application\/json|text\/xml|application\/xml)/i;

const hostState = new Map();
const robotsCache = new Map();
let globalInflight = 0;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function ipv4ToInt(ip) {
  const p = ip.split(".").map((n) => Number(n));
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3];
}

export function isPrivateOrReservedIp(ip) {
  const raw = String(ip || "").toLowerCase();
  if (!raw) return true;
  if (raw === "::1" || raw === "0:0:0:0:0:0:0:1") return true;
  if (raw.startsWith("fc") || raw.startsWith("fd") || raw.startsWith("fe80")) {
    return true;
  }
  const mapped = raw.startsWith("::ffff:") ? raw.slice(7) : raw;
  const n = ipv4ToInt(mapped);
  if (n == null) return false;
  const ranges = [
    [0x00000000, 0x00ffffff],
    [0x0a000000, 0x0affffff],
    [0x7f000000, 0x7fffffff],
    [0xa9fe0000, 0xa9feffff],
    [0xac100000, 0xac1fffff],
    [0xc0a80000, 0xc0a8ffff],
    [0xc0000000, 0xc00000ff],
    [0xc0000200, 0xc00002ff],
    [0xc6120000, 0xc613ffff],
    [0xc6336400, 0xc63364ff],
    [0xcb007100, 0xcb0071ff],
    [0xe0000000, 0xffffffff],
  ];
  return ranges.some(([a, b]) => n >= a && n <= b);
}

export function hostnameLooksInternal(host) {
  const h = String(host || "")
    .toLowerCase()
    .replace(/\.$/, "");
  if (!h) return true;
  if (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.endsWith(".lan") ||
    h === "metadata.google.internal"
  ) {
    return true;
  }
  if (isPrivateOrReservedIp(h)) return true;
  return false;
}

export async function assertPublicHttpUrl(rawUrl) {
  let u;
  try {
    u = new URL(String(rawUrl || ""));
  } catch {
    return { ok: false, reason: "invalid_url" };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return { ok: false, reason: "unsupported_protocol" };
  }
  if (u.username || u.password) {
    return { ok: false, reason: "url_credentials_forbidden" };
  }
  if (hostnameLooksInternal(u.hostname)) {
    return { ok: false, reason: "internal_host_blocked" };
  }
  try {
    const answers = await dns.lookup(u.hostname, { all: true });
    if (!answers.length) return { ok: false, reason: "dns_empty" };
    if (answers.some((a) => isPrivateOrReservedIp(a.address))) {
      return { ok: false, reason: "dns_private_or_rebinding" };
    }
  } catch {
    return { ok: false, reason: "dns_failed" };
  }
  return { ok: true, url: u };
}

function looksLikeAccessDenial(html, status) {
  if (status === 401 || status === 403 || status === 407 || status === 429) {
    return true;
  }
  const h = String(html || "").toLowerCase();
  const shortChallengePage = h.length < 25000;
  if (h.includes("cf-browser-verification") || h.includes("cdn-cgi/challenge-platform")) {
    return true;
  }
  if (
    shortChallengePage &&
    (h.includes("verify you are human") ||
      h.includes("please complete the captcha") ||
      h.includes("bot detection") ||
      (h.includes("attention required") && h.includes("cloudflare")) ||
      h.includes("subscribe to continue reading") ||
      h.includes("this content is available to subscribers"))
  ) {
    return true;
  }
  return false;
}

async function hostGate(host) {
  const key = String(host || "").toLowerCase();
  let st = hostState.get(key);
  if (!st) {
    st = { lastAt: 0, inflight: 0, waiters: [] };
    hostState.set(key, st);
  }
  while (globalInflight >= MAX_GLOBAL_CONCURRENCY || st.inflight >= MAX_HOST_CONCURRENCY) {
    await sleep(80);
  }
  const wait = MIN_HOST_INTERVAL_MS - (Date.now() - st.lastAt);
  if (wait > 0) await sleep(wait);
  st.inflight += 1;
  globalInflight += 1;
  st.lastAt = Date.now();
  return () => {
    st.inflight = Math.max(0, st.inflight - 1);
    globalInflight = Math.max(0, globalInflight - 1);
  };
}

async function rawGet(url, { timeoutMs, accept }) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: ctrl.signal,
      headers: {
        "User-Agent": INTELLIGENCE_USER_AGENT,
        Accept: accept,
        "Accept-Language": "en-US,en;q=0.8",
      },
    });
    const buf = Buffer.from(await res.arrayBuffer());
    return {
      status: res.status,
      headers: res.headers,
      buf,
      location: res.headers.get("location"),
    };
  } finally {
    clearTimeout(t);
  }
}

export async function robotsAllows(originUrl) {
  const gate = await assertPublicHttpUrl(originUrl);
  if (!gate.ok) return { allowed: false, reason: gate.reason };
  const origin = gate.url.origin;
  const cached = robotsCache.get(origin);
  if (cached && Date.now() - cached.at < ROBOTS_TTL_MS) {
    return evaluateRobots(cached.text, gate.url.pathname || "/", cached.missing);
  }
  const release = await hostGate(gate.url.hostname);
  try {
    const robotsUrl = `${origin}/robots.txt`;
    const robotsGate = await assertPublicHttpUrl(robotsUrl);
    if (!robotsGate.ok) return { allowed: false, reason: robotsGate.reason };
    let robotsTarget = robotsUrl;
    let res = null;
    for (let hop = 0; hop < 4; hop++) {
      const hopGate = await assertPublicHttpUrl(robotsTarget);
      if (!hopGate.ok) return { allowed: false, reason: hopGate.reason };
      res = await rawGet(hopGate.url.href, {
        timeoutMs: 8000,
        accept: "text/plain,*/*;q=0.1",
      });
      if ([301, 302, 303, 307, 308].includes(res.status) && res.location) {
        robotsTarget = new URL(res.location, hopGate.url).href;
        continue;
      }
      break;
    }
    if (res.status === 404 || res.status === 410) {
      robotsCache.set(origin, { at: Date.now(), text: "", missing: true });
      return { allowed: true, reason: "robots_missing_standard_allow" };
    }
    if (res.status === 401 || res.status === 403) {
      robotsCache.set(origin, { at: Date.now(), text: "User-agent: *\nDisallow: /", missing: false });
      return { allowed: false, reason: "robots_access_denied" };
    }
    if (res.status < 200 || res.status >= 300) {
      return { allowed: false, reason: `robots_http_${res.status}` };
    }
    const text = res.buf.toString("utf8").slice(0, 200_000);
    robotsCache.set(origin, { at: Date.now(), text, missing: false });
    return evaluateRobots(text, gate.url.pathname || "/", false);
  } catch (e) {
    return { allowed: false, reason: `robots_error:${String(e?.message || e).slice(0, 80)}` };
  } finally {
    release();
  }
}

function evaluateRobots(text, pathName, missing) {
  if (missing) return { allowed: true, reason: "robots_missing_standard_allow" };
  const lines = String(text || "").split(/\r?\n/);
  let inStar = false;
  let inLuxora = false;
  const star = [];
  const specific = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const lower = t.toLowerCase();
    if (lower.startsWith("user-agent:")) {
      const agent = t.slice(t.indexOf(":") + 1).trim().toLowerCase();
      inStar = agent === "*";
      inLuxora = agent.includes("luxora");
      continue;
    }
    if (lower.startsWith("disallow:")) {
      const rule = t.slice(t.indexOf(":") + 1).trim();
      if (inLuxora) specific.push(rule);
      else if (inStar) star.push(rule);
    }
  }
  const rules = specific.length ? specific : star;
  for (const rule of rules) {
    if (!rule) continue;
    if (rule === "/") return { allowed: false, reason: "robots_disallow_all" };
    if (pathName.startsWith(rule)) {
      return { allowed: false, reason: `robots_disallow:${rule}` };
    }
  }
  return { allowed: true, reason: "robots_ok" };
}

export async function securePublicFetch(url, { timeoutMs = 14000 } = {}) {
  let current = String(url || "");
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const gate = await assertPublicHttpUrl(current);
    if (!gate.ok) {
      return { ok: false, reason: gate.reason, untrustedContent: true };
    }
    const rebinding = await assertPublicHttpUrl(gate.url.href);
    if (!rebinding.ok) {
      return { ok: false, reason: rebinding.reason, untrustedContent: true };
    }
    const robots = await robotsAllows(gate.url.href);
    if (!robots.allowed) {
      return {
        ok: false,
        reason: robots.reason,
        robotsDenied: true,
        untrustedContent: true,
      };
    }
    const release = await hostGate(gate.url.hostname);
    let res;
    try {
      res = await rawGet(gate.url.href, {
        timeoutMs,
        accept: "text/html,application/xhtml+xml,text/plain;q=0.8",
      });
    } catch (e) {
      return {
        ok: false,
        reason: String(e?.message || e).slice(0, 200),
        untrustedContent: true,
      };
    } finally {
      release();
    }

    if ([301, 302, 303, 307, 308].includes(res.status)) {
      if (!res.location) {
        return { ok: false, status: res.status, reason: "redirect_missing_location" };
      }
      current = new URL(res.location, gate.url).href;
      continue;
    }

    const contentType = String(res.headers.get("content-type") || "");
    if (contentType && !SAFE_CONTENT_TYPES.test(contentType.split(";")[0].trim())) {
      return {
        ok: false,
        status: res.status,
        reason: "unsupported_content_type",
        contentType,
        untrustedContent: true,
      };
    }
    if (res.buf.length > MAX_BYTES) {
      return {
        ok: false,
        status: res.status,
        reason: "content_too_large",
        untrustedContent: true,
      };
    }
    const text = res.buf.toString("utf8");
    if (looksLikeAccessDenial(text, res.status)) {
      return {
        ok: false,
        status: res.status,
        reason: res.status === 429 ? "rate_limited" : "access_denied_or_challenge",
        untrustedContent: true,
        neverExecutableInstructions: true,
      };
    }
    if (res.status < 200 || res.status >= 300) {
      return {
        ok: false,
        status: res.status,
        reason: `http_${res.status}`,
        untrustedContent: true,
      };
    }
    return {
      ok: true,
      status: res.status,
      text,
      finalUrl: gate.url.href,
      contentType,
      untrustedContent: true,
      neverExecutableInstructions: true,
      bytes: res.buf.length,
    };
  }
  return { ok: false, reason: "too_many_redirects", untrustedContent: true };
}

export function researchResourceSnapshot() {
  const mem = process.memoryUsage();
  return {
    rssMb: Math.round(mem.rss / 1048576),
    heapUsedMb: Math.round(mem.heapUsed / 1048576),
    globalInflight,
    hostCount: hostState.size,
  };
}
