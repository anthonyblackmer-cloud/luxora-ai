/**
 * End-to-end demonstration of unified destination knowledge architecture.
 * Does NOT request production planner cutover.
 *
 * Run: node backend/house_api/src/luxora_intelligence/run_unified_architecture_demo.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSystemPrompt } from "../system_prompt.mjs";
import {
  ensureEnrollmentOnDisk,
  backupIntelligenceStore,
  INTELLIGENCE_ROOT,
} from "./knowledge_store.mjs";
import {
  persistPlacesOverlay,
  buildVerifiedKnowledgeHints,
  buildVerifiedPlacesOverlay,
} from "./knowledge_bridge.mjs";
import { isInExistingCatalog } from "./catalog_index.mjs";
import { generateOptionAB } from "./itinerary_engine.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");

const enrollment = ensureEnrollmentOnDisk();
const backup = backupIntelligenceStore({ label: "pre_unified_demo" });
const overlayResult = persistPlacesOverlay();
const overlay = overlayResult.overlay;
const hints = buildVerifiedKnowledgeHints("orlando", { limit: 12 });
const prompt = buildSystemPrompt({
  cityId: "orlando",
  cityName: "Orlando",
  region: "Florida",
  locale: "en",
  tripFeel: "relaxed local discovery",
  places: [
    {
      title: "Lake Eola Park",
      category: "nature",
      location: "Downtown Orlando",
      moodTags: ["romantic"],
    },
  ],
  verifiedIntelligencePlaces: hints.filter(
    (h) => h.source === "intelligence_verified",
  ),
});

let itinerary = null;
try {
  itinerary = generateOptionAB(
    "orlando",
    { preferLocal: true, pace: "relaxed" },
    { days: 2 },
  );
} catch (e) {
  itinerary = { error: String(e?.message || e) };
}

const evidence = {
  schema: "luxora_unified_architecture_demo_v1",
  atUtc: new Date().toISOString(),
  productionPlannerCutover: false,
  founderGatedCutover: true,
  statusLadder: {
    designed: true,
    implemented: true,
    configured: true,
    scheduled: "house_worker_when_api_running",
    executed: true,
    integrated: {
      placesOverlay: true,
      conciergePromptVerifiedKnowledge: true,
      placesRepositoryMergeOverwriteFalse: true,
      dayFlowCutover: false,
    },
    customerVerified: false,
  },
  enrollment: {
    uiSupported: enrollment.exactUiSupportedCount,
    pendingMap: enrollment.pendingCount,
  },
  backup,
  overlay: {
    placeCount: overlay.placeCount,
    sampleTitles: overlay.places.slice(0, 8).map((p) => p.title),
    noTrustedCatalogOverwrite: overlay.places.every((p) =>
      String(p.external_id).startsWith("intel-"),
    ),
    policy: overlay.policy,
  },
  catalogDedupeCheck: {
    wekiwaInCatalog: isInExistingCatalog("Wekiwa Springs State Park"),
    lakeEolaInCatalog: isInExistingCatalog("Lake Eola Park"),
  },
  concierge: {
    promptUsesVerifiedKnowledge: /verified destination knowledge/i.test(prompt),
    promptForbidsFabrication: /Never invent venues/i.test(prompt),
    promptDropsCuratedOnlyRestriction: !/Recommend only from the curated place list/.test(
      prompt,
    ),
    intelligenceHintCount: hints.filter((h) => h.source === "intelligence_verified")
      .length,
  },
  itineraryPrototype: {
    ok: !itinerary?.error,
    hasOptionA: !!itinerary?.optionA,
    hasOptionB: !!itinerary?.optionB,
    note: "Prototype /v1/intelligence/itinerary — DayFlow production cutover still founder-gated",
  },
  surfaces: {
    placesApi: "GET /v1/places merges seed + intelligence overlay",
    overlayApi: "GET /v1/intelligence/places-overlay",
    conciergeChat: "injects verifiedIntelligencePlaces into system prompt",
    flutter: "PlacesRepository merges house overlay with overwrite:false",
  },
  fairEvalNote:
    "Prior 20–0 result is not proof of superiority; fair eval v2 preserved separately",
};

const outDir = path.join(INTELLIGENCE_ROOT, "evaluations");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "unified_architecture_demo_latest.json");
fs.writeFileSync(outPath, JSON.stringify(evidence, null, 2));

// Also write a git-safe summary under docs (no runtime experience blobs)
const docsPath = path.join(
  REPO,
  "docs/engineering-memory/records/luxora-unified-architecture-demo-2026-12-14.md",
);
fs.mkdirSync(path.dirname(docsPath), { recursive: true });
fs.writeFileSync(
  docsPath,
  `# Luxora Unified Architecture Demo — 2026-12-14

**Status:** Implemented + demonstrated in controlled house environment  
**Production planner cutover:** NOT requested (founder-gated)

## Evidence

| Check | Result |
|---|---|
| Places overlay placeCount | ${evidence.overlay.placeCount} |
| Overlay ids are intel-* only | ${evidence.overlay.noTrustedCatalogOverwrite} |
| Concierge verified-knowledge prompt | ${evidence.concierge.promptUsesVerifiedKnowledge} |
| Curated-only restriction removed | ${evidence.concierge.promptDropsCuratedOnlyRestriction} |
| Fabrication forbidden | ${evidence.concierge.promptForbidsFabrication} |
| Wekiwa treated as trusted catalog | ${evidence.catalogDedupeCheck.wekiwaInCatalog} |
| Knowledge backup created | ${!!backup.backupRoot} |
| DayFlow production cutover | false |

Sample overlay titles: ${evidence.overlay.sampleTitles.join(", ") || "(none)"}

Artifact: \`.local-luxora-server/intelligence/evaluations/unified_architecture_demo_latest.json\`
`,
);

console.log(JSON.stringify(evidence, null, 2));
console.log("wrote", outPath);
console.log("wrote", docsPath);
process.exit(evidence.overlay.placeCount >= 1 && evidence.concierge.promptUsesVerifiedKnowledge ? 0 : 1);
