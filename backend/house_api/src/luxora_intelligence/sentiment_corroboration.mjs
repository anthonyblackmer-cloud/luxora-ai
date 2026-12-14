/**
 * Operational corroboration ≠ reputation / public sentiment.
 *
 * Official / encyclopedic sources may prove existence + characteristics.
 * Popularity, exceptional quality, recurring complaints, and satisfaction
 * require authorized sentiment-capable sources — never promotional copy alone.
 */

export const OPERATIONAL_SOURCE_KINDS = new Set([
  "official",
  "official_municipal",
  "municipal_official",
  "official_state_park",
  "tourism_authority",
  "state_tourism",
  "public_encyclopedia",
  "hospitality_official",
  "park_authority",
  "operator",
]);

export const SENTIMENT_SOURCE_KINDS = new Set([
  "local_publication",
  "community_discussion",
  "travel_forum",
  "authorized_review_platform",
  "restaurant_publication",
]);

/** Promotional / destination-marketing copy must not establish community consensus. */
export const NON_CONSENSUS_SOURCE_KINDS = new Set([
  "tourism_authority",
  "state_tourism",
  "hospitality_official",
  "official",
  "official_municipal",
  "municipal_official",
  "public_encyclopedia",
]);

export function classifyEvidenceLayer(sourceKind) {
  const kind = String(sourceKind || "").toLowerCase();
  if (SENTIMENT_SOURCE_KINDS.has(kind)) return "reputation";
  if (OPERATIONAL_SOURCE_KINDS.has(kind)) return "operational";
  return "unclassified";
}

/**
 * Split evidence into operational vs reputation layers.
 * Seed-authored sentiment patterns are hypotheses until sentiment sources corroborate.
 */
export function assessCorroborationLayers({
  evidence = [],
  sentimentHypotheses = [],
  negativeHypotheses = [],
} = {}) {
  const operational = [];
  const reputation = [];
  const promotionalOnly = [];

  for (const e of evidence) {
    const kind = e.sourceKind || e.kind || "";
    const layer = classifyEvidenceLayer(kind);
    if (layer === "reputation") reputation.push(e);
    else if (layer === "operational") {
      operational.push(e);
      if (NON_CONSENSUS_SOURCE_KINDS.has(String(kind).toLowerCase())) {
        promotionalOnly.push(e);
      }
    }
  }

  const operationalOk =
    operational.filter((e) => e.ok !== false).length >= 1;
  // Homepage / single-page name mentions are research leads, not consensus.
  const reputationStrong = reputation.filter(
    (e) =>
      e.ok !== false &&
      String(e.sentimentStrength || "") !== "mention_only",
  );
  const reputationMentions = reputation.filter(
    (e) =>
      e.ok !== false &&
      String(e.sentimentStrength || "") === "mention_only",
  );
  const reputationOk =
    reputationStrong.length >= 1 || reputation.filter((e) => e.ok !== false).length >= 2;

  return {
    schema: "luxora_corroboration_layers_v1",
    operationalFactsVerified: operationalOk,
    sentimentVerified: reputationOk,
    sentimentMentioned: reputationMentions.length > 0 || reputationOk,
    communityConsensusInferredFromPromo: false,
    sentimentStatus: reputationOk
      ? "corroborated_by_authorized_sentiment_source"
      : reputationMentions.length
        ? "mentioned_in_authorized_sentiment_source_not_consensus"
        : sentimentHypotheses.length
          ? "hypothesis_only_not_community_consensus"
          : "unknown",
    negativeSentimentStatus: reputationOk
      ? "may_include_authorized_sentiment_source"
      : negativeHypotheses.length
        ? "hypothesis_only"
        : "unknown",
    operationalEvidenceN: operational.length,
    reputationEvidenceN: reputation.length,
    reputationMentionOnlyN: reputationMentions.length,
    note:
      "Do not treat tourism-authority or encyclopedic descriptions as proof of local popularity or exceptional quality. Single allowlisted mentions are not community consensus.",
    sentimentHypotheses: sentimentHypotheses || [],
    negativeHypotheses: negativeHypotheses || [],
  };
}
