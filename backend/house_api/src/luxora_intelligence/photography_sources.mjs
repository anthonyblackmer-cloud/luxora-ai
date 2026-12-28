/**
 * Authorized free photography providers for Luxora.
 * Keyless: Wikimedia Commons, Openverse.
 * Credentialed when present: Unsplash, NPS, Smithsonian/api.data.gov, Pexels.
 * Never logs secrets. Never scrapes merchant photography.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { intelligenceRoot } from "./knowledge_store.mjs";
import { credentialPresent, readProviderSecret } from "./open_intel_credentials.mjs";
import { licenseDecision, npsAssetDecision } from "./photography_license.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");
const UA =
  "LuxoraPhotography/1.0 (https://luxoratravelapp.com; commercial travel app; photography intelligence)";

const PROVIDER_CEILINGS = {
  unsplash: { perHour: 40 },
  wikimedia: { perHour: 80 },
  openverse: { perHour: 40 },
  nps: { perHour: 20 },
  smithsonian: { perHour: 20 },
  pexels: { perHour: 40 },
};

function readJson(fp, fallback = null) {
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

function budgetPath() {
  return path.join(intelligenceRoot(), "photography", "provider_budget.json");
}

function hourKey(d = new Date()) {
  return d.toISOString().slice(0, 13);
}

export function loadProviderBudget() {
  const doc = readJson(budgetPath(), { schema: "luxora_photography_provider_budget_v1", hours: {} });
  const key = hourKey();
  if (!doc.hours[key]) doc.hours[key] = {};
  // Drop old hours
  for (const h of Object.keys(doc.hours)) {
    if (h < hourKey(new Date(Date.now() - 6 * 3600_000))) delete doc.hours[h];
  }
  return doc;
}

export function remainingProviderBudget(providerId) {
  const doc = loadProviderBudget();
  const used = Number(doc.hours[hourKey()]?.[providerId] || 0);
  const ceiling = PROVIDER_CEILINGS[providerId]?.perHour || 10;
  const liveRemaining = doc.live?.[providerId]?.remaining;
  const localRemaining = Math.max(0, ceiling - used);
  if (Number.isFinite(liveRemaining)) return Math.max(0, Math.min(localRemaining, liveRemaining));
  return localRemaining;
}

export function recordProviderUse(providerId, { remaining = null, limit = null, status = null } = {}) {
  const doc = loadProviderBudget();
  const key = hourKey();
  doc.hours[key] = doc.hours[key] || {};
  doc.hours[key][providerId] = Number(doc.hours[key][providerId] || 0) + 1;
  doc.live = doc.live || {};
  doc.live[providerId] = {
    atUtc: new Date().toISOString(),
    remaining: remaining == null ? doc.live[providerId]?.remaining ?? null : Number(remaining),
    limit: limit == null ? doc.live[providerId]?.limit ?? null : Number(limit),
    lastStatus: status,
  };
  doc.updatedAtUtc = new Date().toISOString();
  writeJson(budgetPath(), doc);
}

function resolveUnsplashAccessKey() {
  const env = process.env.UNSPLASH_ACCESS_KEY?.trim();
  if (env) return env;
  const runtime = readJson(path.join(REPO, ".local-luxora-server", "runtime-env.json"), {});
  const fromRuntime = String(runtime.UNSPLASH_ACCESS_KEY || runtime.unsplashAccessKey || "").trim();
  if (fromRuntime) return fromRuntime;
  const local = readJson(path.join(REPO, "config", "unsplash.local.json"), {});
  return String(local.UNSPLASH_ACCESS_KEY || local.accessKey || "").trim();
}

function smithsonianKey() {
  for (const name of ["SMITHSONIAN_API_KEY", "DATA_GOV_API_KEY", "SI_API_KEY"]) {
    if (credentialPresent(name)) return readProviderSecret(name);
  }
  return "";
}

export function photographyProviderStatus() {
  return {
    unsplash: {
      active: Boolean(resolveUnsplashAccessKey()) && remainingProviderBudget("unsplash") > 0,
      credentialPresent: Boolean(resolveUnsplashAccessKey()),
      remainingThisHour: remainingProviderBudget("unsplash"),
      demoLimitPerHour: 50,
    },
    wikimedia: {
      active: true,
      credentialPresent: true,
      keyless: true,
      remainingThisHour: remainingProviderBudget("wikimedia"),
    },
    openverse: {
      active: true,
      credentialPresent: true,
      keyless: true,
      remainingThisHour: remainingProviderBudget("openverse"),
    },
    nps: {
      active: credentialPresent("NPS_API_KEY"),
      credentialPresent: credentialPresent("NPS_API_KEY"),
      remainingThisHour: remainingProviderBudget("nps"),
    },
    smithsonian: {
      active: Boolean(smithsonianKey()),
      credentialPresent: Boolean(smithsonianKey()),
      remainingThisHour: remainingProviderBudget("smithsonian"),
    },
    pexels: {
      active: credentialPresent("PEXELS_API_KEY"),
      credentialPresent: credentialPresent("PEXELS_API_KEY"),
      remainingThisHour: remainingProviderBudget("pexels"),
      registrationPausedPublicly: true,
    },
  };
}

export function activePhotographyProviders({ entity } = {}) {
  const status = photographyProviderStatus();
  const order = [];
  const parkLike = /park|monument|refuge|seashore|preserve|historic|fort|castillo|nps/i.test(
    `${entity?.title || ""} ${entity?.category || ""}`,
  );
  const museumLike = /museum|smithsonian|gallery|art/i.test(`${entity?.title || ""} ${entity?.category || ""}`);
  if (status.wikimedia.active && remainingProviderBudget("wikimedia") > 0) order.push("wikimedia");
  if (parkLike && status.nps.active && remainingProviderBudget("nps") > 0) order.push("nps");
  if (status.openverse.active && remainingProviderBudget("openverse") > 0) order.push("openverse");
  if (museumLike && status.smithsonian.active && remainingProviderBudget("smithsonian") > 0) {
    order.push("smithsonian");
  }
  if (status.unsplash.active && remainingProviderBudget("unsplash") > 0) order.push("unsplash");
  if (status.nps.active && remainingProviderBudget("nps") > 0 && !order.includes("nps")) order.push("nps");
  if (status.pexels.active && remainingProviderBudget("pexels") > 0) order.push("pexels");
  return order;
}

async function fetchJson(url, { headers = {}, providerId, timeoutMs = 15000 } = {}) {
  if (remainingProviderBudget(providerId) <= 0) {
    return { ok: false, reason: `${providerId}_budget_exhausted` };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json", ...headers },
      signal: ctrl.signal,
    });
    const remaining = res.headers.get("x-ratelimit-remaining");
    const limit = res.headers.get("x-ratelimit-limit");
    recordProviderUse(providerId, { remaining, limit, status: res.status });
    if (res.status === 429 || res.status === 403) {
      recordProviderUse(providerId, { remaining: 0, limit, status: res.status });
      return { ok: false, reason: `http_${res.status}`, status: res.status };
    }
    if (!res.ok) return { ok: false, reason: `http_${res.status}`, status: res.status };
    return { ok: true, json: await res.json(), status: res.status };
  } catch (e) {
    recordProviderUse(providerId, { status: "error" });
    return { ok: false, reason: e instanceof Error ? e.message : String(e) };
  } finally {
    clearTimeout(timer);
  }
}

function stripHtml(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function commonsPhoto(page) {
  const info = page?.imageinfo?.[0];
  if (!info?.url) return null;
  const mime = String(info.mime || "").toLowerCase();
  const url = String(info.url || "");
  if (mime && !mime.startsWith("image/")) {
    return { rejected: true, reason: "not_an_image", license: mime };
  }
  if (/\.(pdf|svg|webm|ogv|djvu)(\?|$)/i.test(url)) {
    return { rejected: true, reason: "not_a_photograph", license: mime || "non_image" };
  }
  const meta = info.extmetadata || {};
  const licenseRaw = meta.LicenseShortName?.value || meta.License?.value || "";
  const decision = licenseDecision({
    license: licenseRaw,
    licenseUrl: meta.LicenseUrl?.value || "",
    copyrighted: String(meta.Copyrighted?.value || "").toLowerCase() === "true",
    source: "wikimedia",
  });
  if (!decision.ok) return { rejected: true, reason: decision.reason, license: licenseRaw };
  const artist = stripHtml(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor");
  const pageUrl = info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || "")}`;
  const hotlink = info.thumburl || info.url;
  return {
    id: `commons-${page.pageid || page.title}`,
    hotlinkUrl: hotlink,
    thumbUrl: info.thumburl || hotlink,
    photographerName: artist || "Wikimedia Commons contributor",
    photographerProfileUrl: pageUrl,
    unsplashPhotoPageUrl: pageUrl,
    downloadLocation: pageUrl,
    license: decision.licenseId,
    licenseUrl: meta.LicenseUrl?.value || null,
    commercialUse: true,
    attributionRequired: decision.attributionRequired,
    shareAlike: decision.shareAlike === true,
    source: "wikimedia",
    sourceName: "Wikimedia Commons",
    sourceHomeUrl: "https://commons.wikimedia.org",
    width: info.thumbwidth || info.width || null,
    height: info.thumbheight || info.height || null,
    description: stripHtml(meta.ImageDescription?.value || page.title || ""),
    lat: page.coordinates?.[0]?.lat ?? null,
    lng: page.coordinates?.[0]?.lon ?? null,
    verifiedAtUtc: new Date().toISOString(),
    sourceReliability: "wikimedia_commons_api",
    redistribution: decision.redistribution,
  };
}

async function searchWikimedia(query) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", query);
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrlimit", "8");
  url.searchParams.set("prop", "imageinfo|coordinates");
  url.searchParams.set("iiprop", "url|mime|extmetadata|size");
  url.searchParams.set("iiurlwidth", "1280");
  const res = await fetchJson(url, { providerId: "wikimedia" });
  if (!res.ok) return res;
  const pages = Object.values(res.json?.query?.pages || {});
  const photos = [];
  const rejections = [];
  for (const page of pages) {
    const photo = commonsPhoto(page);
    if (!photo) continue;
    if (photo.rejected) rejections.push(photo);
    else photos.push(photo);
  }
  return { ok: true, photos, rejections, provider: "wikimedia" };
}

async function searchOpenverse(query) {
  const url = new URL("https://api.openverse.org/v1/images/");
  url.searchParams.set("q", query);
  url.searchParams.set("license_type", "commercial,modification");
  url.searchParams.set("page_size", "8");
  const res = await fetchJson(url, { providerId: "openverse" });
  if (!res.ok) return res;
  const photos = [];
  const rejections = [];
  for (const row of res.json?.results || []) {
    const decision = licenseDecision({
      license: row.license,
      licenseUrl: row.license_url,
      source: row.source || row.provider,
    });
    if (!decision.ok) {
      rejections.push({ rejected: true, reason: decision.reason, license: row.license });
      continue;
    }
    if (!row.url) continue;
    photos.push({
      id: `openverse-${row.id}`,
      hotlinkUrl: row.url,
      thumbUrl: row.thumbnail || row.url,
      photographerName: row.creator || "Openverse contributor",
      photographerProfileUrl: row.creator_url || row.foreign_landing_url || "https://openverse.org",
      unsplashPhotoPageUrl: row.foreign_landing_url || row.detail_url || "https://openverse.org",
      downloadLocation: row.foreign_landing_url || row.url,
      license: decision.licenseId,
      licenseUrl: row.license_url || null,
      commercialUse: true,
      attributionRequired: decision.attributionRequired,
      shareAlike: decision.shareAlike === true,
      source: "openverse",
      sourceName: "Openverse",
      sourceHomeUrl: "https://openverse.org",
      width: row.width || null,
      height: row.height || null,
      description: row.title || "",
      verifiedAtUtc: new Date().toISOString(),
      sourceReliability: "openverse_api_license_verified",
      redistribution: decision.redistribution,
      openverseProvider: row.provider || row.source || null,
    });
  }
  return { ok: true, photos, rejections, provider: "openverse" };
}

function unsplashPhoto(json) {
  const urls = json.urls || {};
  const links = json.links || {};
  const user = json.user || {};
  const userLinks = user.links || {};
  const hotlink = urls.regular || urls.full || urls.small;
  if (!hotlink || !links.download_location) return null;
  return {
    id: json.id,
    hotlinkUrl: hotlink,
    thumbUrl: urls.thumb || urls.small || hotlink,
    photographerName: user.name || "Photographer",
    photographerProfileUrl: userLinks.html || "https://unsplash.com",
    unsplashPhotoPageUrl: links.html || `https://unsplash.com/photos/${json.id}`,
    downloadLocation: links.download_location,
    license: "unsplash_api",
    commercialUse: true,
    attributionRequired: true,
    source: "unsplash",
    sourceName: "Unsplash",
    sourceHomeUrl: "https://unsplash.com",
    width: json.width || null,
    height: json.height || null,
    description: json.description || json.alt_description || null,
    verifiedAtUtc: new Date().toISOString(),
    sourceReliability: "unsplash_api",
    redistribution: "unsplash_hotlink_required",
  };
}

async function searchUnsplash(query) {
  const key = resolveUnsplashAccessKey();
  if (!key) return { ok: false, reason: "unsplash_key_missing" };
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", "5");
  const res = await fetchJson(url, {
    providerId: "unsplash",
    headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
  });
  if (!res.ok) return res;
  const photos = (res.json?.results || []).map(unsplashPhoto).filter(Boolean);
  return { ok: true, photos, rejections: [], provider: "unsplash" };
}

export async function trackUnsplashDownload(photo) {
  if (!photo || photo.source !== "unsplash" || !photo.downloadLocation) return;
  const key = resolveUnsplashAccessKey();
  if (!key) return;
  try {
    await fetch(photo.downloadLocation, {
      headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
    });
  } catch {
    /* non-blocking */
  }
}

async function searchNps(query, entity) {
  const key = readProviderSecret("NPS_API_KEY");
  if (!key) return { ok: false, reason: "nps_key_missing" };
  const url = new URL("https://developer.nps.gov/api/v1/parks");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "5");
  url.searchParams.set("fields", "images");
  const res = await fetchJson(url, {
    providerId: "nps",
    headers: { "X-Api-Key": key },
  });
  if (!res.ok) return res;
  const photos = [];
  const rejections = [];
  for (const park of res.json?.data || []) {
    for (const img of park.images || []) {
      const decision = npsAssetDecision({
        copyright: img.credit || img.title || "",
        constraint: /nps|national park/i.test(img.credit || "") ? "Public domain" : img.credit,
        grantingRights: /nps|national park service/i.test(img.credit || "") ? "Full" : "Unknown",
      });
      if (!decision.ok) {
        rejections.push({ rejected: true, reason: decision.reason, credit: img.credit || null });
        continue;
      }
      if (!img.url) continue;
      photos.push({
        id: `nps-${park.parkCode || "park"}-${Buffer.from(img.url).toString("base64url").slice(0, 16)}`,
        hotlinkUrl: img.url,
        thumbUrl: img.url,
        photographerName: img.credit || "National Park Service",
        photographerProfileUrl: park.url || "https://www.nps.gov",
        unsplashPhotoPageUrl: park.url || "https://www.nps.gov",
        downloadLocation: park.url || img.url,
        license: "nps_public_domain",
        commercialUse: true,
        attributionRequired: true,
        source: "nps",
        sourceName: "National Park Service",
        sourceHomeUrl: "https://www.nps.gov",
        description: `${img.title || ""} ${img.altText || ""} ${img.caption || ""} ${park.fullName || ""}`.trim(),
        lat: park.latitude != null ? Number(park.latitude) : entity?.lat || null,
        lng: park.longitude != null ? Number(park.longitude) : entity?.lng || null,
        verifiedAtUtc: new Date().toISOString(),
        sourceReliability: "nps_api",
        redistribution: "us_government_work_with_nps_credit",
        governmentWorkNotice: "No protection is claimed in original U.S. Government works.",
      });
    }
  }
  return { ok: true, photos, rejections, provider: "nps" };
}

async function searchSmithsonian(query) {
  const key = smithsonianKey();
  if (!key) return { ok: false, reason: "smithsonian_key_missing" };
  const url = new URL("https://api.si.edu/openaccess/api/v1.0/search");
  url.searchParams.set("q", `${query} AND online_media_type:Images`);
  url.searchParams.set("rows", "6");
  url.searchParams.set("api_key", key);
  const res = await fetchJson(url, { providerId: "smithsonian" });
  if (!res.ok) return res;
  const photos = [];
  const rejections = [];
  for (const row of res.json?.response?.rows || []) {
    const media = row?.content?.descriptiveNonRepeating?.online_media?.media || [];
    for (const m of media) {
      const access = m?.usage?.access;
      if (String(access).toUpperCase() !== "CC0") {
        rejections.push({ rejected: true, reason: "smithsonian_not_cc0", access: access || null });
        continue;
      }
      const content = m.content || m.thumbnail;
      if (!content) continue;
      photos.push({
        id: `si-${m.idsId || row.id}`,
        hotlinkUrl: content,
        thumbUrl: m.thumbnail || content,
        photographerName: "Smithsonian Institution",
        photographerProfileUrl: row?.content?.descriptiveNonRepeating?.record_link || "https://www.si.edu",
        unsplashPhotoPageUrl: row?.content?.descriptiveNonRepeating?.record_link || "https://www.si.edu",
        downloadLocation: row?.content?.descriptiveNonRepeating?.record_link || content,
        license: "cc0",
        commercialUse: true,
        attributionRequired: false,
        source: "smithsonian",
        sourceName: "Smithsonian Open Access",
        sourceHomeUrl: "https://www.si.edu/openaccess",
        description: row.title || "",
        verifiedAtUtc: new Date().toISOString(),
        sourceReliability: "smithsonian_open_access_cc0",
        redistribution: "cc0",
      });
    }
  }
  return { ok: true, photos, rejections, provider: "smithsonian" };
}

async function searchPexels(query) {
  const key = readProviderSecret("PEXELS_API_KEY");
  if (!key) return { ok: false, reason: "pexels_key_missing" };
  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", "5");
  const res = await fetchJson(url, {
    providerId: "pexels",
    headers: { Authorization: key },
  });
  if (!res.ok) return res;
  const photos = (res.json?.photos || []).map((p) => ({
    id: `pexels-${p.id}`,
    hotlinkUrl: p.src?.large || p.src?.original,
    thumbUrl: p.src?.medium || p.src?.small,
    photographerName: p.photographer || "Pexels photographer",
    photographerProfileUrl: p.photographer_url || "https://www.pexels.com",
    unsplashPhotoPageUrl: p.url || "https://www.pexels.com",
    downloadLocation: p.url || p.src?.original,
    license: "pexels_api",
    commercialUse: true,
    attributionRequired: true,
    source: "pexels",
    sourceName: "Pexels",
    sourceHomeUrl: "https://www.pexels.com",
    width: p.width || null,
    height: p.height || null,
    description: p.alt || "",
    verifiedAtUtc: new Date().toISOString(),
    sourceReliability: "pexels_api",
    redistribution: "pexels_api_hotlink_with_attribution",
  })).filter((p) => p.hotlinkUrl);
  return { ok: true, photos, rejections: [], provider: "pexels" };
}

export async function searchPhotographyProvider(providerId, query, entity = {}) {
  if (providerId === "wikimedia") return searchWikimedia(query);
  if (providerId === "openverse") return searchOpenverse(query);
  if (providerId === "unsplash") return searchUnsplash(query);
  if (providerId === "nps") return searchNps(query, entity);
  if (providerId === "smithsonian") return searchSmithsonian(query);
  if (providerId === "pexels") return searchPexels(query);
  return { ok: false, reason: "unknown_provider" };
}

export function unsplashConfigured() {
  return Boolean(resolveUnsplashAccessKey());
}
