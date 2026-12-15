import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:luxora_ai/models/city_pack/city_pack.dart';
import 'package:luxora_ai/models/destination/remote_destination.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _cacheKey = 'luxora_destination_manifest_v1';
const _etagKey = 'luxora_destination_manifest_etag_v1';
const _lastGoodKey = 'luxora_destination_manifest_last_good_v1';

/// Which publication channel the binary consumes.
///
/// Customer builds: `production` (default).
/// Acceptance / founder: `--dart-define=LUXORA_DESTINATION_CHANNEL=preview`.
abstract final class DestinationChannelConfig {
  static const channel = String.fromEnvironment(
    'LUXORA_DESTINATION_CHANNEL',
    defaultValue: 'production',
  );

  static String get normalized =>
      channel.trim().toLowerCase() == 'preview' ? 'preview' : 'production';

  static bool get isPreview => normalized == 'preview';
}

/// House-authored destination catalog with offline cache + rollback.
class RemoteDestinationCatalog extends ChangeNotifier {
  RemoteDestinationCatalog._();
  static final RemoteDestinationCatalog instance = RemoteDestinationCatalog._();

  DestinationManifest? _manifest;
  String? _etag;
  bool _loaded = false;
  String? _lastError;

  DestinationManifest? get manifest => _manifest;
  List<RemoteDestination> get destinations =>
      _manifest?.destinations ?? const [];
  int get contentVersion => _manifest?.contentVersion ?? 0;
  bool get hasRemoteData => destinations.isNotEmpty;
  String? get lastError => _lastError;
  String get channel => DestinationChannelConfig.normalized;

  RemoteDestination? byId(String id) {
    for (final d in destinations) {
      if (d.destinationId == id) return d;
    }
    return null;
  }

  Set<String> get visibleDestinationIds =>
      destinations.map((d) => d.destinationId).toSet();

  Future<void> loadCached() async {
    if (_loaded) return;
    _loaded = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      _etag = prefs.getString(_etagKey);
      final raw = prefs.getString(_cacheKey) ?? prefs.getString(_lastGoodKey);
      if (raw != null && raw.isNotEmpty) {
        final json = jsonDecode(raw) as Map<String, dynamic>;
        _manifest = DestinationManifest.fromJson(json);
      }
    } catch (e) {
      _lastError = e.toString();
    }
    notifyListeners();
  }

  /// Test-only injection of a parsed manifest.
  @visibleForTesting
  void debugSetManifest(DestinationManifest manifest) {
    _manifest = manifest;
    _loaded = true;
    notifyListeners();
  }

  Future<bool> refresh({http.Client? client}) async {
    await loadCached();
    if (!HouseApiConfig.isConfigured) {
      _lastError = 'house_not_configured';
      return false;
    }
    final c = client ?? http.Client();
    final ownsClient = client == null;
    try {
      final uri = Uri.parse(
        '${HouseApiConfig.normalizedBase}/v1/destinations/manifest'
        '?channel=${Uri.encodeQueryComponent(channel)}',
      );
      final headers = Map<String, String>.from(HouseApiConfig.headers());
      if (_etag != null && _etag!.isNotEmpty) {
        headers['If-None-Match'] = _etag!;
      }
      final res = await c.get(uri, headers: headers).timeout(
            const Duration(seconds: 12),
          );
      if (res.statusCode == 304) {
        _lastError = null;
        return true;
      }
      if (res.statusCode != 200) {
        _lastError = 'manifest_http_${res.statusCode}';
        return false;
      }
      final decoded = jsonDecode(res.body);
      if (decoded is! Map<String, dynamic>) {
        _lastError = 'manifest_invalid_json';
        await _rollbackToLastGood();
        return false;
      }
      final next = DestinationManifest.fromJson(decoded);
      // Reject empty or catastrophic production wipes; keep last-good cache.
      final prevCount = _manifest?.destinations.length ?? 0;
      if (channel == 'production' && prevCount > 0) {
        if (next.destinations.isEmpty ||
            (prevCount >= 6 && next.destinations.length < (prevCount / 2).floor())) {
          _lastError = next.destinations.isEmpty
              ? 'manifest_empty_rejected'
              : 'manifest_partial_wipe_rejected';
          await _rollbackToLastGood();
          return false;
        }
      }
      _manifest = next;
      _etag = res.headers['etag'] ?? res.headers['ETag'];
      _lastError = null;
      final prefs = await SharedPreferences.getInstance();
      final encoded = jsonEncode(next.toJson());
      await prefs.setString(_cacheKey, encoded);
      await prefs.setString(_lastGoodKey, encoded);
      if (_etag != null) await prefs.setString(_etagKey, _etag!);
      notifyListeners();
      return true;
    } catch (e) {
      _lastError = e.toString();
      await _rollbackToLastGood();
      return false;
    } finally {
      if (ownsClient) c.close();
    }
  }

  Future<void> _rollbackToLastGood() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_lastGoodKey);
      if (raw == null || raw.isEmpty) return;
      _manifest = DestinationManifest.fromJson(
        jsonDecode(raw) as Map<String, dynamic>,
      );
      notifyListeners();
    } catch (_) {}
  }

  /// Fetch CityPack-compatible JSON for a remote (non-bundled) destination.
  Future<CityPack?> fetchPack(String destinationId, {http.Client? client}) async {
    if (!HouseApiConfig.isConfigured) return null;
    final c = client ?? http.Client();
    final ownsClient = client == null;
    try {
      final uri = Uri.parse(
        '${HouseApiConfig.normalizedBase}/v1/destinations/'
        '${Uri.encodeComponent(destinationId)}/pack',
      );
      final res = await c
          .get(uri, headers: HouseApiConfig.headers())
          .timeout(const Duration(seconds: 12));
      if (res.statusCode != 200) return null;
      final decoded = jsonDecode(res.body);
      if (decoded is! Map<String, dynamic>) return null;
      return CityPack.fromJson(decoded);
    } catch (_) {
      return null;
    } finally {
      if (ownsClient) c.close();
    }
  }

  /// Build a minimal pack from manifest metadata when pack fetch fails.
  CityPack? syntheticPack(String destinationId) {
    final d = byId(destinationId);
    if (d == null) return null;
    final stateId = d.region
        .toLowerCase()
        .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
        .replaceAll(RegExp(r'^-+|-+$'), '');
    return CityPack(
      cityId: d.destinationId,
      cityName: d.city,
      stateId: stateId.isEmpty ? 'unspecified' : stateId,
      description: d.descriptionFor('en'),
      heroImageUrl: d.unsplashId ?? d.heroUrl,
      mapCenterLat: d.hubLat,
      mapCenterLng: d.hubLng,
      hubLabel: d.hubLabel ?? '${d.city}, ${d.region}',
      supportedCategories: d.supportedCategories,
      defaultRadiusMiles: d.radiusMiles.round(),
      maxRadiusMiles: (d.radiusMiles * 2).round().clamp(80, 200),
    );
  }
}
