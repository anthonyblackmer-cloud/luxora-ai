import 'dart:async';

import 'package:latlong2/latlong.dart';
import 'package:luxora_ai/models/discover_radius.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/trip_plan.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/active_day_flow_store.dart';
import 'package:luxora_ai/services/active_trip_plan_store.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/concierge_multi_day_planner.dart';
import 'package:luxora_ai/services/day_flow_planner.dart';
import 'package:luxora_ai/services/discover_radius_controller.dart';
import 'package:luxora_ai/services/experiential_learning_service.dart';
import 'package:luxora_ai/services/home_base_store.dart';
import 'package:luxora_ai/services/itinerary_edit_history_store.dart';
import 'package:luxora_ai/services/itinerary_option_ab_service.dart';
import 'package:luxora_ai/services/itinerary_option_ab_store.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/recommendation_memory_store.dart';
import 'package:luxora_ai/services/saved_places_storage.dart';
import 'package:luxora_ai/services/smart_itinerary/concierge_intent_place_matcher.dart';
import 'package:luxora_ai/services/trip_profile_store.dart';
import 'package:luxora_ai/util/place_distance.dart';

enum ItineraryEditKind {
  undo,
  remove,
  replace,
  restore,
  move,
  relaxDay,
  differentMeal,
  switchOption,
  unknown,
}

class ItineraryEditResult {
  const ItineraryEditResult({
    required this.ok,
    required this.kind,
    required this.confirmation,
    this.warnings = const [],
    this.plan,
    this.flow,
  });

  final bool ok;
  final ItineraryEditKind kind;
  final String confirmation;
  final List<String> warnings;
  final TripPlan? plan;
  final DayFlow? flow;
}

/// Natural-language itinerary edits that mutate real app state.
///
/// Customer authority: explicit select/restore overrides recommendation
/// diversity / fatigue exclusions via [RecommendationMemoryStore].
abstract final class ConciergeConversationalItineraryControl {
  static bool isEditIntent(String message) {
    final lower = message.toLowerCase().trim();
    if (lower.isEmpty) return false;
    if (_undoPhrases.any(lower.contains)) return true;
    if (_editPhrases.any(lower.contains)) return true;
    if (ConciergeIntentPlaceMatcher.hasActivitySchedulingIntent(message)) {
      return _editPhrases.any(lower.contains) ||
          lower.contains('remove') ||
          lower.contains('put ') ||
          lower.contains('back') ||
          lower.contains('undo') ||
          lower.contains('option a') ||
          lower.contains('option b');
    }
    return false;
  }

  static const _undoPhrases = [
    'undo',
    'revert that',
    'undo that',
    'put it back how it was',
    'previous version',
  ];

  static const _editPhrases = [
    'replace',
    'swap',
    'switch',
    'remove',
    'take out',
    'delete',
    'move ',
    'put ',
    'put back',
    'restore',
    'back into',
    'back in',
    'keep everything else',
    'different dinner',
    'different lunch',
    'more relaxing',
    'relaxing day',
    'option a',
    'option b',
    "don't like",
    'do not like',
    'no seafood',
  ];

  static Future<ItineraryEditResult?> applyIfEdit({
    required String userMessage,
    TripProfile? profile,
  }) async {
    final trimmed = userMessage.trim();
    if (!isEditIntent(trimmed)) return null;

    final base =
        profile ?? TripProfileStore.instance.profile.value ?? const TripProfile();
    final cityId = (base.cityId.isNotEmpty)
        ? base.cityId
        : CityPackRegistry.instance.active.cityId;

    await ActiveTripPlanStore.instance.load();
    await ActiveDayFlowStore.instance.load();
    await RecommendationMemoryStore.instance.load();
    await ItineraryEditHistoryStore.instance.load();
    PlacesRepository.instance.ensureLocalCatalogLoaded();
    await PlacesRepository.instance.initialize();

    final plan = ActiveTripPlanStore.instance.planFor(cityId);
    final flow = ActiveDayFlowStore.instance.flowFor(cityId);
    if (plan == null || plan.days.isEmpty) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.unknown,
        confirmation:
            "I don't see a saved itinerary to edit yet — once we build one, I can change it for you.",
      );
    }

    final lower = trimmed.toLowerCase();
    if (_undoPhrases.any(lower.contains)) {
      final restored = await ItineraryEditHistoryStore.instance.undo(cityId: cityId);
      if (restored == null) {
        return const ItineraryEditResult(
          ok: false,
          kind: ItineraryEditKind.undo,
          confirmation: "There's nothing to undo right now.",
        );
      }
      return ItineraryEditResult(
        ok: true,
        kind: ItineraryEditKind.undo,
        confirmation: 'Undone — restored your itinerary to the previous version.',
        plan: restored.plan,
        flow: restored.flow,
      );
    }

    final currentFlow = flow ??
        DayFlow(
          blocks: const [],
          start: PlaceDistance.hubCenter,
          totalMiles: 0,
        );
    final beforeFlow = currentFlow.isEmpty && plan.days.isNotEmpty
        ? await _flowFromPlanDay(plan, cityId, 0)
        : currentFlow;
    final editLabel =
        trimmed.length > 48 ? '${trimmed.substring(0, 48)}…' : trimmed;

    final radius = DiscoverRadiusController.instance.radius;
    final pool = PlacesRepository.instance.placesWithinRadius(
      radius == DiscoverRadius.allFlorida ? DiscoverRadius.miles100 : radius,
    );

    if (lower.contains('option a') || lower.contains('option b')) {
      return _switchOption(
        message: trimmed,
        cityId: cityId,
        profile: base,
        pool: pool,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    final dayIndex = ConciergeIntentPlaceMatcher.resolveTargetDayIndex(
          trimmed,
          plan.days.length,
        ) ??
        _weekdayToDayIndex(trimmed, plan, base) ??
        0;

    if (lower.contains('more relaxing') || lower.contains('relaxing day')) {
      return _relaxDay(
        plan: plan,
        cityId: cityId,
        dayIndex: dayIndex,
        profile: base,
        pool: pool,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    if (lower.contains('remove') ||
        lower.contains('take out') ||
        lower.contains('delete') ||
        lower.contains("don't like") ||
        lower.contains('do not like') ||
        lower.contains('no seafood')) {
      return _remove(
        plan: plan,
        cityId: cityId,
        dayIndex: dayIndex,
        message: trimmed,
        pool: pool,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    if (lower.contains('keep everything else') ||
        lower.contains('different dinner') ||
        lower.contains('different lunch')) {
      return _differentMeal(
        plan: plan,
        cityId: cityId,
        dayIndex: dayIndex,
        profile: base,
        pool: pool,
        message: trimmed,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    if (lower.contains('move ')) {
      return _move(
        plan: plan,
        cityId: cityId,
        message: trimmed,
        pool: pool,
        profile: base,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    if (lower.contains('put back') ||
        lower.contains('back into') ||
        lower.contains('back in') ||
        lower.contains('restore') ||
        (lower.contains('put ') && lower.contains('back'))) {
      return _restore(
        plan: plan,
        cityId: cityId,
        dayIndex: dayIndex,
        message: trimmed,
        pool: pool,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    if (lower.contains('replace') ||
        lower.contains('swap') ||
        lower.contains('instead of') ||
        lower.contains('with ')) {
      return _replace(
        plan: plan,
        cityId: cityId,
        dayIndex: dayIndex,
        message: trimmed,
        pool: pool,
        profile: base,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    // Fallback: treat as restore/add of mentioned place.
    final mentioned = ConciergeIntentPlaceMatcher.placesMentionedIn(
      trimmed,
      _explicitMentionPool(pool),
    );
    if (mentioned.isNotEmpty) {
      return _restore(
        plan: plan,
        cityId: cityId,
        dayIndex: dayIndex,
        message: trimmed,
        pool: pool,
        forcedPlace: mentioned.first,
        beforePlan: plan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    return const ItineraryEditResult(
      ok: false,
      kind: ItineraryEditKind.unknown,
      confirmation:
          "I understood you want to change the itinerary, but I need a clearer day or place — for example, “Replace Wednesday's lunch with East End Market.”",
    );
  }

  static Future<ItineraryEditResult> _switchOption({
    required String message,
    required String cityId,
    required TripProfile profile,
    required List<LuxPlace> pool,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    final wantB = message.toLowerCase().contains('option b');
    final homeId = HomeBaseStore.instance.placeId.value;
    final home =
        homeId == null ? null : PlacesRepository.instance.byId(homeId);
    final savedIds = SavedPlacesStorage.instance.savedIds.value;
    var bundle = ItineraryOptionAbStore.instance.bundle;
    bundle ??= await ItineraryOptionAbService.generate(
      cityId: cityId,
      profile: profile,
      pool: pool,
      homeBase: home,
      savedIds: savedIds,
      tryHouse: false,
    );
    await ItineraryOptionAbStore.instance.setBundle(bundle);
    await ItineraryOptionAbStore.instance
        .selectOption(wantB ? 'B' : 'A', applyToAgenda: true);
    final flow = wantB ? bundle.optionB : bundle.optionA;
    final plan = _planFromSingleFlow(flow, cityId, title: wantB ? 'Option B' : 'Option A');
    await _persist(
      cityId,
      plan,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    await _recordFlowRecommendations(flow);
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.switchOption,
      confirmation: wantB
          ? "Switched Tuesday's style to Option B and updated your Agenda."
          : 'Switched to Option A and updated your Agenda.',
      plan: plan,
      flow: flow,
    );
  }

  static Future<ItineraryEditResult> _relaxDay({
    required TripPlan plan,
    required String cityId,
    required int dayIndex,
    required TripProfile profile,
    required List<LuxPlace> pool,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    final idx = dayIndex.clamp(0, plan.days.length - 1);
    final day = plan.days[idx];
    final locked = ItineraryOptionAbStore.instance.lockedPlaceIds;
    // Keep first half of stops; drop densest mid/late adventure-ish extras.
    // Locked activities are always preserved.
    List<TripItem> kept;
    if (day.items.length <= 3) {
      kept = day.items;
    } else {
      final target = (day.items.length * 0.6).ceil().clamp(2, day.items.length);
      final lockedItems =
          day.items.where((i) => i.placeId != null && locked.contains(i.placeId)).toList();
      final unlocked =
          day.items.where((i) => i.placeId == null || !locked.contains(i.placeId)).toList();
      final unlockedKeep = unlocked.take(target - lockedItems.length).toList();
      kept = [...lockedItems, ...unlockedKeep];
      // Preserve day order.
      final keepIds = kept.map((i) => i.id).toSet();
      kept = day.items.where((i) => keepIds.contains(i.id)).toList();
    }
    final newDays = [...plan.days];
    newDays[idx] = TripDay(
      dayNumber: day.dayNumber,
      label: day.label,
      items: kept,
    );
    final next = TripPlan(id: plan.id, title: plan.title, days: newDays);
    final flow = await _flowFromPlanDay(next, cityId, idx);
    await _persist(
      cityId,
      next,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.relaxDay,
      confirmation:
          'I lightened ${day.label} — kept your favorites and removed the busier stretch so the day feels more relaxing.',
      warnings: kept.length < day.items.length
          ? const []
          : const ['Day was already fairly light — left structure intact.'],
      plan: next,
      flow: flow,
    );
  }

  static Future<ItineraryEditResult> _remove({
    required TripPlan plan,
    required String cityId,
    required int dayIndex,
    required String message,
    required List<LuxPlace> pool,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    final lower = message.toLowerCase();
    final mentioned =
        ConciergeIntentPlaceMatcher.placesMentionedIn(
          message,
          _explicitMentionPool(pool),
        );
    final idx = dayIndex.clamp(0, plan.days.length - 1);
    final day = plan.days[idx];
    final removeIds = mentioned.map((p) => p.id).toSet();
    final seafood = lower.contains('seafood');

    final locked = ItineraryOptionAbStore.instance.lockedPlaceIds;
    final kept = day.items.where((item) {
      // Locked activities stay unless customer explicitly names them.
      if (item.placeId != null &&
          locked.contains(item.placeId) &&
          !removeIds.contains(item.placeId)) {
        return true;
      }
      if (removeIds.isNotEmpty &&
          item.placeId != null &&
          removeIds.contains(item.placeId)) {
        return false;
      }
      if (seafood) {
        final blob =
            '${item.title} ${item.emotionalLine} ${item.category}'.toLowerCase();
        if (blob.contains('seafood') ||
            blob.contains('fish') ||
            blob.contains('oyster') ||
            blob.contains('crab')) {
          return false;
        }
      }
      if (removeIds.isEmpty &&
          (lower.contains('restaurant') || lower.contains('dinner')) &&
          item.category.toLowerCase() == 'dining' &&
          (item.placeId == null || !locked.contains(item.placeId))) {
        return false;
      }
      return true;
    }).toList();

    if (kept.length == day.items.length) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.remove,
        confirmation:
            "I couldn't find that stop on the day you mentioned — tell me the place name or which meal to remove.",
      );
    }

    final removedItems =
        day.items.where((i) => !kept.any((k) => k.id == i.id)).toList();
    if (lower.contains("don't like") ||
        lower.contains('do not like') ||
        lower.contains('never again')) {
      for (final r in removedItems) {
        final id = r.placeId;
        if (id != null && id.isNotEmpty) {
          await RecommendationMemoryStore.instance.markPermanentAvoid(id);
        }
      }
    }

    final newDays = [...plan.days];
    newDays[idx] = TripDay(dayNumber: day.dayNumber, label: day.label, items: kept);
    final next = TripPlan(id: plan.id, title: plan.title, days: newDays);
    final flow = await _flowFromPlanDay(next, cityId, idx);
    await _persist(
      cityId,
      next,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    final removedTitle = removedItems.map((i) => i.title).join(', ');
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.remove,
      confirmation: 'Removed $removedTitle from ${day.label}. Everything else stays.',
      plan: next,
      flow: flow,
    );
  }

  static Future<ItineraryEditResult> _differentMeal({
    required TripPlan plan,
    required String cityId,
    required int dayIndex,
    required TripProfile profile,
    required List<LuxPlace> pool,
    required String message,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    final idx = dayIndex.clamp(0, plan.days.length - 1);
    final day = plan.days[idx];
    final wantLunch = message.toLowerCase().contains('lunch');
    final mealItems = day.items.where((i) {
      if (i.category.toLowerCase() != 'dining') return false;
      final hour = _hourFromTime(i.time);
      if (wantLunch) return hour == null || hour < 15;
      return hour == null || hour >= 15;
    }).toList();
    if (mealItems.isEmpty) {
      return ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.differentMeal,
        confirmation:
            'I do not see a ${wantLunch ? 'lunch' : 'dinner'} on ${day.label} to swap yet.',
      );
    }

    final used = {
      for (final d in plan.days)
        for (final i in d.items)
          if (i.placeId != null) i.placeId!,
    };
    final anchor = day.items.isNotEmpty
        ? PlacesRepository.instance.byId(day.items.first.placeId ?? '')
        : null;
    final near = anchor != null
        ? LatLng(anchor.latitude, anchor.longitude)
        : PlaceDistance.hubCenter;

    LuxPlace? pick;
    var best = double.infinity;
    for (final p in pool) {
      if (p.category != LuxPlaceCategory.dining &&
          p.category != LuxPlaceCategory.romantic) {
        continue;
      }
      if (used.contains(p.id) &&
          !RecommendationMemoryStore.instance.customerForcedIds.contains(p.id)) {
        continue;
      }
      final miles = PlaceDistance.milesBetween(
        near,
        LatLng(p.latitude, p.longitude),
      );
      if (miles < best) {
        best = miles;
        pick = p;
      }
    }
    if (pick == null) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.differentMeal,
        confirmation: "I couldn't find a suitable nearby alternative just now.",
      );
    }

    await RecommendationMemoryStore.instance.markCustomerForced(pick.id);
    final old = mealItems.first;
    final newItems = day.items.map((i) {
      if (i.id != old.id) return i;
      return TripItem(
        id: i.id,
        time: i.time,
        title: pick!.title,
        emotionalLine: 'Swapped per your request — everything else stays.',
        location: pick.location,
        category: 'dining',
        placeId: pick.id,
      );
    }).toList();
    final newDays = [...plan.days];
    newDays[idx] = TripDay(dayNumber: day.dayNumber, label: day.label, items: newItems);
    final next = TripPlan(id: plan.id, title: plan.title, days: newDays);
    final flow = await _flowFromPlanDay(next, cityId, idx);
    final warnings = <String>[];
    if (best > 18) {
      warnings.add(
        'The alternative is about ${best.toStringAsFixed(0)} miles from your day cluster — a bit of extra travel.',
      );
    }
    await _persist(
      cityId,
      next,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    await RecommendationMemoryStore.instance.recordRecommendations([
      (placeId: pick.id, title: pick.title),
    ]);
    unawaited(
      ExperientialLearningService.itineraryModified(
        cityId: cityId,
        category: 'meal_swap',
        note: 'different_meal',
      ),
    );
    unawaited(
      ExperientialLearningService.alternativeRequested(
        cityId: cityId,
        category: 'dining',
      ),
    );
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.differentMeal,
      confirmation:
          'Kept everything else and swapped ${old.title} for ${pick.title} on ${day.label}.',
      warnings: warnings,
      plan: next,
      flow: flow,
    );
  }

  static Future<ItineraryEditResult> _move({
    required TripPlan plan,
    required String cityId,
    required String message,
    required List<LuxPlace> pool,
    required TripProfile profile,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    final mentioned =
        ConciergeIntentPlaceMatcher.placesMentionedIn(
          message,
          _explicitMentionPool(pool),
        );
    if (mentioned.isEmpty) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.move,
        confirmation: 'Tell me which activity to move, and which day it should go to.',
      );
    }
    final place = mentioned.first;
    final targetDay = ConciergeIntentPlaceMatcher.resolveTargetDayIndex(
          message,
          plan.days.length,
        ) ??
        _weekdayToDayIndex(message, plan, profile);
    if (targetDay == null) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.move,
        confirmation: 'Which day should I move it to?',
      );
    }

    TripItem? moving;
    var fromIdx = -1;
    for (var di = 0; di < plan.days.length; di++) {
      for (final item in plan.days[di].items) {
        if (item.placeId == place.id ||
            item.title.toLowerCase() == place.title.toLowerCase()) {
          moving = item;
          fromIdx = di;
          break;
        }
      }
      if (moving != null) break;
    }
    if (moving == null || fromIdx < 0) {
      return ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.move,
        confirmation: "${place.title} isn't on your current itinerary to move.",
      );
    }
    if (fromIdx == targetDay) {
      return ItineraryEditResult(
        ok: true,
        kind: ItineraryEditKind.move,
        confirmation: '${place.title} is already on ${plan.days[targetDay].label}.',
        plan: plan,
      );
    }

    final newDays = <TripDay>[];
    for (var di = 0; di < plan.days.length; di++) {
      final day = plan.days[di];
      if (di == fromIdx) {
        newDays.add(
          TripDay(
            dayNumber: day.dayNumber,
            label: day.label,
            items: day.items.where((i) => i.id != moving!.id).toList(),
          ),
        );
      } else if (di == targetDay) {
        newDays.add(
          TripDay(
            dayNumber: day.dayNumber,
            label: day.label,
            items: [...day.items, moving],
          ),
        );
      } else {
        newDays.add(day);
      }
    }
    final next = TripPlan(id: plan.id, title: plan.title, days: newDays);
    final flow = await _flowFromPlanDay(next, cityId, targetDay);
    await RecommendationMemoryStore.instance.markCustomerForced(place.id);
    await _persist(
      cityId,
      next,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.move,
      confirmation:
          'Moved ${place.title} from ${plan.days[fromIdx].label} to ${plan.days[targetDay].label}.',
      plan: next,
      flow: flow,
    );
  }

  static Future<ItineraryEditResult> _restore({
    required TripPlan plan,
    required String cityId,
    required int dayIndex,
    required String message,
    required List<LuxPlace> pool,
    LuxPlace? forcedPlace,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    LuxPlace? place = forcedPlace;
    final mentionedList =
        ConciergeIntentPlaceMatcher.placesMentionedIn(
          message,
          _explicitMentionPool(pool),
        );
    place ??= mentionedList.isEmpty ? null : mentionedList.first;
    if (place == null) {
      final memId =
          RecommendationMemoryStore.instance.resolveMentionedPlaceId(message);
      if (memId != null) place = PlacesRepository.instance.byId(memId);
    }
    // Fuzzy title match for common Orlando names in message
    place ??= _fuzzyPoolMatch(message, _explicitMentionPool(pool));
    if (place == null) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.restore,
        confirmation:
            "I couldn't identify which experience to put back — name the place and the day.",
      );
    }

    // Customer authority — override diversity exclusions.
    await RecommendationMemoryStore.instance.markCustomerForced(place.id);
    await SavedPlacesStorage.instance.save(place.id);

    final idx = dayIndex.clamp(0, plan.days.length - 1);
    final day = plan.days[idx];
    if (day.items.any((i) => i.placeId == place!.id)) {
      return ItineraryEditResult(
        ok: true,
        kind: ItineraryEditKind.restore,
        confirmation: '${place.title} is already on ${day.label}.',
        plan: plan,
      );
    }

    final item = TripItem(
      id: 'restored-${place.id}-${DateTime.now().millisecondsSinceEpoch}',
      time: '2:00 PM',
      title: place.title,
      emotionalLine: 'Restored at your request.',
      location: place.location,
      category: place.category == LuxPlaceCategory.dining ? 'dining' : 'explore',
      placeId: place.id,
    );
    final newDays = [...plan.days];
    newDays[idx] = TripDay(
      dayNumber: day.dayNumber,
      label: day.label,
      items: [...day.items, item],
    );
    final next = TripPlan(id: plan.id, title: plan.title, days: newDays);
    final flow = await _flowFromPlanDay(next, cityId, idx);
    final warnings = _travelWarnings(flow, place);
    await _persist(
      cityId,
      next,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    await RecommendationMemoryStore.instance.recordRecommendations([
      (placeId: place.id, title: place.title),
    ]);
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.restore,
      confirmation:
          'Put ${place.title} back into ${day.label}. Recommendation exclusions do not block your choice.',
      warnings: warnings,
      plan: next,
      flow: flow,
    );
  }

  static Future<ItineraryEditResult> _replace({
    required TripPlan plan,
    required String cityId,
    required int dayIndex,
    required String message,
    required List<LuxPlace> pool,
    required TripProfile profile,
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    final mentioned =
        ConciergeIntentPlaceMatcher.placesMentionedIn(
          message,
          _explicitMentionPool(pool),
        );
    final replacement = mentioned.isNotEmpty
        ? mentioned.first
        : _fuzzyPoolMatch(message, _explicitMentionPool(pool));
    if (replacement == null) {
      return const ItineraryEditResult(
        ok: false,
        kind: ItineraryEditKind.replace,
        confirmation:
            'Name the replacement place clearly — for example, “Replace Wednesday\'s lunch with East End Market.”',
      );
    }

    await RecommendationMemoryStore.instance.markCustomerForced(replacement.id);
    final idx = dayIndex.clamp(0, plan.days.length - 1);
    final day = plan.days[idx];
    final lower = message.toLowerCase();
    final wantLunch = lower.contains('lunch');
    final wantDinner = lower.contains('dinner') || lower.contains('restaurant');

    final locked = ItineraryOptionAbStore.instance.lockedPlaceIds;
    bool isUnlocked(TripItem item) =>
        item.placeId == null || !locked.contains(item.placeId);

    TripItem? target;
    for (final item in day.items) {
      if (!isUnlocked(item)) continue;
      if (wantLunch &&
          item.category.toLowerCase() == 'dining' &&
          (_hourFromTime(item.time) ?? 12) < 15) {
        target = item;
        break;
      }
      if (wantDinner &&
          item.category.toLowerCase() == 'dining' &&
          (_hourFromTime(item.time) ?? 19) >= 15) {
        target = item;
        break;
      }
    }
    if (target == null) {
      for (final item in day.items) {
        if (!isUnlocked(item)) continue;
        if (item.category.toLowerCase() == 'dining') {
          target = item;
          break;
        }
      }
    }
    target ??= day.items.where(isUnlocked).isEmpty
        ? null
        : day.items.where(isUnlocked).last;

    if (target == null) {
      // No meal to replace — append as restore.
      return _restore(
        plan: plan,
        cityId: cityId,
        dayIndex: idx,
        message: message,
        pool: pool,
        forcedPlace: replacement,
        beforePlan: beforePlan,
        beforeFlow: beforeFlow,
        editLabel: editLabel,
      );
    }

    final newItems = day.items.map((i) {
      if (i.id != target!.id) return i;
      return TripItem(
        id: i.id,
        time: i.time,
        title: replacement.title,
        emotionalLine: 'Updated per your request.',
        location: replacement.location,
        category: replacement.category == LuxPlaceCategory.dining
            ? 'dining'
            : i.category,
        placeId: replacement.id,
      );
    }).toList();
    final newDays = [...plan.days];
    newDays[idx] = TripDay(dayNumber: day.dayNumber, label: day.label, items: newItems);
    final next = TripPlan(id: plan.id, title: plan.title, days: newDays);
    final flow = await _flowFromPlanDay(next, cityId, idx);
    final warnings = _travelWarnings(flow, replacement);
    await _persist(
      cityId,
      next,
      flow,
      beforePlan: beforePlan,
      beforeFlow: beforeFlow,
      editLabel: editLabel,
    );
    await RecommendationMemoryStore.instance.recordRecommendations([
      (placeId: replacement.id, title: replacement.title),
    ]);
    return ItineraryEditResult(
      ok: true,
      kind: ItineraryEditKind.replace,
      confirmation:
          'Replaced ${target.title} with ${replacement.title} on ${day.label}.',
      warnings: warnings,
      plan: next,
      flow: flow,
    );
  }

  static List<String> _travelWarnings(DayFlow flow, LuxPlace place) {
    if (flow.blocks.length < 2) return const [];
    final warnings = <String>[];
    DayBlock? prev;
    for (final b in flow.blocks) {
      if (b.place.id == place.id && prev != null) {
        final miles = PlaceDistance.milesBetween(
          LatLng(prev.place.latitude, prev.place.longitude),
          LatLng(place.latitude, place.longitude),
        );
        if (miles > 22) {
          warnings.add(
            'Note: ${place.title} is about ${miles.toStringAsFixed(0)} miles from the previous stop — extra travel time.',
          );
        }
      }
      prev = b;
    }
    return warnings;
  }

  /// Explicit customer edits may still name a closed venue already in a saved
  /// plan. Automatic discovery pools stay closed-venue free.
  static List<LuxPlace> _explicitMentionPool(List<LuxPlace> discoverable) {
    final seen = {for (final place in discoverable) place.id};
    return [
      ...discoverable,
      for (final place in PlacesRepository.instance.activePlaces)
        if (seen.add(place.id) &&
            CityPackRegistry.instance.placeBelongsToActivePack(place.cityPackId))
          place,
    ];
  }

  static LuxPlace? _fuzzyPoolMatch(String message, List<LuxPlace> pool) {
    final lower = message.toLowerCase();
    // Prefer phrases after "with " / "to "
    final withMatch = RegExp(r'\b(?:with|to|for)\s+(.+)$', caseSensitive: false)
        .firstMatch(message);
    final needle = (withMatch?.group(1) ?? message).toLowerCase();
    LuxPlace? best;
    var bestScore = 0;
    for (final p in pool) {
      final title = p.title.toLowerCase();
      var score = 0;
      if (needle.contains(title) || lower.contains(title)) {
        score = 100 + title.length;
      } else {
        final tokens = title
            .split(RegExp(r'[^\w]+'))
            .where((t) => t.length >= 4)
            .toList();
        final hits = tokens.where(needle.contains).length;
        if (hits >= 2 || (hits == 1 && tokens.first.length >= 7)) {
          score = 40 + hits * 10;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return bestScore >= 40 ? best : null;
  }

  static int? _weekdayToDayIndex(
    String message,
    TripPlan plan,
    TripProfile profile,
  ) {
    final lower = message.toLowerCase();
    const weekdays = {
      'monday': DateTime.monday,
      'tuesday': DateTime.tuesday,
      'wednesday': DateTime.wednesday,
      'thursday': DateTime.thursday,
      'friday': DateTime.friday,
      'saturday': DateTime.saturday,
      'sunday': DateTime.sunday,
    };
    int? targetWeekday;
    for (final e in weekdays.entries) {
      if (lower.contains(e.key)) {
        targetWeekday = e.value;
        break;
      }
    }
    if (targetWeekday == null) return null;

    // Map weekdays onto plan days by startDate when available.
    final start = DateTime.tryParse(profile.startDate);
    if (start != null) {
      for (var i = 0; i < plan.days.length; i++) {
        final d = start.add(Duration(days: i));
        if (d.weekday == targetWeekday) return i;
      }
    }
    // Fallback: match label text.
    for (var i = 0; i < plan.days.length; i++) {
      if (plan.days[i].label.toLowerCase().contains(
            weekdays.entries.firstWhere((e) => e.value == targetWeekday).key,
          )) {
        return i;
      }
    }
    // Last resort: sequential index for Wed=2 etc. if 7-day feel
    final order = [
      DateTime.monday,
      DateTime.tuesday,
      DateTime.wednesday,
      DateTime.thursday,
      DateTime.friday,
      DateTime.saturday,
      DateTime.sunday,
    ];
    final oi = order.indexOf(targetWeekday);
    if (oi >= 0 && oi < plan.days.length) return oi;
    return null;
  }

  static Future<void> _persist(
    String cityId,
    TripPlan plan,
    DayFlow flow, {
    required TripPlan beforePlan,
    required DayFlow beforeFlow,
    required String editLabel,
  }) async {
    await ItineraryEditHistoryStore.instance.pushBeforeEdit(
      cityId: cityId,
      plan: beforePlan,
      flow: beforeFlow,
      label: editLabel,
    );
    await ActiveTripPlanStore.instance.save(plan, cityId: cityId);
    if (!flow.isEmpty) {
      await ActiveDayFlowStore.instance.save(flow, cityId: cityId);
    }
  }

  static Future<void> _recordFlowRecommendations(DayFlow flow) async {
    await RecommendationMemoryStore.instance.recordRecommendations([
      for (final b in flow.blocks) (placeId: b.place.id, title: b.place.title),
    ]);
  }

  static TripPlan _planFromSingleFlow(
    DayFlow flow,
    String cityId, {
    required String title,
  }) {
    return TripPlan(
      id: 'option-$cityId',
      title: title,
      days: [
        ConciergeMultiDayPlanner.tripDayFromFlow(
          flow: flow,
          dayNumber: 1,
          label: 'Day 1',
          cityId: cityId,
        ),
      ],
    );
  }

  static Future<DayFlow> _flowFromPlanDay(
    TripPlan plan,
    String cityId,
    int dayIndex,
  ) async {
    final repo = PlacesRepository.instance;
    final homeId = HomeBaseStore.instance.placeId.value;
    final home = homeId == null ? null : repo.byId(homeId);
    final start = home != null
        ? LatLng(home.latitude, home.longitude)
        : PlaceDistance.hubCenter;
    final idx = dayIndex.clamp(0, plan.days.length - 1);
    final day = plan.days[idx];
    final blocks = <DayBlock>[];
    for (final item in day.items) {
      final id = item.placeId;
      if (id == null) continue;
      final place = repo.byId(id);
      if (place == null) continue;
      final hour = _hourFromTime(item.time);
      final isDining = item.category.toLowerCase() == 'dining';
      final phase = isDining
          ? ((hour ?? 19) < 15 ? DayPhase.midday : DayPhase.evening)
          : DayPhase.midday;
      final reason = isDining
          ? (phase == DayPhase.midday
              ? DayBlockReason.middayLunch
              : DayBlockReason.eveningDining)
          : DayBlockReason.middayAdventure;
      blocks.add(DayBlock(phase: phase, place: place, reason: reason));
    }
    var miles = 0.0;
    var prev = start;
    for (final b in blocks) {
      final here = LatLng(b.place.latitude, b.place.longitude);
      miles += PlaceDistance.milesBetween(prev, here);
      prev = here;
    }
    return DayFlow(
      blocks: blocks,
      start: start,
      totalMiles: miles,
      homeBase: home,
    );
  }

  static int? _hourFromTime(String time) {
    final match = RegExp(r'(\d{1,2})').firstMatch(time);
    if (match == null) return null;
    var hour = int.tryParse(match.group(1)!);
    if (hour == null) return null;
    final lower = time.toLowerCase();
    if (lower.contains('pm') && hour < 12) hour += 12;
    if (lower.contains('am') && hour == 12) hour = 0;
    return hour;
  }
}

