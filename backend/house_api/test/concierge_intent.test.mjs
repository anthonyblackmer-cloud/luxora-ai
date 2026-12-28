/**
 * Run: node --test backend/house_api/test/concierge_intent.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  conciergeAsksForRecommendations,
  conciergeIntentInstruction,
} from "../src/concierge_intent.mjs";
import { inventedNamedPlaces, localizedPlaceInventFallback } from "../src/concierge_locale.mjs";
import { enrichConciergeContextForDining } from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";

test("advice questions are not treated as place-list requests", () => {
  assert.equal(conciergeAsksForRecommendations("What should I wear tonight in Orlando?"), false);
  assert.equal(conciergeAsksForRecommendations("Is Orlando walkable in the evening?"), false);
  assert.equal(conciergeAsksForRecommendations("Should I book dinner ahead?"), false);
  assert.equal(conciergeAsksForRecommendations("How does Orlando compare with Charleston?"), false);
  assert.equal(conciergeAsksForRecommendations("Thanks, that helps."), false);
  assert.match(conciergeIntentInstruction("What should I wear tonight in Orlando?"), /not a request for a place list/);
});

test("recommendation questions still ask for places", () => {
  assert.equal(conciergeAsksForRecommendations("What are some great restaurants in Orlando?"), true);
  assert.equal(conciergeAsksForRecommendations("Any quiet place after dinner?"), true);
  assert.equal(conciergeAsksForRecommendations("Where should we have dinner tonight?"), true);
  assert.equal(conciergeAsksForRecommendations("Find somewhere wonderful for dinner"), true);
});

test("booking advice does not enrich the turn as dining recommendations", () => {
  const advice = enrichConciergeContextForDining({
    cityId: "orlando",
    userQuery: "Should I book dinner ahead?",
    messages: [{ role: "user", content: "Should I book dinner ahead?" }],
    context: {},
  });
  assert.equal(advice.applied, false);
  const ask = enrichConciergeContextForDining({
    cityId: "orlando",
    userQuery: "What are some great restaurants in Orlando?",
    messages: [{ role: "user", content: "What are some great restaurants in Orlando?" }],
    context: {},
  });
  assert.equal(ask.applied, true);
});

test("clothing and walkability prose is not treated as invented venues", () => {
  const clothing =
    "Evenings in Central Florida stay warm. A light layer is enough after sunset, and comfortable shoes help if you walk International Drive.";
  assert.deepEqual(inventedNamedPlaces(clothing, ["Prato"], "Orlando"), []);
  const walk =
    "Much of downtown Orlando is manageable in the evening around Lake Eola.";
  assert.deepEqual(inventedNamedPlaces(walk, ["Prato"], "Orlando"), []);
});

test("recommended unverified stops are still detected", () => {
  const reply =
    "Start your day at the iconic Fort Sumter National Monument, then stroll Rainbow Row and visit the Charleston Museum.";
  const invented = inventedNamedPlaces(
    reply,
    ["Hank's Seafood Restaurant", "Cape Romain National Wildlife Refuge"],
    "Charleston",
  );
  assert.equal(invented.includes("Fort Sumter National Monument"), true);
  assert.equal(invented.includes("Rainbow Row"), true);
  assert.equal(invented.includes("Charleston Museum"), true);
});

test("place invent fallback is localized", () => {
  const de = localizedPlaceInventFallback("de", ["Prato"]);
  assert.match(de, /geprüftem Reisewissen/);
  assert.doesNotMatch(de, /I stay with Luxora/);
});
