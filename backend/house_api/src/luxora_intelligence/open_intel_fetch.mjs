/**
 * Allowlisted public API fetch for open intelligence.
 * SSRF/DNS checks apply. Secrets in URLs are redacted from any returned error.
 */
import { assertPublicHttpUrl, INTELLIGENCE_USER_AGENT } from "./secure_public_fetch.mjs";
import { assertBudget, recordUsage } from "./open_intel_budget.mjs";

const MAX_BYTES = 1_800_000;
const TIMEOUT_MS = 20000;

const ALLOWED_HOSTS = new Set([
  "api.weather.gov",
  "query.wikidata.org",
  "www.wikidata.org",
  "wikidata.org",
  "overpass.private.coffee",
  "overpass.kumi.systems",
  "api.geoapify.com",
  "api.search.brave.com",
  "app.ticketmaster.com",
  "developer.nps.gov",
  "ridb.recreation.gov",
]);

export function redactSecrets(text) {
  return String(text || "")
    .replace(/([?&](?:api[_-]?key|apikey|key)=)[^&]+/gi, "$1REDACTED")
    .replace(/(X-Api-Key|apikey|X-Subscription-Token):\s*\S+/gi, "$1: REDACTED");
}

function hostAllowed(hostname) {
  return ALLOWED_HOSTS.has(String(hostname || "").toLowerCase());
}

export async function openIntelFetch({
  providerId,
  url,
  method = "GET",
  headers = {},
  body = null,
  cityId = null,
  cost = 1,
} = {}) {
  const budget = assertBudget(providerId, { cityId, cost });
  if (!budget.ok) {
    return { ok: false, reason: budget.reason, budget };
  }
  const gate = await assertPublicHttpUrl(url);
  if (!gate.ok) return { ok: false, reason: gate.reason };
  if (!hostAllowed(gate.url.hostname)) {
    return { ok: false, reason: "host_not_allowlisted" };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(gate.url, {
      method,
      headers: {
        "user-agent": INTELLIGENCE_USER_AGENT,
        accept: "application/json, application/sparql-results+json, application/geo+json;q=0.9, */*;q=0.1",
        ...headers,
      },
      body,
      redirect: "manual",
      signal: ctrl.signal,
    });
    recordUsage(providerId, { cityId, cost });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return { ok: false, status: res.status, reason: "redirect_without_location" };
      const next = new URL(loc, gate.url).toString();
      const nextGate = await assertPublicHttpUrl(next);
      if (!nextGate.ok || !hostAllowed(nextGate.url.hostname)) {
        return { ok: false, reason: "unsafe_redirect" };
      }
      return openIntelFetch({
        providerId,
        url: next,
        method: "GET",
        headers,
        cityId,
        cost: 0,
      });
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_BYTES) {
      return { ok: false, status: res.status, reason: "response_too_large" };
    }
    const text = buf.toString("utf8");
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return {
      ok: res.ok && json != null,
      status: res.status,
      json,
      text: json ? null : text.slice(0, 240),
      reason: res.ok ? (json ? null : "non_json") : `http_${res.status}`,
    };
  } catch (e) {
    recordUsage(providerId, { cityId, cost });
    return {
      ok: false,
      reason: e?.name === "AbortError" ? "timeout" : "fetch_failed",
      error: redactSecrets(e instanceof Error ? e.message : String(e)),
    };
  } finally {
    clearTimeout(timer);
  }
}
