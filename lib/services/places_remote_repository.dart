import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:luxora_ai/services/supabase_bootstrap.dart';
import 'package:luxora_ai/services/supabase_config.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Fetches remote place overlays — house API first, legacy Supabase optional.
class PlacesRemoteRepository {
  static Future<void> ensureInitialized() async {
    if (HouseApiConfig.isConfigured) return;
    await SupabaseBootstrap.initialize();
  }

  static Future<List<LuxPlace>?> tryFetchPlaces() async {
    if (HouseApiConfig.isConfigured) {
      return _tryFetchHousePlaces();
    }
    if (!SupabaseConfig.isConfigured) {
      return null;
    }
    try {
      await ensureInitialized();
      final rows = await Supabase.instance.client
          .from('places')
          .select()
          .eq('is_active', true)
          .order('sort_order');

      return rows
          .map((row) => LuxPlace.fromSupabaseRow(row))
          .whereType<LuxPlace>()
          .toList();
    } catch (e, st) {
      debugPrint('PlacesRemoteRepository(supabase): $e\n$st');
      return null;
    }
  }

  static Future<List<LuxPlace>?> _tryFetchHousePlaces() async {
    try {
      final response = await http
          .get(
            HouseApiConfig.placesUri(),
            headers: HouseApiConfig.headers(),
          )
          .timeout(const Duration(seconds: 15));
      if (response.statusCode >= 400) {
        debugPrint(
          'PlacesRemoteRepository(house): HTTP ${response.statusCode}',
        );
        return null;
      }
      final body = jsonDecode(response.body);
      final rows = body is Map<String, dynamic>
          ? (body['places'] as List<dynamic>? ?? const [])
          : (body is List ? body : const []);
      final places = rows
          .whereType<Map>()
          .map((row) => LuxPlace.fromSupabaseRow(Map<String, dynamic>.from(row)))
          .whereType<LuxPlace>()
          .toList();
      if (kDebugMode) {
        debugPrint(
          'PlacesRemoteRepository(house): ${places.length} overlay rows',
        );
      }
      return places;
    } catch (e, st) {
      debugPrint('PlacesRemoteRepository(house): $e\n$st');
      return null;
    }
  }
}
