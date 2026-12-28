#!/usr/bin/env node
/** One-shot geo + verification + overlay for backlog progress (bounded). */
import { resolveMissingGeoForEligibleCities } from "../src/luxora_intelligence/geo_resolution.mjs";
import { runVerificationPass } from "../src/luxora_intelligence/verification_pass.mjs";
import { persistPlacesOverlayAsync } from "../src/luxora_intelligence/knowledge_bridge.mjs";
import { researchEligibleCityIds } from "../src/luxora_intelligence/destination_registry.mjs";

const atStart = new Date().toISOString();
const geo = await resolveMissingGeoForEligibleCities({ limitPerCity: 35 });
const verification = [];
for (const cityId of researchEligibleCityIds().slice(0, 5)) {
  verification.push({
    cityId,
    result: await runVerificationPass({ cityId, researchBusy: false }),
  });
}
const overlay = await persistPlacesOverlayAsync({ force: true });
console.log(
  JSON.stringify(
    {
      schema: "luxora_backlog_progress_batch_v1",
      atStart,
      atEnd: new Date().toISOString(),
      geo,
      verification,
      overlay: {
        placeCount: overlay?.overlay?.placeCount ?? 0,
        atUtc: overlay?.overlay?.atUtc ?? null,
      },
    },
    null,
    2,
  ),
);