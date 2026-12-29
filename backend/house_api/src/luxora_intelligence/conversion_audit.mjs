/**
 * Live conversion audit: discovery → verification → publication.
 * Counts unique independent discoveries from the knowledge store.
 */
import fs from "node:fs";
import path from "node:path";
import {
  listExperiences,
  classifyDiscoveryOrigin,
  intelligenceRoot,
} from "./knowledge_store.mjs";
import { researchEligibleCityIds } from "./destination_registry.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";

function normTitle(value) {
  return String(value || "")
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
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function classifyAwaiting(exp) {
  if (isChromeCandidate(exp.name) || !looksLikePlaceName(exp.name)) {
    return "irrelevant_or_chrome";
  }
  const src = exp.practical?.website || exp.discoverySourceUrl;
  if (!src) return "no_independent_source_url";
  if (/openstreetmap\.org|wikidata\.org|overturemaps|geoapify/i.test(String(src))) {
    return "open_data_lead_awaiting_independent_corroboration";
  }
  return "processing_backlog";
}

/** Network-wide backlog gate for verification-first scheduling (does not weaken standards). */
export function globalVerificationBacklogMode() {
  const audit = auditConversionFunnel();
  const t = audit.totals;
  const pipelineBacklog =
    (t.processingBacklog || 0) +
    (t.awaitingOpenDataLead || 0) +
    (t.awaitingNoSource || 0);
  const awaitingTotal = t.awaiting || 0;
  return {
    active: pipelineBacklog >= 500 || awaitingTotal >= 1200,
    severe: pipelineBacklog >= 1200 || awaitingTotal >= 2500,
    pipelineBacklog,
    awaitingTotal,
    verified: t.verified,
    published: t.published,
    processingBacklog: t.processingBacklog,
    atUtc: new Date().toISOString(),
  };
}

export function auditConversionFunnel() {
  const overlay = (() => {
    try {
      return JSON.parse(
        fs.readFileSync(
          path.join(intelligenceRoot(), "overlays", "places_overlay_latest.json"),
          "utf8",
        ),
      );
    } catch {
      return { places: [] };
    }
  })();
  const overlayKeys = new Set(
    (overlay.places || [])
      .filter((p) => String(p.external_id || "").startsWith("intel-"))
      .map((p) => {
        const cityId = p.luxora_intelligence?.cityId || p.city_pack_id || "";
        return `${cityId}|${normTitle(p.title)}`;
      }),
  );

  const totals = {
    records: 0,
    independentlyDiscoveredRaw: 0,
    independentlyDiscoveredUnique: 0,
    duplicates: 0,
    originallySeeded: 0,
    rejected: 0,
    rejectedChrome: 0,
    rejectedOffDestination: 0,
    rejectedOther: 0,
    awaiting: 0,
    awaitingIrrelevant: 0,
    awaitingNoSource: 0,
    awaitingOpenDataLead: 0,
    processingBacklog: 0,
    verified: 0,
    verifiedMissingCoordinates: 0,
    published: 0,
    dining: 0,
    lodging: 0,
    attractionOrRecreation: 0,
    unclassifiedDiscoveryCandidate: 0,
  };
  const byCity = {};

  for (const cityId of researchEligibleCityIds()) {
    const seen = new Set();
    const city = {
      uniqueIndep: 0,
      duplicates: 0,
      rejected: 0,
      awaiting: 0,
      processingBacklog: 0,
      verified: 0,
      published: 0,
    };
    for (const exp of listExperiences(cityId)) {
      totals.records += 1;
      const origin = classifyDiscoveryOrigin(exp);
      if (origin === "originally_seeded") totals.originallySeeded += 1;
      if (origin !== "independently_discovered") continue;
      totals.independentlyDiscoveredRaw += 1;
      const key = `${cityId}|${normTitle(exp.name)}`;
      if (seen.has(key)) {
        totals.duplicates += 1;
        city.duplicates += 1;
        continue;
      }
      seen.add(key);
      totals.independentlyDiscoveredUnique += 1;
      city.uniqueIndep += 1;
      const blob = `${exp.category || ""} ${exp.name || ""}`.toLowerCase();
      if (exp.category === "discovery_candidate") totals.unclassifiedDiscoveryCandidate += 1;
      if (/restaurant|dining|cafe|bakery|food/.test(blob)) totals.dining += 1;
      else if (/hotel|lodging|inn|resort|accommodation/.test(blob)) totals.lodging += 1;
      else if (/attraction|historic|museum|park|recreation|trail/.test(blob)) {
        totals.attractionOrRecreation += 1;
      }

      if (exp.rejected || exp.status === "rejected") {
        totals.rejected += 1;
        city.rejected += 1;
        const reason = String(exp.rejectReason || "");
        if (/chrome|non_place|generic_non_place/.test(reason)) totals.rejectedChrome += 1;
        else if (/off_destination/.test(reason)) totals.rejectedOffDestination += 1;
        else totals.rejectedOther += 1;
        continue;
      }
      if (
        (exp.itineraryReady === true || exp.operationalFactsVerified === true) &&
        isChromeCandidate(exp.name)
      ) {
        totals.rejected += 1;
        city.rejected += 1;
        totals.rejectedChrome += 1;
        continue;
      }
      const verified = exp.itineraryReady === true || exp.operationalFactsVerified === true;
      if (verified) {
        totals.verified += 1;
        city.verified += 1;
        const lat = Number(exp.geo?.lat);
        const lng = Number(exp.geo?.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          totals.verifiedMissingCoordinates += 1;
        }
        if (overlayKeys.has(key)) {
          totals.published += 1;
          city.published += 1;
        }
        continue;
      }
      totals.awaiting += 1;
      city.awaiting += 1;
      const lane = classifyAwaiting(exp);
      if (lane === "irrelevant_or_chrome") totals.awaitingIrrelevant += 1;
      else if (lane === "no_independent_source_url") totals.awaitingNoSource += 1;
      else if (lane === "open_data_lead_awaiting_independent_corroboration") {
        totals.awaitingOpenDataLead += 1;
      } else {
        totals.processingBacklog += 1;
        city.processingBacklog += 1;
      }
    }
    byCity[cityId] = city;
  }

  const fetchLedger = readJsonl(path.join(intelligenceRoot(), "fetch_ledger.jsonl"));
  const failReasons = {};
  let fetchOk = 0;
  let fetchFail = 0;
  for (const row of fetchLedger) {
    if (row.ok) fetchOk += 1;
    else {
      fetchFail += 1;
      const reason = String(row.reason || row.status || "unknown");
      failReasons[reason] = (failReasons[reason] || 0) + 1;
    }
  }

  const cycles = readJsonl(path.join(intelligenceRoot(), "cycles.jsonl"));
  const firstAt = cycles[0]?.atUtc || null;
  const lastAt = cycles[cycles.length - 1]?.atUtc || null;
  const hours =
    firstAt && lastAt
      ? Math.max(0.1, (Date.parse(lastAt) - Date.parse(firstAt)) / 3600000)
      : null;

  return {
    schema: "luxora_conversion_audit_v1",
    atUtc: new Date().toISOString(),
    totals,
    byCity,
    inaccessibleSources: {
      fetchAttempts: fetchLedger.length,
      fetchOk,
      fetchFail,
      topFailReasons: Object.entries(failReasons)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12)
        .map(([reason, n]) => ({ reason, n })),
    },
    effectiveness: {
      cycles: cycles.length,
      windowHours: hours,
      verifiedUsableKnowledgePerHour:
        hours != null ? Math.round((totals.verified / hours) * 100) / 100 : null,
      discoveryToVerifiedPct: totals.independentlyDiscoveredUnique
        ? Math.round((1000 * totals.verified) / totals.independentlyDiscoveredUnique) / 10
        : 0,
      verifiedToPublishedPct: totals.verified
        ? Math.round((1000 * totals.published) / totals.verified) / 10
        : 0,
      note: "Effectiveness is verified usable knowledge, publication conversion, factual accuracy, and customer utility — not cycle or discovery volume.",
    },
    primaryBottleneck:
      "Corroboration throughput and verification efficiency. Most awaiting records have never been corroboration-attempted; cycles were discovery-bound; inaccessible sources were not replaced with alternative authorized sources.",
  };
}
