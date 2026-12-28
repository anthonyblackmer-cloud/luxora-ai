/**
 * Bounded server-side on-demand corroboration for thin Concierge dining turns.
 * This is not live customer-facing internet browsing.
 */
import { listExperiences, upsertExperience } from "./knowledge_store.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";
import { corroborateDiscoveredCandidate } from "./research_freedom.mjs";
import { securePublicFetch } from "./secure_public_fetch.mjs";
import { destinationById } from "./destination_registry.mjs";

const DINING_HINT =
  /restaurant|dining|cafe|café|bistro|grill|kitchen|market|food|eatery|tavern/i;

export async function boundedOnDemandDiningResearch({
  cityId = "orlando",
  maxCandidates = 2,
  maxFetches = 3,
} = {}) {
  const dest = destinationById(cityId) || {};
  const pending = listExperiences(cityId)
    .filter(
      (e) =>
        !e.rejected &&
        !e.itineraryReady &&
        !e.operationalFactsVerified &&
        looksLikePlaceName(e.name) &&
        !isChromeCandidate(e.name) &&
        !isClosedOrStaleDiningName(e.name) &&
        !isExcludedFromCustomerRecommendations(e.name, cityId, e) &&
        (DINING_HINT.test(`${e.name} ${e.category || ""} ${e.sourceKind || ""}`) ||
          e.category === "discovery_candidate" ||
          e.category === "restaurant"),
    )
    .slice(0, maxCandidates);

  const results = [];
  let fetches = 0;
  for (const cand of pending) {
    if (fetches >= maxFetches) break;
    const extraUrls = [];
    if (cand.discoverySourceUrl) extraUrls.push(cand.discoverySourceUrl);
    if (cand.practical?.website) extraUrls.push(cand.practical.website);
    const assessed = await corroborateDiscoveredCandidate({
      candidate: cand,
      cityName: dest.city || cityId,
      cityId,
      dest,
      fetchedPages: [],
      fetchText: async (url) => {
        fetches += 1;
        return securePublicFetch(url);
      },
      extraUrls: extraUrls.slice(0, 2),
      maxFetches: Math.max(1, maxFetches - fetches),
    });
    upsertExperience(cityId, assessed);
    results.push({
      name: assessed.name,
      ready: assessed.itineraryReady === true,
      status: assessed.status,
    });
  }

  return {
    attempted: pending.length > 0,
    candidatesTried: results.length,
    newlyReady: results.filter((r) => r.ready).map((r) => r.name),
    results,
    customerFacingBrowseClaim: false,
    note: "House performed bounded public-page corroboration of already identified candidates. Concierge chat does not browse the internet.",
  };
}
