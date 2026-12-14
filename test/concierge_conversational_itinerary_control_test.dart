import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/trip_plan.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/active_day_flow_store.dart';
import 'package:luxora_ai/services/active_trip_plan_store.dart';
import 'package:luxora_ai/services/concierge_conversational_itinerary_control.dart';
import 'package:luxora_ai/services/day_flow_planner.dart';
import 'package:luxora_ai/services/itinerary_edit_history_store.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/recommendation_memory_store.dart';
import 'package:luxora_ai/services/smart_itinerary/itinerary_place_picker.dart';
import 'package:luxora_ai/util/place_distance.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  const cityId = 'orlando';
  const profile = TripProfile(
    cityId: cityId,
    startDate: '2026-12-14', // Monday
  );

  late LuxPlace seafood;
  late LuxPlace botanical;
  late LuxPlace winterPark;
  late LuxPlace luma;

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await initializeDateFormatting('en_US');
    await PlacesRepository.instance.initialize();
    seafood = PlacesRepository.instance.byId('dining-eddie-v-sand-lake')!;
    botanical = PlacesRepository.instance.byId('place-leu-gardens')!;
    winterPark =
        PlacesRepository.instance.byId('place-scenic-boat-winter-park')!;
    luma = PlacesRepository.instance.byId('dining-luma-on-park')!;
  });

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    await RecommendationMemoryStore.instance.debugResetForTest();
    await ItineraryEditHistoryStore.instance.debugResetForTest();
    await RecommendationMemoryStore.instance.load();
    await ItineraryEditHistoryStore.instance.load();
    await ActiveTripPlanStore.instance.load();
    await ActiveDayFlowStore.instance.load();
  });

  Future<void> seedPlan() async {
    final plan = TripPlan(
      id: 'test-trip',
      title: 'Test Orlando',
      days: [
        TripDay(
          dayNumber: 1,
          label: 'Monday',
          items: [
            TripItem(
              id: 'd1-lunch',
              time: '12:30 PM',
              title: seafood.title,
              emotionalLine: 'Seafood lunch',
              location: 'Orlando',
              category: 'dining',
              placeId: seafood.id,
            ),
            TripItem(
              id: 'd1-garden',
              time: '2:00 PM',
              title: botanical.title,
              emotionalLine: 'Garden stroll',
              location: 'Orlando',
              category: 'explore',
              placeId: botanical.id,
            ),
          ],
        ),
        TripDay(
          dayNumber: 2,
          label: 'Tuesday',
          items: [
            TripItem(
              id: 'd2-lunch',
              time: '1:00 PM',
              title: 'Cafe 2',
              emotionalLine: 'Bite',
              location: 'Orlando',
              category: 'dining',
              placeId: 'dining-domu',
            ),
          ],
        ),
        TripDay(
          dayNumber: 3,
          label: 'Wednesday',
          items: [
            TripItem(
              id: 'd3-lunch',
              time: '12:00 PM',
              title: 'Wednesday Lunch',
              emotionalLine: 'Midday',
              location: 'Orlando',
              category: 'dining',
              placeId: 'dining-soco-thornton-park',
            ),
          ],
        ),
        TripDay(
          dayNumber: 4,
          label: 'Thursday',
          items: [
            TripItem(
              id: 'd4-0',
              time: '10:00 AM',
              title: 'Thursday stop 0',
              emotionalLine: 'Busy',
              location: 'Orlando',
              category: 'dining',
              placeId: 'dining-osprey-tavern',
            ),
            TripItem(
              id: 'd4-1',
              time: '11:00 AM',
              title: 'Thursday stop 1',
              emotionalLine: 'Busy',
              location: 'Orlando',
              category: 'explore',
              placeId: 'place-lake-eola',
            ),
            TripItem(
              id: 'd4-2',
              time: '12:00 PM',
              title: 'Thursday stop 2',
              emotionalLine: 'Busy',
              location: 'Orlando',
              category: 'explore',
              placeId: 'place-lake-eola',
            ),
            TripItem(
              id: 'd4-3',
              time: '1:00 PM',
              title: 'Thursday stop 3',
              emotionalLine: 'Busy',
              location: 'Orlando',
              category: 'explore',
              placeId: 'place-lake-eola',
            ),
            TripItem(
              id: 'd4-4',
              time: '2:00 PM',
              title: 'Thursday stop 4',
              emotionalLine: 'Busy',
              location: 'Orlando',
              category: 'explore',
              placeId: 'place-lake-eola',
            ),
          ],
        ),
        TripDay(
          dayNumber: 5,
          label: 'Friday',
          items: const [],
        ),
      ],
    );
    final flow = DayFlow(
      blocks: [
        DayBlock(
          phase: DayPhase.midday,
          place: seafood,
          reason: DayBlockReason.middayLunch,
        ),
        DayBlock(
          phase: DayPhase.afternoon,
          place: botanical,
          reason: DayBlockReason.middayAdventure,
        ),
      ],
      start: PlaceDistance.hubCenter,
      totalMiles: 4,
    );
    await ActiveTripPlanStore.instance.save(plan, cityId: cityId);
    await ActiveDayFlowStore.instance.save(flow, cityId: cityId);
  }

  test('detects natural-language itinerary edit intents', () {
    expect(
      ConciergeConversationalItineraryControl.isEditIntent(
        "Replace Wednesday's lunch with East End Market.",
      ),
      isTrue,
    );
    expect(
      ConciergeConversationalItineraryControl.isEditIntent(
        'Put Winter Park back into my itinerary.',
      ),
      isTrue,
    );
    expect(
      ConciergeConversationalItineraryControl.isEditIntent(
        'Undo that last change.',
      ),
      isTrue,
    );
    expect(
      ConciergeConversationalItineraryControl.isEditIntent(
        'Plan a romantic weekend in Orlando',
      ),
      isFalse,
    );
  });

  test('customerForcedIds override tripUsed dining exclusions', () {
    final forced = ItineraryPlacePicker.pickDining(
      ctx: ItineraryPickContext(
        profile: const TripProfile(foodieInterest: 80),
        pool: [seafood, luma],
        tripUsed: {seafood.id},
        dayUsed: const {},
        savedIds: const {},
        near: PlaceDistance.hubCenter,
        rotationSeed: 0,
        customerForcedIds: {seafood.id},
      ),
    );
    expect(forced?.id, seafood.id);

    final blocked = ItineraryPlacePicker.pickDining(
      ctx: ItineraryPickContext(
        profile: const TripProfile(foodieInterest: 80),
        pool: [seafood, luma],
        tripUsed: {seafood.id},
        dayUsed: const {},
        savedIds: const {},
        near: PlaceDistance.hubCenter,
        rotationSeed: 0,
      ),
    );
    expect(blocked?.id, isNot(equals(seafood.id)));
  });

  test('remove seafood and restore Winter Park mutate persisted plan', () async {
    await seedPlan();

    final removed = await ConciergeConversationalItineraryControl.applyIfEdit(
      userMessage: "Remove that restaurant. I don't like seafood.",
      profile: profile,
    );
    expect(removed?.ok, isTrue);
    final afterRemove = ActiveTripPlanStore.instance.planFor(cityId)!;
    expect(
      afterRemove.days.first.items.any((i) => i.placeId == seafood.id),
      isFalse,
    );
    expect(
      afterRemove.days.first.items.any((i) => i.placeId == botanical.id),
      isTrue,
    );

    await RecommendationMemoryStore.instance.recordRecommendations([
      (placeId: winterPark.id, title: winterPark.title),
    ]);
    await RecommendationMemoryStore.instance.markCustomerForced(winterPark.id);

    final restored = await ConciergeConversationalItineraryControl.applyIfEdit(
      userMessage: 'Put Winter Park Scenic Boat Tour back into my itinerary.',
      profile: profile,
    );
    expect(restored?.ok, isTrue);
    final after = ActiveTripPlanStore.instance.planFor(cityId)!;
    expect(
      after.days.any((d) => d.items.any((i) => i.placeId == winterPark.id)),
      isTrue,
    );
    expect(
      RecommendationMemoryStore.instance.customerForcedIds
          .contains(winterPark.id),
      isTrue,
    );
  });

  test('replace Wednesday lunch and undo restores prior version', () async {
    await seedPlan();
    final before = ActiveTripPlanStore.instance.planFor(cityId)!;
    final wedLunch = before.days[2].items.first.title;

    final replaced = await ConciergeConversationalItineraryControl.applyIfEdit(
      userMessage: "Replace Wednesday's lunch with Luma on Park.",
      profile: profile,
    );
    expect(replaced?.ok, isTrue);
    final mid = ActiveTripPlanStore.instance.planFor(cityId)!;
    expect(mid.days[2].items.first.placeId, luma.id);
    expect(mid.days[0].items.any((i) => i.placeId == botanical.id), isTrue);

    final undone = await ConciergeConversationalItineraryControl.applyIfEdit(
      userMessage: 'Undo that last change.',
      profile: profile,
    );
    expect(undone?.ok, isTrue);
    final afterUndo = ActiveTripPlanStore.instance.planFor(cityId)!;
    expect(afterUndo.days[2].items.first.title, wedLunch);
    expect(
      ActiveDayFlowStore.instance.flowFor(cityId)?.blocks.isNotEmpty,
      isTrue,
    );
  });

  test('relax Thursday lightens only that day', () async {
    await seedPlan();
    final before = ActiveTripPlanStore.instance.planFor(cityId)!;
    final wedCount = before.days[2].items.length;
    final thuBefore = before.days[3].items.length;

    final result = await ConciergeConversationalItineraryControl.applyIfEdit(
      userMessage: 'Make Thursday a more relaxing day.',
      profile: profile,
    );
    expect(result?.ok, isTrue);
    final after = ActiveTripPlanStore.instance.planFor(cityId)!;
    expect(after.days[2].items.length, wedCount);
    expect(after.days[3].items.length, lessThan(thuBefore));
  });

  test('move botanical garden to Friday', () async {
    await seedPlan();
    final result = await ConciergeConversationalItineraryControl.applyIfEdit(
      userMessage: 'Move Harry P. Leu Gardens to Friday.',
      profile: profile,
    );
    expect(result?.ok, isTrue);
    final after = ActiveTripPlanStore.instance.planFor(cityId)!;
    expect(
      after.days.first.items.any((i) => i.placeId == botanical.id),
      isFalse,
    );
    expect(
      after.days[4].items.any((i) => i.placeId == botanical.id),
      isTrue,
    );
  });

  test('recommendation memory resolves previously recommended experience', () async {
    await RecommendationMemoryStore.instance.recordRecommendations([
      (placeId: luma.id, title: luma.title),
    ]);
    final id = RecommendationMemoryStore.instance.resolveMentionedPlaceId(
      'Put that restaurant you recommended yesterday back in.',
    );
    expect(id, luma.id);
  });

  test('fatigue and permanent preferences separate from trip history', () async {
    await RecommendationMemoryStore.instance.setActiveTrip(cityId: cityId);
    await RecommendationMemoryStore.instance.recordRecommendations([
      (placeId: seafood.id, title: seafood.title),
    ]);
    expect(
      RecommendationMemoryStore.instance.fatiguePenalty(seafood.id),
      greaterThan(20),
    );

    await RecommendationMemoryStore.instance.markPermanentAvoid(luma.id);
    await RecommendationMemoryStore.instance.markPermanentPrefer(botanical.id);
    expect(
      RecommendationMemoryStore.instance.permanentAvoidIds.contains(luma.id),
      isTrue,
    );
    expect(
      RecommendationMemoryStore.instance.permanentPreferIds
          .contains(botanical.id),
      isTrue,
    );
    // Forced override zeros fatigue for that id.
    await RecommendationMemoryStore.instance.markCustomerForced(seafood.id);
    expect(RecommendationMemoryStore.instance.fatiguePenalty(seafood.id), 0);

    final tripOnly = RecommendationMemoryStore.instance.tripHistory();
    expect(tripOnly.any((e) => e.placeId == seafood.id), isTrue);
  });
}
