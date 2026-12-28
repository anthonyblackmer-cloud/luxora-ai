/**
 * Run: node --test backend/house_api/test/photography_intelligence.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { licenseDecision, npsAssetDecision } from "../src/luxora_intelligence/photography_license.mjs";
import {
  buildSearchStrategies,
  nextUntriedStrategy,
  queryFingerprint,
  recordSearchOutcome,
  shouldAttemptEntity,
} from "../src/luxora_intelligence/photography_search.mjs";
import { resolvePhotographyCityId } from "../src/luxora_intelligence/photography_geo.mjs";
import {
  overlayPhotoId,
  NEUTRAL_PLACEHOLDER_PHOTO_ID,
} from "../src/luxora_intelligence/knowledge_bridge.mjs";
import {
  assignmentCountsAsAuthentic,
  geoPlausible,
  photoLooksLikeImage,
  photographyAssignmentTransition,
  photographyPriorityScore,
  summarizePhotographyAcquisition,
} from "../src/luxora_intelligence/photography_intelligence.mjs";
import { loadPlacesOverlay } from "../src/luxora_intelligence/knowledge_bridge.mjs";
import { photographyProviderStatus } from "../src/luxora_intelligence/photography_sources.mjs";

describe("photography license gate", () => {
  it("accepts commercial Creative Commons and rejects NC/ND", () => {
    assert.equal(licenseDecision({ license: "CC BY-SA 4.0" }).ok, true);
    assert.equal(licenseDecision({ license: "CC0" }).ok, true);
    assert.equal(licenseDecision({ license: "CC BY-NC 4.0" }).ok, false);
    assert.equal(licenseDecision({ license: "CC BY-ND 4.0" }).ok, false);
    assert.equal(licenseDecision({ license: "" }).ok, false);
  });

  it("accepts NPS public-domain credits and rejects uncertain third-party files", () => {
    assert.equal(
      npsAssetDecision({
        copyright: "NPS Photo",
        constraint: "Public domain",
        grantingRights: "Full",
      }).ok,
      true,
    );
    assert.equal(
      npsAssetDecision({
        copyright: "Permission must be secured from the individual copyright owners",
        constraint: "Copyrighted",
      }).ok,
      false,
    );
  });
});

describe("photography search reformulation", () => {
  it("builds progressive venue queries instead of one concatenated miss", () => {
    const strategies = buildSearchStrategies({
      title: "Castillo de San Marcos Admission",
      cityId: "st-augustine",
      region: "Florida",
      entityType: "place",
    });
    const queries = strategies.map((s) => s.query.toLowerCase());
    assert.ok(queries.some((q) => q.includes("castillo de san marcos")));
    assert.ok(queries.some((q) => q === "castillo de san marcos" || q.startsWith("castillo de san marcos ")));
    assert.ok(strategies.length >= 3);
    assert.equal(
      queries.includes("castillo de san marcos admission st augustine adventure"),
      false,
    );
  });

  it("does not repeat an identical provider query after a recorded failure", () => {
    const entity = {
      key: "place:castillo",
      title: "Castillo de San Marcos",
      cityId: "st-augustine",
      entityType: "place",
    };
    const first = nextUntriedStrategy(entity, {}, ["wikimedia", "unsplash"]);
    assert.ok(first);
    const state = recordSearchOutcome(
      {},
      {
        fingerprint: first.fingerprint,
        provider: first.provider,
        query: first.strategy.query,
        strategyId: first.strategy.id,
        reason: "no_results",
        ok: false,
      },
    );
    const second = nextUntriedStrategy(entity, state, ["wikimedia", "unsplash"]);
    assert.ok(second);
    assert.notEqual(second.fingerprint, first.fingerprint);
    assert.equal(state.triedFingerprints.includes(queryFingerprint(first.provider, first.strategy.query)), true);
    assert.equal(shouldAttemptEntity(state), true);
  });
});

describe("photography geographic inventory mapping", () => {
  it("maps Lake Buena Vista and Winter Park catalog rows to Orlando", () => {
    const magic = resolvePhotographyCityId({
      location: "Lake Buena Vista, FL",
      lat: 28.4177,
      lng: -81.5812,
    });
    const winterPark = resolvePhotographyCityId({
      location: "Winter Park, FL",
      lat: 28.596,
      lng: -81.351,
    });
    assert.equal(magic.cityId, "orlando");
    assert.equal(winterPark.cityId, "orlando");
  });
});

describe("overlay photography identity and placeholders", () => {
  it("never stamps Lake Eola photography onto unrelated overlay venues", () => {
    const photo = overlayPhotoId({
      cityId: "orlando",
      exp: { id: "coopers", unsplashPhotoId: "7zLvXcOcu74" },
      catalog: null,
      externalId: "intel-orlando-coopers",
    });
    assert.notEqual(photo, "7zLvXcOcu74");
    assert.equal(photo, NEUTRAL_PLACEHOLDER_PHOTO_ID);
  });

  it("inventories overlay rows by external_id", () => {
    const overlay = loadPlacesOverlay();
    const places = overlay?.places || [];
    assert.ok(places.length >= 1);
    for (const p of places) {
      assert.ok(p.external_id);
      assert.equal(p.id, undefined);
      assert.notEqual(p.unsplash_photo_id, "7zLvXcOcu74");
    }
  });
});

describe("photography relevance and image gates", () => {
  it("rejects PDF thumbnails and venue matches that only share a state name", () => {
    assert.equal(
      photoLooksLikeImage({
        hotlinkUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/x/xx/report.pdf/page1-960px-report.pdf.jpg",
        description: "Section 103 report for Key Biscayne, Florida pdf",
      }),
      false,
    );
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://upload.wikimedia.org/wikipedia/commons/a.jpg",
          description: "Section 103 detailed project report for Key Biscayne, Florida",
        },
        {
          title: "Miami Seaquarium — General Admission",
          cityId: "miami",
          entityType: "deal",
        },
      ),
      false,
    );
  });

  it("keeps a regional landmark photograph that names the venue", () => {
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://upload.wikimedia.org/wikipedia/commons/natural-bridge.jpg",
          description: "A view of the natural bridge and rockshelter in the state park in Sauk County, Wisconsin.",
        },
        {
          title: "Natural Bridge State Park",
          cityId: "wisconsin-dells",
          entityType: "place",
        },
      ),
      true,
    );
  });

  it("accepts a venue photograph that names the venue and destination", () => {
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://upload.wikimedia.org/wikipedia/commons/mennello.jpg",
          description: "Mennello Museum of American Art, Orlando, Florida",
        },
        {
          title: "Mennello Museum of American Art",
          cityId: "orlando",
          entityType: "place",
        },
      ),
      true,
    );
  });

  it("rejects a same-brand venue photograph from another city", () => {
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://upload.wikimedia.org/wikipedia/commons/chicken.jpg",
          description: "Chicken Salad Chick and Chipotle at Gulf Wind Shopping Center, Tallahassee, Florida",
        },
        {
          title: "Chicken Salad Chick",
          cityId: "st-augustine",
          entityType: "place",
        },
      ),
      false,
    );
  });

  it("rejects photographer-credit, namesake-animal, and foreign-city identity collisions", () => {
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://upload.wikimedia.org/wikipedia/commons/Margaritaville_Cafe_in_Orlando.JPG",
          description: "Margaritaville Cafe in Orlando, FL. Photo taken by Brandon Libra.",
          photographerName: "Brandonlibradc at English Wikipedia",
        },
        {
          title: "Libra",
          cityId: "orlando",
          category: "dining",
          entityType: "place",
        },
      ),
      false,
    );
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://live.staticflickr.com/komodo.jpg",
          description: "Dragón de Komodo, Miami Metrozoo, Florida, EEUU",
        },
        {
          title: "Komodo",
          cityId: "miami",
          category: "dining",
          entityType: "place",
        },
      ),
      false,
    );
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://live.staticflickr.com/piazza-mercato.jpg",
          description:
            "Piazza Mercato, Naples. Detail of La fedelissima Città di Napoli, etching, Naples 1680, National Library",
        },
        {
          title: "Mercato",
          cityId: "naples",
          category: "shopping",
          entityType: "place",
        },
      ),
      false,
    );
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://upload.wikimedia.org/wikipedia/commons/strip.jpg",
          description: "The Las Vegas Strip in Las Vegas, Nevada, USA",
        },
        {
          title: "Las Vegas — promotional mention (unverified)",
          cityId: "vegas",
          entityType: "deal",
        },
      ),
      false,
    );
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl:
            "https://upload.wikimedia.org/wikipedia/commons/f/f6/Tampa_Mayor_Bob_Buckhorn_at_Sparkman_Wharf_grand_opening.png",
          description: "Tampa mayor Bob Buckhorn at the grand opening of Sparkman Wharf November 30, 2018",
        },
        {
          title: "Sparkman Wharf",
          cityId: "tampa-bay",
          category: "dining",
          entityType: "place",
        },
      ),
      true,
    );
  });

  it("rejects a Wisconsin Dells hero that depicts Apostle Islands", () => {
    assert.equal(
      geoPlausible(
        {
          hotlinkUrl: "https://images.unsplash.com/photo-example",
          description: "A lighthouse sits on top of devils island of the Apostle Islands in Lake Superior.",
        },
        {
          title: "Wisconsin Dells",
          cityId: "wisconsin-dells",
          entityType: "destination",
        },
      ),
      false,
    );
  });
});

describe("photography acquisition priority", () => {
  const missingHero = {
    entityType: "destination",
    cityId: "wisconsin-dells",
    status: "missing",
    category: "destination_hero",
    customerVisible: false,
    onboarding: true,
  };
  const featuredDining = {
    entityType: "place",
    cityId: "orlando",
    status: "generic_stock",
    category: "dining",
    featured: true,
    conceptCSurface: true,
    customerVisible: true,
    catalogSource: "curated",
  };
  const onboardingVenue = {
    entityType: "place",
    cityId: "charleston",
    status: "missing",
    category: "dining",
    overlay: true,
    conceptCSurface: true,
    onboarding: true,
    customerVisible: false,
  };
  const genericAttraction = {
    entityType: "place",
    cityId: "orlando",
    status: "generic_stock",
    category: "attraction",
    catalogSource: "osm",
    customerVisible: true,
    featured: false,
  };

  it("ranks a remaining destination hero above venue and featured work", () => {
    assert.ok(photographyPriorityScore(missingHero) > photographyPriorityScore(featuredDining));
    assert.ok(photographyPriorityScore(missingHero) > photographyPriorityScore(onboardingVenue));
  });

  it("ranks featured customer-facing venues and onboarding cities above generic attraction backlog", () => {
    assert.ok(photographyPriorityScore(featuredDining) > photographyPriorityScore(genericAttraction));
    assert.ok(photographyPriorityScore(onboardingVenue) > photographyPriorityScore(genericAttraction));
    assert.ok(photographyPriorityScore(featuredDining) > photographyPriorityScore(onboardingVenue));
  });
});

describe("photography operations reporting", () => {
  it("does not treat reused generic stock as authentic", () => {
    assert.equal(
      assignmentCountsAsAuthentic({
        unsplashId: "reused-stock",
        status: "generic_stock",
        genericStock: true,
        quality: "generic_stock",
      }),
      false,
    );
    assert.equal(
      assignmentCountsAsAuthentic({
        unsplashId: "commons-6002154",
        status: "improved",
        genericStock: false,
      }),
      true,
    );
  });

  it("keeps current-hour bursts separate from multi-hour sustained rates", () => {
    const now = Date.parse("2026-12-16T05:32:00.000Z");
    const events = [
      { kind: "photo_improved", atUtc: "2026-12-16T01:10:00.000Z" },
      { kind: "photo_improved", atUtc: "2026-12-16T02:10:00.000Z" },
      { kind: "photo_improved", atUtc: "2026-12-16T02:20:00.000Z" },
      { kind: "photo_improved", atUtc: "2026-12-16T05:10:00.000Z" },
      { kind: "photo_improved", atUtc: "2026-12-16T05:20:00.000Z" },
      { kind: "photo_improved", atUtc: "2026-12-16T05:30:00.000Z" },
    ];
    const summary = summarizePhotographyAcquisition(events, now);
    assert.equal(summary.burst.currentUtcHour, 3);
    assert.equal(summary.sustained.completedHours.length, 6);
    assert.equal(summary.sustained.perHour, 0.5);
    assert.notEqual(summary.sustained.perHour, summary.burst.currentUtcHour);
    assert.equal(summary.sustained.demonstrated, false);
    assert.equal(summary.newlyAcquired.lifetime, 6);
  });

  it("splits newly acquired photographs from revokes and generic-stock reclassification", () => {
    const now = Date.parse("2026-12-16T05:32:00.000Z");
    const events = [
      { kind: "photo_improved", atUtc: "2026-12-16T05:10:00.000Z" },
      { kind: "photo_revoked", atUtc: "2026-12-16T05:11:00.000Z" },
      { kind: "photo_reclassified", atUtc: "2026-12-16T05:12:00.000Z" },
      { kind: "photo_reclassified", atUtc: "2026-12-16T05:13:00.000Z" },
    ];
    const summary = summarizePhotographyAcquisition(events, now);
    assert.equal(summary.newlyAcquired.lifetime, 1);
    assert.equal(summary.revoked.lifetime, 1);
    assert.equal(summary.reclassified.lifetime, 2);
    assert.equal(
      photographyAssignmentTransition(
        { unsplashId: "commons-1", status: "improved", quality: "wikimedia_search_verified" },
        { unsplashId: null, status: "missing", quality: "revoked_unrepresentative_or_non_image" },
      ),
      "photo_revoked",
    );
    assert.equal(
      photographyAssignmentTransition(
        { unsplashId: "shared-stock", status: "catalog_bundled", quality: "bundled_or_verified" },
        { unsplashId: "shared-stock", status: "generic_stock", genericStock: true, quality: "generic_stock" },
      ),
      "photo_reclassified",
    );
  });
});

describe("authorized photography providers", () => {
  it("activates keyless Wikimedia and Openverse without new credentials", () => {
    const status = photographyProviderStatus();
    assert.equal(status.wikimedia.active, true);
    assert.equal(status.openverse.active, true);
    assert.equal(status.nps.credentialPresent, true);
    assert.equal(typeof status.unsplash.credentialPresent, "boolean");
    assert.equal(status.pexels.credentialPresent, false);
  });
});
