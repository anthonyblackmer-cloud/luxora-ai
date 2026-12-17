import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:luxora_ai/models/unsplash_photo.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:luxora_ai/services/unsplash_api_client.dart';
import 'package:luxora_ai/services/unsplash_config.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _remoteManifestCacheKey = 'luxora_photo_manifest_v1';
const _remoteManifestVersionKey = 'luxora_photo_manifest_version_v1';
const _remoteAssignmentsKey = 'luxora_photo_assignments_v1';

/// In-memory registry of Unsplash metadata (not image bytes).
///
/// Loads bundled curated.json first (offline fallback), then merges the house
/// photo manifest so newly verified IDs work without an app rebuild.
class UnsplashPhotoRegistry extends ChangeNotifier {
  UnsplashPhotoRegistry._();
  static final UnsplashPhotoRegistry instance = UnsplashPhotoRegistry._();

  final Map<String, UnsplashPhoto> _byId = {};
  final Map<String, String> _assignmentUnsplashByEntity = {};
  bool _loaded = false;
  int _remoteContentVersion = 0;
  String? _lastRemoteError;

  int get remoteContentVersion => _remoteContentVersion;
  String? get lastRemoteError => _lastRemoteError;

  UnsplashPhoto? byId(String? id) {
    if (id == null || id.isEmpty) {
      return null;
    }
    return _byId[id];
  }

  /// Remote assignment override for place:/hotel:/deal:/destination: keys.
  String? assignedUnsplashId(String entityType, String entityId) {
    return _assignmentUnsplashByEntity['$entityType:$entityId'];
  }

  Future<void> ensureLoaded() async {
    if (_loaded) {
      return;
    }
    final raw = await rootBundle.loadString('assets/unsplash/curated.json');
    final list = UnsplashPhoto.listFromJsonString(raw);
    for (final photo in list) {
      _byId[photo.id] = photo;
    }
    await _loadCachedManifest();
    _loaded = true;
    notifyListeners();

    if (UnsplashConfig.hasAccessKey) {
      unawaited(_refreshFromApi(list.map((p) => p.id)));
    }
    unawaited(_refreshRemoteManifestWithRetry());
  }

  Future<void> _refreshRemoteManifestWithRetry() async {
    for (var attempt = 0; attempt < 4; attempt++) {
      final ok = await refreshRemoteManifest();
      if (ok) return;
      await Future<void>.delayed(Duration(seconds: 2 * (attempt + 1)));
    }
  }

  Future<void> _loadCachedManifest() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      _remoteContentVersion = prefs.getInt(_remoteManifestVersionKey) ?? 0;
      final raw = prefs.getString(_remoteManifestCacheKey);
      if (raw != null && raw.isNotEmpty) {
        _mergeManifestJson(jsonDecode(raw) as Map<String, dynamic>);
      }
      final assignRaw = prefs.getString(_remoteAssignmentsKey);
      if (assignRaw != null && assignRaw.isNotEmpty) {
        final map = jsonDecode(assignRaw) as Map<String, dynamic>;
        _assignmentUnsplashByEntity
          ..clear()
          ..addAll(
            map.map((k, v) => MapEntry(k, v.toString())),
          );
      }
    } catch (e) {
      _lastRemoteError = e.toString();
    }
  }

  /// Fetches house `/v1/photography/manifest` and merges photo metadata.
  Future<bool> refreshRemoteManifest() async {
    if (!HouseApiConfig.isConfigured) return false;
    try {
      final uri = HouseApiConfig.photographyManifestUri();
      final res = await http
          .get(uri, headers: HouseApiConfig.headers())
          .timeout(const Duration(seconds: 45));
      if (res.statusCode != 200) {
        _lastRemoteError = 'HTTP ${res.statusCode}';
        return false;
      }
      final json = jsonDecode(res.body) as Map<String, dynamic>;
      final version = (json['contentVersion'] as num?)?.toInt() ?? 0;
      _mergeManifestJson(json);
      _remoteContentVersion = version;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_remoteManifestCacheKey, res.body);
      await prefs.setInt(_remoteManifestVersionKey, version);
      final assignments = <String, String>{};
      final rawAssign = json['assignments'];
      if (rawAssign is Map) {
        for (final e in rawAssign.entries) {
          final row = e.value;
          if (row is Map && row['unsplashId'] != null) {
            assignments[e.key.toString()] = row['unsplashId'].toString();
          }
        }
      }
      _assignmentUnsplashByEntity
        ..clear()
        ..addAll(assignments);
      await prefs.setString(
        _remoteAssignmentsKey,
        jsonEncode(assignments),
      );
      _lastRemoteError = null;
      notifyListeners();
      return true;
    } catch (e) {
      _lastRemoteError = e.toString();
      if (kDebugMode) {
        debugPrint('UnsplashPhotoRegistry.refreshRemoteManifest: $e');
      }
      return false;
    }
  }

  void _mergeManifestJson(Map<String, dynamic> json) {
    final photos = json['photos'];
    if (photos is! Map) return;
    for (final e in photos.entries) {
      final row = e.value;
      if (row is! Map) continue;
      try {
        final photo = UnsplashPhoto.fromJson(
          Map<String, dynamic>.from(row),
        );
        _byId[photo.id] = photo;
      } catch (_) {
        // Skip malformed remote rows; keep bundled.
      }
    }
  }

  Future<void> _refreshFromApi(Iterable<String> ids) async {
    try {
      final client = UnsplashApiClient();
      for (final id in ids) {
        final fresh = await client.getPhoto(id);
        _byId[id] = fresh;
      }
      notifyListeners();
    } catch (_) {
      // Keep bundled metadata when refresh fails.
    }
  }
}
