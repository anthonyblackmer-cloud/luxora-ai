/**
 * Authorized public sources for Luxora destination research.
 * No bypass of access controls. No unauthorized scraping.
 * Sentiment ≠ operational fact.
 */

export const SOURCE_POLICY = {
  schema: "luxora_intelligence_source_policy_v1",
  respectRobotsTxt: true,
  noAccessBypass: true,
  noFabricatedReviews: true,
  individualOpinionIsNotFact: true,
  preferPrimaryOperationalSources: true,
};

/** Official / tourism-authority style sources (research allowlist). */
export const DESTINATION_SOURCE_ALLOWLIST = {
  orlando: [
    {
      id: "visitorlando",
      name: "Visit Orlando",
      url: "https://www.visitorlando.com/",
      kind: "tourism_authority",
      use: ["attractions", "events", "neighborhoods"],
    },
    {
      id: "visitorlando_things",
      name: "Visit Orlando — Things to Do",
      url: "https://www.visitorlando.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions", "experiences"],
    },
    {
      id: "city_orlando",
      name: "City of Orlando",
      url: "https://www.orlando.gov/",
      kind: "official",
      use: ["events", "parks"],
    },
    {
      id: "orlando_weekly",
      name: "Orlando Weekly",
      url: "https://www.orlandoweekly.com/",
      kind: "local_publication",
      use: ["dining", "culture", "community"],
    },
    {
      id: "orlando_sentinel_travel",
      name: "Orlando Sentinel — Travel",
      url: "https://www.orlandosentinel.com/travel/",
      kind: "local_publication",
      use: ["travel", "day_trips"],
    },
    {
      id: "visit_florida_orlando",
      name: "VISIT FLORIDA — Orlando",
      url: "https://www.visitflorida.com/places-to-go/central/orlando/",
      kind: "state_tourism",
      use: ["attractions", "regions"],
    },
    {
      id: "fl_state_parks_wekiwa",
      name: "Florida State Parks — Wekiwa Springs",
      url: "https://www.floridastateparks.org/parks-and-trails/wekiwa-springs-state-park",
      kind: "official_state_park",
      use: ["springs", "outdoors"],
    },
    {
      id: "reddit_r_orlando_public",
      name: "Reddit r/orlando (public listing)",
      url: "https://www.reddit.com/r/orlando/",
      kind: "community_discussion",
      use: ["sentiment", "local_tips"],
      note: "Public community discussion — individual opinions ≠ operational facts",
    },
    {
      id: "winter_park_city",
      name: "City of Winter Park",
      url: "https://cityofwinterpark.org/",
      kind: "municipal_official",
      use: ["parks", "neighborhoods", "events"],
    },
    {
      id: "mountdora",
      name: "Mount Dora",
      url: "https://www.mountdora.com/",
      kind: "tourism_authority",
      use: ["regional_excursion", "historic"],
    },
  ],
  miami: [
    {
      id: "miamiandbeaches",
      name: "Greater Miami Convention & Visitors Bureau",
      url: "https://www.miamiandbeaches.com/",
      kind: "tourism_authority",
      use: ["attractions", "events", "dining"],
    },
    {
      id: "miamiandbeaches_things",
      name: "Miami — Things to Do",
      url: "https://www.miamiandbeaches.com/things-to-do",
      kind: "tourism_authority",
      use: ["attractions"],
    },
    {
      id: "miami_new_times",
      name: "Miami New Times",
      url: "https://www.miaminewtimes.com/",
      kind: "local_publication",
      use: ["dining", "culture", "sentiment"],
    },
  ],
  "florida-keys": [
    {
      id: "fla-keys",
      name: "The Florida Keys & Key West",
      url: "https://www.fla-keys.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "fla-keys-things",
      name: "Florida Keys — Things to Do",
      url: "https://www.fla-keys.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
  ],
  "tampa-bay": [
    {
      id: "visittampabay",
      name: "Visit Tampa Bay",
      url: "https://www.visittampabay.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "tampabay_times_food",
      name: "Tampa Bay Times",
      url: "https://www.tampabay.com/",
      kind: "local_publication",
      use: ["dining", "sentiment"],
    },
  ],
  "st-augustine": [
    {
      id: "floridashistoriccoast",
      name: "Florida's Historic Coast",
      url: "https://www.floridashistoriccoast.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "staug_things",
      name: "St. Augustine — Things to Do",
      url: "https://www.floridashistoriccoast.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions", "historic"],
    },
  ],
  naples: [
    {
      id: "paradisecoast",
      name: "Paradise Coast",
      url: "https://www.paradisecoast.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "paradisecoast_things",
      name: "Paradise Coast — Things to Do",
      url: "https://www.paradisecoast.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
  ],
  "destin-30a": [
    {
      id: "emeraldcoast",
      name: "Emerald Coast",
      url: "https://www.emeraldcoastfl.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "emeraldcoast_things",
      name: "Emerald Coast — Things to Do",
      url: "https://www.emeraldcoastfl.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions", "beaches"],
    },
  ],
  vegas: [
    {
      id: "visitlasvegas",
      name: "Las Vegas Convention and Visitors Authority",
      url: "https://www.visitlasvegas.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "vegas_things",
      name: "Las Vegas — Things to Do",
      url: "https://www.visitlasvegas.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
  ],
  nyc: [
    {
      id: "nycgo",
      name: "NYC Tourism + Conventions",
      url: "https://www.nycgo.com/",
      kind: "tourism_authority",
      use: ["attractions", "events", "dining"],
    },
    {
      id: "nycgo_things",
      name: "NYC — Things to Do",
      url: "https://www.nycgo.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
  ],
};

/** Self-directed research question templates — examples, not a fixed forever list. */
export function seedResearchQuestions(cityId, cityName) {
  return [
    {
      question: `What restaurants do ${cityName} residents consistently recommend beyond tourist corridors?`,
      category: "dining",
      priority: cityId === "orlando" ? 1 : 3,
    },
    {
      question: `Which attractions in ${cityName} are frequently described as overrated vs worth the expense for families?`,
      category: "attractions",
      priority: 2,
    },
    {
      question: `What exceptional rainy-day experiences exist in ${cityName}?`,
      category: "weather_alternatives",
      priority: 2,
    },
    {
      question: `What experiences in ${cityName} work well without a rental car?`,
      category: "transport",
      priority: 3,
    },
    {
      question: `Which overlooked romantic or quiet local experiences are missing from conventional ${cityName} guides?`,
      category: "hidden_gems",
      priority: cityId === "orlando" ? 1 : 4,
    },
  ];
}

export function seedDeficiencies(cityId) {
  return [
    {
      subject: "local_restaurant_expertise_beyond_catalog",
      detail:
        "Need corroborated local dining favorites distinct from generic tourist lists",
      severity: "high",
    },
    {
      subject: "operational_hours_freshness",
      detail:
        "Opening hours and closures require primary-source verification before itinerary present",
      severity: "high",
    },
    {
      subject: "hidden_gem_coverage",
      detail:
        "Catalog may under-represent underrated local experiences; discovery required",
      severity: "medium",
    },
    {
      subject: "sentiment_vs_tourist_trap",
      detail:
        "Distinguish popularity from quality; flag recurring complaint patterns",
      severity: "medium",
    },
  ].map((d) => ({ ...d, cityId }));
}
