/**
 * Run: node --test backend/house_api/test/experience_category.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  classifyExperienceCategory,
  urlLooksLikeOfficialVenueEvidence,
} from "../src/luxora_intelligence/experience_category.mjs";
import { isChromeCandidate, looksLikePlaceName } from "../src/luxora_intelligence/candidate_quality.mjs";
import { inferExperienceCategory } from "../src/luxora_intelligence/research_freedom.mjs";

describe("experience category classification", () => {
  it("keeps named hotels as lodging even when a lead stored them as attractions", () => {
    assert.equal(
      classifyExperienceCategory({
        name: "The Palmetto Hotel",
        category: "attraction",
      }),
      "lodging",
    );
    assert.equal(inferExperienceCategory("The Palmetto Hotel", "attraction"), "lodging");
  });

  it("uses official hotel page titles for lodging names that omit the word hotel", () => {
    assert.equal(
      classifyExperienceCategory({
        name: "The Charleston Place",
        category: "attraction",
        html: "<html><head><title>The Charleston Place | Luxury Hotel in Charleston SC Historic District</title></head></html>",
        website: "https://charlestonplace.com/",
      }),
      "lodging",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "The Ansonborough Charleston",
        category: "attraction",
        html: "<html><head><title>The Ansonborough | Boutique Hotel in Charleston, SC</title></head></html>",
        website: "https://www.theansonborough.com/",
      }),
      "lodging",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "The Ansonborough Charleston",
        category: "attraction",
        html: "<html><head><title>Luxury Hotel Suites in Charleston, SC | The Ansonborough</title></head></html>",
        website: "https://www.theansonborough.com/rooms.htm",
      }),
      "lodging",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "The Charleston Place",
        category: "attraction",
        html: `<html><script type="application/ld+json">${JSON.stringify({
          "@type": "Hotel",
          name: "The Charleston Place",
        })}</script><head><title>The Charleston Place</title></head></html>`,
        jsonLd: [{ type: "Hotel", name: "The Charleston Place" }],
      }),
      "lodging",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "The Loutrel",
        category: "attraction",
      }),
      "attraction",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "Charleston Marriott",
        category: "attraction",
        website: "https://www.marriott.com/en-us/hotels/chsmc-charleston-marriott/overview",
      }),
      "lodging",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "Quinn's at JW Marriott Marco Island",
        category: "restaurant",
        website: "http://www.marriott.com/",
      }),
      "restaurant",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "Lemonia",
        category: "restaurant",
        website: "https://www.ritzcarlton.com/en/hotels/naples/naples-golf/dining/lemonia",
      }),
      "restaurant",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "The Historic Hampton House",
        category: "attraction",
      }),
      "attraction",
    );
  });

  it("does not keep a lodging inn as a restaurant because a lead stored the wrong category", () => {
    assert.equal(
      classifyExperienceCategory({
        name: "Meeting Street Inn",
        category: "restaurant",
        website: "https://www.meetingstreetinn.com/",
      }),
      "lodging",
    );
  });

  it("keeps dining names with Inn as restaurants", () => {
    assert.equal(
      classifyExperienceCategory({
        name: "Pecos Bill Tall Tale Inn and Cafe",
        category: "restaurant",
      }),
      "restaurant",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "Bender's Tap Inn",
        category: "lodging",
        html: "<html><head><title>Bender's Tap Inn | Restaurant and Bar</title></head></html>",
      }),
      "restaurant",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "Fitlife Foods",
        category: "restaurant",
        html: "<html><head><title>Fitlife Foods Winter Park</title></head><body>Nearby hotels and lodging downtown.</body></html>",
        website: "https://eatfitlifefoods.com/location-winter-park",
      }),
      "restaurant",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "Ivory Coast",
        category: "restaurant",
        website: "http://www.kalahariresorts.com/wi/dining/ivorycoast",
      }),
      "restaurant",
    );
    assert.equal(
      classifyExperienceCategory({
        name: "China Brother",
        category: "restaurant",
        html: "<html><head><title>China Brother Orlando</title></head><body>Book a room at nearby hotels.</body></html>",
        website: "https://www.chinabrotherorlando.com/",
      }),
      "restaurant",
    );
    assert.equal(
      urlLooksLikeOfficialVenueEvidence(
        "https://www.wyndhamhotels.com/ramada/orlando-florida/ramada-plaza-resort-and-suites-orlando-international-drive/overview/",
        {
          name: "China Brother",
          practical: { website: "https://www.chinabrotherorlando.com/" },
        },
      ),
      false,
    );
    assert.equal(
      urlLooksLikeOfficialVenueEvidence("https://www.theansonborough.com/rooms.htm", {
        name: "The Ansonborough Charleston",
        practical: { website: "https://www.theansonborough.com" },
      }),
      true,
    );
  });

  it("rejects news headlines that are not named places", () => {
    assert.equal(
      isChromeCandidate("Interior Announces Major Investment to Rehabilitate Mount Vernon Trail"),
      true,
    );
    assert.equal(
      looksLikePlaceName("Interior Announces Major Investment to Rehabilitate Mount Vernon Trail"),
      false,
    );
    assert.equal(isChromeCandidate("Natural Bridge State Park"), false);
    assert.equal(looksLikePlaceName("Covered bridge"), true);
    assert.equal(isChromeCandidate("Covered bridge"), false);
    assert.equal(
      isChromeCandidate("The Neon Museum Identifies Site for Relocation in the Heart of Downtown Las Vegas"),
      true,
    );
    assert.equal(isChromeCandidate("Browse properties"), true);
    assert.equal(isChromeCandidate("Members Always Get the Lowest Price"), true);
    assert.equal(isChromeCandidate("Save on Your Next Stay"), true);
    assert.equal(isChromeCandidate("Midscale"), true);
    assert.equal(isChromeCandidate("Credit Card"), true);
    assert.equal(looksLikePlaceName("Credit Card"), false);
    assert.equal(isChromeCandidate("Rooms"), true);
    assert.equal(isChromeCandidate("Tampa Bay Attractions"), true);
    assert.equal(isChromeCandidate("Downtown Las Vegas hotel guide"), true);
    assert.equal(isChromeCandidate("Natural Bridge State Park"), false);
    assert.equal(
      isChromeCandidate("Cape Canaveral Space Force Museum pitches future as major attraction"),
      true,
    );
    assert.equal(
      isChromeCandidate("Florida Beatles museum has Paul McCartney’s hair, John Lennon’s glasses"),
      true,
    );
    assert.equal(
      isChromeCandidate("Hallmark Channel thinks Winter Garden is a top Christmas town"),
      true,
    );
    assert.equal(
      isChromeCandidate("Fort Sumter and Fort Moultrie National Historical Park"),
      false,
    );
    assert.equal(isChromeCandidate("Find a Beach in Naples & Marco Island"), true);
  });
});
