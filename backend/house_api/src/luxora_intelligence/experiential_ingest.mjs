/**
 * Anonymized experiential learning ingest — no PII.
 * Ignored ≠ rejected; keep personal prefs out of destination intelligence.
 */
import fs from "node:fs";
import path from "node:path";
import { intelligenceRoot } from "./knowledge_store.mjs";

const ALLOWED_TYPES = new Set([
  "recommendation_accepted",
  "recommendation_rejected",
  "recommendation_ignored",
  "itinerary_modified",
  "alternative_requested",
  "repeated_request",
  "recommendation_repetition",
  "geo_or_schedule_issue",
  "preference_pattern_aggregate",
]);

export function appendExperientialEvent(body = {}) {
  const type = String(body.type || "");
  if (!ALLOWED_TYPES.has(type)) {
    return {
      ok: false,
      error: "invalid_type",
      allowed: [...ALLOWED_TYPES],
    };
  }
  const row = {
    schema: "luxora_experiential_event_v1",
    atUtc: new Date().toISOString(),
    type,
    cityId: body.cityId || null,
    // Aggregates only — counts / category tags, never user ids.
    payload: {
      category: body.category || null,
      count: Number(body.count) || 1,
      note: body.note || null,
      ignoredIsNotRejected: type === "recommendation_ignored",
    },
  };
  const dir = path.join(intelligenceRoot(), "experiential");
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(
    path.join(dir, "events.jsonl"),
    JSON.stringify(row) + "\n",
  );
  return { ok: true, event: row };
}
