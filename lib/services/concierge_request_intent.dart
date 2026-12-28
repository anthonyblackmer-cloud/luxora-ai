import 'package:luxora_ai/services/concierge_conversational_itinerary_control.dart';
import 'package:luxora_ai/services/concierge_theme_park_planner.dart';
import 'package:luxora_ai/services/concierge_trip_save_sync.dart';
import 'package:luxora_ai/services/smart_itinerary/concierge_intent_place_matcher.dart';

/// Separates recommendation Q&A from authorized agenda mutations.
abstract final class ConciergeRequestIntent {
  ConciergeRequestIntent._();

  static final _agendaAuthorizeRe = RegExp(
    r'\b(add|put|schedule|slot|include).{0,24}(agenda|itinerary|timeline|my day|the map)\b',
    caseSensitive: false,
  );

  static final _mealExploreRe = RegExp(
    r'\b(lunch|dinner|brunch|breakfast|restaurant|eat|food|bite|meal)\b',
    caseSensitive: false,
  );

  /// True when the traveler asked Luxora to change Map/Timeline state.
  static bool userAuthorizesAgendaMutation(String message) {
    final trimmed = message.trim();
    if (trimmed.isEmpty) return false;
    if (ConciergeConversationalItineraryControl.isEditIntent(trimmed)) {
      return true;
    }
    if (ConciergeThemeParkPlanner.parseIntent(trimmed).isExcursion) {
      return true;
    }
    if (ConciergeIntentPlaceMatcher.hasActivitySchedulingIntent(trimmed)) {
      return true;
    }
    if (ConciergeTripSaveSync.hasPlanningIntent(trimmed)) {
      return true;
    }
    if (_agendaAuthorizeRe.hasMatch(trimmed)) return true;
    return false;
  }

  /// Recommendation / exploration — not an itinerary build unless also authorized.
  static bool isRecommendationOrExploration(String message) {
    final trimmed = message.trim();
    if (trimmed.isEmpty) return false;
    if (userAuthorizesAgendaMutation(trimmed)) return false;
    return _mealExploreRe.hasMatch(trimmed) ||
        RegExp(
          r'\b(recommend|suggest|where should|where can|best |options?|somewhere)\b',
          caseSensitive: false,
        ).hasMatch(trimmed);
  }
}