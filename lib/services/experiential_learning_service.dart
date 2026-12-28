import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:luxora_ai/services/house_api_config.dart';

/// Privacy-conscious experiential learning → house intelligence ingest.
///
/// Aggregates only (category / counts). Never sends user ids, emails, or names.
/// Ignored recommendations must use [recommendationIgnored] — ignored ≠ rejected.
abstract final class ExperientialLearningService {
  static const _allowed = <String>{
    'recommendation_accepted',
    'recommendation_rejected',
    'recommendation_ignored',
    'itinerary_modified',
    'alternative_requested',
    'repeated_request',
    'recommendation_repetition',
    'geo_or_schedule_issue',
    'preference_pattern_aggregate',
  };

  static Future<void> record({
    required String type,
    String? cityId,
    String? category,
    int count = 1,
    String? note,
  }) async {
    if (!_allowed.contains(type)) return;
    if (!HouseApiConfig.isConfigured) return;
    try {
      await http
          .post(
            Uri.parse(
              '${HouseApiConfig.normalizedBase}/v1/intelligence/center/experiential',
            ),
            headers: HouseApiConfig.headers(jsonBody: true),
            body: jsonEncode({
              'type': type,
              if (cityId != null && cityId.trim().isNotEmpty) 'cityId': cityId,
              if (category != null && category.trim().isNotEmpty)
                'category': category,
              'count': count,
              if (note != null && note.trim().isNotEmpty) 'note': note,
            }),
          )
          .timeout(const Duration(seconds: 8));
    } catch (_) {
      /* non-fatal — learning must not block UI */
    }
  }

  static Future<void> recommendationAccepted({
    String? cityId,
    String? category,
  }) =>
      record(
        type: 'recommendation_accepted',
        cityId: cityId,
        category: category,
      );

  static Future<void> recommendationRejected({
    String? cityId,
    String? category,
    String? note,
  }) =>
      record(
        type: 'recommendation_rejected',
        cityId: cityId,
        category: category,
        note: note,
      );

  /// Explicit non-engagement only when product can distinguish ignore from reject.
  static Future<void> recommendationIgnored({
    String? cityId,
    String? category,
  }) =>
      record(
        type: 'recommendation_ignored',
        cityId: cityId,
        category: category,
        note: 'ignored_is_not_rejected',
      );

  static Future<void> itineraryModified({
    String? cityId,
    String? category,
    String? note,
  }) =>
      record(
        type: 'itinerary_modified',
        cityId: cityId,
        category: category,
        note: note,
      );

  static Future<void> alternativeRequested({
    String? cityId,
    String? category,
  }) =>
      record(
        type: 'alternative_requested',
        cityId: cityId,
        category: category,
      );
}
