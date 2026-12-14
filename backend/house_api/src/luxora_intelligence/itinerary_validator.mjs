/**
 * Independent itinerary validator — separate from generation.
 * Both Option A and Option B are validated against the real traveler profile.
 */

export const VALIDATOR_SCHEMA = "luxora_intelligence_itinerary_validator_v2";

function allItems(itinerary) {
  const days = itinerary?.days || [];
  return days.flatMap((d) =>
    (d.items || []).map((it) => ({ ...it, dayTitle: d.title })),
  );
}

export function validateItinerary(itinerary, context = {}) {
  const failures = [];
  const warnings = [];
  const items = allItems(itinerary);

  if (!items.length) {
    failures.push({
      code: "empty_itinerary",
      message: "Itinerary has no activities",
    });
  }

  const names = items.map((i) => String(i.name || "").toLowerCase());
  const dupes = names.filter((n, i) => n && names.indexOf(n) !== i);
  if (dupes.length) {
    failures.push({
      code: "duplicate_activities",
      message: `Duplicate activities: ${[...new Set(dupes)].join(", ")}`,
    });
  }

  for (const it of items) {
    if (!it.name || it.name.length < 3) {
      failures.push({
        code: "missing_name",
        message: `Item missing name on ${it.dayTitle}`,
      });
    }
    if (!it.whySelected && !it.why) {
      warnings.push({
        code: "missing_why",
        message: `${it.name || "item"} lacks selection rationale`,
      });
    }
  }

  if (context.profile?.avoidThemeParks) {
    const parkHits = items.filter((i) =>
      /disney|universal|magic kingdom|epcot|islands of adventure|seaworld/i.test(
        i.name || "",
      ),
    );
    if (parkHits.length) {
      failures.push({
        code: "profile_conflict_theme_parks",
        message: `Traveler asked to avoid theme parks but itinerary includes: ${parkHits
          .map((p) => p.name)
          .join(", ")}`,
      });
    }
  }

  if (context.profile?.rainLikely) {
    const outdoorOnly = items.filter(
      (i) => i.practical && i.practical.rainFriendly === false,
    );
    if (outdoorOnly.length === items.length && items.length > 0) {
      failures.push({
        code: "no_rain_alternative",
        message:
          "Rain likely but every activity is outdoor-only — need at least one rain-friendly option",
      });
    } else if (outdoorOnly.length >= 2) {
      warnings.push({
        code: "limited_rain_cover",
        message: `${outdoorOnly.length} outdoor-only activities on a rain-likely day`,
      });
    }
  }

  const hasFarSpring = items.some((i) =>
    /deleon|de leon|wekiwa|blue spring|kelly park|cocoa beach/i.test(i.name || ""),
  );
  const hasFullPark = items.some((i) =>
    /magic kingdom|islands of adventure|epcot|hollywood|animal kingdom/i.test(
      i.name || "",
    ),
  );
  if (hasFarSpring && hasFullPark) {
    failures.push({
      code: "unrealistic_geography",
      message:
        "Full theme-park day combined with distant spring/coastal day-trip on the same itinerary block",
    });
  }

  const ok = failures.length === 0;
  return {
    schema: VALIDATOR_SCHEMA,
    atUtc: new Date().toISOString(),
    ok,
    failureCount: failures.length,
    warningCount: warnings.length,
    failures,
    warnings,
    independentOfGenerator: true,
  };
}

export function validateOptionBundle(bundle, profile = {}) {
  // Both options must respect the traveler profile — no permanent park exemption for A.
  const a = validateItinerary(bundle.optionA, { profile });
  const b = validateItinerary(bundle.optionB, { profile });
  const distinct =
    JSON.stringify(
      (bundle.optionA?.days || []).map((d) => (d.items || []).map((i) => i.name)),
    ) !==
    JSON.stringify(
      (bundle.optionB?.days || []).map((d) => (d.items || []).map((i) => i.name)),
    );

  const failures = [];
  const warnings = [...(a.warnings || []), ...(b.warnings || [])];
  if (!distinct) {
    failures.push({
      code: "options_not_distinct",
      message: "Option A and Option B are not meaningfully distinct",
    });
  }
  if (!a.ok) failures.push(...a.failures.map((f) => ({ ...f, option: "A" })));
  if (!b.ok) failures.push(...b.failures.map((f) => ({ ...f, option: "B" })));

  const preferredOption =
    a.ok && b.ok ? "A_or_B" : a.ok ? "A" : b.ok ? "B" : "neither";

  return {
    schema: VALIDATOR_SCHEMA + "_bundle",
    atUtc: new Date().toISOString(),
    ok: failures.length === 0 && a.ok && b.ok && distinct,
    optionA: a,
    optionB: b,
    preferredOption,
    distinct,
    failures,
    warnings,
  };
}
