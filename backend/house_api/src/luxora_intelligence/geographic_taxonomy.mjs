/**
 * Geographic research freedom — destination as complete travel region.
 * Classes: primary_destination | nearby_experience | regional_excursion | extended_day_trip
 * Never recommend distant experiences as nearby.
 */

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

export function regionCoverageGaps(cityId, experiences = []) {
  const region = DESTINATION_REGIONS[cityId];
  if (!region) return { cityId, gaps: ["region_map_missing"] };
  const text = experiences
    .map((e) =>
      [
        e.name,
        e.practical?.area,
        e.geo?.area,
        e.geo?.neighborhood,
        ...(e.geo?.tags || []),
      ]
        .filter(Boolean)
        .join(" "),
    )
    .join(" | ")
    .toLowerCase();
  const gaps = [];
  const checkList = (label, items) => {
    const missing = items.filter((n) => !text.includes(String(n).toLowerCase().split(/[\/,]/)[0].trim()));
    if (missing.length) {
      gaps.push({
        dimension: label,
        missing: missing.slice(0, 8),
        missingN: missing.length,
      });
    }
  };
  checkList("primaryNeighborhoods", region.primaryNeighborhoods || []);
  checkList("nearbyCommunities", region.nearbyCommunities || []);
  checkList("regionalExcursions", region.regionalExcursions || []);
  checkList("naturalAttractions", region.naturalAttractions || []);
  return {
    cityId,
    hubLabel: region.hubLabel,
    gaps,
    coveredHint: experiences.length,
  };
}

export function geographicResearchPriorities(cityId, experiences = []) {
  const cov = regionCoverageGaps(cityId, experiences);
  const questions = [];
  for (const g of cov.gaps || []) {
    if (g.dimension === "nearbyCommunities" && g.missing?.[0]) {
      questions.push({
        question: `What local experiences in ${g.missing[0]} are worth a half-day visit from ${cityId}?`,
        category: "geographic_coverage",
        priority: 1,
        geoFocus: g.missing[0],
      });
    }
    if (g.dimension === "naturalAttractions" && g.missing?.[0]) {
      questions.push({
        question: `What should travelers know before visiting ${g.missing[0]} (hours, capacity, season)?`,
        category: "natural_attractions",
        priority: 1,
        geoFocus: g.missing[0],
      });
    }
    if (g.dimension === "regionalExcursions" && g.missing?.[0]) {
      questions.push({
        question: `Is ${g.missing[0]} a worthwhile regional excursion from ${cityId}, and for which traveler profiles?`,
        category: "regional_excursion",
        priority: 2,
        geoFocus: g.missing[0],
      });
    }
  }
  return { coverage: cov, questions };
}
