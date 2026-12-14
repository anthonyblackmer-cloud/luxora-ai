import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

/// Recommendation memory with clear separation:
/// - [permanentAvoidIds] / [permanentPreferIds]: lasting customer preferences
/// - [_entries]: temporary vacation / session recommendation history
/// - [customerForcedIds]: explicit selects/restores (override unsolicited exclusions)
///
/// Diversity / fatigue exclusions apply to *unsolicited* picks only.
class RecommendationMemoryStore {
  RecommendationMemoryStore._();
  static final RecommendationMemoryStore instance = RecommendationMemoryStore._();

  static const _key = 'luxora_recommendation_memory_v1';
  static const _maxEntries = 80;

  final List<_RecEntry> _entries = [];
  final Set<String> _customerForcedIds = {};
  final Set<String> _permanentAvoidIds = {};
  final Set<String> _permanentPreferIds = {};
  String _activeTripKey = '';
  bool _loaded = false;

  Set<String> get customerForcedIds => Set.unmodifiable(_customerForcedIds);
  Set<String> get permanentAvoidIds => Set.unmodifiable(_permanentAvoidIds);
  Set<String> get permanentPreferIds => Set.unmodifiable(_permanentPreferIds);
  String get activeTripKey => _activeTripKey;

  /// Test-only: clear in-memory + disk so SharedPreferences mocks can rehydrate.
  Future<void> debugResetForTest() async {
    _entries.clear();
    _customerForcedIds.clear();
    _permanentAvoidIds.clear();
    _permanentPreferIds.clear();
    _activeTripKey = '';
    _loaded = false;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_key);
    } catch (_) {}
  }

  Future<void> load() async {
    if (_loaded) return;
    _loaded = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_key);
      if (raw == null) return;
      final decoded = jsonDecode(raw) as Map<String, dynamic>;
      final list = decoded['entries'] as List<dynamic>? ?? const [];
      _entries
        ..clear()
        ..addAll(
          list.map((e) {
            final m = e as Map<String, dynamic>;
            return _RecEntry(
              placeId: m['placeId'] as String? ?? '',
              title: m['title'] as String? ?? '',
              atUtc: DateTime.tryParse(m['atUtc'] as String? ?? '') ??
                  DateTime.now().toUtc(),
              tripKey: m['tripKey'] as String? ?? '',
            );
          }).where((e) => e.placeId.isNotEmpty),
        );
      final forced = decoded['forced'] as List<dynamic>? ?? const [];
      _customerForcedIds
        ..clear()
        ..addAll(forced.map((e) => e.toString()).where((s) => s.isNotEmpty));
      final avoid = decoded['permanentAvoid'] as List<dynamic>? ?? const [];
      _permanentAvoidIds
        ..clear()
        ..addAll(avoid.map((e) => e.toString()).where((s) => s.isNotEmpty));
      final prefer = decoded['permanentPrefer'] as List<dynamic>? ?? const [];
      _permanentPreferIds
        ..clear()
        ..addAll(prefer.map((e) => e.toString()).where((s) => s.isNotEmpty));
      _activeTripKey = decoded['activeTripKey'] as String? ?? '';
    } catch (_) {}
  }

  /// Bind temporary recommendation history to the current vacation / city.
  Future<void> setActiveTrip({required String cityId, String? tripId}) async {
    await load();
    final next = [
      if ((tripId ?? '').trim().isNotEmpty) tripId!.trim(),
      if (cityId.trim().isNotEmpty) cityId.trim(),
    ].join('|');
    if (next == _activeTripKey) return;
    _activeTripKey = next;
    await _persist();
  }

  Future<void> recordRecommendations(
    Iterable<({String placeId, String title})> items, {
    String? tripKey,
  }) async {
    await load();
    final now = DateTime.now().toUtc();
    final key = (tripKey ?? _activeTripKey).trim();
    for (final item in items) {
      if (item.placeId.isEmpty) continue;
      _entries.removeWhere((e) => e.placeId == item.placeId);
      _entries.insert(
        0,
        _RecEntry(
          placeId: item.placeId,
          title: item.title,
          atUtc: now,
          tripKey: key,
        ),
      );
    }
    while (_entries.length > _maxEntries) {
      _entries.removeLast();
    }
    await _persist();
  }

  /// Customer explicitly selected / restored — never blocked by diversity.
  Future<void> markCustomerForced(String placeId) async {
    if (placeId.isEmpty) return;
    await load();
    _customerForcedIds.add(placeId);
    await _persist();
  }

  Future<void> markCustomerForcedMany(Iterable<String> ids) async {
    await load();
    _customerForcedIds.addAll(ids.where((id) => id.isNotEmpty));
    await _persist();
  }

  /// Lasting dislike (survives trips). Not the same as trip recommendation history.
  Future<void> markPermanentAvoid(String placeId) async {
    if (placeId.isEmpty) return;
    await load();
    _permanentAvoidIds.add(placeId);
    _permanentPreferIds.remove(placeId);
    await _persist();
  }

  /// Lasting preference (survives trips).
  Future<void> markPermanentPrefer(String placeId) async {
    if (placeId.isEmpty) return;
    await load();
    _permanentPreferIds.add(placeId);
    _permanentAvoidIds.remove(placeId);
    await _persist();
  }

  Future<void> clearPermanentPreference(String placeId) async {
    await load();
    _permanentAvoidIds.remove(placeId);
    _permanentPreferIds.remove(placeId);
    await _persist();
  }

  /// Progressive fatigue for *unsolicited* picks. Forced / preferred IDs → 0.
  double fatiguePenalty(String placeId, {DateTime? nowUtc}) {
    if (placeId.isEmpty) return 0;
    if (_customerForcedIds.contains(placeId)) return 0;
    if (_permanentPreferIds.contains(placeId)) return 0;
    if (_permanentAvoidIds.contains(placeId)) return 40;

    final now = nowUtc ?? DateTime.now().toUtc();
    var penalty = 0.0;
    for (final e in _entries) {
      if (e.placeId != placeId) continue;
      final hours = now.difference(e.atUtc).inHours;
      if (hours <= 24) {
        penalty += 28;
      } else if (hours <= 72) {
        penalty += 16;
      } else if (hours <= 168) {
        penalty += 8;
      } else {
        penalty += 3;
      }
      // Same-trip repeats feel more repetitive.
      if (_activeTripKey.isNotEmpty && e.tripKey == _activeTripKey) {
        penalty += 10;
      }
    }
    return penalty;
  }

  /// Resolve a natural reference against recommendation history.
  String? resolveMentionedPlaceId(String message) {
    final lower = message.toLowerCase();
    for (final e in _entries) {
      final title = e.title.toLowerCase();
      if (title.length >= 4 && lower.contains(title)) return e.placeId;
      final tokens = title
          .split(RegExp(r'[^\w]+'))
          .where((t) => t.length >= 5)
          .toList();
      if (tokens.length >= 2 && tokens.every(lower.contains)) {
        return e.placeId;
      }
    }
    if (lower.contains('recommended') ||
        lower.contains('you suggested') ||
        lower.contains('yesterday')) {
      if (_entries.isNotEmpty) return _entries.first.placeId;
    }
    return null;
  }

  List<({String placeId, String title, DateTime atUtc, String tripKey})> recent({
    int limit = 12,
  }) {
    return _entries
        .take(limit)
        .map(
          (e) => (
            placeId: e.placeId,
            title: e.title,
            atUtc: e.atUtc,
            tripKey: e.tripKey,
          ),
        )
        .toList();
  }

  /// Trip-scoped history only (temporary vacation memory).
  List<({String placeId, String title, DateTime atUtc})> tripHistory({
    String? tripKey,
    int limit = 24,
  }) {
    final key = (tripKey ?? _activeTripKey).trim();
    final filtered = key.isEmpty
        ? _entries
        : _entries.where((e) => e.tripKey == key);
    return filtered
        .take(limit)
        .map((e) => (placeId: e.placeId, title: e.title, atUtc: e.atUtc))
        .toList();
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _key,
        jsonEncode({
          'activeTripKey': _activeTripKey,
          'entries': [
            for (final e in _entries)
              {
                'placeId': e.placeId,
                'title': e.title,
                'atUtc': e.atUtc.toIso8601String(),
                'tripKey': e.tripKey,
              },
          ],
          'forced': _customerForcedIds.toList(),
          'permanentAvoid': _permanentAvoidIds.toList(),
          'permanentPrefer': _permanentPreferIds.toList(),
        }),
      );
    } catch (_) {}
  }
}

class _RecEntry {
  const _RecEntry({
    required this.placeId,
    required this.title,
    required this.atUtc,
    this.tripKey = '',
  });
  final String placeId;
  final String title;
  final DateTime atUtc;
  final String tripKey;
}
