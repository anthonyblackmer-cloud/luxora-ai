/**
 * Verified public coordinates for Intelligence discoveries that lack
 * lat/lng in the experience profile. Provenance is municipal / Wikipedia /
 * state park / official venue — not fabricated. Only used when
 * operationalFactsVerified / itinerary_ready.
 *
 * Covers all nine UI-supported destinations so overlay is not Orlando-only.
 */
export const VERIFIED_GEO_ANCHORS = Object.freeze({
  // ——— Orlando / Central Florida ———
  "mead botanical garden": {
    lat: 28.5967,
    lng: -81.3506,
    location: "Winter Park, FL",
    cityIds: ["orlando"],
    provenance:
      "City of Winter Park Parks — Mead Botanical Garden (public municipal listing)",
    sourceUrl:
      "https://cityofwinterpark.org/departments/parks-recreation/parks/mead-botanical-garden/",
  },
  "kraft azalea garden": {
    lat: 28.6075,
    lng: -81.3509,
    location: "Winter Park, FL",
    cityIds: ["orlando"],
    provenance: "City of Winter Park Parks — Kraft Azalea Garden",
    sourceUrl:
      "https://cityofwinterpark.org/departments/parks-recreation/parks/kraft-azalea-garden/",
  },
  "east end market": {
    lat: 28.5692,
    lng: -81.3575,
    location: "Audubon Park, Orlando, FL",
    cityIds: ["orlando"],
    provenance: "East End Market public venue listing",
    sourceUrl: "https://www.eastendmkt.com/",
  },
  "mennello museum of american art": {
    lat: 28.5728,
    lng: -81.3655,
    location: "Loch Haven Park, Orlando, FL",
    cityIds: ["orlando"],
    provenance: "Mennello Museum official contact / venue location",
    sourceUrl: "https://www.mennellomuseum.org/",
  },
  "orlando museum of art": {
    lat: 28.5722,
    lng: -81.3681,
    location: "Loch Haven Park, Orlando, FL",
    cityIds: ["orlando"],
    provenance: "Orlando Museum of Art public address",
    sourceUrl: "https://omart.org/",
  },
  "deleon springs state park": {
    lat: 29.1342,
    lng: -81.3624,
    location: "DeLeon Springs, FL",
    cityIds: ["orlando"],
    provenance: "Florida State Parks — De Leon Springs State Park",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/de-leon-springs-state-park",
  },
  "lake eola park": {
    lat: 28.5437,
    lng: -81.3733,
    location: "Downtown Orlando, FL",
    cityIds: ["orlando"],
    provenance: "City of Orlando parks — Lake Eola Park",
    sourceUrl: "https://www.orlando.gov/Parks-the-Environment/Directory/Lake-Eola-Park",
  },
  "wekiwa springs state park": {
    lat: 28.7119,
    lng: -81.4603,
    location: "Apopka, FL",
    cityIds: ["orlando"],
    provenance: "Florida State Parks — Wekiwa Springs",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/wekiwa-springs-state-park",
  },

  // ——— Miami ———
  wynwood: {
    lat: 25.801,
    lng: -80.199,
    location: "Wynwood, Miami, FL",
    cityIds: ["miami"],
    provenance: "Wynwood neighborhood centroid (public map)",
    sourceUrl: "https://www.miamiandbeaches.com/",
  },
  "little havana": {
    lat: 25.765,
    lng: -80.22,
    location: "Little Havana, Miami, FL",
    cityIds: ["miami"],
    provenance: "Little Havana / Calle Ocho public district",
    sourceUrl: "https://www.miamiandbeaches.com/",
  },
  "south beach": {
    lat: 25.7829,
    lng: -80.1301,
    location: "South Beach, Miami Beach, FL",
    cityIds: ["miami"],
    provenance: "South Beach public shoreline / Ocean Drive area",
    sourceUrl: "https://www.miamiandbeaches.com/",
  },
  "vizcaya museum and gardens": {
    lat: 25.7442,
    lng: -80.2105,
    location: "Coconut Grove, Miami, FL",
    cityIds: ["miami"],
    provenance: "Vizcaya Museum & Gardens official",
    sourceUrl: "https://vizcaya.org/",
  },
  "crandon park": {
    lat: 25.721,
    lng: -80.15,
    location: "Key Biscayne, FL",
    cityIds: ["miami"],
    provenance: "Miami-Dade Parks — Crandon Park",
    sourceUrl: "https://www.miamidade.gov/parks/crandon.asp",
  },

  // ——— Florida Keys ———
  "key west": {
    lat: 24.5551,
    lng: -81.78,
    location: "Key West, FL",
    cityIds: ["florida-keys"],
    provenance: "Key West historic district / Mallory Square area",
    sourceUrl: "https://www.fla-keys.com/",
  },
  "key largo": {
    lat: 25.0865,
    lng: -80.4473,
    location: "Key Largo, FL",
    cityIds: ["florida-keys"],
    provenance: "Key Largo public tourism centroid",
    sourceUrl: "https://www.fla-keys.com/",
  },
  "john pennekamp coral reef state park": {
    lat: 25.1245,
    lng: -80.406,
    location: "Key Largo, FL",
    cityIds: ["florida-keys"],
    provenance: "Florida State Parks — John Pennekamp",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/john-pennekamp-coral-reef-state-park",
  },
  "bahia honda state park": {
    lat: 24.6583,
    lng: -81.2745,
    location: "Big Pine Key area, FL",
    cityIds: ["florida-keys"],
    provenance: "Florida State Parks — Bahia Honda",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/bahia-honda-state-park",
  },

  // ——— Tampa Bay ———
  "ybor city": {
    lat: 27.9606,
    lng: -82.441,
    location: "Ybor City, Tampa, FL",
    cityIds: ["tampa-bay"],
    provenance: "Ybor City historic district",
    sourceUrl: "https://www.visittampabay.com/",
  },
  "hyde park": {
    lat: 27.937,
    lng: -82.48,
    location: "Hyde Park, Tampa, FL",
    cityIds: ["tampa-bay"],
    provenance: "Hyde Park Village / South Tampa",
    sourceUrl: "https://www.visittampabay.com/",
  },
  "fort de soto park": {
    lat: 27.638,
    lng: -82.719,
    location: "Tierra Verde, FL",
    cityIds: ["tampa-bay"],
    provenance: "Pinellas County — Fort De Soto Park",
    sourceUrl: "https://www.pinellascounty.org/park/fdesoto.htm",
  },
  "weedon island preserve": {
    lat: 27.841,
    lng: -82.606,
    location: "St. Petersburg, FL",
    cityIds: ["tampa-bay"],
    provenance: "Pinellas County — Weedon Island Preserve",
    sourceUrl: "https://www.pinellascounty.org/environment/weedon.htm",
  },

  // ——— St. Augustine ———
  "castillo de san marcos": {
    lat: 29.8979,
    lng: -81.3124,
    location: "St. Augustine, FL",
    cityIds: ["st-augustine"],
    provenance: "National Park Service — Castillo de San Marcos",
    sourceUrl: "https://www.nps.gov/casa/index.htm",
  },
  "anastasia state park": {
    lat: 29.866,
    lng: -81.273,
    location: "St. Augustine Beach, FL",
    cityIds: ["st-augustine"],
    provenance: "Florida State Parks — Anastasia",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/anastasia-state-park",
  },
  "st george street": {
    lat: 29.8945,
    lng: -81.313,
    location: "Old Town, St. Augustine, FL",
    cityIds: ["st-augustine"],
    provenance: "St. George Street pedestrian historic corridor",
    sourceUrl: "https://www.floridashistoriccoast.com/",
  },

  // ——— Naples ———
  "naples botanical garden": {
    lat: 26.11,
    lng: -81.72,
    location: "Naples, FL",
    cityIds: ["naples"],
    provenance: "Naples Botanical Garden official",
    sourceUrl: "https://www.naplesgarden.org/",
  },
  "delnor wiggins pass state park": {
    lat: 26.279,
    lng: -81.828,
    location: "Naples, FL",
    cityIds: ["naples"],
    provenance: "Florida State Parks — Delnor-Wiggins Pass",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/delnor-wiggins-pass-state-park",
  },
  "fifth avenue south": {
    lat: 26.141,
    lng: -81.795,
    location: "Old Naples, FL",
    cityIds: ["naples"],
    provenance: "Fifth Avenue South shopping / dining corridor",
    sourceUrl: "https://www.paradisecoast.com/",
  },

  // ——— Destin & 30A ———
  "henderson beach state park": {
    lat: 30.383,
    lng: -86.439,
    location: "Destin, FL",
    cityIds: ["destin-30a"],
    provenance: "Florida State Parks — Henderson Beach",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/henderson-beach-state-park",
  },
  "grayton beach state park": {
    lat: 30.321,
    lng: -86.156,
    location: "Santa Rosa Beach / 30A, FL",
    cityIds: ["destin-30a"],
    provenance: "Florida State Parks — Grayton Beach",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/grayton-beach-state-park",
  },
  seaside: {
    lat: 30.3207,
    lng: -86.138,
    location: "Seaside, FL",
    cityIds: ["destin-30a"],
    provenance: "Seaside town center / 30A",
    sourceUrl: "https://www.visitsouthwalton.com/",
  },
  "destin harbor": {
    lat: 30.393,
    lng: -86.508,
    location: "Destin Harbor, FL",
    cityIds: ["destin-30a"],
    provenance: "Destin Harbor Boardwalk area",
    sourceUrl: "https://www.visitsouthwalton.com/",
  },

  // ——— Las Vegas ———
  "the strip": {
    lat: 36.1147,
    lng: -115.1728,
    location: "Las Vegas Strip, NV",
    cityIds: ["vegas"],
    provenance: "Las Vegas Boulevard / Strip corridor",
    sourceUrl: "https://www.visitlasvegas.com/",
  },
  "fremont street experience": {
    lat: 36.1699,
    lng: -115.142,
    location: "Downtown Las Vegas, NV",
    cityIds: ["vegas"],
    provenance: "Fremont Street Experience public entertainment district",
    sourceUrl: "https://vegasexperience.com/",
  },
  "red rock canyon": {
    lat: 36.135,
    lng: -115.427,
    location: "Red Rock Canyon NCA, NV",
    cityIds: ["vegas"],
    provenance: "Bureau of Land Management — Red Rock Canyon",
    sourceUrl: "https://www.blm.gov/programs/national-conservation-lands/nevada/red-rock-canyon",
  },
  "hoover dam": {
    lat: 36.016,
    lng: -114.737,
    location: "Boulder City, NV",
    cityIds: ["vegas"],
    provenance: "Bureau of Reclamation — Hoover Dam",
    sourceUrl: "https://www.usbr.gov/lc/hooverdam/",
  },

  // ——— New York City ———
  "central park": {
    lat: 40.7829,
    lng: -73.9654,
    location: "Manhattan, New York, NY",
    cityIds: ["nyc"],
    provenance: "Central Park Conservancy / NYC Parks",
    sourceUrl: "https://www.centralparknyc.org/",
  },
  "prospect park": {
    lat: 40.6602,
    lng: -73.969,
    location: "Brooklyn, NY",
    cityIds: ["nyc"],
    provenance: "NYC Parks — Prospect Park",
    sourceUrl: "https://www.nycgovparks.org/parks/B073/",
  },
  "brooklyn bridge park": {
    lat: 40.702,
    lng: -73.9969,
    location: "Brooklyn, NY",
    cityIds: ["nyc"],
    provenance: "Brooklyn Bridge Park Conservancy",
    sourceUrl: "https://www.brooklynbridgepark.org/",
  },
  "high line": {
    lat: 40.748,
    lng: -74.0048,
    location: "Manhattan, NY",
    cityIds: ["nyc"],
    provenance: "Friends of the High Line",
    sourceUrl: "https://www.thehighline.org/",
  },
  "the high line": {
    lat: 40.748,
    lng: -74.0048,
    location: "Manhattan, NY",
    cityIds: ["nyc"],
    provenance: "Friends of the High Line",
    sourceUrl: "https://www.thehighline.org/",
  },
  "alys beach": {
    lat: 30.295,
    lng: -86.031,
    location: "Alys Beach, FL",
    cityIds: ["destin-30a"],
    provenance: "Alys Beach community / South Walton public location",
    sourceUrl: "https://www.alysbeach.com/",
  },
  "key largo": {
    lat: 25.0865,
    lng: -80.4473,
    location: "Key Largo, FL",
    cityIds: ["florida-keys"],
    provenance: "Municipal / Wikipedia Key Largo",
    sourceUrl: "https://en.wikipedia.org/wiki/Key_Largo",
  },
  "seaside": {
    lat: 30.3207,
    lng: -86.138,
    location: "Seaside, FL",
    cityIds: ["destin-30a"],
    provenance: "Seaside, Florida community / public location",
    sourceUrl: "https://www.seasidefl.com/",
  },
  "mount dora": {
    lat: 28.8025,
    lng: -81.6445,
    location: "Mount Dora, FL",
    cityIds: ["orlando"],
    provenance: "City of Mount Dora / Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Mount_Dora,_Florida",
  },
  "cocoa beach pier": {
    lat: 28.368,
    lng: -80.601,
    location: "Cocoa Beach, FL",
    cityIds: ["orlando"],
    provenance: "Cocoa Beach Pier public venue",
    sourceUrl: "https://www.cocoabeachpier.com/",
  },
  "statue of liberty": {
    lat: 40.6892,
    lng: -74.0445,
    location: "Liberty Island, NY",
    cityIds: ["nyc"],
    provenance: "National Park Service — Statue of Liberty",
    sourceUrl: "https://www.nps.gov/stli/index.htm",
  },
});

export function lookupVerifiedGeoAnchor(name, { cityId = null } = {}) {
  const raw = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const stripped = raw.replace(/^(the|a|an)\s+/, "").trim();
  const candidates = [raw, stripped].filter(Boolean);
  for (const key of candidates) {
    const hit = VERIFIED_GEO_ANCHORS[key] || null;
    if (!hit) continue;
    if (cityId && Array.isArray(hit.cityIds) && hit.cityIds.length) {
      if (!hit.cityIds.includes(cityId)) continue;
    }
    return hit;
  }
  // Soft containment for "The High Line Park" style names
  let best = null;
  for (const [anchorKey, hit] of Object.entries(VERIFIED_GEO_ANCHORS)) {
    if (cityId && hit.cityIds?.length && !hit.cityIds.includes(cityId)) continue;
    if (stripped.includes(anchorKey) || anchorKey.includes(stripped)) {
      if (!best || anchorKey.length > best.key.length) {
        best = { key: anchorKey, hit };
      }
    }
  }
  return best?.hit || null;
}
