import 'package:flutter/foundation.dart';
import 'package:luxora_ai/services/active_day_flow_store.dart';
import 'package:luxora_ai/services/day_flow_planner.dart';
import 'package:luxora_ai/services/itinerary_option_ab_service.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Persists Option A/B selection, locks, and the last generated bundle per city.
class ItineraryOptionAbStore extends ChangeNotifier {
  ItineraryOptionAbStore._();
  static final ItineraryOptionAbStore instance = ItineraryOptionAbStore._();

  ItineraryOptionBundle? _bundle;
  String _preferred = 'A'; // A | B | mixed
  final Set<String> _lockedPlaceIds = {};

  ItineraryOptionBundle? get bundle => _bundle;
  String get preferredOption => _preferred;
  Set<String> get lockedPlaceIds => Set.unmodifiable(_lockedPlaceIds);

  DayFlow? get preferredFlow {
    final b = _bundle;
    if (b == null) return null;
    if (_preferred == 'B') return b.optionB;
    return b.optionA;
  }

  Future<void> setBundle(ItineraryOptionBundle bundle) async {
    _bundle = bundle;
    notifyListeners();
  }

  Future<void> selectOption(String option, {bool applyToAgenda = true}) async {
    if (option != 'A' && option != 'B' && option != 'mixed') return;
    _preferred = option;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('luxora_option_ab_preferred', option);
    if (applyToAgenda && _bundle != null && option != 'mixed') {
      final flow = option == 'B' ? _bundle!.optionB : _bundle!.optionA;
      await ActiveDayFlowStore.instance.save(flow, cityId: _bundle!.cityId);
    }
    notifyListeners();
  }

  void lockPlace(String placeId) {
    _lockedPlaceIds.add(placeId);
    notifyListeners();
  }

  void unlockPlace(String placeId) {
    _lockedPlaceIds.remove(placeId);
    notifyListeners();
  }

  void clearLocks() {
    _lockedPlaceIds.clear();
    notifyListeners();
  }

  Future<void> applyMixed(DayFlow mixed) async {
    if (_bundle == null) return;
    _preferred = 'mixed';
    await ActiveDayFlowStore.instance.save(mixed, cityId: _bundle!.cityId);
    notifyListeners();
  }
}
