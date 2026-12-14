import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

/// Tracks recently recommended experiences so customers can restore them
/// by natural reference ("that restaurant you recommended yesterday").
///
/// Diversity / fatigue exclusions apply to *unsolicited* picks only.
/// Explicit customer restores always override via [customerForcedIds].
class RecommendationMemoryStore {
  RecommendationMemoryStore._();
  static final RecommendationMemoryStore instance = RecommendationMemoryStore._();

  static const _key = 'luxora_recommendation_memory_v1';
  static const _maxEntries = 80;

  final List<_RecEntry> _entries = [];
  final Set<String> _customerForcedIds = {};
  bool _loaded = false;

  Set<String> get customerForcedIds => Set.unmodifiable(_customerForcedIds);

  /// Test-only: clear in-memory + disk so SharedPreferences mocks can rehydrate.
  Future<void> debugResetForTest() async {
    _entries.clear();
    _customerForcedIds.clear();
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
            );
          }).where((e) => e.placeId.isNotEmpty),
        );
      final forced = decoded['forced'] as List<dynamic>? ?? const [];
      _customerForcedIds
        ..clear()
        ..addAll(forced.map((e) => e.toString()).where((s) => s.isNotEmpty));
    } catch (_) {}
  }

  Future<void> recordRecommendations(
    Iterable<({String placeId, String title})> items,
  ) async {
    await load();
    final now = DateTime.now().toUtc();
    for (final item in items) {
      if (item.placeId.isEmpty) continue;
      _entries.removeWhere((e) => e.placeId == item.placeId);
      _entries.insert(
        0,
        _RecEntry(placeId: item.placeId, title: item.title, atUtc: now),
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
    // "that restaurant you recommended" / "yesterday" → most recent dining-ish
    if (lower.contains('recommended') ||
        lower.contains('you suggested') ||
        lower.contains('yesterday')) {
      if (_entries.isNotEmpty) return _entries.first.placeId;
    }
    return null;
  }

  List<({String placeId, String title, DateTime atUtc})> recent({int limit = 12}) {
    return _entries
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
          'entries': [
            for (final e in _entries)
              {
                'placeId': e.placeId,
                'title': e.title,
                'atUtc': e.atUtc.toIso8601String(),
              },
          ],
          'forced': _customerForcedIds.toList(),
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
  });
  final String placeId;
  final String title;
  final DateTime atUtc;
}
