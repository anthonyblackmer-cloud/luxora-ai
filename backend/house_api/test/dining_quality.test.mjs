/**
 * Run: node --test backend/house_api/test/dining_quality.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  detectDiningIntent,
  enrichConciergeContextForDining,
} from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";
import {
  diningVenueFacts,
  isClosedOrStaleDiningName,
  placeFitsDiningIntent,
  unsupportedDiningReplyClaims,
} from "../src/luxora_intelligence/dining_venue_facts.mjs";
import { corroborateDiscoveredCandidate } from "../src/luxora_intelligence/research_freedom.mjs";

function titlesFor(query) {
  const enriched = enrichConciergeContextForDining({
    cityId: "orlando",
    userQuery: query,
    messages: [{ role: "user", content: query }],
    context: {
      places: [
        { id: "dining-prato", title: "Prato", category: "dining", source: "trusted_catalog" },
        { id: "dining-luma-on-park", title: "Luma on Park", category: "dining", source: "trusted_catalog" },
      ],
    },
  });
  return (enriched.places || []).map((p) => p.title);
}

describe("dining operating status", () => {
  it("marks Luma on Park, SOCO, and DOVECOTE closed", () => {
    assert.equal(diningVenueFacts("Luma on Park")?.status, "closed");
    assert.equal(diningVenueFacts("SOCO")?.status, "closed");
    assert.equal(diningVenueFacts("DOVECOTE")?.status, "closed");
    assert.equal(isClosedOrStaleDiningName("Luma on Park"), true);
    assert.equal(isClosedOrStaleDiningName("The Boheme"), true);
  });

  it("does not keep closed restaurants in dining candidates", () => {
    const titles = titlesFor("Where should we have dinner tonight?");
    assert.equal(titles.includes("Luma on Park"), false);
    assert.equal(titles.includes("SOCO"), false);
    assert.equal(titles.includes("DOVECOTE"), false);
    assert.equal(titles.includes("The Boheme"), false);
  });

  it("rejects closed dining names during corroboration", async () => {
    const row = await corroborateDiscoveredCandidate({
      candidate: { name: "Luma on Park" },
      cityName: "Orlando",
      fetchedPages: [],
      fetchText: async () => ({ ok: false }),
    });
    assert.equal(row.rejected, true);
    assert.equal(row.rejectReason, "closed_or_stale_dining_name");
  });
});

describe("dining relevance filters", () => {
  it("treats brunch as brunch, not weekday breakfast", () => {
    assert.equal(detectDiningIntent("Best brunch spots?").mealSlot, "brunch");
    assert.equal(detectDiningIntent("Where should we go for breakfast?").mealSlot, "breakfast");
  });

  it("excludes DOMU from breakfast and keeps it eligible for brunch", () => {
    const domu = {
      title: "DOMU",
      source: "trusted_catalog",
      venueFacts: diningVenueFacts("DOMU"),
      meals: diningVenueFacts("DOMU").meals,
    };
    assert.equal(placeFitsDiningIntent(domu, { mealSlot: "breakfast", cuisines: [] }), false);
    assert.equal(placeFitsDiningIntent(domu, { mealSlot: "brunch", cuisines: [] }), true);
    const breakfast = titlesFor("Where should we go for breakfast?");
    assert.equal(breakfast.includes("DOMU"), false);
  });

  it("keeps Turkish/Mediterranean recommendations on Turkish venues", () => {
    const titles = titlesFor("Any Turkish or Mediterranean restaurants?");
    assert.ok(titles.includes("Bosphorous Turkish Cuisine"));
    assert.equal(titles.includes("SOCO"), false);
    assert.equal(titles.includes("Reyes Mezcalería"), false);
  });

  it("does not reuse the same luxury set for budget, family, and local asks", () => {
    const budget = titlesFor("Budget-friendly places to eat — not expensive.");
    const family = titlesFor("Family-friendly restaurants that work with kids.");
    const local = titlesFor("Where do locals actually eat?");
    for (const titles of [budget, family, local]) {
      assert.equal(titles.includes("California Grill"), false);
      assert.equal(titles.includes("Knife & Spoon"), false);
      assert.equal(titles.includes("Kadence"), false);
    }
    assert.ok(budget.includes("Black Bean Deli"));
    assert.ok(family.includes("Bosphorous Turkish Cuisine") || family.includes("Black Bean Deli"));
    assert.ok(local.includes("DOMU") || local.includes("Black Bean Deli") || local.includes("Hawkers Asian Street Food"));
    assert.notDeepEqual(budget.slice(0, 3), family.slice(0, 3));
    assert.notDeepEqual(budget.slice(0, 3), local.slice(0, 3));
  });

  it("matches Italian and seafood to the requested cuisine", () => {
    const italian = titlesFor("Best Italian restaurants?");
    assert.ok(italian.includes("Prato") || italian.includes("Christini's Ristorante Italiano"));
    assert.equal(italian.includes("Luma on Park"), false);
    const seafood = titlesFor("Any good seafood restaurants?");
    assert.ok(seafood.includes("Eddie V's Prime Seafood") || seafood.includes("Narcoossee's"));
    assert.equal(seafood.includes("The Capital Grille"), false);
    assert.equal(seafood.includes("The Boheme"), false);
  });

  it("still requires verified Orlando dining facts for catalog restaurants", () => {
    const unknownCatalog = {
      title: "Unverified Catalog Cafe",
      source: "trusted_catalog",
      cityId: "orlando",
    };
    assert.equal(placeFitsDiningIntent(unknownCatalog, { mealSlot: "dinner", cuisines: [] }), false);
  });

  it("flags closed names and invented DOMU sushi claims", () => {
    assert.deepEqual(
      unsupportedDiningReplyClaims("Try Luma on Park for Italian."),
      ["closed_or_stale_dining_name"],
    );
    assert.deepEqual(
      unsupportedDiningReplyClaims("DOMU offers ramen and some sushi options."),
      ["domu_sushi_claim"],
    );
  });
});
