/**
 * Geographic destination mapping for photography inventory.
 * Location strings plus coordinates assign catalog rows to destinations.
 */
import { listDestinations } from "./destination_registry_store.mjs";
import {
  canonicalDestination,
  coordinatesBelongToDestination,
} from "./destination_identity.mjs";

const LOCATION_HINTS = [
  ["lake buena vista", "orlando"],
  ["winter park", "orlando"],
  ["kissimmee", "orlando"],
  ["celebration", "orlando"],
  ["apopka", "orlando"],
  ["ocoee", "orlando"],
  ["windermere", "orlando"],
  ["sanford", "orlando"],
  ["orange city", "orlando"],
  ["de leon springs", "orlando"],
  ["deleon springs", "orlando"],
  ["titusville", "orlando"],
  ["merritt island", "orlando"],
  ["cocoa beach", "orlando"],
  ["cocoa, fl", "orlando"],
  ["lake wales", "orlando"],
  ["winter haven", "orlando"],
  ["orlando", "orlando"],
  ["miami", "miami"],
  ["miami beach", "miami"],
  ["coral gables", "miami"],
  ["tampa", "tampa-bay"],
  ["st. petersburg", "tampa-bay"],
  ["st petersburg", "tampa-bay"],
  ["clearwater", "tampa-bay"],
  ["key west", "florida-keys"],
  ["key largo", "florida-keys"],
  ["marathon, fl", "florida-keys"],
  ["islamorada", "florida-keys"],
  ["florida keys", "florida-keys"],
  ["st. augustine", "st-augustine"],
  ["saint augustine", "st-augustine"],
  ["naples", "naples"],
  ["destin", "destin-30a"],
  ["santa rosa beach", "destin-30a"],
  ["30a", "destin-30a"],
  ["las vegas", "vegas"],
  ["paradise, nv", "vegas"],
  ["new york", "nyc"],
  ["brooklyn", "nyc"],
  ["manhattan", "nyc"],
  ["frankenmuth", "frankenmuth"],
  ["wisconsin dells", "wisconsin-dells"],
  ["charleston", "charleston"],
];

function milesBetween(lat1, lng1, lat2, lng2) {
  const toRad = (n) => (Number(n) * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function guessCityFromLocation(location) {
  const s = String(location || "").toLowerCase();
  if (!s) return null;
  for (const [needle, id] of LOCATION_HINTS) {
    if (s.includes(needle)) return id;
  }
  return null;
}

export function resolvePhotographyCityId({
  cityId = null,
  location = null,
  lat = null,
  lng = null,
} = {}) {
  if (cityId) return { cityId, method: "explicit" };
  const fromLocation = guessCityFromLocation(location);
  const destinations = listDestinations()
    .map((d) => canonicalDestination(d))
    .filter((d) => d && Number.isFinite(d.hubLat) && Number.isFinite(d.hubLng));

  if (Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
    let best = null;
    for (const dest of destinations) {
      const slack = Math.max(15, Math.round((dest.radiusMiles || 40) * 0.4));
      if (!coordinatesBelongToDestination(lat, lng, dest, { slackMiles: slack })) {
        const dayTrip = (dest.radiusMiles || 40) + 50;
        const miles = milesBetween(dest.hubLat, dest.hubLng, Number(lat), Number(lng));
        if (miles <= dayTrip) {
          if (!best || miles < best.miles) {
            best = { cityId: dest.destinationId, miles, method: "geo_day_trip" };
          }
        }
        continue;
      }
      const miles = milesBetween(dest.hubLat, dest.hubLng, Number(lat), Number(lng));
      if (!best || miles < best.miles) {
        best = { cityId: dest.destinationId, miles, method: "geo_radius" };
      }
    }
    if (best) return best;
  }

  if (fromLocation) return { cityId: fromLocation, method: "location_hint" };
  return { cityId: null, method: "unmapped" };
}
