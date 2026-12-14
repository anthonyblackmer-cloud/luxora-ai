import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:luxora_ai/models/trip_plan.dart';
import 'package:luxora_ai/services/active_day_flow_store.dart';
import 'package:luxora_ai/services/active_trip_plan_store.dart';
import 'package:luxora_ai/services/day_flow_codec.dart';
import 'package:luxora_ai/services/day_flow_planner.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Version history for customer itinerary edits — supports undo / restore.
class ItineraryEditHistoryStore extends ChangeNotifier {
  ItineraryEditHistoryStore._();
  static final ItineraryEditHistoryStore instance = ItineraryEditHistoryStore._();

  static const _key = 'luxora_itinerary_edit_history_v1';
  static const _maxPerCity = 20;

  final Map<String, List<_Snap>> _stacks = {};
  bool _loaded = false;

  /// Test-only: clear stacks so SharedPreferences mocks can rehydrate.
  Future<void> debugResetForTest() async {
    _stacks.clear();
    _loaded = false;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_key);
    } catch (_) {}
    notifyListeners();
  }

  Future<void> load() async {
    if (_loaded) return;
    _loaded = true;
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_key);
      if (raw == null) return;
      final decoded = jsonDecode(raw) as Map<String, dynamic>;
      for (final entry in decoded.entries) {
        final list = entry.value as List<dynamic>? ?? const [];
        _stacks[entry.key] = list.map((e) {
          final m = e as Map<String, dynamic>;
          return _Snap(
            atUtc: DateTime.tryParse(m['atUtc'] as String? ?? '') ??
                DateTime.now().toUtc(),
            label: m['label'] as String? ?? 'edit',
            planJson: Map<String, dynamic>.from(m['plan'] as Map? ?? {}),
            flowJson: Map<String, dynamic>.from(m['flow'] as Map? ?? {}),
          );
        }).toList();
      }
    } catch (_) {}
  }

  bool canUndo(String cityId) => (_stacks[cityId]?.isNotEmpty ?? false);

  /// Snapshot current plan+flow before applying a customer edit.
  Future<void> pushBeforeEdit({
    required String cityId,
    required TripPlan plan,
    required DayFlow flow,
    String label = 'edit',
  }) async {
    await load();
    final stack = _stacks.putIfAbsent(cityId, () => <_Snap>[]);
    stack.add(
      _Snap(
        atUtc: DateTime.now().toUtc(),
        label: label,
        planJson: _encodePlan(plan),
        flowJson: DayFlowCodec.encode(flow),
      ),
    );
    while (stack.length > _maxPerCity) {
      stack.removeAt(0);
    }
    await _persist();
    notifyListeners();
  }

  /// Restore previous version into ActiveTripPlanStore + ActiveDayFlowStore.
  Future<({TripPlan plan, DayFlow flow, String label})?> undo({
    required String cityId,
  }) async {
    await load();
    final stack = _stacks[cityId];
    if (stack == null || stack.isEmpty) return null;
    final snap = stack.removeLast();
    final plan = _decodePlan(snap.planJson);
    final flow = DayFlowCodec.decode(snap.flowJson);
    if (flow == null) return null;
    await ActiveTripPlanStore.instance.save(plan, cityId: cityId);
    await ActiveDayFlowStore.instance.save(flow, cityId: cityId);
    await _persist();
    notifyListeners();
    return (plan: plan, flow: flow, label: snap.label);
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _key,
        jsonEncode({
          for (final e in _stacks.entries)
            e.key: [
              for (final s in e.value)
                {
                  'atUtc': s.atUtc.toIso8601String(),
                  'label': s.label,
                  'plan': s.planJson,
                  'flow': s.flowJson,
                },
            ],
        }),
      );
    } catch (_) {}
  }

  Map<String, dynamic> _encodePlan(TripPlan plan) => {
        'id': plan.id,
        'title': plan.title,
        'days': [
          for (final d in plan.days)
            {
              'dayNumber': d.dayNumber,
              'label': d.label,
              'items': [
                for (final i in d.items)
                  {
                    'id': i.id,
                    'time': i.time,
                    'title': i.title,
                    'emotionalLine': i.emotionalLine,
                    'location': i.location,
                    'category': i.category,
                    'placeId': i.placeId,
                    if (i.ticketDealId != null) 'ticketDealId': i.ticketDealId,
                  },
              ],
            },
        ],
      };

  TripPlan _decodePlan(Map<String, dynamic> json) {
    final daysRaw = json['days'] as List<dynamic>? ?? const [];
    return TripPlan(
      id: json['id'] as String? ?? 'custom-plan',
      title: json['title'] as String? ?? 'Your trip',
      days: daysRaw.map((dayJson) {
        final day = dayJson as Map<String, dynamic>;
        final itemsRaw = day['items'] as List<dynamic>? ?? const [];
        return TripDay(
          dayNumber: day['dayNumber'] as int? ?? 1,
          label: day['label'] as String? ?? 'Day 1',
          items: itemsRaw.map((itemJson) {
            final item = itemJson as Map<String, dynamic>;
            return TripItem(
              id: item['id'] as String? ?? 'item',
              time: item['time'] as String? ?? '9:00 AM',
              title: item['title'] as String? ?? '',
              emotionalLine: item['emotionalLine'] as String? ?? '',
              location: item['location'] as String? ?? '',
              category: item['category'] as String? ?? '',
              placeId: item['placeId'] as String?,
              ticketDealId: item['ticketDealId'] as String?,
            );
          }).toList(),
        );
      }).toList(),
    );
  }
}

class _Snap {
  const _Snap({
    required this.atUtc,
    required this.label,
    required this.planJson,
    required this.flowJson,
  });
  final DateTime atUtc;
  final String label;
  final Map<String, dynamic> planJson;
  final Map<String, dynamic> flowJson;
}
