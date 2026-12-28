/**
 * Adaptive Option A/B itinerary engine — both options respect traveler profile.
 * A/B are distinct personalities, not a permanent parks-vs-local lock.
 * Wired to verified intelligence + catalog baseline material (prototype, no cutover).
 */
import { listExperiences } from "./knowledge_store.mjs";
import { loadCatalogTitles } from "./catalog_index.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";

export const ENGINE_SCHEMA = "luxora_intelligence_itinerary_engine_v2";

const PARK_RE =
  /disney|universal|magic kingdom|epcot|islands of adventure|seaworld|animal kingdom|hollywood/i;

/** Curated iconic anchors used when profile wants parks / first-timer energy. */
const ICONIC_PARK = [
  {
    id: "classic_mk",
    name: "Magic Kingdom (Walt Disney World)",
    why: "Flagship first-timer park day — high energy, long day.",
    bestFor: ["families", "first_timers", "theme_parks"],
    notIdealFor: ["avoid_theme_parks", "quiet"],
    practical: { typicalDurationHours: 10, rainFriendly: false, costBand: "high" },
    geoClass: "nearby_experience",
    catalogEstablished: true,
  },
  {
    id: "classic_ioa",
    name: "Universal Islands of Adventure",
    why: "Thrill + immersive lands for park-focused travelers.",
    bestFor: ["thrill_seekers", "families_tweens", "theme_parks"],
    notIdealFor: ["avoid_theme_parks", "toddlers_only"],
    practical: { typicalDurationHours: 10, rainFriendly: false, costBand: "high" },
    geoClass: "nearby_experience",
    catalogEstablished: true,
  },
];

const ICONIC_NON_PARK_CATALOG = [
  {
    id: "cat_eola",
    name: "Lake Eola Park",
    why: "Downtown Orlando lake loop — free, central, easy evening stroll.",
    bestFor: ["families", "couples", "preferLocal", "short_visits"],
    practical: { typicalDurationHours: 1.5, rainFriendly: false, costBand: "free" },
    geoClass: "primary_destination",
    catalogEstablished: true,
  },
  {
    id: "cat_leu",
    name: "Harry P. Leu Gardens",
    why: "Established Orlando botanical gardens from the curated catalog.",
    bestFor: ["couples", "nature", "photography", "families"],
    practical: { typicalDurationHours: 2, rainFriendly: false, costBand: "low" },
    geoClass: "primary_destination",
    catalogEstablished: true,
  },
  {
    id: "cat_morse",
    name: "Morse Museum — Tiffany glass",
    why: "Indoor Winter Park museum — strong rainy-day / culture fit.",
    bestFor: ["culture", "couples", "rainy_day", "adults"],
    practical: { typicalDurationHours: 2, rainFriendly: true, costBand: "moderate" },
    geoClass: "nearby_experience",
    catalogEstablished: true,
  },
  {
    id: "cat_boat",
    name: "Winter Park Scenic Boat Tour",
    why: "Classic Winter Park lakes tour from the existing catalog.",
    bestFor: ["couples", "families", "first_timers", "photography"],
    practical: { typicalDurationHours: 1.5, rainFriendly: false, costBand: "moderate" },
    geoClass: "nearby_experience",
    catalogEstablished: true,
  },
  {
    id: "cat_park_ave",
    name: "Winter Park · Park Avenue favorite",
    why: "Catalog dining / stroll corridor in Winter Park.",
    bestFor: ["foodie", "couples", "preferLocal", "evening"],
    practical: { typicalDurationHours: 2, rainFriendly: true, costBand: "moderate" },
    geoClass: "nearby_experience",
    catalogEstablished: true,
  },
  {
    id: "cat_springs",
    name: "Rock Springs at Kelly Park",
    why: "Catalog spring day for heat / outdoors travelers.",
    bestFor: ["families", "outdoors", "summer_heat", "active"],
    practical: { typicalDurationHours: 4, rainFriendly: false, costBand: "low" },
    geoClass: "nearby_experience",
    catalogEstablished: true,
  },
  {
    id: "cat_idrive",
    name: "International Drive dinner cluster",
    why: "Convenient tourist-corridor dining after a dense day.",
    bestFor: ["convenience", "families", "theme_parks"],
    practical: { typicalDurationHours: 2, rainFriendly: true, costBand: "moderate" },
    geoClass: "primary_destination",
    catalogEstablished: true,
  },
];

function wantsParks(profile = {}) {
  if (profile.avoidThemeParks) return false;
  const tags = [
    ...(profile.priorities || []),
    ...(profile.travelerTypes || []),
  ].map((x) => String(x).toLowerCase());
  return tags.some((t) =>
    /theme_park|parks|disney|universal|first_timer|thrill/.test(t),
  );
}

function profileMatchScore(exp, profile = {}) {
  let score = 0;
  const likes = new Set(
    [...(profile.priorities || []), ...(profile.travelerTypes || [])].map((x) =>
      String(x).toLowerCase(),
    ),
  );
  for (const tag of exp.bestFor || []) {
    if (likes.has(String(tag).toLowerCase())) score += 3;
  }
  for (const tag of exp.notIdealFor || []) {
    if (likes.has(String(tag).toLowerCase())) score -= 4;
  }
  if (profile.rainLikely && exp.practical?.rainFriendly === true) score += 4;
  if (profile.rainLikely && exp.practical?.rainFriendly === false) score -= 2;
  if (profile.avoidThemeParks && PARK_RE.test(exp.name || "")) score -= 20;
  if (profile.preferLocal && exp.outsideExistingCatalog) score += 1;
  if (exp.itineraryReady || exp.operationalFactsVerified) score += 2;
  if (exp.catalogEstablished) score += 1;
  if (profile.noCar && exp.practical?.carHelpful === true) score -= 2;
  if (profile.budget === "low" && /high/.test(exp.practical?.costBand || ""))
    score -= 3;
  if (profile.budget === "low" && /free|low/.test(exp.practical?.costBand || ""))
    score += 2;
  return score;
}

function toItem(exp) {
  return {
    name: exp.name,
    whySelected: exp.whySpecial || exp.why || null,
    bestFor: exp.bestFor || [],
    notIdealFor: exp.notIdealFor || [],
    practical: exp.practical || null,
    geoClass: exp.geo?.class || exp.geoClass || null,
    neighborhood: exp.neighborhood || exp.practical?.area || null,
    sourceExperienceId: exp.id || null,
    outsideExistingCatalog: exp.outsideExistingCatalog === true,
    discoveryOrigin: exp.discoveryOrigin || exp.source || null,
    catalogEstablished: exp.catalogEstablished === true,
    operationalFactsVerified: exp.operationalFactsVerified === true,
    sentimentVerified: exp.sentimentVerified === true,
    locked: exp.locked === true,
  };
}

function dayBlock(title, items, rationale) {
  return {
    title,
    rationale,
    items: items.map(toItem),
  };
}

function isUsablePlace(e) {
  if (!e || e.rejected) return false;
  if (isExcludedFromCustomerRecommendations(e.name, e.cityId, e)) return false;
  if (isChromeCandidate(e.name) || !looksLikePlaceName(e.name)) return false;
  if (/breaking news|win a trip|report a problem|interactive map/i.test(e.name || ""))
    return false;
  if (/marriott|hilton|aloft|hotel|inn & suites|best western/i.test(e.name || ""))
    return false;
  return true;
}

function poolForCity(cityId, profile) {
  const verified = listExperiences(cityId).filter(
    (e) =>
      isUsablePlace(e) &&
      (e.itineraryReady === true ||
        e.operationalFactsVerified === true ||
        e.confidence === "itinerary_ready" ||
        e.lifecycle === "itinerary_eligible"),
  );
  // Orlando catalog anchors are Orlando-only. Never inject Lake Eola or
  // Magic Kingdom into Frankenmuth, Wisconsin Dells, Charleston, or other cities.
  const catalog =
    cityId === "orlando" ? ICONIC_NON_PARK_CATALOG.map((c) => ({ ...c })) : [];
  const parks =
    cityId === "orlando" && wantsParks(profile) ? ICONIC_PARK.map((p) => ({ ...p })) : [];
  return [...verified, ...catalog, ...parks];
}

function pickScored(pool, profile, limit, { preferDiscovery = false, preferCatalog = false, excludeIds = new Set(), locked = [] } = {}) {
  const scored = pool
    .filter((e) => !excludeIds.has(e.id) && !excludeIds.has(e.name))
    .map((e) => {
      let score = profileMatchScore(e, profile);
      const gc = e.geo?.class || e.geoClass;
      if (preferDiscovery && e.outsideExistingCatalog) score += 2;
      if (preferDiscovery && e.discoveryOrigin) score += 1;
      if (preferCatalog && e.catalogEstablished) score += 2;
      if (profile.wantDayTrip && (gc === "regional_excursion" || gc === "extended_day_trip"))
        score += 2;
      if (gc === "extended_day_trip" && profile.halfDayOnly) score -= 5;
      return { e, score, gc };
    })
    .filter((x) => x.score > -8)
    .sort((a, b) => b.score - a.score);

  const picked = [...locked];
  const usedNames = new Set(picked.map((p) => p.name));
  const classUsed = new Set(
    picked.map((p) => p.geo?.class || p.geoClass).filter(Boolean),
  );
  let farTripUsed = picked.some((p) => {
    const g = p.geo?.class || p.geoClass;
    return g === "extended_day_trip" || g === "regional_excursion";
  });
  let parkUsed = picked.some((p) => PARK_RE.test(p.name || ""));

  for (const row of scored) {
    if (picked.length >= limit) break;
    if (usedNames.has(row.e.name)) continue;
    const isFar =
      row.gc === "extended_day_trip" || row.gc === "regional_excursion";
    const isPark = PARK_RE.test(row.e.name || "");
    // Do not pack a full park day with a distant regional/coastal trip
    if (isFar && parkUsed) continue;
    if (isPark && farTripUsed) continue;
    if (isFar && farTripUsed) continue;
    if (
      picked.length >= 2 &&
      row.gc &&
      classUsed.has(row.gc) &&
      scored.some((s) => s.gc && !classUsed.has(s.gc) && s.score > -2)
    ) {
      continue;
    }
    picked.push(row.e);
    usedNames.add(row.e.name);
    if (row.gc) classUsed.add(row.gc);
    if (isFar) farTripUsed = true;
    if (isPark) parkUsed = true;
  }
  // Second pass may fill remaining slots but MUST keep park↔far-trip exclusion.
  if (picked.length < limit) {
    for (const row of scored) {
      if (picked.length >= limit) break;
      if (usedNames.has(row.e.name)) continue;
      const isFar =
        row.gc === "extended_day_trip" || row.gc === "regional_excursion";
      const isPark = PARK_RE.test(row.e.name || "");
      const nameFar = /deleon|de leon|wekiwa|blue spring|kelly park|cocoa beach/i.test(
        row.e.name || "",
      );
      if ((isFar || nameFar) && parkUsed) continue;
      if (isPark && (farTripUsed || nameFar)) continue;
      if ((isFar || nameFar) && farTripUsed) continue;
      picked.push(row.e);
      usedNames.add(row.e.name);
      if (isFar || nameFar) farTripUsed = true;
      if (isPark) parkUsed = true;
    }
  }
  return picked;
}

/**
 * Build two preference-respecting options with distinct personalities:
 * A — more iconic / established / popular-path for this traveler
 * B — more discovery / local / unique-path for this traveler
 * Neither is permanently locked to parks or locals.
 */
export function generateOptionAB(cityId, profile = {}, { days = 2, locks = [] } = {}) {
  const pool = poolForCity(cityId, profile);
  const lockedExps = locks
    .map((idOrName) =>
      pool.find((e) => e.id === idOrName || e.name === idOrName),
    )
    .filter(Boolean)
    .map((e) => ({ ...e, locked: true }));

  const parksOn = wantsParks(profile);
  const optionA = {
    id: "option_a",
    label: parksOn
      ? "Option A — Iconic Orlando path"
      : "Option A — Established favorites path",
    personality: parksOn
      ? "Iconic / high-energy path aligned to your preferences (may include parks when you want them)."
      : "Established catalog favorites and verified staples matched to your preferences — not a forced park day.",
    days: [],
  };
  const optionB = {
    id: "option_b",
    label: "Option B — Discovery / local-character path",
    personality:
      "Independently researched local and regional character — still respects your park / rain / budget preferences.",
    days: [],
  };

  const usedA = new Set();
  const usedB = new Set();

  for (let d = 1; d <= days; d++) {
    let aSeed = d === 1 ? lockedExps : [];
    // When traveler wants parks, seed Option A with an iconic park day
    if (parksOn && d === 1 && !aSeed.length) {
      aSeed = [ICONIC_PARK[0]];
    } else if (parksOn && d === 2 && !aSeed.length) {
      aSeed = [ICONIC_PARK[1]];
    }
    const aItems = pickScored(pool, profile, 3, {
      preferCatalog: true,
      preferDiscovery: false,
      excludeIds: usedA,
      locked: aSeed,
    });
    for (const it of aItems) {
      usedA.add(it.id || it.name);
      usedA.add(it.name);
    }

    // Thrill / park seekers: Option B may discover, but must not abandon parks entirely
    // (that produced preference_fit losses vs catalog baseline in fair eval).
    let bLocked = d === 1 ? lockedExps : [];
    if (parksOn && d === 1 && !bLocked.length) {
      bLocked = [ICONIC_PARK[0]];
    } else if (parksOn && d === 2 && !bLocked.length) {
      bLocked = [ICONIC_PARK[1] || ICONIC_PARK[0]];
    }
    const bItems = pickScored(pool, profile, 3, {
      preferDiscovery: !parksOn,
      preferCatalog: false,
      excludeIds: usedB,
      locked: bLocked,
    });
    // Ensure B diverges from A when possible (without park+far stacking)
    const aNames = new Set(aItems.map((i) => i.name));
    let bFinal = bItems.filter((i) => !aNames.has(i.name));
    if (bFinal.length < 2) {
      bFinal = pickScored(pool, profile, 3, {
        preferDiscovery: !parksOn,
        excludeIds: new Set([...aNames, ...usedB]),
        locked: bLocked,
      });
    }
    if (!bFinal.length) bFinal = bItems;
    for (const it of bFinal) {
      usedB.add(it.id || it.name);
      usedB.add(it.name);
    }

    optionA.days.push(
      dayBlock(
        `Day ${d}`,
        aItems,
        parksOn
          ? `Iconic park-capable day ${d} matched to traveler priorities.`
          : "Established favorites day matched to traveler priorities.",
      ),
    );
    optionB.days.push(
      dayBlock(
        `Day ${d}`,
        bFinal,
        parksOn
          ? "Alternate discovery / local-character day — still allowed to include parks if they fit, without distant trip stacking."
          : "Discovery / local-character day — same preference constraints as Option A.",
      ),
    );
  }

  const usedIds = new Set();
  for (const day of [...optionA.days, ...optionB.days]) {
    for (const it of day.items) {
      if (it.sourceExperienceId && it.outsideExistingCatalog)
        usedIds.add(it.sourceExperienceId);
    }
  }

  return {
    schema: ENGINE_SCHEMA,
    atUtc: new Date().toISOString(),
    cityId,
    profile,
    optionA,
    optionB,
    distinctiveness: {
      sharedItemNames: sharedNames(optionA, optionB),
      optionBUsesDiscoveries: [...usedIds].length > 0,
      discoveryExperienceIdsUsed: [...usedIds],
      note: "Both options respect traveler preferences; personalities differ (iconic/established vs discovery/local).",
    },
    customerOps: {
      smartSwap: true,
      wholeDaySwap: true,
      lockedFavorites: true,
      combineFromBoth: true,
      selectiveRegeneration: true,
      weatherAware: true,
      todayViewReady: true,
    },
    productionCutover: false,
  };
}

function sharedNames(a, b) {
  const aSet = new Set(
    (a.days || []).flatMap((d) => (d.items || []).map((i) => i.name)),
  );
  return (b.days || [])
    .flatMap((d) => (d.items || []).map((i) => i.name))
    .filter((n) => aSet.has(n));
}

/** Original / catalog-only Luxora-style itinerary for fair comparative baseline. */
export function generateCatalogBaseline(cityId, profile = {}, { days = 2 } = {}) {
  const pool = [
    ...(wantsParks(profile) ? ICONIC_PARK : []),
    ...ICONIC_NON_PARK_CATALOG,
  ];
  // Tight catalog augment — attractions only, no hotels/spa chains/feed fluff
  try {
    const cat = loadCatalogTitles();
    const allow =
      /^(lake eola|harry p\.? leu|morse museum|winter park scenic|rock springs|blue spring|de leon|cocoa beach pier|bok tower|disney springs)$/i;
    for (const title of cat.titles) {
      if (!allow.test(title) && !/^Winter Park · Park Avenue/i.test(title)) continue;
      if (pool.some((p) => p.name === title)) continue;
      if (!looksLikePlaceName(title) || isChromeCandidate(title)) continue;
      pool.push({
        id: `cat_${title.slice(0, 40)}`,
        name: title,
        why: "Existing Luxora curated catalog place.",
        bestFor: ["first_timers", "families", "couples", "culture", "nature"],
        practical: {
          rainFriendly: /museum/i.test(title),
          costBand: /eola/i.test(title) ? "free" : "moderate",
        },
        catalogEstablished: true,
        geoClass: "primary_destination",
      });
    }
  } catch {
    /* catalog optional */
  }

  const itinerary = {
    id: "baseline_catalog",
    label: "Original Luxora catalog-forward itinerary",
    days: [],
  };
  const used = new Set();
  for (let d = 1; d <= days; d++) {
    const items = pickScored(pool, profile, 3, { preferCatalog: true, excludeIds: used });
    for (const it of items) {
      used.add(it.id || it.name);
      used.add(it.name);
    }
    itinerary.days.push(
      dayBlock(`Day ${d}`, items, "Catalog-based day respecting traveler preferences."),
    );
  }
  return {
    schema: "luxora_catalog_baseline_v1",
    atUtc: new Date().toISOString(),
    cityId,
    profile,
    itinerary,
    productionCutover: false,
  };
}

export function markExperiencesUsedInItinerary(cityId, experienceIds, upsertFn) {
  const set = new Set(experienceIds || []);
  for (const exp of listExperiences(cityId)) {
    if (!set.has(exp.id)) continue;
    upsertFn(cityId, {
      ...exp,
      usedInItineraryCount: (exp.usedInItineraryCount || 0) + 1,
      lastUsedInItineraryAtUtc: new Date().toISOString(),
    });
  }
}
