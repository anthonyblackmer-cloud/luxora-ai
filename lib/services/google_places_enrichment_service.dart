import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:latlong2/latlong.dart';
import 'package:luxora_ai/models/google_place_enrichment.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/services/google_places_api_client.dart';
import 'package:luxora_ai/services/google_places_config.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/util/place_distance.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Resolves curated [LuxPlace] rows to Google Places photos, websites, and map links.
class GooglePlacesEnrichmentService extends ChangeNotifier {
  GooglePlacesEnrichmentService._();

  static final GooglePlacesEnrichmentService instance =
      GooglePlacesEnrichmentService._();

  /// Bumped v4: generic tokens such as "park", "spa", and "winter" could
  /// attach a neighbor photo (Imperial / Spavia) to a different venue.
  static const _prefsKey = 'luxora_google_places_enrichment_v4';
  static const _queryOverrides = <String, String>{
    // Feed card "Space Coast launch window" maps to this place id.
    'place-kennedy-space-center':
        'Kennedy Space Center Visitor Complex Merritt Island FL',
    'dining-luma-on-park': 'Luma on Park Winter Park FL',
  };

  final GooglePlacesApiClient _client = GooglePlacesApiClient();
  final Map<String, GooglePlaceEnrichment> _cache = {};
  final Map<String, Future<GooglePlaceEnrichment?>> _inFlight = {};
  bool _loaded = false;

  bool get isAvailable => GooglePlacesConfig.isConfigured;

  GooglePlaceEnrichment? cached(String luxPlaceId) => _cache[luxPlaceId];

  String? websiteFor(LuxPlace place) {
    final direct = place.website?.trim();
    if (direct != null && direct.isNotEmpty) {
      return direct;
    }
    return _cache[place.id]?.websiteUri;
  }

  String? heroPhotoUrlFor(LuxPlace place) => _cache[place.id]?.heroPhotoUrl;

  Future<void> load() async {
    if (_loaded || !isAvailable) {
      _loaded = true;
      return;
    }
    _loaded = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_prefsKey);
      if (raw == null || raw.isEmpty) {
        return;
      }
      final decoded = jsonDecode(raw) as Map<String, dynamic>;
      for (final entry in decoded.entries) {
        final value = entry.value;
        if (value is! Map<String, dynamic>) {
          continue;
        }
        var enrichment = GooglePlaceEnrichment.fromJson(value);
        if (!GooglePlaceEnrichment.isUsableHeroPhotoUrl(enrichment.heroPhotoUrl)) {
          enrichment = GooglePlaceEnrichment(
            luxPlaceId: enrichment.luxPlaceId,
            googlePlaceId: enrichment.googlePlaceId,
            websiteUri: enrichment.websiteUri,
            heroPhotoUrl: null,
            photoAttribution: enrichment.photoAttribution,
            googleMapsUri: enrichment.googleMapsUri,
          );
        }
        _cache[entry.key] = enrichment;
      }
    } catch (e, st) {
      debugPrint('GooglePlacesEnrichmentService.load failed: $e\n$st');
    }
  }

  void scheduleEnrich(LuxPlace place) {
    if (!isAvailable ||
        place.moodTags.contains('trip-cover') ||
        HomePhotography.isClosedVenue(place)) {
      return;
    }
    final cached = _cache[place.id];
    if (cached != null &&
        GooglePlaceEnrichment.isUsableHeroPhotoUrl(cached.heroPhotoUrl)) {
      return;
    }
    if (_inFlight.containsKey(place.id)) {
      return;
    }
    final future = enrich(place);
    _inFlight[place.id] = future;
    future.whenComplete(() => _inFlight.remove(place.id));
  }

  Future<GooglePlaceEnrichment?> enrich(LuxPlace place) async {
    if (!isAvailable ||
        place.moodTags.contains('trip-cover') ||
        HomePhotography.isClosedVenue(place)) {
      return null;
    }
    final existing = _cache[place.id];
    if (existing != null &&
        GooglePlaceEnrichment.isUsableHeroPhotoUrl(existing.heroPhotoUrl)) {
      return existing;
    }

    try {
      final query = _textQueryFor(place);
      final results = await _client.searchText(
        query,
        maxResults: 5,
        latitude: place.latitude,
        longitude: place.longitude,
      );
      final match = _pickBestMatch(results, place);
      if (match == null) {
        return null;
      }

      String? heroPhotoUrl;
      String? photoAttribution;
      if (match.photos.isNotEmpty) {
        final photo = match.photos.first;
        final resolved = (await _client.photoUri(photo.name)).toString();
        if (GooglePlaceEnrichment.isUsableHeroPhotoUrl(resolved)) {
          heroPhotoUrl = resolved;
          photoAttribution = photo.primaryAttribution;
        }
      }

      final enrichment = GooglePlaceEnrichment(
        luxPlaceId: place.id,
        googlePlaceId: match.id,
        websiteUri: match.websiteUri,
        heroPhotoUrl: heroPhotoUrl,
        photoAttribution: photoAttribution,
        googleMapsUri: match.googleMapsUri,
      );
      _cache[place.id] = enrichment;
      notifyListeners();
      await _persist();
      return enrichment;
    } catch (e, st) {
      debugPrint('GooglePlaces enrich ${place.id} failed: $e\n$st');
      return null;
    }
  }

  String _textQueryFor(LuxPlace place) {
    final override = _queryOverrides[place.id];
    if (override != null && override.isNotEmpty) {
      return override;
    }
    final title = place.title.trim();
    final location = place.location.trim();
    if (location.isEmpty) {
      return title;
    }
    if (location.toLowerCase().contains(title.toLowerCase())) {
      return location;
    }
    return '$title $location';
  }

  GooglePlaceSummary? _pickBestMatch(
    List<GooglePlaceSummary> results,
    LuxPlace place,
  ) {
    if (results.isEmpty) {
      return null;
    }
    final want = _normalizeName(place.title);
    GooglePlaceSummary? best;
    var bestScore = -1.0;
    for (final candidate in results) {
      final lat = candidate.latitude;
      final lng = candidate.longitude;
      if (lat == null || lng == null) {
        continue;
      }
      final miles = PlaceDistance.milesBetween(
        LatLng(place.latitude, place.longitude),
        LatLng(lat, lng),
      );
      // Park Avenue neighbors sit within ~0.1 mi — require a name signal.
      if (miles > 0.75) {
        continue;
      }
      final got = _normalizeName(candidate.displayName);
      final nameScore = _nameSimilarity(want, got);
      if (nameScore < 0.45 && !_tokenOverlap(want, got)) {
        continue;
      }
      // Prefer stronger name match, then nearer pin.
      final score = nameScore * 100 - miles;
      if (score > bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    return best;
  }

  static String _normalizeName(String raw) {
    return raw
        .toLowerCase()
        .replaceAll(RegExp(r"[^a-z0-9\s]"), ' ')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();
  }

  static bool _tokenOverlap(String a, String b) {
    final stop = {
      'the',
      'a',
      'an',
      'and',
      'of',
      'at',
      'on',
      'in',
      'fl',
      'florida',
      'park',
      'winter',
      'orlando',
      'spa',
      'day',
      'restaurant',
      'kitchen',
      'grill',
      'bar',
      'cafe',
    };
    final ta = a.split(' ').where((t) => t.length > 2 && !stop.contains(t)).toSet();
    final tb = b.split(' ').where((t) => t.length > 2 && !stop.contains(t)).toSet();
    if (ta.isEmpty || tb.isEmpty) return false;
    return ta.intersection(tb).isNotEmpty;
  }

  /// Dice coefficient on character bigrams — catches close renames without
  /// requiring an exact string match.
  static double _nameSimilarity(String a, String b) {
    if (a.isEmpty || b.isEmpty) return 0;
    if (a == b) return 1;
    if (a.contains(b) || b.contains(a)) return 0.9;
    List<String> bigrams(String s) {
      if (s.length < 2) return [s];
      return [for (var i = 0; i < s.length - 1; i++) s.substring(i, i + 2)];
    }

    final aa = bigrams(a);
    final bb = bigrams(b);
    var inter = 0;
    final pool = List<String>.from(bb);
    for (final g in aa) {
      final idx = pool.indexOf(g);
      if (idx >= 0) {
        inter++;
        pool.removeAt(idx);
      }
    }
    return (2 * inter) / (aa.length + bb.length);
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final payload = {
        for (final entry in _cache.entries) entry.key: entry.value.toJson(),
      };
      await prefs.setString(_prefsKey, jsonEncode(payload));
    } catch (e, st) {
      debugPrint('GooglePlacesEnrichmentService persist failed: $e\n$st');
    }
  }
}
