#!/usr/bin/env node
/**
 * Acceptance enrollment — Frankenmuth, Wisconsin Dells, Charleston.
 *
 * - researchEnabled: true
 * - publicationStatus: research_only (NOT production)
 * - Frankenmuth accessTier: free (after enroll, then preview-publish optional)
 *
 * Usage (house must be reachable on loopback):
 *   node tool/enroll_acceptance_destinations.mjs
 *   node tool/enroll_acceptance_destinations.mjs --preview-publish
 *   node tool/enroll_acceptance_destinations.mjs --base http://127.0.0.1:8091
 *
 * Never publishes to production.
 */
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    base: { type: "string", default: "http://127.0.0.1:8091" },
    "preview-publish": { type: "boolean", default: false },
    token: { type: "string", default: "" },
  },
});

const BASE = String(values.base).replace(/\/+$/, "");
const PREVIEW = values["preview-publish"] === true;
const TOKEN = String(values.token || process.env.LUXORA_HOUSE_API_TOKEN || "").trim();

const DESTINATIONS = [
  {
    destinationId: "frankenmuth",
    city: "Frankenmuth",
    region: "Michigan",
    country: "United States",
    geo: { hubLat: 43.3317, hubLng: -83.738, radiusMiles: 25 },
    timezone: "America/Detroit",
    currency: "USD",
    accessTier: "free",
    researchEnabled: true,
    publicationStatus: "research_only",
    descriptions: {
      en: "Bavarian-themed Michigan destination — acceptance test only.",
    },
  },
  {
    destinationId: "wisconsin-dells",
    city: "Wisconsin Dells",
    region: "Wisconsin",
    country: "United States",
    geo: { hubLat: 43.6275, hubLng: -89.771, radiusMiles: 30 },
    timezone: "America/Chicago",
    currency: "USD",
    accessTier: "free",
    researchEnabled: true,
    publicationStatus: "research_only",
    descriptions: {
      en: "Waterpark capital of the world — acceptance test only.",
    },
  },
  {
    destinationId: "charleston",
    city: "Charleston",
    region: "South Carolina",
    country: "United States",
    geo: { hubLat: 32.7765, hubLng: -79.9311, radiusMiles: 30 },
    timezone: "America/New_York",
    currency: "USD",
    accessTier: "free",
    researchEnabled: true,
    publicationStatus: "research_only",
    descriptions: {
      en: "Historic Lowcountry destination — acceptance test only.",
    },
  },
];

function headers() {
  const h = { "Content-Type": "application/json", Accept: "application/json" };
  if (TOKEN) {
    h.Authorization = `Bearer ${TOKEN}`;
    h.apikey = TOKEN;
  }
  return h;
}

async function enroll(body) {
  const res = await fetch(`${BASE}/v1/destinations/admin/enroll`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

async function patch(id, body) {
  const res = await fetch(`${BASE}/v1/destinations/admin/${id}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

async function publishPreview(id) {
  const res = await fetch(`${BASE}/v1/destinations/admin/${id}/publish`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ channel: "preview" }),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

async function main() {
  console.log(`Acceptance enroll → ${BASE}`);
  console.log(`preview-publish=${PREVIEW} (production publish NEVER used)`);
  for (const d of DESTINATIONS) {
    const result = await enroll(d);
    if (result.status === 201) {
      console.log(`enrolled ${d.destinationId}`);
    } else if (result.status === 409 || result.json?.error === "destination_exists") {
      console.log(`exists ${d.destinationId} — patching research/tier`);
      await patch(d.destinationId, {
        researchEnabled: true,
        accessTier: d.accessTier,
        descriptions: d.descriptions,
        geo: d.geo,
        timezone: d.timezone,
        currency: d.currency,
      });
    } else {
      console.error(`FAIL ${d.destinationId}`, result.status, result.json);
      process.exitCode = 1;
      continue;
    }
    if (PREVIEW) {
      const pub = await publishPreview(d.destinationId);
      console.log(
        `preview-publish ${d.destinationId} → ${pub.status}`,
        pub.json?.destination?.publicationStatus || pub.json?.error,
      );
    }
  }
  const man = await fetch(`${BASE}/v1/destinations/manifest?channel=preview`);
  const prod = await fetch(`${BASE}/v1/destinations/manifest?channel=production`);
  const manJ = await man.json();
  const prodJ = await prod.json();
  const previewIds = (manJ.destinations || []).map((x) => x.destinationId);
  const prodIds = (prodJ.destinations || []).map((x) => x.destinationId);
  console.log("preview manifest includes acceptance:", {
    frankenmuth: previewIds.includes("frankenmuth"),
    "wisconsin-dells": previewIds.includes("wisconsin-dells"),
    charleston: previewIds.includes("charleston"),
  });
  console.log("production must NOT include acceptance:", {
    frankenmuth: prodIds.includes("frankenmuth"),
    "wisconsin-dells": prodIds.includes("wisconsin-dells"),
    charleston: prodIds.includes("charleston"),
  });
  if (
    prodIds.includes("frankenmuth") ||
    prodIds.includes("wisconsin-dells") ||
    prodIds.includes("charleston")
  ) {
    console.error("ABORT: acceptance city leaked into production manifest");
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
