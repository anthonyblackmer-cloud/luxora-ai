/// Luxora Intelligence → DayFlow / Agenda production cutover.
///
/// Founder authorized 2026-12-14: verified Intelligence discoveries in the
/// PlacesRepository overlay participate in DayFlow and Agenda planning via the
/// existing unified pool (curated + OSM + intel-* merge, overwrite:false).
///
/// This is not a second planner. Offline still uses local catalogs when the
/// house overlay is unreachable.
abstract final class LuxoraIntelligenceCutover {
  /// Production DayFlow / Agenda integration enabled.
  static const bool dayFlowAgendaProductionEnabled = true;

  /// Prefer places tagged [intelligence_verified] when scoring itinerary picks.
  static const bool preferVerifiedIntelligenceInPlanner = true;

  /// House Option A/B remains available via `/v1/intelligence/itinerary` for
  /// founder review and Concierge; DayFlow continues to own on-device sequencing.
  static const bool houseOptionAbIsAuthoritativeForDayFlow = false;

  static const authorization =
      'Founder 2026-12-14 — Luxora Intelligence Final Integration and Release Readiness';
}
