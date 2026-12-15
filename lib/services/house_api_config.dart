/// House-primary Luxora API (replaces Supabase Edge for Concierge + places).
///
/// Set via `--dart-define` or `config/unsplash.local.json`:
///   LUXORA_HOUSE_API_BASE=http://127.0.0.1:8091
/// Optional: LUXORA_HOUSE_API_TOKEN (must match server LUXORA_HOUSE_API_TOKEN).
abstract final class HouseApiConfig {
  static const baseUrl = String.fromEnvironment(
    'LUXORA_HOUSE_API_BASE',
    defaultValue: '',
  );

  static const apiToken = String.fromEnvironment(
    'LUXORA_HOUSE_API_TOKEN',
    defaultValue: '',
  );

  static bool get isConfigured => baseUrl.trim().isNotEmpty;

  static String get normalizedBase =>
      baseUrl.trim().replaceAll(RegExp(r'/+$'), '');

  static Uri conciergeChatUri() =>
      Uri.parse('$normalizedBase/v1/concierge/chat');

  static Uri conciergeTtsUri() =>
      Uri.parse('$normalizedBase/v1/concierge/tts');

  static Uri placesUri() => Uri.parse('$normalizedBase/v1/places');

  static Uri healthUri() => Uri.parse('$normalizedBase/health');

  static Uri destinationsManifestUri({String channel = 'production'}) =>
      Uri.parse(
        '$normalizedBase/v1/destinations/manifest'
        '?channel=${Uri.encodeQueryComponent(channel)}',
      );

  static Uri destinationPackUri(String destinationId) => Uri.parse(
        '$normalizedBase/v1/destinations/'
        '${Uri.encodeComponent(destinationId)}/pack',
      );

  static Uri intelligenceItineraryUri() =>
      Uri.parse('$normalizedBase/v1/intelligence/itinerary');

  static Uri intelligenceCustomerOpsUri() =>
      Uri.parse('$normalizedBase/v1/intelligence/customer-ops');

  static Uri intelligenceEvaluateUri() =>
      Uri.parse('$normalizedBase/v1/intelligence/evaluate');

  /// Remote Unsplash metadata + entity photo assignments (versioned).
  static Uri photographyManifestUri() =>
      Uri.parse('$normalizedBase/v1/photography/manifest');

  static Map<String, String> headers({bool jsonBody = false}) {
    final h = <String, String>{};
    if (jsonBody) h['Content-Type'] = 'application/json';
    final token = apiToken.trim();
    if (token.isNotEmpty) {
      h['Authorization'] = 'Bearer $token';
      h['apikey'] = token;
    }
    return h;
  }
}
