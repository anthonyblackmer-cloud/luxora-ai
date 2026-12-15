/**
 * Knowledge lifecycle reporting:
 * acquired → verified → published → consumed → demonstrated
 * Honest availability labels; never invent consumption zeros as success.
 */
import fs from "node:fs";
import path from "node:path";
import {
  listExperiences,
  INTELLIGENCE_ROOT,
  listConciergeReachEvents,
  classifyDiscoveryOrigin,
} from "./knowledge_store.mjs";
import { researchEligibleCityIds } from "./destination_registry.mjs";
import { isInExistingCatalog } from "./catalog_index.mjs";
import { loadPlacesOverlay, experienceCoords } from "./knowledge_bridge.mjs";

function readJsonlTail(fp, n = 300) {
  if (!fs.existsSync(fp)) return [];
  return fs
    .readFileSync(fp, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(-n)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function buildLifecycleReachReport() {
  const cities = researchEligibleCityIds();
  const overlay = loadPlacesOverlay();
  const overlayPlaces = overlay?.places || [];
  const intelOverlay = overlayPlaces.filter((p) =>
    String(p.external_id || p.id || "").startsWith("intel-"),
  );
  const reach = listConciergeReachEvents(300);
  const chatHints = reach.filter((e) => e.kind === "concierge_chat_hints");
  const placesServes = reach.filter((e) => e.kind === "places_overlay_served");

  let acquired = 0;
  let verified = 0;
  let verifiedOutsideCatalog = 0;
  let verifiedWithCoords = 0;
  let verifiedMissingCoords = 0;
  const missingSamples = [];
  const outsideReadySamples = [];

  for (const cityId of cities) {
    for (const e of listExperiences(cityId)) {
      if (e.rejected) continue;
      acquired += 1;
      const isVerified =
        e.itineraryReady === true || e.operationalFactsVerified === true;
      if (!isVerified) continue;
      verified += 1;
      const outside =
        e.outsideExistingCatalog === true || !isInExistingCatalog(e.name);
      if (!outside) continue;
      verifiedOutsideCatalog += 1;
      const coords = experienceCoords(e, cityId);
      if (coords) {
        verifiedWithCoords += 1;
        outsideReadySamples.push({
          cityId,
          id: e.id,
          name: e.name,
          lat: coords.lat,
          lng: coords.lng,
          coordSource: coords.coordSource,
          origin: classifyDiscoveryOrigin(e),
        });
      } else {
        verifiedMissingCoords += 1;
        missingSamples.push({ cityId, id: e.id, name: e.name });
      }
    }
  }

  const publishedIds = new Set(
    intelOverlay.map((p) => p.luxora_intelligence?.experienceId || p.external_id),
  );
  const publishedOutside = outsideReadySamples.filter(
    (s) =>
      publishedIds.has(s.id) ||
      intelOverlay.some(
        (p) =>
          p.title === s.name ||
          p.luxora_intelligence?.experienceId === s.id,
      ),
  );

  // Demonstrated: itinerary engine used_in_itinerary OR concierge hint injection of intel titles
  let usedInItinerary = 0;
  for (const cityId of cities) {
    for (const e of listExperiences(cityId)) {
      if ((e.usedInItineraryCount || 0) > 0 && e.outsideExistingCatalog)
        usedInItinerary += 1;
    }
  }
  const intelHintInjections = chatHints.filter(
    (e) => (e.intelHintsN || 0) > 0 || (e.outsideCatalogN || 0) > 0,
  ).length;

  return {
    schema: "luxora_knowledge_lifecycle_reach_v1",
    atUtc: new Date().toISOString(),
    stages: {
      knowledgeAcquired: {
        count: acquired,
        note: "All non-rejected experience records",
      },
      knowledgeVerified: {
        count: verified,
        outsideCatalog: verifiedOutsideCatalog,
        withCoordinates: verifiedWithCoords,
        missingCoordinates: verifiedMissingCoords,
        missingSamples: missingSamples.slice(0, 12),
      },
      knowledgePublished: {
        overlayIntelPlacesN: intelOverlay.length,
        overlayAtUtc: overlay?.atUtc || null,
        outsideCatalogPublishedN: publishedOutside.length,
        samplePublished: publishedOutside.slice(0, 12),
        note: "Published = intel-* rows in places overlay (maps / discovery feed)",
      },
      knowledgeConsumed: {
        placesOverlayServedN: placesServes.length,
        conciergeChatHintEventsN: chatHints.length,
        intelOrOutsideCatalogHintEventsN: intelHintInjections,
        availability:
          placesServes.length || chatHints.length
            ? "measured"
            : "awaiting_traffic",
        note: "Consumption meters fire when /v1/places or concierge chat uses house knowledge",
      },
      knowledgeDemonstrated: {
        outsideCatalogUsedInItineraryN: usedInItinerary,
        availability:
          usedInItinerary > 0 || intelHintInjections > 0
            ? "measured_partial"
            : "awaiting_customer_sessions",
        note: "Demonstrated improvement requires itinerary use and/or measured concierge inject — not volume alone",
      },
    },
    outsideCatalogReadyInventory: outsideReadySamples.slice(0, 24),
    integrity: {
      fabricatedCoordinatesForbidden: true,
      chatHintsDoNotSubstituteForOverlay: true,
      bothCapabilitiesRequired: true,
    },
  };
}
