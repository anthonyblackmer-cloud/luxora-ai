/**
 * Run: node --test backend/house_api/test/destination_source_discovery.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { classifyDiscoveredUrl } from "../src/luxora_intelligence/destination_source_discovery.mjs";

describe("destination_source_discovery", () => {
  it("classifies tourism and municipal URLs without city hardcoding", () => {
    const visit = classifyDiscoveredUrl("https://www.visitexample.com/", {
      city: "Example",
      region: "Michigan",
    });
    assert.equal(visit.kind, "tourism_authority");

    const gov = classifyDiscoveredUrl("https://www.example.gov/", {
      city: "Example",
      region: "Michigan",
    });
    assert.equal(gov.kind, "municipal_official");
    assert.equal(gov.autoUseAllowed, true);
  });

  it("rejects encyclopedia and social as primary sources", () => {
    assert.equal(
      classifyDiscoveredUrl("https://en.wikipedia.org/wiki/X", {
        city: "X",
        region: "Y",
      }),
      null,
    );
    assert.equal(
      classifyDiscoveredUrl("https://www.facebook.com/x", {
        city: "X",
        region: "Y",
      }),
      null,
    );
  });

  it("does not auto-use unrelated commercial hosts", () => {
    const row = classifyDiscoveredUrl("https://randomshop.example/", {
      city: "Frankenmuth",
      region: "Michigan",
    });
    assert.equal(row, null);
  });
});
