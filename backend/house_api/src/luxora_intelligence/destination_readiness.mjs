/**
 * Live, evidence-based destination readiness.
 * Publication is never decided by an arbitrary percentage.
 * Savings availability is reported, not required.
 */
import fs from "node:fs";
import path from "node:path";
import { listExperiences, intelligenceRoot } from "./knowledge_store.mjs";
import {
  getDestination,
  listDestinations,
  syncReadinessFromKnowledge,
} from "./destination_registry_store.mjs";
import { classifyCandidateStatus, isChromeCandidate } from "./candidate_quality.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import { coordinatesBelongToDestination } from "./destination_identity.mjs";
import { loadPlacesOverlay } from "./knowledge_bridge.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";
import { classifyExperienceRecord } from "./experience_category.mjs";
import {
  isGenericBrandHubUrl,
  isGenericChainVenueName,
} from "./verification_policy.mjs";

export const READINESS_STATES = Object.freeze([
  "enrolled",
  "initial_research_underway",
  "foundational_inventory_established",
  "customer_experience_testing",
  "ready_for_founder_review",
  "published",
  "continuous_improvement",
]);

export const PROPOSED_FOUNDATIONAL_TARGETS = Object.freeze({
  restaurants: 20,
  accommodations: 10,
  attractions: 10,
  localExperiences: 5,
  sampleItineraries: 3,
  coordinatesRequired: true,
  heroPhotographyRequired: true,
  customerDescriptionsRequired: true,
  conciergeAcceptanceRequired: true,
  itineraryAcceptanceRequired: true,
  savingsRequiredForPublication: false,
});

const ATTRACTION_RE =
  /attraction|historic|museum|park|trail|recreation|waterpark|landmark|fort|garden|zoo|aquarium|chapel|bridge/i;
const EXPERIENCE_RE =
  /tour|experience|cruise|kayak|boat|show|theater|theatre|entertainment|family|spa|tasting/i;

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function experienceCategoryBucket(exp) {
  const classified = classifyExperienceRecord(exp.cityId, exp);
  if (classified === "restaurant") return "restaurant";
  if (classified === "lodging" || classified === "hotel") return "accommodation";
  const blob = `${classified || ""} ${exp.category || ""} ${exp.name || ""}`;
  if (ATTRACTION_RE.test(blob) || /attraction|recreation|historic|museum/.test(String(classified || exp.category || ""))) {
    return "attraction";
  }
  if (EXPERIENCE_RE.test(blob)) return "local_experience";
  return "other";
}

function isVerifiedExperience(exp, cityId) {
  if (!exp || exp.rejected) return false;
  if (isChromeCandidate(exp.name) || isClosedOrStaleDiningName(exp.name)) return false;
  if (isGenericChainVenueName(exp.name)) return false;
  if (isGenericBrandHubUrl(exp.practical?.website || exp.discoverySourceUrl, exp.name)) {
    return false;
  }
  if (isExcludedFromCustomerRecommendations(exp.name, cityId, exp)) return false;
  return (
    exp.itineraryReady === true ||
    exp.operationalFactsVerified === true ||
    classifyCandidateStatus(exp) === "verified" ||
    classifyCandidateStatus(exp) === "itinerary_ready"
  );
}

function hasValidCoords(exp, dest) {
  const lat = Number(exp.geo?.lat ?? exp.latitude ?? exp.lat);
  const lng = Number(exp.geo?.lng ?? exp.longitude ?? exp.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (!dest) return true;
  return coordinatesBelongToDestination(lat, lng, dest, { slackMiles: 8 });
}

export function foundationalTargetsForDestination(dest = {}) {
  const radius = Number(dest?.geo?.radiusMiles) || 40;
  const city = String(dest.city || dest.destinationId || "").toLowerCase();
  const character = `${city} ${dest.region || ""} ${dest.descriptions?.en || ""}`.toLowerCase();
  const targets = { ...PROPOSED_FOUNDATIONAL_TARGETS };
  const adjustments = [];

  if (/frankenmuth/.test(city) || radius <= 25) {
    targets.restaurants = 12;
    targets.accommodations = 6;
    targets.attractions = 8;
    targets.localExperiences = 4;
    adjustments.push(
      "Compact destination: restaurant and lodging targets reduced so quality is not padded with irrelevant venues.",
    );
  } else if (/wisconsin dells/.test(city)) {
    targets.restaurants = 16;
    targets.accommodations = 10;
    targets.attractions = 10;
    targets.localExperiences = 5;
    adjustments.push(
      "Resort-corridor destination: lodging stays at the proposed target; dining is slightly reduced versus a large metro.",
    );
  } else if (/charleston/.test(city) || /historic/.test(character)) {
    adjustments.push(
      "Historic city: proposed metro-scale targets retained; signature historic attractions count toward the attraction target.",
    );
  }

  return { targets, adjustments, proposed: PROPOSED_FOUNDATIONAL_TARGETS };
}

function photographyHero(cityId) {
  const registry = readJson(
    path.join(intelligenceRoot(), "photography", "registry.json"),
    { assignments: {} },
  );
  const row = registry.assignments?.[`destination:${cityId}`] || null;
  return {
    assigned: Boolean(row?.unsplashId),
    unsplashId: row?.unsplashId || null,
    status: row?.status || "missing",
    authentic:
      Boolean(row?.unsplashId) &&
      row.unsplashId !== "7zLvXcOcu74" &&
      ["improved", "verified_published", "catalog_bundled", "founder_forced", "restored"].includes(
        row?.status,
      ),
  };
}

function loadCxEvidence(cityId) {
  const fp = path.join(intelligenceRoot(), "onboarding", `${cityId}_cx.json`);
  return readJson(fp, null);
}

function descriptionLooksCustomerFacing(dest) {
  const text = String(dest?.descriptions?.en || "").trim();
  if (!text) return false;
  if (/acceptance test/i.test(text)) return false;
  return text.length >= 40;
}

export function inventorySnapshot(cityId) {
  const dest = getDestination(cityId);
  const overlay = loadPlacesOverlay() || { places: [] };
  const overlayRows = (overlay.places || []).filter(
    (p) => (p.city_pack_id || p.luxora_intelligence?.cityId) === cityId,
  );
  const verified = {
    restaurants: [],
    accommodations: [],
    attractions: [],
    localExperiences: [],
    other: [],
  };
  let verifiedMissingCoords = 0;
  for (const exp of listExperiences(cityId)) {
    if (!isVerifiedExperience(exp, cityId)) continue;
    const bucket = experienceCategoryBucket({ ...exp, cityId: exp.cityId || cityId });
    const row = {
      id: exp.id,
      name: exp.name,
      category: exp.category || null,
      hasCoords: hasValidCoords(exp, dest),
    };
    if (!row.hasCoords) verifiedMissingCoords += 1;
    if (bucket === "restaurant") verified.restaurants.push(row);
    else if (bucket === "accommodation") verified.accommodations.push(row);
    else if (bucket === "attraction") verified.attractions.push(row);
    else if (bucket === "local_experience") verified.localExperiences.push(row);
    else verified.other.push(row);
  }
  return {
    dest,
    overlayRows,
    verified,
    verifiedMissingCoords,
    overlayPlaceCount: overlayRows.length,
    overlayMissingCoords: overlayRows.filter(
      (p) => !Number.isFinite(Number(p.latitude)) || !Number.isFinite(Number(p.longitude)),
    ).length,
    overlayOrlandoFallback: overlayRows.filter((p) => p.unsplash_photo_id === "7zLvXcOcu74")
      .length,
  };
}

export function assessDestinationReadiness(cityId) {
  const dest = getDestination(cityId);
  if (!dest) {
    return { ok: false, reason: "unknown_destination", cityId };
  }
  const { targets, adjustments, proposed } = foundationalTargetsForDestination(dest);
  const snap = inventorySnapshot(cityId);
  const hero = photographyHero(cityId);
  const cx = loadCxEvidence(cityId);
  const counts = {
    restaurants: snap.verified.restaurants.length,
    accommodations: snap.verified.accommodations.length,
    attractions: snap.verified.attractions.length,
    localExperiences: snap.verified.localExperiences.length,
    overlayPlaces: snap.overlayPlaceCount,
    verifiedMissingCoords: snap.verifiedMissingCoords,
  };
  const gaps = [];
  if (counts.restaurants < targets.restaurants) {
    gaps.push(`verified_restaurants ${counts.restaurants}/${targets.restaurants}`);
  }
  if (counts.accommodations < targets.accommodations) {
    gaps.push(`verified_accommodations ${counts.accommodations}/${targets.accommodations}`);
  }
  if (counts.attractions < targets.attractions) {
    gaps.push(`verified_attractions ${counts.attractions}/${targets.attractions}`);
  }
  if (counts.localExperiences < targets.localExperiences) {
    gaps.push(
      `verified_local_experiences ${counts.localExperiences}/${targets.localExperiences}`,
    );
  }
  if (counts.verifiedMissingCoords > 0) {
    gaps.push(`verified_places_missing_coordinates ${counts.verifiedMissingCoords}`);
  }
  if (snap.overlayMissingCoords > 0) {
    gaps.push(`overlay_places_missing_coordinates ${snap.overlayMissingCoords}`);
  }
  if (!hero.authentic && !(dest.imagery?.unsplashId && dest.imagery.unsplashId !== "7zLvXcOcu74")) {
    gaps.push("authentic_destination_hero_photography");
  }
  if (!descriptionLooksCustomerFacing(dest)) {
    gaps.push("customer_facing_destination_description");
  }
  const itinerariesReady =
    counts.restaurants >= 2 &&
    counts.attractions >= 2 &&
    snap.overlayPlaceCount >= 3;
  if (!itinerariesReady) {
    gaps.push("sample_itineraries_need_verified_mapped_inventory");
  }
  if (cx?.conciergePass !== true) gaps.push("concierge_acceptance_testing");
  if (cx?.itineraryPass !== true) gaps.push("itinerary_acceptance_testing");

  const inventoryEstablished =
    counts.restaurants >= targets.restaurants &&
    counts.accommodations >= targets.accommodations &&
    counts.attractions >= targets.attractions &&
    counts.localExperiences >= targets.localExperiences &&
    counts.verifiedMissingCoords === 0;
  const cxPassed = cx?.conciergePass === true && cx?.itineraryPass === true;
  const descriptionsOk = descriptionLooksCustomerFacing(dest);
  const photoOk =
    hero.authentic ||
    Boolean(dest.imagery?.unsplashId && dest.imagery.unsplashId !== "7zLvXcOcu74");
  const founderReady =
    inventoryEstablished &&
    itinerariesReady &&
    descriptionsOk &&
    photoOk &&
    cxPassed &&
    snap.overlayMissingCoords === 0;

  let state = "enrolled";
  if (dest.publicationStatus === "published_production") {
    state = "continuous_improvement";
  } else if (dest.publicationStatus === "published_preview" && founderReady) {
    state = "ready_for_founder_review";
  } else if (inventoryEstablished && (cx?.attempted === true || cxPassed)) {
    state = "customer_experience_testing";
  } else if (inventoryEstablished) {
    state = "foundational_inventory_established";
  } else if (dest.researchEnabled) {
    const records = listExperiences(cityId).length;
    state = records > 0 ? "initial_research_underway" : "enrolled";
  }

  return {
    ok: true,
    schema: "luxora_destination_readiness_v1",
    cityId,
    atUtc: new Date().toISOString(),
    state,
    publicationStatus: dest.publicationStatus,
    accessTier: dest.accessTier,
    researchEnabled: dest.researchEnabled === true,
    percentageIsNotPublicationCriterion: true,
    proposedTargets: proposed,
    operationalTargets: targets,
    targetAdjustments: adjustments,
    counts,
    verifiedNames: {
      restaurants: snap.verified.restaurants.map((r) => r.name),
      accommodations: snap.verified.accommodations.map((r) => r.name),
      attractions: snap.verified.attractions.map((r) => r.name),
      localExperiences: snap.verified.localExperiences.map((r) => r.name),
    },
    photography: {
      hero,
      registryImagery: dest.imagery || {},
      overlayOrlandoFallbackN: snap.overlayOrlandoFallback,
    },
    description: dest.descriptions?.en || null,
    customerFacingDescription: descriptionsOk,
    itinerariesReady,
    customerExperience: cx,
    savingsRequiredForPublication: false,
    gaps,
    foundationalInventoryEstablished: inventoryEstablished,
    readyForFounderReview: founderReady,
    publishedProduction: dest.publicationStatus === "published_production",
  };
}

export function persistReadinessAssessment(cityId) {
  const assessment = assessDestinationReadiness(cityId);
  if (!assessment.ok) return assessment;
  const dir = path.join(intelligenceRoot(), "onboarding");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, `${cityId}_readiness.json`),
    JSON.stringify(assessment, null, 2),
  );
  try {
    const dest = getDestination(cityId);
    const prev = dest?.readiness || {};
    const sameState = prev.state === assessment.state;
    const sameGaps =
      JSON.stringify(prev.deficiencies || []) === JSON.stringify(assessment.gaps || []);
    if (!sameState || !sameGaps) {
      syncReadinessFromKnowledge(cityId, {
        score: 0,
        deficiencies: assessment.gaps,
        state: assessment.state,
        evidenceBased: true,
        percentageIsNotPublicationCriterion: true,
      });
    }
  } catch {
    /* registry optional during tests */
  }
  return assessment;
}

export function assessAllDestinations() {
  return listDestinations()
    .filter((d) => d.researchEnabled === true)
    .map((d) => persistReadinessAssessment(d.destinationId));
}

export function recordCustomerExperienceEvidence(cityId, evidence) {
  const dir = path.join(intelligenceRoot(), "onboarding");
  fs.mkdirSync(dir, { recursive: true });
  const row = {
    schema: "luxora_destination_cx_evidence_v1",
    cityId,
    attempted: true,
    atUtc: new Date().toISOString(),
    ...evidence,
  };
  fs.writeFileSync(path.join(dir, `${cityId}_cx.json`), JSON.stringify(row, null, 2));
  return persistReadinessAssessment(cityId);
}
