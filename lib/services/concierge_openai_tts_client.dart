import 'dart:convert';
import 'dart:typed_data';

import 'package:http/http.dart' as http;
import 'package:luxora_ai/services/house_api_config.dart';

/// Fetches neural speech audio from Luxora house API (`OpenAI` TTS proxy).
class ConciergeOpenAiTtsClient {
  ConciergeOpenAiTtsClient({http.Client? client}) : _client = client ?? http.Client();

  final http.Client _client;

  static bool get isAvailable => HouseApiConfig.isConfigured;

  /// House-advertised voice availability (marin/cedar gated by founder env).
  Future<List<Map<String, dynamic>>?> fetchCapabilities() async {
    if (!isAvailable) return null;
    try {
      final uri = Uri.parse(
        '${HouseApiConfig.normalizedBase}/v1/concierge/tts/capabilities',
      );
      final response = await _client
          .get(uri, headers: HouseApiConfig.headers())
          .timeout(const Duration(seconds: 12));
      if (response.statusCode < 200 || response.statusCode >= 300) return null;
      final decoded = jsonDecode(response.body);
      if (decoded is! Map) return null;
      final voices = decoded['voices'];
      if (voices is! List) return null;
      return [
        for (final v in voices)
          if (v is Map) Map<String, dynamic>.from(v),
      ];
    } catch (_) {
      return null;
    }
  }

  /// Returns MP3 bytes, or null on failure / not configured.
  Future<Uint8List?> synthesize({
    required String text,
    required String voice,
    double speed = 1.0,
  }) async {
    if (!isAvailable) return null;
    final trimmed = text.trim();
    if (trimmed.isEmpty) return null;

    try {
      final response = await _client
          .post(
            HouseApiConfig.conciergeTtsUri(),
            headers: HouseApiConfig.headers(jsonBody: true),
            body: jsonEncode({
              'text': trimmed,
              'voice': voice,
              'speed': speed,
            }),
          )
          .timeout(const Duration(seconds: 45));

      if (response.statusCode < 200 || response.statusCode >= 300) {
        return null;
      }
      if (response.bodyBytes.isEmpty) return null;
      return response.bodyBytes;
    } catch (_) {
      return null;
    }
  }
}
