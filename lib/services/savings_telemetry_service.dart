import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:luxora_ai/services/house_api_config.dart';

/// Privacy-preserving Savings Center events → house (hashed offer ids server-side).
///
/// [actor] defaults to customer. Use internal_test / automated_verification
/// only for non-customer traffic so IC reporting stays honest.
/// redemption_link_open means the link was opened — not a confirmed redemption.
abstract final class SavingsTelemetryService {
  static Future<void> record({
    required String kind,
    String? cityId,
    String? offerId,
    Map<String, dynamic>? meta,
    String actor = 'customer',
  }) async {
    if (!HouseApiConfig.isConfigured) return;
    try {
      await http
          .post(
            Uri.parse('${HouseApiConfig.normalizedBase}/v1/savings/telemetry'),
            headers: HouseApiConfig.headers(jsonBody: true),
            body: jsonEncode({
              'kind': kind,
              'actor': actor,
              if (cityId != null) 'cityId': cityId,
              if (offerId != null) 'offerId': offerId,
              if (meta != null) 'meta': meta,
            }),
          )
          .timeout(const Duration(seconds: 8));
    } catch (_) {
      /* non-fatal */
    }
  }
}
