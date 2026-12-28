/**
 * Run: node --test backend/house_api/test/concierge_locale.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildSystemPrompt } from "../src/system_prompt.mjs";
import {
  detectUtteranceLocale,
  inventedNamedPlaces,
  languagePromptLines,
  localizedDiningInventFallback,
  localizedPlaceInventFallback,
  normalizeLocale,
  replyMatchesLocale,
} from "../src/concierge_locale.mjs";

test("normalizeLocale keeps supported app languages", () => {
  assert.equal(normalizeLocale("de-DE"), "de");
  assert.equal(normalizeLocale("DE"), "de");
  assert.equal(normalizeLocale("pt_BR"), "pt");
  assert.equal(normalizeLocale("xx"), "en");
  assert.equal(normalizeLocale(""), "en");
});

test("system prompt requires a single language matching the traveler", () => {
  const prompt = buildSystemPrompt({
    cityId: "orlando",
    cityName: "Orlando",
    region: "Florida",
    locale: "de",
    places: [],
  });
  assert.match(prompt, /CONVERSATION LANGUAGE \(mandatory\)/);
  assert.match(prompt, /language the traveler is using/);
  assert.match(prompt, /Do not mix languages/);
  assert.match(prompt, /German/);
  assert.doesNotMatch(prompt, /Respond in locale: de/);
  assert.ok(languagePromptLines("de").some((line) => line.includes("German")));
});

test("German speech is detected even when the app locale is English", () => {
  assert.equal(
    detectUtteranceLocale(
      "Kannst du mir ein paar gute Restaurants in Orlando empfehlen?",
      "en",
    ),
    "de",
  );
  assert.equal(
    detectUtteranceLocale("What are some great restaurants in Orlando?", "de"),
    "en",
  );
  assert.equal(detectUtteranceLocale("ok", "de"), "de");
});

test("English restaurant copy fails German locale check", () => {
  const english =
    "Orlando boasts a vibrant dining scene with a variety of fantastic options. Here are a few standout choices for you to consider this evening.";
  assert.equal(replyMatchesLocale(english, "de"), false);
});

test("German restaurant copy with English venue names passes", () => {
  const german =
    "Natürlich! Hier sind einige wunderbare Restaurants in Orlando, die du ausprobieren solltest. **California Grill** bietet einen atemberaubenden Blick, und **The Osprey Tavern** ist ein verstecktes Juwel für Feinschmecker.";
  assert.equal(replyMatchesLocale(german, "de"), true);
});

test("Spanish and Japanese replies match their locales", () => {
  assert.equal(
    replyMatchesLocale(
      "Claro. Aquí tienes algunas opciones excelentes para cenar en Orlando, con un ambiente romántico y una cocina muy cuidada.",
      "es",
    ),
    true,
  );
  assert.equal(
    replyMatchesLocale(
      "もちろんです。オーランドで夕食におすすめのレストランをいくつかご案内します。落ち着いた雰囲気のお店が中心です。",
      "ja",
    ),
    true,
  );
  assert.equal(
    replyMatchesLocale(
      "Here are a few excellent dinner options in Orlando with a romantic atmosphere.",
      "ja",
    ),
    false,
  );
});

test("dining invent fallback is localized", () => {
  const de = localizedDiningInventFallback("de", ["Prato", "The Osprey Tavern"]);
  assert.match(de, /geprüfter Restaurantliste/);
  assert.match(de, /Prato/);
  assert.doesNotMatch(de, /I stay with Luxora/);
  const thin = localizedDiningInventFallback("de", []);
  assert.match(thin, /erfinde ich keine Restaurantnamen/);
});

test("unverified named attractions are detected against the allowlist", () => {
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
  const verified = inventedNamedPlaces(
    "Visit Mt. Olympus Water & Theme Park and Natural Bridge State Park.",
    ["Mt. Olympus Water & Theme Park", "Natural Bridge State Park"],
    "Wisconsin Dells",
  );
  assert.equal(verified.length, 0);
  assert.match(localizedPlaceInventFallback("en", []), /won’t invent/);
});
