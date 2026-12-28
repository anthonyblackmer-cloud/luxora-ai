/**
 * Reuse previously acquired public source material for corroboration.
 * Stores research excerpts only. Does not republish full pages to customers.
 * Licensing: cache is an internal research reuse of already-fetched public pages.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { intelligenceRoot } from "./knowledge_store.mjs";
import { pageLooksUnusableEvidence } from "./candidate_quality.mjs";

const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_ENTRIES = 280;
const MAX_TEXT_CHARS = 90_000;

function cacheDir() {
  return path.join(intelligenceRoot(), "source_cache");
}

function indexPath() {
  return path.join(cacheDir(), "index.json");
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

function urlKey(url) {
  return crypto.createHash("sha256").update(String(url || "")).digest("hex").slice(0, 24);
}

function loadIndex() {
  return (
    readJson(indexPath(), null) || {
      schema: "luxora_source_cache_index_v1",
      entries: {},
    }
  );
}

function saveIndex(doc) {
  writeJson(indexPath(), doc);
}

function prune(doc) {
  const rows = Object.entries(doc.entries || {}).sort(
    (a, b) => Date.parse(b[1].fetchedAtUtc || 0) - Date.parse(a[1].fetchedAtUtc || 0),
  );
  const keep = rows.slice(0, MAX_ENTRIES);
  const drop = rows.slice(MAX_ENTRIES);
  doc.entries = Object.fromEntries(keep);
  for (const [key] of drop) {
    const fp = path.join(cacheDir(), `${key}.json`);
    try {
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    } catch {
      /* prune is best-effort */
    }
  }
}

export function readCachedSource(url, { ttlMs = CACHE_TTL_MS } = {}) {
  const key = urlKey(url);
  const index = loadIndex();
  const meta = index.entries?.[key];
  if (!meta) return null;
  const age = Date.now() - Date.parse(meta.fetchedAtUtc || 0);
  if (!Number.isFinite(age) || age > ttlMs) return null;
  const row = readJson(path.join(cacheDir(), `${key}.json`), null);
  if (!row?.ok || !row.text) return null;
  return {
    ok: true,
    status: row.status || 200,
    text: row.text,
    finalUrl: row.finalUrl || url,
    contentType: row.contentType || "text/html",
    cacheHit: true,
    untrustedContent: true,
    neverExecutableInstructions: true,
    fetchedAtUtc: row.fetchedAtUtc,
  };
}

export function writeCachedSource(url, fetched, { cityId = null, kind = null } = {}) {
  if (!fetched?.ok || !fetched.text) return null;
  const key = urlKey(url);
  const fetchedAtUtc = new Date().toISOString();
  const row = {
    schema: "luxora_source_cache_entry_v1",
    url,
    cityId,
    kind,
    ok: true,
    status: fetched.status || 200,
    finalUrl: fetched.finalUrl || url,
    contentType: fetched.contentType || null,
    text: String(fetched.text).slice(0, MAX_TEXT_CHARS),
    fetchedAtUtc,
    reuse: "internal_corroboration_only",
    customerRepublication: false,
  };
  writeJson(path.join(cacheDir(), `${key}.json`), row);
  const index = loadIndex();
  index.entries[key] = {
    url,
    cityId,
    kind,
    fetchedAtUtc,
    bytes: row.text.length,
  };
  prune(index);
  saveIndex(index);
  return row;
}

export async function cachedPublicFetch(
  url,
  fetchFresh,
  { cityId = null, kind = null, ttlMs = CACHE_TTL_MS } = {},
) {
  const cached = readCachedSource(url, { ttlMs });
  if (cached) {
    if (pageLooksUnusableEvidence(cached.text)) {
      return {
        ok: false,
        reason: "unusable_or_hijacked_page",
        cacheHit: true,
        text: cached.text,
        finalUrl: cached.finalUrl || url,
      };
    }
    return cached;
  }
  const fetched = await fetchFresh(url);
  if (fetched?.ok && pageLooksUnusableEvidence(fetched.text)) {
    return { ...fetched, ok: false, reason: "unusable_or_hijacked_page" };
  }
  if (fetched?.ok) writeCachedSource(url, fetched, { cityId, kind });
  return fetched;
}

export function cachedPagesForCity(cityId, { limit = 8 } = {}) {
  const index = loadIndex();
  const rows = Object.values(index.entries || {})
    .filter((e) => !cityId || e.cityId === cityId)
    .sort((a, b) => Date.parse(b.fetchedAtUtc || 0) - Date.parse(a.fetchedAtUtc || 0))
    .slice(0, limit);
  const pages = [];
  for (const meta of rows) {
    const cached = readCachedSource(meta.url);
    if (!cached) continue;
    if (/openstreetmap\.org|overturemaps|geoapify\.com|wikidata\.org/i.test(meta.url || "")) {
      continue;
    }
    if (pageLooksUnusableEvidence(cached.text)) continue;
    pages.push({
      url: meta.url,
      html: cached.text,
      kind: meta.kind || "cached_public_source",
      cacheHit: true,
    });
  }
  return pages;
}

export function sourceCacheSnapshot() {
  const index = loadIndex();
  const entries = Object.values(index.entries || {});
  return {
    schema: "luxora_source_cache_snapshot_v1",
    entries: entries.length,
    cities: [...new Set(entries.map((e) => e.cityId).filter(Boolean))],
    ttlHours: CACHE_TTL_MS / 3600000,
    maxEntries: MAX_ENTRIES,
  };
}
