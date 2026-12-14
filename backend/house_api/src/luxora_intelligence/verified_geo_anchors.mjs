/**
 * Verified public coordinates for Intelligence discoveries that lack
 * lat/lng in the experience profile. Provenance is municipal / Wikipedia /
 * state park — not fabricated. Only used when operationalFactsVerified.
 *
 * Do NOT invent coordinates for unverified candidates.
 */
export const VERIFIED_GEO_ANCHORS = Object.freeze({
  "mead botanical garden": {
    lat: 28.5967,
    lng: -81.3506,
    location: "Winter Park, FL",
    provenance:
      "City of Winter Park Parks — Mead Botanical Garden (public municipal listing)",
    sourceUrl:
      "https://cityofwinterpark.org/departments/parks-recreation/parks/mead-botanical-garden/",
  },
  "kraft azalea garden": {
    lat: 28.6075,
    lng: -81.3509,
    location: "Winter Park, FL",
    provenance: "City of Winter Park Parks — Kraft Azalea Garden",
    sourceUrl:
      "https://cityofwinterpark.org/departments/parks-recreation/parks/kraft-azalea-garden/",
  },
  "east end market": {
    lat: 28.5692,
    lng: -81.3575,
    location: "Audubon Park, Orlando, FL",
    provenance: "East End Market public venue listing",
    sourceUrl: "https://www.eastendmkt.com/",
  },
  "mennello museum of american art": {
    lat: 28.5728,
    lng: -81.3655,
    location: "Loch Haven Park, Orlando, FL",
    provenance: "Mennello Museum official contact / venue location",
    sourceUrl: "https://www.mennellomuseum.org/",
  },
  "orlando museum of art": {
    lat: 28.5722,
    lng: -81.3681,
    location: "Loch Haven Park, Orlando, FL",
    provenance: "Orlando Museum of Art public address",
    sourceUrl: "https://omart.org/",
  },
  "deleon springs state park": {
    lat: 29.1342,
    lng: -81.3624,
    location: "DeLeon Springs, FL",
    provenance: "Florida State Parks — De Leon Springs State Park",
    sourceUrl:
      "https://www.floridastateparks.org/parks-and-trails/de-leon-springs-state-park",
  },
});

export function lookupVerifiedGeoAnchor(name) {
  const key = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return VERIFIED_GEO_ANCHORS[key] || null;
}
