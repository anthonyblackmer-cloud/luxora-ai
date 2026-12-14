/**
 * Run: node --test backend/house_api/src/luxora_intelligence/test_knowledge_bridge.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildSystemPrompt } from "../system_prompt.mjs";
import {
  isInExistingCatalog,
  resolveCatalogPlace,
} from "./catalog_index.mjs";
import {
  buildVerifiedPlacesOverlay,
  persistPlacesOverlay,
  buildVerifiedKnowledgeHints,
} from "./knowledge_bridge.mjs";
import {
  backupIntelligenceStore,
  ensureEnrollmentOnDisk,
} from "./knowledge_store.mjs";

test("catalog index includes major attractions (Wekiwa)", () => {
  assert.equal(isInExistingCatalog("Wekiwa Springs State Park"), true);
  const anchor = resolveCatalogPlace("Wekiwa Springs State Park");
  assert.ok(anchor?.lat);
  assert.ok(anchor?.lng);
});

test("system prompt allows verified intelligence; forbids fabrication", () => {
  const prompt = buildSystemPrompt({
    cityId: "orlando",
    cityName: "Orlando",
    region: "Florida",
    locale: "en",
    places: [
      {
        title: "Lake Eola Park",
        category: "nature",
        location: "Downtown",
        moodTags: ["romantic"],
      },
    ],
    verifiedIntelligencePlaces: [
      {
        title: "Mead Botanical Garden",
        category: "garden_nature",
        location: "Winter Park",
        moodTags: ["nature"],
        source: "intelligence_verified",
      },
    ],
  });
  assert.match(prompt, /verified destination knowledge/i);
  assert.match(prompt, /Never invent venues/i);
  assert.doesNotMatch(prompt, /Recommend only from the curated place list/);
  assert.match(prompt, /Mead Botanical Garden/);
  assert.match(prompt, /Lake Eola Park/);
});

test("places overlay never emits trusted catalog ids", () => {
  ensureEnrollmentOnDisk();
  const overlay = buildVerifiedPlacesOverlay({ cityIds: ["orlando"] });
  assert.ok(overlay.schema.includes("places_overlay"));
  for (const p of overlay.places) {
    assert.ok(String(p.external_id).startsWith("intel-"));
    assert.notEqual(p.external_id.startsWith("place-"), true);
    assert.ok(Number.isFinite(p.latitude));
    assert.ok(Number.isFinite(p.longitude));
    assert.ok((p.mood_tags || []).includes("intelligence_verified"));
  }
  // Outside-catalog verified with anchors should appear
  const names = overlay.places.map((p) => p.title);
  assert.ok(
    names.includes("Mead Botanical Garden") ||
      names.includes("Kraft Azalea Garden") ||
      names.includes("East End Market"),
    `expected outside-catalog verified place, got ${names.join(", ")}`,
  );
});

test("persist overlay + backup", () => {
  const { overlay, latestPath } = persistPlacesOverlay();
  assert.ok(overlay.placeCount >= 1);
  assert.ok(latestPath.includes("places_overlay_latest.json"));
  const backup = backupIntelligenceStore({ label: "test" });
  assert.equal(backup.schema, "luxora_intelligence_backup_v1");
});

test("verified knowledge hints for concierge", () => {
  const hints = buildVerifiedKnowledgeHints("orlando", { limit: 20 });
  assert.ok(hints.length >= 1);
  assert.ok(hints.every((h) => h.verified === true));
});
