/**
 * Geographic research freedom — destination as complete travel region.
 * Classes: primary_destination | nearby_experience | regional_excursion | extended_day_trip
 * Never recommend distant experiences as nearby.
 *
 * DESTINATION_REGIONS is a bootstrap checklist for gap detection — not a closed catalog.
 * Destinations are never permanently complete; emergent areas discovered from research
 * are merged into effective coverage and become new investigation priorities.
 */

import { geographyLabelEligible } from "./destination_identity.mjs";

export const GEO_CLASSES = Object.freeze([
  "primary_destination",
  "nearby_experience",
  "regional_excursion",
  "extended_day_trip",
]);

/** Typical one-way drive guidance (minutes) for classification. */
export const GEO_DRIVE_GUIDANCE_MIN = Object.freeze({
  primary_destination: { maxOneWayMin: 25 },
  nearby_experience: { maxOneWayMin: 45 },
  regional_excursion: { maxOneWayMin: 90 },
  extended_day_trip: { maxOneWayMin: 150 },
});

/**
 * Per-destination regional map. Orlando is the quality-validation depth model;
 * other cities get analogous structure (expand over cycles).
 */
export const DESTINATION_REGIONS = {
  orlando: {
    cityId: "orlando",
    hubLabel: "Orlando / Central Florida",
    primaryNeighborhoods: [
      "Downtown Orlando",
      "Mills 50 / Audubon Park",
      "Ivanhoe Village",
      "College Park",
      "Thornton Park",
      "Lake Eola District",
      "Loch Haven",
      "International Drive",
      "Tourist Corridor / I-Drive",
      "Lake Nona",
      "Winter Park",
      "Baldwin Park",
    ],
    nearbyCommunities: [
      "Winter Garden",
      "Apopka",
      "Maitland",
      "Altamonte Springs",
      "Casselberry",
      "Oviedo",
      "Dr. Phillips",
      "Sand Lake",
    ],
    regionalExcursions: [
      "Mount Dora",
      "Sanford",
      "DeLand / DeLeon Springs",
      "Clermont",
      "Kissimmee",
      "Celebration",
    ],
    extendedDayTrips: [
      "Cocoa Beach / Space Coast",
      "St. Augustine",
      "Tampa / Ybor",
      "Blue Spring State Park",
      "Bok Tower Gardens (Lake Wales)",
    ],
    naturalAttractions: [
      "Wekiwa Springs State Park",
      "Kelly Park / Rock Springs",
      "Mead Botanical Garden",
      "Kraft Azalea Garden",
      "Lake Eola Park",
    ],
  },
  miami: {
    cityId: "miami",
    hubLabel: "Miami / South Florida",
    primaryNeighborhoods: [
      "Wynwood",
      "Little Havana",
      "Brickell",
      "Downtown Miami",
      "Coconut Grove",
      "Coral Gables",
      "South Beach",
      "Mid-Beach",
      "Design District",
    ],
    nearbyCommunities: ["Miami Beach", "Key Biscayne", "North Miami", "Aventura"],
    regionalExcursions: ["Fort Lauderdale", "Hollywood FL", "Homestead"],
    extendedDayTrips: ["Florida Keys (Key Largo)", "Everglades"],
    naturalAttractions: ["Crandon Park", "Bill Baggs", "Everglades day access"],
  },
  "florida-keys": {
    cityId: "florida-keys",
    hubLabel: "Florida Keys",
    primaryNeighborhoods: ["Key West", "Stock Island"],
    nearbyCommunities: ["Big Pine Key", "Marathon", "Islamorada"],
    regionalExcursions: ["Key Largo", "John Pennekamp"],
    extendedDayTrips: ["Dry Tortugas (ferry/seaplane)"],
    naturalAttractions: ["Reefs", "State parks", "Wildlife refuges"],
  },
  "tampa-bay": {
    cityId: "tampa-bay",
    hubLabel: "Tampa Bay",
    primaryNeighborhoods: ["Ybor City", "Hyde Park", "Channelside", "Westshore"],
    nearbyCommunities: ["St. Petersburg", "Clearwater", "Safety Harbor"],
    regionalExcursions: ["Tarpon Springs", "Anna Maria Island"],
    extendedDayTrips: ["Sarasota", "Orlando day trip"],
    naturalAttractions: ["Courtney Campbell", "Fort De Soto", "Weedon Island"],
  },
  "st-augustine": {
    cityId: "st-augustine",
    hubLabel: "St. Augustine / Historic Coast",
    primaryNeighborhoods: ["Old Town", "Lincolnville", "Vilano Beach"],
    nearbyCommunities: ["St. Augustine Beach", "Anastasia Island"],
    regionalExcursions: ["Jacksonville Beach", "Marineland"],
    extendedDayTrips: ["Jacksonville", "Daytona Beach"],
    naturalAttractions: ["Anastasia State Park", "Guana Tolomato Matanzas"],
  },
  naples: {
    cityId: "naples",
    hubLabel: "Naples / Paradise Coast",
    primaryNeighborhoods: ["Old Naples", "Tin City", "Fifth Avenue South"],
    nearbyCommunities: ["Marco Island", "Bonita Springs", "Estero"],
    regionalExcursions: ["Everglades City", "Corkscrew Swamp"],
    extendedDayTrips: ["Fort Myers", "Sanibel"],
    naturalAttractions: ["Naples Botanical Garden", "Delnor-Wiggins", "Everglades"],
  },
  "destin-30a": {
    cityId: "destin-30a",
    hubLabel: "Destin & 30A / Emerald Coast",
    primaryNeighborhoods: [
      "Destin Harbor",
      "Miramar Beach",
      "Crystal Beach",
      "Scenic 98 corridor",
    ],
    nearbyCommunities: [
      "Sandestin",
      "Santa Rosa Beach",
      "Seaside",
      "WaterColor",
      "Rosemary Beach",
      "Alys Beach",
      "Grayton Beach",
    ],
    regionalExcursions: ["Fort Walton Beach", "Niceville", "Freeport"],
    extendedDayTrips: ["Pensacola", "Panama City Beach", "Gulf Islands National Seashore"],
    naturalAttractions: [
      "Grayton Beach State Park",
      "Henderson Beach State Park",
      "Deer Lake State Park",
      "Point Washington State Forest",
    ],
  },
  vegas: {
    cityId: "vegas",
    hubLabel: "Las Vegas / Southern Nevada",
    primaryNeighborhoods: [
      "The Strip",
      "Downtown / Fremont",
      "Arts District",
      "Chinatown",
      "Convention Center corridor",
    ],
    nearbyCommunities: ["Summerlin", "Henderson", "Boulder City", "North Las Vegas"],
    regionalExcursions: ["Red Rock Canyon", "Lake Mead", "Hoover Dam", "Mount Charleston"],
    extendedDayTrips: ["Valley of Fire", "Grand Canyon West", "Death Valley day access"],
    naturalAttractions: ["Red Rock Canyon", "Mount Charleston", "Lake Mead NRA"],
  },
  nyc: {
    cityId: "nyc",
    hubLabel: "New York City metro",
    primaryNeighborhoods: [
      "Manhattan — Midtown",
      "Manhattan — Downtown",
      "Manhattan — Uptown",
      "Manhattan — Chelsea / Meatpacking",
      "Brooklyn — Williamsburg",
      "Brooklyn — DUMBO",
      "Brooklyn — Park Slope",
      "Queens — Astoria",
      "Queens — Long Island City",
      "Harlem",
    ],
    nearbyCommunities: ["Jersey City", "Hoboken", "Weehawken", "Long Island City"],
    regionalExcursions: [
      "Coney Island",
      "The Bronx — Yankee Stadium area",
      "Staten Island Ferry",
      "Governors Island",
    ],
    extendedDayTrips: [
      "Hudson Valley",
      "Philadelphia",
      "The Hamptons (seasonal)",
      "Beacon / Dia",
    ],
    naturalAttractions: [
      "Central Park",
      "Prospect Park",
      "Brooklyn Bridge Park",
      "The High Line",
      "Inwood Hill Park",
    ],
  },
};

export function classifyDriveMinutes(oneWayMin) {
  const m = Number(oneWayMin);
  if (!Number.isFinite(m)) return null;
  if (m <= GEO_DRIVE_GUIDANCE_MIN.primary_destination.maxOneWayMin)
    return "primary_destination";
  if (m <= GEO_DRIVE_GUIDANCE_MIN.nearby_experience.maxOneWayMin)
    return "nearby_experience";
  if (m <= GEO_DRIVE_GUIDANCE_MIN.regional_excursion.maxOneWayMin)
    return "regional_excursion";
  if (m <= GEO_DRIVE_GUIDANCE_MIN.extended_day_trip.maxOneWayMin)
    return "extended_day_trip";
  return "too_far_for_typical_day_trip";
}

export function assertNotDistantAsNearby(geoClass, claimedAsNearby) {
  if (!claimedAsNearby) return { ok: true };
  if (
    geoClass === "regional_excursion" ||
    geoClass === "extended_day_trip" ||
    geoClass === "too_far_for_typical_day_trip"
  ) {
    return {
      ok: false,
      reason: "distant_experience_must_not_be_labeled_nearby",
      geoClass,
    };
  }
  return { ok: true };
}

function experienceGeoText(experiences = []) {
  return experiences
    .map((e) =>
      [
        e.name,
        e.practical?.area,
        e.geo?.area,
        e.geo?.neighborhood,
        e.trailFrom,
        ...(e.geo?.tags || []),
        ...(e.bestFor || []),
      ]
        .filter(Boolean)
        .join(" "),
    )
    .join(" | ")
    .toLowerCase();
}

function nameToken(n) {
  return String(n || "")
    .toLowerCase()
    .split(/[\/,(]/)[0]
    .trim();
}

/** Flatten bootstrap region checklist names for a city. */
export function seededRegionNames(cityId) {
  const region = DESTINATION_REGIONS[cityId];
  if (!region) return [];
  return [
    ...(region.primaryNeighborhoods || []),
    ...(region.nearbyCommunities || []),
    ...(region.regionalExcursions || []),
    ...(region.extendedDayTrips || []),
    ...(region.naturalAttractions || []),
  ];
}

/**
 * Merge bootstrap DESTINATION_REGIONS with autonomously learned area names.
 * Learned names expand gap detection — they never freeze research as complete.
 */
export function effectiveRegionMap(cityId, learned = null) {
  const base = DESTINATION_REGIONS[cityId]
    ? { ...DESTINATION_REGIONS[cityId] }
    : {
        cityId,
        hubLabel: cityId,
        primaryNeighborhoods: [],
        nearbyCommunities: [],
        regionalExcursions: [],
        extendedDayTrips: [],
        naturalAttractions: [],
      };
  const emerg = learned?.emergentAreas || learned?.areas || [];
  if (!emerg.length) return base;
  const nearby = new Set(base.nearbyCommunities || []);
  for (const a of emerg) {
    const label = typeof a === "string" ? a : a?.name;
    if (label && geographyLabelEligible(label, cityId)) nearby.add(label);
  }
  return {
    ...base,
    nearbyCommunities: [...nearby],
    learnedEmergentN: emerg.length,
    bootstrapOnly: false,
  };
}

/**
 * Independently discovered geographic areas — mentioned in knowledge but absent
 * from the original DESTINATION_REGIONS bootstrap checklist.
 */
export function discoverEmergentGeographicAreas(cityId, experiences = []) {
  const seeded = new Set(seededRegionNames(cityId).map(nameToken).filter(Boolean));
  const found = new Map();
  for (const e of experiences) {
    if (e.rejected) continue;
    const candidates = [
      e.geo?.neighborhood,
      e.geo?.area,
      e.practical?.area,
      ...(e.geo?.tags || []),
    ].filter(Boolean);
    for (const raw of candidates) {
      const token = nameToken(raw);
      if (!token || token.length < 4) continue;
      if (seeded.has(token)) continue;
      // Skip pure city id / hub noise
      if (token === String(cityId).toLowerCase()) continue;
      if (token === "orlando" || token === "miami" || token === "downtown") continue;
      if (!geographyLabelEligible(raw, cityId)) continue;
      const key = token;
      if (!found.has(key)) {
        found.set(key, {
          name: String(raw).trim(),
          mentionCount: 0,
          sampleExperiences: [],
          origin: "independently_discovered_geography",
        });
      }
      const row = found.get(key);
      row.mentionCount += 1;
      if (row.sampleExperiences.length < 3 && e.name) {
        row.sampleExperiences.push(e.name);
      }
    }
  }
  return [...found.values()].sort((a, b) => b.mentionCount - a.mentionCount);
}

export function regionCoverageGaps(cityId, experiences = [], learned = null) {
  const region = effectiveRegionMap(cityId, learned);
  if (!DESTINATION_REGIONS[cityId] && !(learned?.emergentAreas || []).length) {
    return {
      cityId,
      gaps: [{ dimension: "region_map_missing", missing: [cityId], missingN: 1 }],
      emergentAreas: [],
      neverComplete: true,
      bootstrapChecklistOnly: true,
    };
  }
  const text = experienceGeoText(experiences);
  const gaps = [];
  const checkList = (label, items) => {
    const missing = (items || []).filter(
      (n) => !text.includes(nameToken(n)),
    );
    if (missing.length) {
      gaps.push({
        dimension: label,
        missing: missing.slice(0, 8),
        missingN: missing.length,
        coveredN: (items || []).length - missing.length,
        totalN: (items || []).length,
      });
    }
  };
  checkList("primaryNeighborhoods", region.primaryNeighborhoods || []);
  checkList("nearbyCommunities", region.nearbyCommunities || []);
  checkList("regionalExcursions", region.regionalExcursions || []);
  checkList("naturalAttractions", region.naturalAttractions || []);
  const emergentAreas = discoverEmergentGeographicAreas(cityId, experiences);
  return {
    cityId,
    hubLabel: region.hubLabel,
    gaps,
    emergentAreas: emergentAreas.slice(0, 24),
    coveredHint: experiences.length,
    neverComplete: true,
    bootstrapChecklistOnly: true,
    note: "Bootstrap region lists seed gap detection; emergent areas prove research is not limited to predetermined places.",
  };
}

export function geographicResearchPriorities(cityId, experiences = [], learned = null) {
  const cov = regionCoverageGaps(cityId, experiences, learned);
  const questions = [];
  for (const g of cov.gaps || []) {
    if (g.dimension === "nearbyCommunities" && g.missing?.[0]) {
      questions.push({
        question: `What local experiences in ${g.missing[0]} are worth a half-day visit from ${cityId}?`,
        category: "geographic_coverage",
        priority: 1,
        geoFocus: g.missing[0],
        generationKind: "self_generated",
      });
    }
    if (g.dimension === "naturalAttractions" && g.missing?.[0]) {
      questions.push({
        question: `What should travelers know before visiting ${g.missing[0]} (hours, capacity, season)?`,
        category: "natural_attractions",
        priority: 1,
        geoFocus: g.missing[0],
        generationKind: "self_generated",
      });
    }
    if (g.dimension === "regionalExcursions" && g.missing?.[0]) {
      questions.push({
        question: `Is ${g.missing[0]} a worthwhile regional excursion from ${cityId}, and for which traveler profiles?`,
        category: "regional_excursion",
        priority: 2,
        geoFocus: g.missing[0],
        generationKind: "self_generated",
      });
    }
    if (g.dimension === "primaryNeighborhoods" && g.missing?.[0]) {
      questions.push({
        question: `Which under-documented attractions or dining in ${g.missing[0]} should enter the ${cityId} knowledge base?`,
        category: "geographic_coverage",
        priority: 1,
        geoFocus: g.missing[0],
        generationKind: "self_generated",
      });
    }
  }

  // Open-ended surrounding discovery — not tied to checklist names
  questions.push({
    question: `Which surrounding communities near ${cityId} are travelers asking about that are not yet in our geographic map?`,
    category: "geographic_freedom",
    priority: 1,
    generationKind: "self_generated",
    origin: "open_surrounding_discovery",
  });
  questions.push({
    question: `What emerging visitor interests or seasonal experiences around ${cityId} are gaining attention but absent from our verified set?`,
    category: "emerging_interests",
    priority: 2,
    generationKind: "self_generated",
    origin: "emerging_visitor_interests",
  });

  // Investigate independently discovered geography for depth
  for (const area of (cov.emergentAreas || []).slice(0, 4)) {
    questions.push({
      question: `We independently surfaced "${area.name}" in ${cityId} knowledge — what verified experiences belong there, and should it join our regional map?`,
      category: "emergent_geography",
      priority: 1,
      geoFocus: area.name,
      generationKind: "self_generated",
      origin: "previously_unknown_geographic_area",
    });
  }

  return { coverage: cov, questions };
}
