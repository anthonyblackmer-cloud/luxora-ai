/**
 * Run: node --test backend/house_api/test/knowledge_maintenance.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { enrichConciergeContextForDining } from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";
import { diningVenueFacts, isClosedOrStaleDiningName } from "../src/luxora_intelligence/dining_venue_facts.mjs";
import {
  detectOperatingSignals,
  evaluateCustomerEligibility,
  historicalRecordFor,
  inheritMaintenanceGatesForNewDestination,
  inventoryDeficiencies,
  isExcludedFromCustomerRecommendations,
  loadDestinationCatalog,
  runKnowledgeMaintenancePass,
  upsertMaintenanceFact,
} from "../src/luxora_intelligence/knowledge_maintenance.mjs";
import { buildVerifiedPlacesOverlay } from "../src/luxora_intelligence/knowledge_bridge.mjs";
import { generateAutonomousQuestions } from "../src/luxora_intelligence/research_questions.mjs";

const NEW_DEST = {
  destinationId: "maint-preview-city",
  city: "Preview Harbor",
  region: "Florida",
  country: "United States",
  geo: { hubLat: 27.95, hubLng: -82.45, radiusMiles: 25 },
};

describe("operating status detection", () => {
  it("detects permanent closure and ignores weekday closures", () => {
    const closed = detectOperatingSignals(
      "Luma on Park permanently closed in September 2020.",
      "Luma on Park",
    );
    assert.equal(closed.status, "closed");
    const weekly = detectOperatingSignals(
      "Se7en Bites is closed Monday–Wednesday and open Thursday–Sunday.",
      "Se7en Bites",
    );
    assert.equal(weekly.status, "unknown");
  });

  it("detects rebranding and relocation from evidence text", () => {
    const rebrand = detectOperatingSignals(
      "The hotel restaurant formerly named The Boheme was renamed Libra.",
      "The Boheme",
    );
    assert.equal(rebrand.status, "rebranded");
    const moved = detectOperatingSignals(
      "Norman's relocated to 7924 Via Dellagio Way after leaving Grande Lakes.",
      "Norman's",
    );
    assert.equal(moved.status, "relocated");
  });
});

describe("historical retention and customer exclusion", () => {
  it("keeps Orlando dining-quality closed names excluded and historically recorded", () => {
    assert.equal(isClosedOrStaleDiningName("Luma on Park"), true);
    assert.equal(diningVenueFacts("Luma on Park")?.status, "closed");
    runKnowledgeMaintenancePass("orlando");
    const luma = evaluateCustomerEligibility(
      { title: "Luma on Park", cityId: "orlando", category: "dining" },
      { cityId: "orlando" },
    );
    assert.equal(luma.eligible, false);
    assert.equal(luma.retainedHistorically, true);
    const history = historicalRecordFor("Luma on Park", "orlando");
    assert.equal(history.retainedHistorically, true);
    assert.equal(history.catalog?.title, "Luma on Park");
    const overlay = buildVerifiedPlacesOverlay({ cityIds: ["orlando"] });
    assert.equal(
      (overlay.places || []).some((p) => /luma on park/i.test(p.title)),
      false,
    );
  });

  it("excludes a rebranded, out-of-area, wrong-meal, and wrong-category entity", () => {
    const boheme = evaluateCustomerEligibility(
      { title: "The Boheme", cityId: "orlando", category: "dining" },
      { cityId: "orlando" },
    );
    assert.equal(boheme.eligible, false);

    const outOfArea = evaluateCustomerEligibility(
      {
        title: "Naples Italy Waterfront",
        cityId: "naples",
        category: "attraction",
        lat: 40.8518,
        lng: 14.2681,
        location: "Naples, Italy",
      },
      { cityId: "naples" },
    );
    assert.equal(outOfArea.eligible, false);
    assert.ok(outOfArea.reasons.some((r) => /off_destination/.test(r)));
    assert.equal(outOfArea.reasons.includes("operating_status_unknown"), false);

    const breakfastDomu = evaluateCustomerEligibility(
      { title: "DOMU", cityId: "orlando", category: "dining" },
      { cityId: "orlando", mealSlot: "breakfast" },
    );
    assert.equal(breakfastDomu.eligible, false);
    assert.ok(breakfastDomu.reasons.includes("wrong_meal_period"));

    const hotelAsDining = evaluateCustomerEligibility(
      {
        title: "Four Seasons Resort Orlando",
        cityId: "orlando",
        category: "hotel",
      },
      { cityId: "orlando", requestedCategory: "dining" },
    );
    assert.equal(hotelAsDining.eligible, false);
    assert.ok(hotelAsDining.reasons.includes("wrong_category"));
  });

  it("does not recommend closed dining names in Orlando breakfast or dinner lists", () => {
    const dinner = enrichConciergeContextForDining({
      cityId: "orlando",
      userQuery: "Where should we have dinner tonight?",
      messages: [{ role: "user", content: "Where should we have dinner tonight?" }],
      context: {
        places: [{ id: "dining-luma-on-park", title: "Luma on Park", category: "dining" }],
      },
    });
    const titles = (dinner.places || []).map((p) => p.title);
    assert.equal(titles.includes("Luma on Park"), false);
    assert.equal(titles.includes("The Boheme"), false);
    const breakfast = enrichConciergeContextForDining({
      cityId: "orlando",
      userQuery: "Where should we go for breakfast?",
      messages: [{ role: "user", content: "Where should we go for breakfast?" }],
      context: { places: [] },
    });
    assert.equal((breakfast.places || []).some((p) => p.title === "DOMU"), false);
  });
});

describe("destination-neutral deficiencies and enrollment", () => {
  it("loads catalog inventory beyond Orlando dining", () => {
    const miami = loadDestinationCatalog("miami");
    assert.ok(miami.some((p) => p.categoryFamily === "dining"));
    assert.ok(miami.some((p) => p.categoryFamily === "hotel" || p.category === "hotel"));
    const orlando = loadDestinationCatalog("orlando");
    assert.ok(orlando.some((p) => p.categoryFamily === "hotel"));
    assert.ok(orlando.some((p) => p.categoryFamily === "attraction"));
  });

  it("prioritizes underserved cuisines and hotel/attraction/entertainment gaps for multiple cities", () => {
    for (const cityId of ["orlando", "miami", "frankenmuth"]) {
      const def = inventoryDeficiencies(cityId);
      assert.equal(def.destinationNeutral, true);
      assert.ok(
        def.questions.some(
          (q) => q.origin === "underserved_cuisine_deficiency" || q.category === "dining",
        ),
      );
      assert.ok(def.questions.some((q) => q.category === "hotel"));
      assert.ok(def.questions.some((q) => q.category === "attraction"));
      assert.ok(def.questions.some((q) => q.category === "entertainment"));
      assert.ok(Object.prototype.hasOwnProperty.call(def.byCategory, "hotel"));
    }
    const miamiQuestions = generateAutonomousQuestions("miami", "Miami", []);
    assert.ok(
      miamiQuestions.questions.some((q) => q.origin === "category_inventory_deficiency"),
    );
  });

  it("lets a newly enrolled destination inherit the same gates without a code change", () => {
    const inherited = inheritMaintenanceGatesForNewDestination(NEW_DEST);
    assert.equal(inherited.ok, true);
    assert.equal(inherited.inheritedWithoutCodeChange, true);
    assert.equal(inherited.closedExcluded, true);
    assert.equal(inherited.outOfAreaExcluded, true);
    assert.equal(inherited.deficiencyQuestionsIncludeHotels, true);
    assert.equal(inherited.deficiencyQuestionsIncludeAttractions, true);
    assert.equal(inherited.deficiencyQuestionsIncludeEntertainment, true);
    assert.equal(inherited.deficiencyQuestionsIncludeCuisine, true);

    upsertMaintenanceFact(NEW_DEST.destinationId, {
      canonicalTitle: "Harbor Lantern Inn",
      categoryFamily: "hotel",
      status: "closed",
      recommendable: false,
      evidence: "Fixture: independently recorded closure for inheritance test",
      checkedAt: "2026-12-16",
      source: "test_fixture",
    });
    assert.equal(
      isExcludedFromCustomerRecommendations("Harbor Lantern Inn", NEW_DEST.destinationId, {
        title: "Harbor Lantern Inn",
        category: "hotel",
        cityId: NEW_DEST.destinationId,
      }),
      true,
    );
    const retained = historicalRecordFor("Harbor Lantern Inn", NEW_DEST.destinationId);
    assert.equal(retained.retainedHistorically, true);
    assert.equal(retained.fact?.status, "closed");
  });

  it("loads Miami curated dining into concierge without requiring Orlando facts", () => {
    const miami = enrichConciergeContextForDining({
      cityId: "miami",
      userQuery: "What are some great restaurants in Miami?",
      messages: [{ role: "user", content: "What are some great restaurants in Miami?" }],
      context: { places: [] },
    });
    assert.equal(miami.applied, true);
    const titles = (miami.places || []).map((p) => p.title);
    assert.ok(titles.includes("Versailles Restaurant") || titles.length >= 1);
    assert.equal(titles.includes("Luma on Park"), false);
  });
});
