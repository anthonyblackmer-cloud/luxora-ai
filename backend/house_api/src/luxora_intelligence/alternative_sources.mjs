/**
 * When a source is robots-restricted, challenged, or missing, pursue other
 * authorized public sources. Never retry or bypass the denied URL.
 */
import fs from "node:fs";
import path from "node:path";
import { loadDiscoveredSources } from "./destination_source_discovery.mjs";
import { resolveCatalogPlace } from "./catalog_index.mjs";
import { hostnameLooksInternal } from "./secure_public_fetch.mjs";
import { intelligenceRoot } from "./knowledge_store.mjs";
import {
  isEncyclopediaUrl,
  isOpenDataUrl,
  officialWebsiteHost,
} from "./verification_policy.mjs";

export const ACCESS_BLOCK_REASONS =
  /robots_|access_denied_or_challenge|http_404|http_410|http_401|http_403|rate_limited|unsupported_content_type|dns_failed|unusable_or_hijacked_page/i;

const SKIP_HOST =
  /facebook\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|youtube\.com|linkedin\.com|pinterest\.com|google\.com|tripadvisor\.com|yelp\.com|opentable\.com|web\.archive\.org/i;

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function isAccessBlocked(fetched = {}) {
  if (fetched?.ok === true) return false;
  if (fetched?.robotsDenied === true) return true;
  return ACCESS_BLOCK_REASONS.test(String(fetched?.reason || fetched?.status || ""));
}

const LEAD_ONLY_HOST =
  /openstreetmap\.org|overturemaps|geoapify\.com|wikidata\.org/i;

export function isLeadOnlyVerificationUrl(url) {
  const host = hostOf(url);
  if (!host) return false;
  if (LEAD_ONLY_HOST.test(host)) return true;
  if (/geoapify\.com/i.test(String(url || ""))) return true;
  return false;
}

let inaccessibleCache = { at: 0, hosts: new Set() };

export function recentlyInaccessibleHosts({ ttlMs = 6 * 60 * 60 * 1000 } = {}) {
  if (Date.now() - inaccessibleCache.at < 60_000 && inaccessibleCache.hosts.size) {
    return inaccessibleCache.hosts;
  }
  const hosts = new Set();
  try {
    const fp = path.join(intelligenceRoot(), "fetch_ledger.jsonl");
    if (fs.existsSync(fp)) {
      const lines = fs.readFileSync(fp, "utf8").split(/\r?\n/).filter(Boolean).slice(-500);
      const latest = new Map();
      for (const line of lines) {
        try {
          const row = JSON.parse(line);
          const host = hostOf(row.url);
          if (!host) continue;
          latest.set(host, row);
        } catch {
          /* skip */
        }
      }
      for (const [host, row] of latest) {
        const age = Date.now() - Date.parse(row.atUtc || 0);
        if (Number.isFinite(age) && age > ttlMs) continue;
        const reason = String(row.reason || "");
        if (
          row.robotsDenied === true ||
          /robots_disallow_all|robots_access_denied|access_denied_or_challenge/i.test(reason)
        ) {
          hosts.add(host);
        }
      }
    }
  } catch {
    /* ledger optional */
  }
  inaccessibleCache = { at: Date.now(), hosts };
  return hosts;
}

export function isCurrentlyInaccessibleUrl(url) {
  const host = hostOf(url);
  if (!host) return false;
  if (isEncyclopediaUrl(url)) return false;
  return recentlyInaccessibleHosts().has(host);
}

function usableUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    if (hostnameLooksInternal(u.hostname)) return false;
    if (SKIP_HOST.test(u.hostname)) return false;
    if (isLeadOnlyVerificationUrl(url)) return false;
    if (isCurrentlyInaccessibleUrl(url)) return false;
    return true;
  } catch {
    return false;
  }
}

export function wikidataSearchUrl(name) {
  const q = encodeURIComponent(String(name || "").trim());
  return `https://www.wikidata.org/wiki/Special:Search?search=${q}&language=en`;
}

export function wikipediaArticleUrl(name) {
  const title = encodeURIComponent(String(name || "").trim().replace(/\s+/g, "_"));
  return `https://en.wikipedia.org/wiki/${title}`;
}

export function alternativeAuthorizedUrls({
  candidate = {},
  failedUrl = null,
  cityId = null,
  limit = 4,
} = {}) {
  const blockedHost = hostOf(failedUrl);
  const out = [];
  const push = (url) => {
    if (!url || !usableUrl(url)) return;
    if (failedUrl && url === failedUrl) return;
    const host = hostOf(url);
    if (blockedHost && host === blockedHost && !isEncyclopediaUrl(url) && !/wikidata\.org/i.test(host)) {
      return;
    }
    if (!out.includes(url)) out.push(url);
  };

  const catalog = resolveCatalogPlace(candidate.name);
  if (catalog?.website) push(catalog.website);
  if (candidate.practical?.website) push(candidate.practical.website);
  if (candidate.practical?.osmUrl && !isOpenDataUrl(candidate.discoverySourceUrl || "")) {
    /* OSM remains a lead, not independent verification. */
  }
  if (
    candidate.discoverySourceUrl &&
    candidate.discoverySourceUrl !== failedUrl &&
    !isOpenDataUrl(candidate.discoverySourceUrl)
  ) {
    push(candidate.discoverySourceUrl);
  }

  const officialHost = officialWebsiteHost(candidate);
  if (officialHost && officialHost !== blockedHost) {
    push(`https://${officialHost}/`);
  }

  if (cityId) {
    const discovered = loadDiscoveredSources(cityId);
    for (const src of discovered?.sources || []) {
      if (!src?.autoUseAllowed || !src.url) continue;
      const blob = `${src.kind || ""} ${src.url}`.toLowerCase();
      if (!/tourism|visit|travel|park|attraction|chamber|lodging|hotel/.test(blob)) {
        continue;
      }
      if (/\.gov\//i.test(src.url) && !/nps\.gov|recreation\.gov|stateparks|floridastateparks/i.test(src.url)) {
        continue;
      }
      push(src.url);
      if (out.length >= limit + 2) break;
    }
  }

  push(wikipediaArticleUrl(candidate.name));
  return out.slice(0, limit);
}

export function officialWebsiteFromWikidataPayload(payload, name) {
  const hits = payload?.search || [];
  const needle = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  for (const hit of hits) {
    const label = String(hit.label || hit.title || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (!label || (!label.includes(needle) && !needle.includes(label))) continue;
    const wikiTitle = hit.title;
    if (wikiTitle) {
      return {
        wikidataId: hit.id || null,
        wikipediaUrl: hit.sitelinks?.enwiki
          ? `https://en.wikipedia.org/wiki/${encodeURIComponent(hit.sitelinks.enwiki)}`
          : wikipediaArticleUrl(hit.label || name),
      };
    }
  }
  return null;
}
