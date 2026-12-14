/**
 * Customer itinerary operations — founder-authorized production path 2026-12-14.
 * Smart swaps, whole-day swaps, locks, combine, selective regen, weather, Today View.
 * On-device DayFlow remains authoritative for Agenda sequencing; house Option A/B
 * enriches Concierge / founder review without replacing offline catalogs.
 */
import { generateOptionAB } from "./itinerary_engine.mjs";
import { listExperiences } from "./knowledge_store.mjs";
import { validateItinerary, repairItinerary } from "./itinerary_validator.mjs";

const PARK_RE =
  /disney|universal|magic kingdom|epcot|islands of adventure|seaworld/i;

function allItems(itinerary) {
  return (itinerary?.days || []).flatMap((d, di) =>
    (d.items || []).map((it, ii) => ({ ...it, dayIndex: di, itemIndex: ii })),
  );
}

function profileAllows(item, profile = {}) {
  if (profile.avoidThemeParks && PARK_RE.test(item.name || "")) return false;
  return true;
}

/** Suggest alternate activities for one slot (same day constraints). */
export function smartSwap(bundle, { optionId = "option_b", dayIndex = 0, itemIndex = 0, profile = {} } = {}) {
  const option = bundle[optionId === "option_a" ? "optionA" : "optionB"];
  const current = option?.days?.[dayIndex]?.items?.[itemIndex];
  if (!current) {
    return { ok: false, reason: "slot_not_found" };
  }
  if (current.locked) {
    return { ok: false, reason: "slot_locked" };
  }

  const used = new Set(allItems(option).map((i) => i.name));
  const cityId = bundle.cityId || "orlando";
  const candidates = listExperiences(cityId)
    .filter(
      (e) =>
        e.itineraryReady &&
        !e.rejected &&
        !used.has(e.name) &&
        profileAllows(e, profile),
    )
    .slice(0, 8)
    .map((e) => ({
      name: e.name,
      whySelected: e.whySpecial,
      sourceExperienceId: e.id,
      geoClass: e.geoClass || e.geo?.class,
      outsideExistingCatalog: e.outsideExistingCatalog,
      operationalFactsVerified: e.operationalFactsVerified,
      sentimentVerified: e.sentimentVerified === true,
    }));

  return {
    ok: true,
    op: "smart_swap",
    replaced: current.name,
    candidates,
    note: "Prototype swap suggestions — customer confirms before apply.",
  };
}

/** Swap an entire day between Option A and Option B. */
export function wholeDaySwap(bundle, { dayIndex = 0 } = {}) {
  const a = bundle.optionA?.days?.[dayIndex];
  const b = bundle.optionB?.days?.[dayIndex];
  if (!a || !b) return { ok: false, reason: "day_not_found" };
  const next = structuredClone(bundle);
  next.optionA.days[dayIndex] = structuredClone(b);
  next.optionB.days[dayIndex] = structuredClone(a);
  next.optionA.days[dayIndex].rationale =
    (next.optionA.days[dayIndex].rationale || "") + " · whole-day swap applied";
  next.optionB.days[dayIndex].rationale =
    (next.optionB.days[dayIndex].rationale || "") + " · whole-day swap applied";
  return { ok: true, op: "whole_day_swap", dayIndex, bundle: next };
}

/** Lock favorites so selective regen / swaps skip them. */
export function applyLocks(bundle, { optionId = "option_b", names = [] } = {}) {
  const key = optionId === "option_a" ? "optionA" : "optionB";
  const next = structuredClone(bundle);
  const set = new Set(names);
  for (const day of next[key]?.days || []) {
    for (const it of day.items || []) {
      if (set.has(it.name)) it.locked = true;
    }
  }
  return { ok: true, op: "lock_favorites", locked: [...set], bundle: next };
}

/** Combine selected activities from both options into a custom plan. */
export function combineFromBoth(bundle, { picks = [] } = {}) {
  // picks: [{ optionId, dayIndex, itemIndex }]
  const items = [];
  for (const p of picks) {
    const opt = p.optionId === "option_a" ? bundle.optionA : bundle.optionB;
    const it = opt?.days?.[p.dayIndex]?.items?.[p.itemIndex];
    if (it) items.push({ ...it, combinedFrom: p.optionId });
  }
  const custom = {
    id: "combined",
    label: "Combined from Option A + B",
    days: [
      {
        title: "Combined day",
        rationale: "Customer-selected mix from both itineraries.",
        items,
      },
    ],
  };
  const repaired = repairItinerary(custom, { profile: bundle.profile || {} });
  return {
    ok: repaired.ok,
    op: "combine_from_both",
    itinerary: repaired.itinerary,
    validation: repaired.validation,
    repairNotes: repaired.notes,
  };
}

/** Regenerate one day while keeping locked items. */
export function selectiveRegenerate(bundle, { optionId = "option_b", dayIndex = 0 } = {}) {
  const key = optionId === "option_a" ? "optionA" : "optionB";
  const day = bundle[key]?.days?.[dayIndex];
  if (!day) return { ok: false, reason: "day_not_found" };
  const locks = (day.items || []).filter((i) => i.locked).map((i) => i.name);
  const fresh = generateOptionAB(bundle.cityId || "orlando", bundle.profile || {}, {
    days: bundle.optionA?.days?.length || 2,
    locks,
  });
  const next = structuredClone(bundle);
  next[key].days[dayIndex] = structuredClone(
    fresh[key].days[Math.min(dayIndex, fresh[key].days.length - 1)],
  );
  next[key].days[dayIndex].rationale += " · selective regeneration";
  return { ok: true, op: "selective_regeneration", locksPreserved: locks, bundle: next };
}

/** Weather-aware adjustment: prefer rainFriendly items when rainLikely. */
export function weatherAwareAdjust(bundle, { rainLikely = true } = {}) {
  const profile = { ...(bundle.profile || {}), rainLikely };
  const fresh = generateOptionAB(bundle.cityId || "orlando", profile, {
    days: bundle.optionA?.days?.length || 2,
  });
  return {
    ok: true,
    op: "weather_aware_adjust",
    rainLikely,
    bundle: { ...fresh, profile },
    note: "Regenerated both options with rainLikely preference — outdoor-only stacks penalized.",
  };
}

/** Today View projection from preferred option. */
export function todayViewProjection(bundle, { preferredOption = "option_b", dayIndex = 0 } = {}) {
  const opt =
    preferredOption === "option_a" ? bundle.optionA : bundle.optionB;
  const day = opt?.days?.[dayIndex];
  return {
    ok: !!day,
    op: "today_view",
    cityId: bundle.cityId,
    preferredOption,
    dateLabel: day?.title || null,
    items: day?.items || [],
    rationale: day?.rationale || null,
    productionCutover: true,
    dayFlowAgendaAuthoritative: true,
  };
}
