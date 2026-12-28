/**
 * Run: node --test backend/house_api/test/destination_onboarding.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  RESEARCH_MODES,
  applyCustomerFacingDescriptions,
  conversionPriorityScore,
  enqueueRapidOnboarding,
  pickResearchCity,
  researchModeForDestination,
  selectConversionCandidates,
} from "../src/luxora_intelligence/destination_onboarding.mjs";
import {
  READINESS_STATES,
  assessDestinationReadiness,
  foundationalTargetsForDestination,
} from "../src/luxora_intelligence/destination_readiness.mjs";
import { pickFairNextCity } from "../src/luxora_intelligence/research_freedom.mjs";
import { pickNextCity } from "../src/luxora_intelligence/research_worker.mjs";
import {
  enrollDestination,
  getDestination,
  manifestForChannel,
  packPayloadFor,
  suspendDestination,
  patchDestination,
} from "../src/luxora_intelligence/destination_registry_store.mjs";
import {
  overlayPhotoId,
  NEUTRAL_PLACEHOLDER_PHOTO_ID,
  buildVerifiedPlacesOverlay,
} from "../src/luxora_intelligence/knowledge_bridge.mjs";
import { generateOptionAB } from "../src/luxora_intelligence/itinerary_engine.mjs";
import { enrichConciergeContextForDining } from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";
import { auditConversionFunnel } from "../src/luxora_intelligence/conversion_audit.mjs";

describe("two-mode scheduling", () => {
  it("keeps established production cities on continuous maintenance", () => {
    assert.equal(
      researchModeForDestination("orlando"),
      RESEARCH_MODES.CONTINUOUS_MAINTENANCE,
    );
  });

  it("places unpublished preview cities in rapid onboarding", () => {
    enqueueRapidOnboarding("frankenmuth", { reason: "test" });
    assert.equal(
      researchModeForDestination("frankenmuth"),
      RESEARCH_MODES.RAPID_ONBOARDING,
    );
  });

  it("prefers an onboarding city unless the maintenance slot is reserved", () => {
    const eligible = ["orlando", "frankenmuth", "charleston"];
    const last = {
      orlando: "2026-12-01T00:00:00.000Z",
      frankenmuth: new Date().toISOString(),
      charleston: new Date().toISOString(),
    };
    const onboardingPick = pickResearchCity(eligible, last, { cyclesTotal: 1 });
    assert.ok(["frankenmuth", "charleston"].includes(onboardingPick));
    const maintenancePick = pickResearchCity(eligible, last, { cyclesTotal: 2 });
    assert.equal(maintenancePick, "orlando");
    assert.equal(typeof pickNextCity(["orlando"], {}), "string");
    assert.notEqual(
      pickFairNextCity(["orlando", "miami"], {
        orlando: new Date().toISOString(),
        miami: "2026-12-01T00:00:00.000Z",
      }),
      "orlando",
    );
  });
});

describe("enrollment-triggered onboarding", () => {
  it("queues rapid onboarding for a newly enrolled destination", () => {
    const id = `test-onboard-${Date.now()}`;
    const record = enrollDestination({
      destinationId: id,
      city: "Onboard Test",
      region: "Michigan",
      country: "United States",
      geo: { hubLat: 43.0, hubLng: -83.0, radiusMiles: 20 },
      researchEnabled: true,
      accessTier: "free",
      publicationStatus: "research_only",
    });
    const queued = enqueueRapidOnboarding(record.destinationId, {
      reason: "enrollment",
    });
    assert.equal(queued.ok, true);
    assert.equal(
      researchModeForDestination(record.destinationId),
      RESEARCH_MODES.RAPID_ONBOARDING,
    );
    const prod = manifestForChannel("production");
    assert.ok(!prod.destinations.some((d) => d.destinationId === id));
    suspendDestination(id);
    patchDestination(id, { researchEnabled: false });
  });
});

describe("readiness states", () => {
  it("reports evidence-based states without using percentage as publication criterion", () => {
    const orlando = assessDestinationReadiness("orlando");
    assert.equal(orlando.ok, true);
    assert.ok(READINESS_STATES.includes(orlando.state));
    assert.equal(orlando.percentageIsNotPublicationCriterion, true);
    assert.equal(orlando.state, "continuous_improvement");

    const frankenmuth = assessDestinationReadiness("frankenmuth");
    assert.ok(
      [
        "enrolled",
        "initial_research_underway",
        "foundational_inventory_established",
        "customer_experience_testing",
        "ready_for_founder_review",
      ].includes(frankenmuth.state),
    );
    assert.equal(frankenmuth.publishedProduction, false);
    assert.equal(frankenmuth.readyForFounderReview, false);
    const targets = foundationalTargetsForDestination(getDestination("frankenmuth"));
    assert.ok(targets.adjustments.length >= 1);
    assert.ok(targets.targets.restaurants < targets.proposed.restaurants);
  });
});

describe("destination-neutral fallback", () => {
  it("never uses Orlando Lake Eola photography for preview cities", () => {
    const photo = overlayPhotoId({
      cityId: "frankenmuth",
      exp: { id: "x", unsplashPhotoId: "7zLvXcOcu74" },
      catalog: null,
      externalId: "intel-frankenmuth-x",
    });
    assert.notEqual(photo, "7zLvXcOcu74");
    assert.equal(photo, NEUTRAL_PLACEHOLDER_PHOTO_ID);
  });

  it("does not inject Orlando itinerary anchors into Wisconsin Dells", () => {
    const bundle = generateOptionAB("wisconsin-dells", {}, { days: 1 });
    const names = JSON.stringify(bundle).toLowerCase();
    assert.equal(names.includes("lake eola"), false);
    assert.equal(names.includes("magic kingdom"), false);
  });
});

describe("lodging attraction recreation publication lifecycle", () => {
  it("maps verified lodging and attractions onto the same overlay path as dining", () => {
    const overlay = buildVerifiedPlacesOverlay({
      cityIds: ["frankenmuth", "wisconsin-dells", "charleston"],
    });
    for (const place of overlay.places) {
      assert.ok(String(place.external_id).startsWith("intel-"));
      assert.notEqual(place.unsplash_photo_id, "7zLvXcOcu74");
      assert.ok(Number.isFinite(place.latitude));
      assert.ok(Number.isFinite(place.longitude));
    }
    applyCustomerFacingDescriptions();
    const pack = packPayloadFor("charleston");
    assert.ok(pack);
    assert.equal(/acceptance test/i.test(pack.description), false);
  });
});

describe("conversion priority and dining provenance", () => {
  it("ranks lodging and attractions ahead of dining during onboarding", () => {
    const lodging = conversionPriorityScore(
      { name: "Example Inn", category: "lodging", discoverySourceUrl: "https://example.com" },
      { onboarding: true },
    );
    const dining = conversionPriorityScore(
      { name: "Example Grill", category: "restaurant", discoverySourceUrl: "https://example.com" },
      { onboarding: true },
    );
    assert.ok(lodging > dining);
    const pending = selectConversionCandidates("wisconsin-dells", {
      limit: 5,
      onboarding: true,
    });
    assert.ok(Array.isArray(pending));
  });

  it("does not treat unverified client restaurant names as trusted catalog", () => {
    const enriched = enrichConciergeContextForDining({
      cityId: "wisconsin-dells",
      messages: [{ role: "user", content: "Where should we eat dinner?" }],
      userQuery: "Where should we eat dinner?",
      context: {
        cityId: "wisconsin-dells",
        places: [
          {
            id: "osm-fake",
            title: "The Del-Bar",
            category: "dining",
            source: "osm",
          },
        ],
      },
    });
    const titles = (enriched.places || []).map((p) => p.title);
    assert.equal(titles.includes("The Del-Bar"), false);
  });

  it("audits live conversion from the knowledge store", () => {
    const audit = auditConversionFunnel();
    assert.equal(audit.schema, "luxora_conversion_audit_v1");
    assert.ok(audit.totals.independentlyDiscoveredUnique > 0);
    assert.ok(audit.totals.verified < audit.totals.independentlyDiscoveredUnique);
  });
});
