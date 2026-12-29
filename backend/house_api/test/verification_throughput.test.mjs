/**
 * Run: node --test backend/house_api/test/verification_throughput.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isChromeCandidate,
  looksLikePlaceName,
  pageLooksUnusableEvidence,
} from "../src/luxora_intelligence/candidate_quality.mjs";
import {
  corroborateDiscoveredCandidate,
  pageMentionsName,
} from "../src/luxora_intelligence/research_freedom.mjs";
import {
  isAuthoritativePrimary,
  isEditorialOrListingUrl,
  isGenericBrandHubUrl,
  isGenericChainVenueName,
  isNationalDiningChain,
  verificationDecision,
  hasRecoverableNewEvidence,
} from "../src/luxora_intelligence/verification_policy.mjs";
import {
  alternativeAuthorizedUrls,
  isAccessBlocked,
} from "../src/luxora_intelligence/alternative_sources.mjs";
import {
  cachedPublicFetch,
  readCachedSource,
  writeCachedSource,
} from "../src/luxora_intelligence/source_cache.mjs";
import { recordUnverifiedModelLead } from "../src/luxora_intelligence/verification_pass.mjs";
import { listExperiences, upsertExperience } from "../src/luxora_intelligence/knowledge_store.mjs";

describe("chrome and slogan rejection", () => {
  it("keeps slogans and level headings out of the verification backlog", () => {
    assert.equal(isChromeCandidate("Beginning Level"), true);
    assert.equal(isChromeCandidate("Plan Your Visit"), true);
    assert.equal(isChromeCandidate("Book Your Stay"), true);
    assert.equal(isChromeCandidate("Get Exclusive Hotel Deals & Updates"), true);
    assert.equal(isChromeCandidate("Best Hotel Loyalty Program"), true);
    assert.equal(isChromeCandidate("Hotels by Wyndham"), true);
    assert.equal(looksLikePlaceName("Get Exclusive Hotel Deals & Updates"), false);
    assert.equal(looksLikePlaceName("Beginning Level"), false);
    assert.equal(looksLikePlaceName("Burlesque Hall of Fame"), true);
    assert.equal(looksLikePlaceName("Mt. Olympus Water & Theme Park"), true);
    assert.equal(
      pageLooksUnusableEvidence(
        "<html><head><title>GBO007 | Link Agen Slot Terbaru</title></head><body>slot gacor</body></html>",
      ),
      true,
    );
    assert.equal(
      pageLooksUnusableEvidence(
        "<html><head><title>The Palmetto Hotel</title></head><body>The Palmetto Hotel Charleston</body></html>",
      ),
      false,
    );
  });
});

describe("verification standards", () => {
  it("treats an official operator page as authoritative existence evidence", async () => {
    const html = `<html><head><title>Burlesque Hall of Fame</title></head>
      <script type="application/ld+json">${JSON.stringify({
        "@type": "Museum",
        name: "Burlesque Hall of Fame",
        telephone: "702-555-0100",
        address: "1 Main St",
        geo: { latitude: 36.17, longitude: -115.14 },
      })}</script>
      <body>Burlesque Hall of Fame 1 Main Street Hours Daily</body></html>`;
    const row = await corroborateDiscoveredCandidate({
      candidate: {
        name: "Burlesque Hall of Fame",
        category: "attraction",
        practical: { website: "https://www.burlesquehall.com/" },
      },
      cityName: "Las Vegas",
      fetchedPages: [{ url: "https://www.burlesquehall.com/", html, kind: "operator" }],
      fetchText: async () => ({ ok: false, reason: "not_used" }),
    });
    assert.equal(row.itineraryReady, true);
    assert.equal(row.verificationStandard, "authoritative_primary_existence");
    assert.equal(row.hoursVerified, false);
    assert.equal(row.pricesVerified, false);
    assert.equal(row.sentimentVerified, false);
  });

  it("verifies identity from an authorized business listing page", async () => {
    const html = `<html><head><title>The Palmetto Hotel - Yelp</title></head>
      <body>The Palmetto Hotel 2 Market St Charleston SC 29401</body></html>`;
    const row = await corroborateDiscoveredCandidate({
      candidate: { name: "The Palmetto Hotel", category: "lodging" },
      cityName: "Charleston",
      cityId: "charleston",
      dest: { city: "Charleston", region: "SC", lat: 32.78, lng: -79.93 },
      fetchedPages: [
        {
          url: "https://www.yelp.com/biz/the-palmetto-hotel-charleston",
          html,
          kind: "listing",
        },
      ],
      fetchText: async () => ({ ok: false, reason: "not_used" }),
    });
    assert.equal(row.itineraryReady, true);
    assert.equal(row.verificationStandard, "authorized_listing_identity");
    assert.equal(row.verifiedFacts?.hours, "unknown");
    assert.equal(row.corroborationFetches, 0);
  });

  it("reopens isolated venues when newer evidence arrives", () => {
    const iso = "2026-12-01T00:00:00.000Z";
    assert.equal(
      hasRecoverableNewEvidence({
        verificationIsolated: true,
        verificationIsolatedAtUtc: iso,
        evidence: [
          { ok: true, url: "https://example.com/a", atUtc: "2026-11-30T00:00:00.000Z" },
        ],
      }),
      false,
    );
    assert.equal(
      hasRecoverableNewEvidence({
        verificationIsolated: true,
        verificationIsolatedAtUtc: iso,
        evidence: [
          { ok: true, url: "https://example.com/b", atUtc: "2026-12-02T00:00:00.000Z" },
        ],
      }),
      true,
    );
  });

  it("still requires independent corroboration for a non-authoritative listing mention", async () => {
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

  it("does not treat a substring inside another word as a venue identity match", () => {
    assert.equal(
      pageMentionsName(
        "<html><head><title>Mushrooms & Fungi (U.S. National Park Service)</title></head><body>Mushrooms and fungi in parks.</body></html>",
        "Rooms",
      ),
      false,
    );
    assert.equal(isChromeCandidate("Rooms"), true);
    assert.equal(
      pageMentionsName(
        "<html><head><title>The Palmetto Hotel</title></head><body>The Palmetto Hotel Charleston</body></html>",
        "The Palmetto Hotel",
      ),
      true,
    );
  });

  it("does not verify a generic heading from an unrelated authoritative page", async () => {
    const row = await corroborateDiscoveredCandidate({
      candidate: {
        name: "Rooms",
        category: "lodging",
        practical: { website: "https://www.nps.gov/subjects/fungi/index.htm" },
      },
      cityName: "Wisconsin Dells",
      cityId: "wisconsin-dells",
      fetchedPages: [
        {
          url: "https://www.nps.gov/subjects/fungi/index.htm",
          html: "<html><head><title>Mushrooms & Fungi (U.S. National Park Service)</title></head><body>Mushrooms and fungi. Visit parks. Hours vary.</body></html>",
          kind: "operator",
        },
      ],
      fetchText: async () => ({ ok: false, reason: "not_used" }),
    });
    assert.equal(row.itineraryReady, false);
    assert.equal(row.rejected, true);
  });

  it("does not treat a generic chain brand hub as a destination venue", () => {
    assert.equal(isGenericChainVenueName("Days Inn"), true);
    assert.equal(
      isGenericBrandHubUrl("https://www.wyndhamhotels.com/days-inn", "Days Inn"),
      true,
    );
    assert.equal(
      isAuthoritativePrimary({
        url: "https://www.wyndhamhotels.com/days-inn",
        name: "Days Inn",
        identityMatch: true,
        operatingSignal: true,
      }),
      false,
    );
    assert.equal(
      isAuthoritativePrimary({
        url: "https://www.wyndhamrewardscreditcard.com/",
        name: "Credit Card",
        identityMatch: true,
        operatingSignal: true,
      }),
      false,
    );
    assert.equal(isNationalDiningChain("Marco's Pizza"), true);
    assert.equal(
      isAuthoritativePrimary({
        url: "https://www.marcos.com/",
        name: "Marco's Pizza",
        identityMatch: true,
        operatingSignal: true,
      }),
      false,
    );
    assert.equal(
      isEditorialOrListingUrl(
        "http://charleston.eater.com/2016/1/14/10769130/caribbean-delight-rivers-avenue-north-charleston",
      ),
      true,
    );
    assert.equal(
      isAuthoritativePrimary({
        url: "http://charleston.eater.com/2016/1/14/10769130/caribbean-delight-rivers-avenue-north-charleston",
        name: "PC Caribbean Delight",
        identityMatch: true,
        operatingSignal: true,
        candidate: {
          practical: {
            website:
              "http://charleston.eater.com/2016/1/14/10769130/caribbean-delight-rivers-avenue-north-charleston",
          },
        },
      }),
      false,
    );
    assert.equal(
      isAuthoritativePrimary({
        url: "https://locations.papajohns.com/united-states/sc/29483/summerville/1205-n-main-st",
        name: "Papa Johns",
        identityMatch: true,
        operatingSignal: true,
      }),
      true,
    );
  });

  it("does not treat Wikipedia as an authoritative primary", () => {
    assert.equal(
      isAuthoritativePrimary({
        url: "https://en.wikipedia.org/wiki/Burlesque_Hall_of_Fame",
        name: "Burlesque Hall of Fame",
        identityMatch: true,
        operatingSignal: true,
      }),
      false,
    );
    const decision = verificationDecision({
      primaryOk: true,
      authoritativePrimary: false,
      independentPair: false,
      independentHostCount: 1,
      geoOnDestination: true,
    });
    assert.equal(decision.verified, false);
  });
});

describe("access restrictions and alternatives", () => {
  it("detects robots and challenge failures without treating them as success", () => {
    assert.equal(isAccessBlocked({ ok: false, reason: "robots_disallow_all" }), true);
    assert.equal(isAccessBlocked({ ok: false, reason: "access_denied_or_challenge" }), true);
    assert.equal(isAccessBlocked({ ok: false, reason: "http_404" }), true);
    assert.equal(isAccessBlocked({ ok: true }), false);
  });

  it("does not retry the denied host and offers authorized alternatives", () => {
    const alts = alternativeAuthorizedUrls({
      candidate: {
        name: "Burlesque Hall of Fame",
        practical: { website: "https://www.burlesquehall.com/" },
      },
      failedUrl: "https://blocked.example/venue",
      cityId: "vegas",
      limit: 4,
    });
    assert.ok(alts.every((u) => !u.includes("blocked.example")));
    assert.ok(alts.every((u) => !/geoapify|openstreetmap|wikidata\.org\/w\//i.test(u)));
    assert.ok(alts.some((u) => /wikipedia|burlesquehall/i.test(u)));
  });

  it("does not spend corroboration fetches on lead-only open-data URLs", async () => {
    const fetched = [];
    const row = await corroborateDiscoveredCandidate({
      candidate: {
        name: "The Palmetto Hotel",
        practical: { website: "https://www.palmettohotelcharleston.com/" },
        discoverySourceUrl: "https://www.geoapify.com/",
      },
      cityName: "Charleston",
      extraUrls: ["https://www.geoapify.com/", "https://www.openstreetmap.org/way/1"],
      maxFetches: 3,
      fetchText: async (url) => {
        fetched.push(url);
        if (url.includes("palmettohotelcharleston.com")) {
          return {
            ok: true,
            text: `<html><head><title>The Palmetto Hotel</title></head>
              <body>The Palmetto Hotel visitor hours daily. Address 1 Meeting Street.</body></html>`,
          };
        }
        return { ok: true, text: "<html><body>Geoapify homepage</body></html>" };
      },
    });
    assert.equal(fetched.some((u) => /geoapify|openstreetmap/i.test(u)), false);
    assert.ok(fetched.some((u) => /palmettohotelcharleston/i.test(u)));
    assert.equal(row.hoursVerified, false);
  });

  it("pursues an alternative authorized source after a robots denial", async () => {
    const fetched = [];
    const row = await corroborateDiscoveredCandidate({
      candidate: {
        name: "Cape Romain National Wildlife Refuge",
        practical: { website: "https://www.fws.gov/refuge/cape-romain" },
      },
      cityName: "Charleston",
      extraUrls: ["https://blocked.example/cape-romain"],
      maxFetches: 4,
      fetchText: async (url) => {
        fetched.push(url);
        if (url.includes("blocked.example")) {
          return { ok: false, reason: "robots_disallow_all", robotsDenied: true };
        }
        if (url.includes("fws.gov")) {
          return {
            ok: true,
            text: `<html><head><title>Cape Romain National Wildlife Refuge</title></head>
              <body>Cape Romain National Wildlife Refuge visitor hours daily. Address 1 Refuge Rd.</body></html>`,
          };
        }
        return { ok: false, reason: "http_404" };
      },
    });
    assert.ok(fetched.includes("https://blocked.example/cape-romain"));
    assert.ok(fetched.some((u) => u.includes("fws.gov")));
    assert.equal(fetched.filter((u) => u.includes("blocked.example")).length, 1);
    assert.equal(row.hoursVerified, false);
  });
});

describe("source reuse", () => {
  it("reuses a cached official page instead of downloading again", async () => {
    const url = `https://www.example-official-cache.test/venue-${Date.now()}`;
    writeCachedSource(url, {
      ok: true,
      status: 200,
      text: "<html><body>Cached Official Venue</body></html>",
      finalUrl: url,
    });
    let downloads = 0;
    const fetched = await cachedPublicFetch(url, async () => {
      downloads += 1;
      return { ok: true, text: "fresh" };
    });
    assert.equal(downloads, 0);
    assert.equal(fetched.cacheHit, true);
    assert.match(fetched.text, /Cached Official Venue/);
    assert.ok(readCachedSource(url));
  });
});

describe("model suggestions stay unverified", () => {
  it("records a model suggestion as an unverified lead", () => {
    const name = `Unverified Model Lead ${Date.now()}`;
    const row = recordUnverifiedModelLead("wisconsin-dells", name);
    assert.equal(row.itineraryReady, false);
    assert.equal(row.operationalFactsVerified, false);
    assert.equal(row.discoveryOrigin, "model_suggestion_unverified");
    const stored = listExperiences("wisconsin-dells").find((e) => e.name === name);
    assert.equal(stored.itineraryReady, false);
    upsertExperience("wisconsin-dells", {
      ...stored,
      rejected: true,
      status: "rejected",
      rejectReason: "test_fixture_model_lead",
      itineraryReady: false,
      operationalFactsVerified: false,
    });
  });
});
