/**
 * Run: node --test backend/house_api/test/destination_identity.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  canonicalDestination,
  coordinatesBelongToDestination,
  geographyLabelEligible,
  leadFitsDestination,
  pageFitsDestination,
  textConflictsWithDestination,
} from "../src/luxora_intelligence/destination_identity.mjs";
import {
  persistWorkerState,
  readPersistedWorkerState,
  rebuildLastResearchByCityFromCycles,
} from "../src/luxora_intelligence/research_worker.mjs";
import { discoverEmergentGeographicAreas } from "../src/luxora_intelligence/geographic_taxonomy.mjs";

const naplesFl = {
  destinationId: "naples",
  city: "Naples",
  region: "Florida",
  country: "United States",
  geo: { hubLat: 26.142, hubLng: -81.7948, radiusMiles: 40 },
};

const charlestonSc = {
  destinationId: "charleston",
  city: "Charleston",
  region: "South Carolina",
  country: "United States",
  geo: { hubLat: 32.7765, hubLng: -79.9311, radiusMiles: 30 },
};

const frankenmuth = {
  destinationId: "frankenmuth",
  city: "Frankenmuth",
  region: "Michigan",
  country: "United States",
  geo: { hubLat: 43.3317, hubLng: -83.738, radiusMiles: 25 },
};

describe("canonical destination identity", () => {
  it("loads registry identity rather than city name alone", () => {
    const d = canonicalDestination("naples");
    assert.equal(d.destinationId, "naples");
    assert.equal(d.region, "Florida");
    assert.equal(d.country, "United States");
    assert.ok(Number.isFinite(d.hubLat));
  });

  it("rejects Naples Italy pages for Naples Florida", () => {
    assert.equal(
      pageFitsDestination(
        "<title>Naples, Italy</title><body>Visit Naples Italy Campania Vesuvius</body>",
        naplesFl,
      ),
      false,
    );
    assert.equal(
      textConflictsWithDestination("Naples Florida Gulf Coast", naplesFl),
      false,
    );
  });

  it("rejects Charleston West Virginia when destination is South Carolina", () => {
    assert.equal(
      textConflictsWithDestination("Charleston, West Virginia capital", charlestonSc),
      true,
    );
    assert.equal(
      textConflictsWithDestination("Charleston, South Carolina historic district", charlestonSc),
      false,
    );
  });

  it("keeps in-radius coordinates and rejects distant points", () => {
    assert.equal(coordinatesBelongToDestination(43.3317, -83.738, frankenmuth), true);
    assert.equal(coordinatesBelongToDestination(42.3314, -83.0458, frankenmuth), false);
    assert.equal(
      leadFitsDestination({ name: "Detroit restaurant", lat: 42.3314, lng: -83.0458 }, frankenmuth),
      false,
    );
  });

  it("rejects a same-brand location page from another state", () => {
    assert.equal(
      pageFitsDestination(
        "<title>Maple Street Biscuit Company Celebration Florida</title><body>Visit our Celebration Florida location. Hours daily.</body>",
        charlestonSc,
      ),
      false,
    );
  });

  it("requires region or country on namesake encyclopedia pages", () => {
    assert.equal(
      pageFitsDestination(
        "<title>Charleston - Wikipedia</title><body>Charleston is a city</body>",
        charlestonSc,
      ),
      false,
    );
    assert.equal(
      pageFitsDestination(
        "<title>Charleston, South Carolina - Wikipedia</title><body>Charleston, South Carolina</body>",
        charlestonSc,
      ),
      true,
    );
  });
});

describe("geography label hygiene", () => {
  it("rejects wiki chrome and street addresses as nearby communities", () => {
    assert.equal(geographyLabelEligible("Wikipedia Jump", frankenmuth), false);
    assert.equal(geographyLabelEligible("Navigation Main", frankenmuth), false);
    assert.equal(geographyLabelEligible("3072 E Holland Rd", frankenmuth), false);
    assert.equal(geographyLabelEligible("Heritage Park", frankenmuth), true);
    assert.equal(geographyLabelEligible("Afrikaans Alemannisch", frankenmuth), false);
    assert.equal(geographyLabelEligible("Basa Bali Boarisch", frankenmuth), false);
    assert.equal(geographyLabelEligible("Latina Ladin", frankenmuth), false);
    assert.equal(geographyLabelEligible("Brezhoneg Catal", frankenmuth), false);
  });

  it("does not treat street addresses as emergent geography", () => {
    const areas = discoverEmergentGeographicAreas("frankenmuth", [
      {
        name: "Alejandro's Mexican Grill",
        geo: { area: "3072 E Holland Rd" },
      },
      {
        name: "Heritage Park",
        geo: { neighborhood: "Heritage Park" },
      },
    ]);
    assert.equal(areas.some((a) => /Holland Rd/i.test(a.name)), false);
  });
});

describe("worker persistence helpers", () => {
  it("rebuilds last research times from cycle history", () => {
    const last = rebuildLastResearchByCityFromCycles();
    assert.equal(typeof last, "object");
    if (last.frankenmuth) assert.ok(Date.parse(last.frankenmuth) > 0);
  });

  it("persists lastResearchByCity across writes", () => {
    const before = readPersistedWorkerState();
    const saved = persistWorkerState({
      running: before.running === true,
      lastResearchByCity: before.lastResearchByCity || {},
    });
    assert.equal(typeof saved.lastResearchByCity, "object");
    const after = readPersistedWorkerState();
    assert.equal(typeof after.lastResearchByCity, "object");
  });
});
