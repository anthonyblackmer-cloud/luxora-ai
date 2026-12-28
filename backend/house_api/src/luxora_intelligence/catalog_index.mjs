/**
 * Index of existing Luxora curated / OSM catalog titles.
 * Used to prove discoveries are outside the static catalog and to resolve
 * stable identities / coordinates for the knowledge bridge.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

let _cache = null;

function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Load catalog titles + optional geo/id anchors from curated Dart + OSM.
 * Major attractions / gems included so Intelligence does not treat
 * already-shipped places as "outside catalog" discoveries.
 */
export function loadCatalogTitles() {
  if (_cache) return _cache;
  const titles = new Set();
  /** @type {Map<string, {id?: string, title: string, lat?: number, lng?: number, unsplash?: string, location?: string, category?: string}>} */
  const byNorm = new Map();

  function remember(title, extra = {}) {
    if (!title) return;
    titles.add(title);
    const n = normalize(title);
    if (!n) return;
    const prev = byNorm.get(n) || { title };
    byNorm.set(n, { ...prev, title, ...extra });
  }

  for (const rel of [
    "lib/data/curated_places_attractions.dart",
    "lib/data/curated_places_dining.dart",
    "lib/data/curated_places_major_attractions.dart",
    "lib/data/curated_places_catalog.dart",
    "lib/data/curated_places_lodging.dart",
    "lib/data/curated_places_wellness.dart",
    "lib/data/hotels_catalog.dart",
    "lib/data/feed_items.dart",
    "lib/data/gem_discoveries.dart",
    "lib/data/miami/miami_curated_places.dart",
    "lib/data/miami/miami_hotels_catalog.dart",
    "lib/data/naples/naples_curated_places.dart",
    "lib/data/naples/naples_hotels_catalog.dart",
    "lib/data/destin_30a/destin_30a_curated_places.dart",
    "lib/data/destin_30a/destin_30a_hotels_catalog.dart",
    "lib/data/florida_keys/florida_keys_curated_places.dart",
    "lib/data/florida_keys/florida_keys_hotels_catalog.dart",
    "lib/data/tampa_bay/tampa_bay_curated_places.dart",
    "lib/data/tampa_bay/tampa_bay_hotels_catalog.dart",
    "lib/data/st_augustine/st_augustine_curated_places.dart",
    "lib/data/st_augustine/st_augustine_hotels_catalog.dart",
    "lib/data/nyc/nyc_curated_places.dart",
    "lib/data/nyc/nyc_hotels_catalog.dart",
    "lib/data/vegas/vegas_curated_places.dart",
    "lib/data/vegas/vegas_hotels_catalog.dart",
  ]) {
    const fp = path.join(REPO, rel);
    if (!fs.existsSync(fp)) continue;
    const t = fs.readFileSync(fp, "utf8");
    const blocks = t.split(/LuxPlace\(/).slice(1);
    for (const b of blocks) {
      const id = b.match(/id:\s*'([^']+)'/)?.[1];
      const title = b.match(/title:\s*'([^']+)'/)?.[1];
      const lat = Number(b.match(/latitude:\s*(-?\d+(?:\.\d+)?)/)?.[1]);
      const lng = Number(b.match(/longitude:\s*(-?\d+(?:\.\d+)?)/)?.[1]);
      const unsplash = b.match(/unsplashPhotoId:\s*'([^']+)'/)?.[1];
      const location = b.match(/location:\s*'([^']+)'/)?.[1];
      const category = b.match(/category:\s*LuxPlaceCategory\.(\w+)/)?.[1];
      if (title) {
        remember(title, {
          id,
          lat: Number.isFinite(lat) ? lat : undefined,
          lng: Number.isFinite(lng) ? lng : undefined,
          unsplash,
          location,
          category,
          source: "curated",
        });
      }
    }
    for (const m of t.matchAll(/title:\s*'([^']+)'/g)) remember(m[1]);
    for (const b of t.split(/LuxHotel\(/).slice(1)) {
      const id = b.match(/id:\s*'([^']+)'/)?.[1];
      const title = b.match(/name:\s*'([^']+)'/)?.[1];
      if (title) {
        const cityHint = rel.includes("/miami/")
          ? "Miami, FL"
          : rel.includes("/naples/")
            ? "Naples, FL"
            : rel.includes("destin")
              ? "Destin, FL"
              : rel.includes("florida_keys")
                ? "Florida Keys, FL"
                : rel.includes("tampa")
                  ? "Tampa, FL"
                  : rel.includes("st_augustine")
                    ? "St. Augustine, FL"
                    : rel.includes("/nyc/")
                      ? "New York, NY"
                      : rel.includes("/vegas/")
                        ? "Las Vegas, NV"
                        : "Orlando, FL";
        remember(title, { id, category: "hotel", source: "curated", location: cityHint });
      }
    }
  }
  const osmPath = path.join(REPO, "assets/places/osm_places.json");
  if (fs.existsSync(osmPath)) {
    const osm = JSON.parse(fs.readFileSync(osmPath, "utf8"));
    for (const p of osm) {
      if (!p?.title) continue;
      const existing = byNorm.get(normalize(p.title));
      if (existing?.source === "curated") {
        remember(p.title, {
          lat: existing.lat ?? p.latitude,
          lng: existing.lng ?? p.longitude,
          location: existing.location || p.location || null,
          website: existing.website || p.website || null,
          source: "curated",
        });
        continue;
      }
      remember(p.title, {
        id: p.id || p.external_id,
        lat: p.latitude,
        lng: p.longitude,
        location: p.location,
        category: p.category,
        unsplash: p.unsplash_photo_id || p.unsplashPhotoId || existing?.unsplash,
        source: "osm",
        website: p.website || null,
        isActive: p.is_active !== false,
      });
    }
  }
  _cache = {
    titles: [...titles],
    normalized: new Set([...titles].map(normalize)),
    byNorm,
    size: titles.size,
    loadedAtUtc: new Date().toISOString(),
  };
  return _cache;
}

/** Resolve catalog anchor by name (for dedupe + coordinate inheritance). */
export function resolveCatalogPlace(name) {
  const cat = loadCatalogTitles();
  const n = normalize(name);
  if (cat.byNorm.has(n)) return cat.byNorm.get(n);
  const tokens = n.split(/\s+/).filter((t) => t.length > 2);
  if (tokens.length < 2) return null;
  for (const [key, row] of cat.byNorm.entries()) {
    if (tokens.every((tok) => key.includes(tok))) return row;
  }
  return null;
}

export function isInCuratedCatalog(name) {
  const n = normalize(name);
  if (!n) return false;
  const curated = loadCatalogTitles();
  // Curated Dart titles are remembered first; OSM titles are tagged source=osm.
  const row = curated.byNorm.get(n);
  if (row && row.source === "curated") return true;
  return false;
}

export function isInExistingCatalog(name) {
  const cat = loadCatalogTitles();
  const n = normalize(name);
  if (!n) return false;
  if (cat.normalized.has(n)) return true;
  // Fuzzy: all significant tokens of candidate appear in a catalog title
  const tokens = n.split(/\s+/).filter((t) => t.length > 2);
  if (tokens.length < 2) return cat.normalized.has(n);
  for (const title of cat.normalized) {
    if (tokens.every((tok) => title.includes(tok))) return true;
  }
  return false;
}
