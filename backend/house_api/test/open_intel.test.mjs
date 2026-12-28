/**
 * Run: node --test backend/house_api/test/open_intel.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  OPEN_INTEL_PROVIDERS,
  keylessProviderIds,
  registrationChecklist,
} from "../src/luxora_intelligence/open_intel_registry.mjs";
import { credentialStatus } from "../src/luxora_intelligence/open_intel_credentials.mjs";
import { destinationBbox, diningRadiusMiles, pointInBbox } from "../src/luxora_intelligence/open_intel_geo.mjs";
import { isNationalChain } from "../src/luxora_intelligence/open_intel_adapters.mjs";
import { redactSecrets } from "../src/luxora_intelligence/open_intel_fetch.mjs";
import { enrichConciergeContextForDining } from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";

describe("open intel registry", () => {
  it("marks Overture, Overpass, NWS, and Wikidata as keyless", () => {
    const ids = keylessProviderIds();
    assert.deepEqual(ids.sort(), ["nws", "overpass", "overture", "wikidata"].sort());
  });

  it("requires a card only for Brave among requested providers", () => {
    assert.equal(OPEN_INTEL_PROVIDERS.brave.creditCardRequired, true);
    assert.equal(OPEN_INTEL_PROVIDERS.geoapify.creditCardRequired, false);
    assert.equal(OPEN_INTEL_PROVIDERS.brave.persistResults, false);
  });

  it("publishes registration links without secrets", () => {
    const rows = registrationChecklist();
    assert.ok(rows.every((r) => r.registrationUrl.startsWith("http")));
    assert.equal(JSON.stringify(rows).includes("sk-"), false);
  });
});

describe("credentials", () => {
  it("never returns secret values", () => {
    const status = credentialStatus();
    const blob = JSON.stringify(status);
    assert.equal(status.secretsRedacted, true);
    assert.equal(blob.includes("GEOAPIFY_API_KEY_VALUE"), false);
    assert.equal("secret" in (status.providers.geoapify || {}), false);
    assert.equal(typeof status.providers.geoapify.credentialPresent, "boolean");
  });
});

describe("geo bounds", () => {
  it("builds a destination bbox smaller than a global extract", () => {
    const dest = { geo: { hubLat: 28.5383, hubLng: -81.3792, radiusMiles: 50 } };
    const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
    assert.ok(bbox.north - bbox.south < 1);
    assert.equal(pointInBbox(28.5383, -81.3792, bbox), true);
    assert.equal(pointInBbox(40.7, -74.0, bbox), false);
  });
});

describe("quality gates", () => {
  it("filters national chains from dining leads", () => {
    assert.equal(isNationalChain("McDonald's"), true);
    assert.equal(isNationalChain("Kadence"), false);
  });

  it("redacts API keys from error text", () => {
    const redacted = redactSecrets("https://api.geoapify.com/v2/places?apiKey=SECRET123&limit=20");
    assert.equal(redacted.includes("SECRET123"), false);
    assert.match(redacted, /REDACTED/);
  });
});

describe("concierge dining mix", () => {
  it("keeps catalog restaurants available after intel ranking changes", () => {
    const enriched = enrichConciergeContextForDining({
      cityId: "orlando",
      userQuery: "Where do locals eat in Orlando?",
      messages: [{ role: "user", content: "Where do locals eat in Orlando?" }],
      context: { places: [] },
    });
    assert.equal(enriched.applied, true);
    const catalogN = (enriched.places || []).filter(
      (p) => p.source !== "intelligence_verified",
    ).length;
    assert.ok(catalogN >= 1);
  });
});
