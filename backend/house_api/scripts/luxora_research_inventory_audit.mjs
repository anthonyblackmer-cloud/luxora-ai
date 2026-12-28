#!/usr/bin/env node
/** Read-only Luxora knowledge inventory — storage, venues, concierge reachability. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..", "..");
const root = path.join(repo, ".local-luxora-server");
const intel = path.join(root, "intelligence");

function dirBytes(dir) {
  if (!fs.existsSync(dir)) return { bytes: 0, files: 0 };
  let bytes = 0;
  let files = 0;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) stack.push(p);
      else {
        files += 1;
        try {
          bytes += fs.statSync(p).size;
        } catch {
          /* skip */
        }
      }
    }
  }
  return { bytes, files };
}

function norm(n) {
  return String(n || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function readJsonl(fp) {
  if (!fs.existsSync(fp)) return [];
  return fs
    .readFileSync(fp, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

const destRoot = path.join(intel, "destinations");
const cities = fs.existsSync(destRoot)
  ? fs.readdirSync(destRoot).filter((c) => {
      try {
        return fs.statSync(path.join(destRoot, c)).isDirectory();
      } catch {
        return false;
      }
    })
  : [];

const byCity = {};
const totals = {
  experienceFiles: 0,
  uniqueVenueNames: 0,
  itineraryReady: 0,
  awaitingCorroboration: 0,
  rejected: 0,
  missingCoords: 0,
  openIntelLeads: 0,
};
const globalNames = new Map();

for (const city of cities) {
  const expDir = path.join(destRoot, city, "experiences");
  if (!fs.existsSync(expDir)) continue;
  const files = fs.readdirSync(expDir).filter((f) => f.endsWith(".json"));
  const names = new Set();
  let itin = 0;
  let awaiting = 0;
  let rejected = 0;
  let noCoords = 0;
  let openIntel = 0;
  for (const f of files) {
    let e;
    try {
      e = JSON.parse(fs.readFileSync(path.join(expDir, f), "utf8"));
    } catch {
      continue;
    }
    const nk = norm(e.name);
    if (nk) {
      names.add(nk);
      if (!globalNames.has(nk)) globalNames.set(nk, new Set());
      globalNames.get(nk).add(city);
    }
    if (e.itineraryReady || e.operationalFactsVerified) itin += 1;
    if (e.rejected) rejected += 1;
    if (!e.rejected && !e.itineraryReady && !e.operationalFactsVerified) {
      awaiting += 1;
    }
    if (e.discoveryOrigin === "open_intelligence") openIntel += 1;
    const lat = Number(e.geo?.lat ?? e.profile?.geo?.lat);
    const lng = Number(e.geo?.lng ?? e.profile?.geo?.lng);
    if (!(Number.isFinite(lat) && Number.isFinite(lng))) noCoords += 1;
  }
  if (files.length === 0 && city.startsWith("test")) continue;
  byCity[city] = {
    experienceFiles: files.length,
    uniqueNames: names.size,
    itineraryReady: itin,
    awaitingCorroboration: awaiting,
    rejected,
    missingCoords: noCoords,
    openIntelLeads: openIntel,
  };
  totals.experienceFiles += files.length;
  totals.itineraryReady += itin;
  totals.awaitingCorroboration += awaiting;
  totals.rejected += rejected;
  totals.missingCoords += noCoords;
  totals.openIntelLeads += openIntel;
}
totals.uniqueVenueNames = globalNames.size;

let overlayPlaces = 0;
let overlayIntel = 0;
try {
  const ovPath = path.join(intel, "overlays", "places_overlay_latest.json");
  if (fs.existsSync(ovPath)) {
    const ov = JSON.parse(fs.readFileSync(ovPath, "utf8"));
    const places = ov.places || [];
    overlayPlaces = places.length;
    overlayIntel = places.filter((p) => String(p.id || "").startsWith("intel-")).length;
  }
} catch {
  /* optional */
}

const concierge = readJsonl(path.join(intel, "concierge_reach", "events.jsonl"));
const seven = Date.now() - 7 * 24 * 60 * 60 * 1000;
const concierge7d = concierge.filter((e) => Date.parse(e.atUtc || "") >= seven);

const storage = {
  localLuxoraServer: dirBytes(root),
  intelligence: dirBytes(intel),
  sourceCache: dirBytes(path.join(intel, "source_cache")),
  photography: dirBytes(path.join(intel, "photography")),
  experiencesTree: dirBytes(destRoot),
};

const report = {
  at: new Date().toISOString(),
  storageGb: Object.fromEntries(
    Object.entries(storage).map(([k, v]) => [k, Number((v.bytes / 1e9).toFixed(3))]),
  ),
  storageFiles: Object.fromEntries(
    Object.entries(storage).map(([k, v]) => [k, v.files]),
  ),
  knowledgeTotals: totals,
  cities: byCity,
  customerReach: {
    placesOverlayN: overlayPlaces,
    overlayOutsideCatalogIntelN: overlayIntel,
    conciergeReachEvents7d: concierge7d.length,
    conciergeReachEventsLifetime: concierge.length,
    recentReachKinds: concierge7d.reduce((acc, e) => {
      const k = e.kind || "other";
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {}),
  },
  interpretation:
    "itineraryReady = concierge hint-eligible; overlay intel-* needs verified coords outside catalog; high awaiting:ready ratio = finish corroboration before new leads.",
};

const out = path.join(repo, "docs/engineering-memory/luxora-research-inventory-latest.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));