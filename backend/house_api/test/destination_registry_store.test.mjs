/**
 * Run: node --test backend/house_api/test/destination_registry_store.test.mjs
 */
import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  enrollDestination,
  getDestination,
  loadRegistryDoc,
  manifestForChannel,
  publishDestination,
  researchEligibleDestinationIds,
  suspendDestination,
  republishDestination,
  patchDestination,
  registryPath,
} from "../src/luxora_intelligence/destination_registry_store.mjs";
import { researchEligibleCityIds } from "../src/luxora_intelligence/destination_registry.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("destination_registry_store", () => {
  before(() => {
    // Ensure registry exists (seed) without wiping founder data if present.
    loadRegistryDoc();
  });

  it("seeds legacy destinations and researchEligible ignores publication", () => {
    const orlando = getDestination("orlando");
    assert.ok(orlando);
    assert.equal(orlando.publicationStatus, "published_production");
    assert.equal(orlando.researchEnabled, true);
    const eligible = researchEligibleDestinationIds();
    assert.ok(eligible.includes("orlando"));
    assert.deepEqual(researchEligibleCityIds(), eligible);
  });

  it("enroll → research_only stays off production manifest", () => {
    const id = `test-city-${Date.now()}`;
    const record = enrollDestination({
      destinationId: id,
      city: "Test City",
      region: "Michigan",
      country: "United States",
      geo: { hubLat: 43.0, hubLng: -83.0, radiusMiles: 20 },
      researchEnabled: true,
      accessTier: "free",
      publicationStatus: "research_only",
    });
    assert.equal(record.publicationStatus, "research_only");
    assert.ok(researchEligibleDestinationIds().includes(id));
    const prod = manifestForChannel("production");
    assert.ok(!prod.destinations.some((d) => d.destinationId === id));
    const preview = manifestForChannel("preview");
    assert.ok(!preview.destinations.some((d) => d.destinationId === id));

    publishDestination(id, { channel: "preview" });
    const preview2 = manifestForChannel("preview");
    assert.ok(preview2.destinations.some((d) => d.destinationId === id));
    const prod2 = manifestForChannel("production");
    assert.ok(!prod2.destinations.some((d) => d.destinationId === id));

    suspendDestination(id);
    assert.ok(
      !manifestForChannel("preview").destinations.some(
        (d) => d.destinationId === id,
      ),
    );
    republishDestination(id, { channel: "preview" });
    assert.ok(
      manifestForChannel("preview").destinations.some(
        (d) => d.destinationId === id,
      ),
    );
    // Cleanup — leave suspended so it cannot leak to customers.
    suspendDestination(id);
    patchDestination(id, { researchEnabled: false });
  });

  it("writes durable registry file", () => {
    assert.ok(fs.existsSync(registryPath()));
  });
});
