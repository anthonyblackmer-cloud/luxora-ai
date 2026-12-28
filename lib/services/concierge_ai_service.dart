import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:luxora_ai/models/concierge/concierge_trip_context.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/models/ticket_deal_catalog.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:luxora_ai/services/supabase_config.dart';

enum ConciergeAiFailureKind {
  notConfigured,
  openAiKeyMissing,
  functionNotFound,
  unauthorized,
  network,
  unknown,
}

/// Structured house concierge response — reply text + runtime savings cards.
class ConciergeAiResult {
  const ConciergeAiResult({
    required this.reply,
    this.offers = const [],
    this.proactiveSavings = false,
    this.verifiedPlacesN = 0,
  });

  final String reply;
  final List<TicketDeal> offers;
  final bool proactiveSavings;
  final int verifiedPlacesN;
}

/// Concierge chat — prefers house API, falls back to legacy Supabase Edge.
abstract final class ConciergeAiService {
  static const _timeout = Duration(seconds: 70);

  static bool get isConfigured =>
      HouseApiConfig.isConfigured || SupabaseConfig.isConfigured;

  static bool get usesHouse => HouseApiConfig.isConfigured;

  static Uri get _endpoint {
    if (HouseApiConfig.isConfigured) {
      return HouseApiConfig.conciergeChatUri();
    }
    return Uri.parse(
      '${SupabaseConfig.url.replaceAll(RegExp(r'/+$'), '')}'
      '/functions/v1/${SupabaseConfig.conciergeFunction}',
    );
  }

  static Map<String, String> get _headers {
    if (HouseApiConfig.isConfigured) {
      return HouseApiConfig.headers(jsonBody: true);
    }
    final headers = <String, String>{
      'apikey': SupabaseConfig.anonKey,
      'Content-Type': 'application/json',
    };
    if (!SupabaseConfig.usesPublishableKey) {
      headers['Authorization'] = 'Bearer ${SupabaseConfig.anonKey}';
    }
    return headers;
  }

  static Future<String> chat({
    required List<ConciergeChatMessage> messages,
    required ConciergeTripContext context,
  }) async {
    final result = await chatDetailed(messages: messages, context: context);
    return result.reply;
  }

  static Future<ConciergeAiResult> chatDetailed({
    required List<ConciergeChatMessage> messages,
    required ConciergeTripContext context,
  }) async {
    if (!isConfigured) {
      throw ConciergeAiException.notConfigured();
    }

    http.Response? response;
    Object? lastNetworkError;
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        response = await http
            .post(
              _endpoint,
              headers: _headers,
              body: jsonEncode({
                'messages': messages.map((m) => m.toJson()).toList(),
                'context': context.toJson(),
              }),
            )
            .timeout(_timeout);
        lastNetworkError = null;
        break;
      } on Exception catch (error) {
        lastNetworkError = error;
        if (attempt == 0) {
          await Future<void>.delayed(const Duration(milliseconds: 1200));
          continue;
        }
      }
    }
    if (response == null || lastNetworkError != null) {
      throw ConciergeAiException.network();
    }

    Map<String, dynamic> body;
    try {
      body = jsonDecode(response.body) as Map<String, dynamic>;
    } catch (_) {
      throw ConciergeAiException(
        kind: ConciergeAiFailureKind.unknown,
        message:
            'Invalid response from concierge service (${response.statusCode})',
      );
    }

    if (response.statusCode >= 400) {
      final err = body['error'] as String? ?? 'Request failed';
      throw ConciergeAiException.fromHttp(
        statusCode: response.statusCode,
        error: err,
        functionSlug: HouseApiConfig.isConfigured
            ? 'house/v1/concierge/chat'
            : SupabaseConfig.conciergeFunction,
      );
    }

    final reply = body['reply'] as String?;
    if (reply == null || reply.trim().isEmpty) {
      throw ConciergeAiException(
        kind: ConciergeAiFailureKind.unknown,
        message: 'Empty reply from concierge service',
      );
    }

    final intelligence = body['intelligence'];
    final savings = intelligence is Map
        ? intelligence['savings']
        : null;
    final opportunities = savings is Map
        ? savings['opportunities']
        : null;
    final intent = savings is Map ? savings['intent'] : null;
    final offers = <TicketDeal>[];
    if (opportunities is List) {
      for (final item in opportunities) {
        if (item is! Map) continue;
        try {
          offers.add(
            TicketDealJson.fromMap(Map<String, dynamic>.from(item)),
          );
        } catch (_) {
          /* skip malformed runtime offer */
        }
      }
    }

    return ConciergeAiResult(
      reply: reply.trim(),
      offers: offers,
      proactiveSavings: intent is Map && intent['proactiveSavings'] == true,
      verifiedPlacesN: intelligence is Map
          ? (intelligence['verifiedPlacesN'] as int? ?? 0)
          : 0,
    );
  }
}

class ConciergeAiException implements Exception {
  ConciergeAiException({
    required this.kind,
    required this.message,
    this.functionSlug,
  });

  factory ConciergeAiException.notConfigured() => ConciergeAiException(
        kind: ConciergeAiFailureKind.notConfigured,
        message: HouseApiConfig.isConfigured
            ? 'House Concierge misconfigured'
            : 'LUXORA_HOUSE_API_BASE (or legacy SUPABASE_URL/ANON_KEY) missing from build',
      );

  factory ConciergeAiException.network() => ConciergeAiException(
        kind: ConciergeAiFailureKind.network,
        message: 'Network timeout reaching concierge service',
      );

  factory ConciergeAiException.fromHttp({
    required int statusCode,
    required String error,
    required String functionSlug,
  }) {
    final lower = error.toLowerCase();
    if (statusCode == 503 && lower.contains('openai_api_key')) {
      return ConciergeAiException(
        kind: ConciergeAiFailureKind.openAiKeyMissing,
        message: error,
      );
    }
    if (statusCode == 401 || statusCode == 403) {
      return ConciergeAiException(
        kind: ConciergeAiFailureKind.unauthorized,
        message: error,
      );
    }
    if (statusCode == 404 ||
        lower.contains('not found') ||
        lower.contains('function not found')) {
      return ConciergeAiException(
        kind: ConciergeAiFailureKind.functionNotFound,
        message: error,
        functionSlug: functionSlug,
      );
    }
    return ConciergeAiException(
      kind: ConciergeAiFailureKind.unknown,
      message: error,
    );
  }

  final ConciergeAiFailureKind kind;
  final String message;
  final String? functionSlug;

  @override
  String toString() => message;
}
