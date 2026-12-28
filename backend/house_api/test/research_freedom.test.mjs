/**
 * Run: node --test backend/house_api/test/research_freedom.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hostnameLooksInternal,
  isPrivateOrReservedIp,
  assertPublicHttpUrl,
} from "../src/luxora_intelligence/secure_public_fetch.mjs";
import {
  isChromeCandidate,
  looksLikePlaceName,
} from "../src/luxora_intelligence/candidate_quality.mjs";
import {
  assessProposalSafety,
  pickFairNextCity,
  corroborateDiscoveredCandidate,
  adaptiveFetchBudget,
} from "../src/luxora_intelligence/research_freedom.mjs";
import { pickNextCity } from "../src/luxora_intelligence/research_worker.mjs";
import { classifyDiscoveredUrl } from "../src/luxora_intelligence/destination_source_discovery.mjs";
import { enrichConciergeContextForDining } from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";
import { honestResearchMetrics } from "../src/luxora_intelligence/research_freedom.mjs";

describe("secure public fetch gates", () => {
  it("blocks internal and private targets", async () => {
    assert.equal(hostnameLooksInternal("localhost"), true);
    assert.equal(hostnameLooksInternal("127.0.0.1"), true);
    assert.equal(isPrivateOrReservedIp("10.0.0.8"), true);
    assert.equal(isPrivateOrReservedIp("192.168.1.9"), true);
    assert.equal(isPrivateOrReservedIp("8.8.8.8"), false);
    const local = await assertPublicHttpUrl("http://127.0.0.1/secret");
    assert.equal(local.ok, false);
    const file = await assertPublicHttpUrl("file:///etc/passwd");
    assert.equal(file.ok, false);
  });
});

describe("candidate quality", () => {
  it("rejects navigation chrome and keeps named restaurants", () => {
    assert.equal(isChromeCandidate("Actions Read Edit View"), true);
    assert.equal(isChromeCandidate("Best Of Orlando"), true);
    assert.equal(isChromeCandidate("About"), true);
    assert.equal(looksLikePlaceName("About"), false);
    assert.equal(looksLikePlaceName("Prato"), true);
    assert.equal(looksLikePlaceName("Domu East End"), true);
    assert.equal(looksLikePlaceName("Yami Cafe"), true);
    assert.equal(isChromeCandidate("Site Footer"), true);
    assert.equal(isChromeCandidate("Quick Links"), true);
    assert.equal(looksLikePlaceName("Seafood"), false);
    assert.equal(looksLikePlaceName("Cooper&#x2019;s Hawk Winery & Restaurant"), true);
    assert.equal(isChromeCandidate("Health inspectors shut down 1 Central Florida restaurant last week"), true);
    assert.equal(isChromeCandidate("food_drink_photos"), true);
    assert.equal(isChromeCandidate("home_page"), true);
    assert.equal(isChromeCandidate("see_the_city"), true);
    assert.equal(isChromeCandidate("Politics"), true);
    assert.equal(looksLikePlaceName("the_spanish_bakery_cafe"), true);
    assert.equal(isChromeCandidate("Private Dining"), true);
    assert.equal(isChromeCandidate("Hours of Operation"), true);
    assert.equal(looksLikePlaceName("Golf"), false);
    assert.equal(looksLikePlaceName("Everglades Restaurant"), true);
    assert.equal(looksLikePlaceName("Le Coq Au Vin"), true);
    assert.equal(isChromeCandidate("Buy Tickets"), true);
    assert.equal(isChromeCandidate("1 Understand"), true);
    assert.equal(isChromeCandidate("Facebook"), true);
    assert.equal(looksLikePlaceName("Cafe Mineiro Brazilian Steak House"), true);
    assert.equal(looksLikePlaceName("Cala Bella"), true);
    assert.equal(isChromeCandidate("Rosen Centre Dining"), true);
    assert.equal(isChromeCandidate("Wikipedia Jump"), true);
    assert.equal(isChromeCandidate("Navigation Main"), true);
    assert.equal(isChromeCandidate("Contents Current"), true);
    assert.equal(isChromeCandidate("Skip to main content"), true);
    assert.equal(isChromeCandidate("Geography Toggle Geography"), true);
    assert.equal(isChromeCandidate("Frankenmuth News"), true);
    assert.equal(isChromeCandidate("Afrikaans Alemannisch"), true);
    assert.equal(looksLikePlaceName("Zehnder's of Frankenmuth"), true);
    assert.equal(looksLikePlaceName("Covered Bridge"), true);
    assert.equal(looksLikePlaceName("Zehnder's of Frankenmuth"), true);
    assert.equal(isChromeCandidate("Fort Sumter and Fort Moultrie National Historical Park"), false);
    assert.equal(isChromeCandidate("Find a Park"), true);
    assert.equal(isChromeCandidate("Earn 2X Points at New Hotels"), true);
    assert.equal(isChromeCandidate("Rooftop Restaurants & Bars"), true);
    assert.equal(isChromeCandidate("Beginning Level"), true);
    assert.equal(isChromeCandidate("Plan Your Visit"), true);
    assert.equal(looksLikePlaceName("Find a Park"), false);
    assert.equal(looksLikePlaceName("Mt. Olympus Water & Theme Park"), true);
    assert.equal(looksLikePlaceName("Fort Sumter and Fort Moultrie National Historical Park"), true);
  });
});

describe("discovery leads", () => {
  it("allows dining operators as research leads without treating them as evidence", () => {
    const row = classifyDiscoveredUrl("https://www.orlandorestaurant.example/menu", {
      city: "Orlando",
      region: "Florida",
    });
    assert.equal(row.kind, "dining_operator");
    assert.equal(row.autoUseAllowed, true);
  });
});

describe("proposal assessment", () => {
  it("approves ordinary safe public leads without founder approval", () => {
    const row = assessProposalSafety(
      {
        cityId: "orlando",
        url: "https://www.visitorlando.com/restaurants/",
        kind: "tourism_authority",
      },
      { city: "Orlando", region: "Florida" },
    );
    assert.equal(row.researchLeadAllowed, true);
    assert.equal(row.status, "approved_research_lead");
  });

  it("rejects internal URLs", () => {
    const row = assessProposalSafety({
      cityId: "orlando",
      url: "http://127.0.0.1/admin",
    });
    assert.equal(row.researchLeadAllowed, false);
  });
});

describe("scheduling and budgets", () => {
  it("does not give Orlando a monopoly boost", () => {
    const next = pickFairNextCity(
      ["orlando", "miami", "vegas"],
      {
        orlando: new Date().toISOString(),
        miami: "2026-12-01T00:00:00.000Z",
        vegas: "2026-12-01T00:00:00.000Z",
      },
    );
    assert.notEqual(next, "orlando");
    assert.equal(typeof pickNextCity(["orlando"], {}), "string");
  });

  it("uses an adaptive budget rather than a permanent 5-6 cap", () => {
    const budget = adaptiveFetchBudget({
      cityId: "miami",
      awaitingN: 24,
      readyN: 0,
    });
    assert.ok(budget.sourceFetches >= 8);
    assert.ok(budget.sourceFetches <= 14);
  });
});

describe("verification without Wikipedia", () => {
  it("promotes a restaurant from primary operating evidence plus independent mention", async () => {
    const pages = [
      {
        url: "https://cafexample.com/",
        html: `<html><script type="application/ld+json">${JSON.stringify({
          "@type": "Restaurant",
          name: "Cafe Example",
          telephone: "407-555-0100",
          address: "10 Orange Ave",
          geo: { latitude: 28.54, longitude: -81.38 },
        })}</script><body>Cafe Example 10 Orange Avenue Hours Daily</body></html>`,
      },
      {
        url: "https://www.visitorlando.com/dining/cafe-example",
        html: "<html><body>Visit Orlando recommends Cafe Example for dinner downtown.</body></html>",
      },
    ];
    const row = await corroborateDiscoveredCandidate({
      candidate: { name: "Cafe Example", category: "discovery_candidate" },
      cityName: "Orlando",
      fetchedPages: pages,
      fetchText: async () => ({ ok: false, reason: "not_used" }),
      extraUrls: [],
    });
    assert.equal(row.wikipediaRequired, false);
    assert.equal(row.itineraryReady, true);
    assert.equal(row.hoursVerified, false);
    assert.equal(row.pricesVerified, false);
    assert.equal(row.category, "restaurant");
  });

  it("does not promote from a single unverified heading", async () => {
    const row = await corroborateDiscoveredCandidate({
      candidate: { name: "Mystery Spot" },
      cityName: "Orlando",
      fetchedPages: [
        {
          url: "https://www.visitorlando.com/",
          html: "<html><body>Mystery Spot is mentioned once.</body></html>",
        },
      ],
      fetchText: async () => ({ ok: false }),
    });
    assert.equal(row.itineraryReady, false);
  });
});

describe("concierge dining mix", () => {
  it("keeps catalog restaurants in the dining candidate list", () => {
    const enriched = enrichConciergeContextForDining({
      cityId: "orlando",
      userQuery: "Where should we eat dinner tonight?",
      messages: [{ role: "user", content: "Where should we eat dinner tonight?" }],
      context: { places: [] },
    });
    assert.equal(enriched.applied, true);
    const catalogN = (enriched.places || []).filter(
      (p) => p.source !== "intelligence_verified",
    ).length;
    assert.ok(catalogN >= 1);
  });
});

describe("honest metrics", () => {
  it("does not treat registry size as autonomous discovery", () => {
    const m = honestResearchMetrics();
    assert.equal(m.dashboardMustNotEquateRegistryToDiscovery, true);
    assert.ok("registeredSources" in m);
    assert.ok("uniqueUrlsAttempted" in m);
    assert.ok("hardcodedSeeds" in m);
    assert.ok("independentlyDiscoveredCandidates" in m);
    assert.ok(m.conversionFunnel);
    assert.equal(typeof m.conversionFunnel.discoveryToVerifiedPct, "number");
    assert.equal(typeof m.conversionFunnel.independentlyVerified, "number");
    assert.equal(typeof m.conversionFunnel.independentlyPublished, "number");
    assert.equal(typeof m.conversionFunnel.customerConsumedIndependentTitles, "number");
  });
});
