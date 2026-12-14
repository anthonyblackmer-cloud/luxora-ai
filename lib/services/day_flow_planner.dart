import 'package:latlong2/latlong.dart';

import 'package:luxora_ai/models/lux_place.dart';

import 'package:luxora_ai/models/trip_occasion.dart';

import 'package:luxora_ai/models/trip_profile.dart';

import 'package:luxora_ai/services/city_pack_registry.dart';

import 'package:luxora_ai/services/recommendation_memory_store.dart';
import 'package:luxora_ai/services/smart_itinerary/itinerary_place_picker.dart';
import 'package:luxora_ai/services/smart_itinerary/trip_preference_gates.dart';

import 'package:luxora_ai/services/trip_occasion_interpreter.dart';

import 'package:luxora_ai/util/place_distance.dart';



/// Time-of-day segments a day flows through. The planner fills each segment

/// with the place that best fits the traveler's interest dials, so the day

/// reads like a concierge sequenced it — calm start, peak midday, the meal,

/// an optional night out — rather than a flat percentage.

enum DayPhase { morning, midday, afternoon, evening, night }



/// The "why" behind a block, surfaced as a one-line rationale in the UI so the

/// plan feels intelligent and personal instead of arbitrary.

enum DayBlockReason {

  morningPool,

  morningCalm,

  middayAdventure,

  middayCulture,

  middayIcon,

  middayLunch,

  afternoonDowntime,

  afternoonGem,

  eveningDining,

  nightOut,

}



/// A single stop in the day, anchored to a time-of-day phase with a reason.

class DayBlock {

  const DayBlock({

    required this.phase,

    required this.place,

    required this.reason,

  });



  final DayPhase phase;

  final LuxPlace place;

  final DayBlockReason reason;

}



/// A sequenced day: ordered blocks from morning to night, the origin it departs

/// from (home-base hotel when set), and the rough driving distance along the

/// narrative order.

class DayFlow {

  const DayFlow({

    required this.blocks,

    required this.start,

    required this.totalMiles,

    this.homeBase,

    this.emphases = const [],

  });



  final List<DayBlock> blocks;

  final LatLng start;

  final double totalMiles;

  final LuxPlace? homeBase;



  /// Dials the traveler leaned into (>= [DayFlowPlanner._highThreshold]),

  /// surfaced as qualitative vibe chips instead of raw percentages.

  final List<DayInterest> emphases;



  bool get isEmpty => blocks.isEmpty;

  int get stopCount => blocks.length;



  String get milesLabel => PlaceDistance.milesLabel(totalMiles);

  String get driveTimeLabel => PlaceDistance.driveTimeLabel(totalMiles);



  List<String> get orderedPlaceIds => [for (final b in blocks) b.place.id];

}



/// The interest dimensions the planner reasons over.

enum DayInterest { foodie, nightlife, poolside, adventure, culture }



/// Builds a [DayFlow] from a [TripProfile], the available places, and an

/// optional home base. Pure / synchronous so the map can rebuild it cheaply.

abstract final class DayFlowPlanner {

  static const int _highThreshold = 60;



  /// Builds a day plan from trip profile and place pool.

  /// Trust rule: never boost stops by sponsor tier — mood, distance, and fit only.

  static DayFlow plan({

    required TripProfile? profile,

    required List<LuxPlace> pool,

    LuxPlace? homeBase,

    Set<String> savedIds = const {},

    Set<String> excludePlaceIds = const {},

    int dayIndex = 0,

    String intentText = '',

  }) {

    final p = TripOccasionInterpreter.apply(profile ?? const TripProfile());

    final start = homeBase != null

        ? LatLng(homeBase.latitude, homeBase.longitude)

        : PlaceDistance.hubCenter;



    final isMiami = CityPackRegistry.instance.active.cityId == 'miami';



    final used = <String>{

      ...excludePlaceIds,

      if (homeBase != null) homeBase.id,

    };

    final blocks = <DayBlock>[];

    var cursor = start;

    var pickCounter = 0;



    ItineraryPickContext pickCtx() => ItineraryPickContext(

          profile: p,

          pool: pool,

          tripUsed: excludePlaceIds,

          dayUsed: used,

          savedIds: savedIds,

          near: cursor,

          rotationSeed: dayIndex * 41 + pickCounter++,

          intentText: intentText.isNotEmpty ? intentText : p.tripFeel,

          customerForcedIds:
              RecommendationMemoryStore.instance.customerForcedIds,

        );



    LuxPlace? pick(

      List<LuxPlaceCategory> categories, {

      List<String> tags = const [],

    }) {

      final place = ItineraryPlacePicker.pickExperience(

        ctx: pickCtx(),

        categories: categories,

        tags: tags,

      );

      if (place != null) {

        used.add(place.id);

        cursor = LatLng(place.latitude, place.longitude);

      }

      return place;

    }



    LuxPlace? pickDining() {

      final place = ItineraryPlacePicker.pickDining(ctx: pickCtx());

      if (place != null) {

        used.add(place.id);

        cursor = LatLng(place.latitude, place.longitude);

      }

      return place;

    }



    void add(DayPhase phase, LuxPlace? place, DayBlockReason reason) {

      if (place == null) return;

      blocks.add(DayBlock(phase: phase, place: place, reason: reason));

    }



    // --- Morning: a gentle start. ---

    if (TripPreferenceGates.allowsWellnessMorning(p)) {

      add(

        DayPhase.morning,

        pick(

          isMiami

              ? const [

                  LuxPlaceCategory.beach,

                  LuxPlaceCategory.wellness,

                  LuxPlaceCategory.nature,

                ]

              : const [

                  LuxPlaceCategory.wellness,

                  LuxPlaceCategory.beach,

                  LuxPlaceCategory.springs,

                ],

          tags: isMiami

              ? const ['beach', 'pool', 'spa', 'wellness', 'relaxing']

              : const ['pool', 'spa', 'wellness', 'relaxing', 'beach'],

        ),

        DayBlockReason.morningPool,

      );

    }

    if (blocks.isEmpty) {

      add(

        DayPhase.morning,

        pick(

          isMiami

              ? [

                  LuxPlaceCategory.beach,

                  LuxPlaceCategory.nature,

                  if (TripPreferenceGates.wantsSpaWellness(p))
                    LuxPlaceCategory.wellness,

                  LuxPlaceCategory.adventure,

                ]

              : [

                  LuxPlaceCategory.springs,

                  LuxPlaceCategory.nature,

                  LuxPlaceCategory.beach,

                  if (TripPreferenceGates.wantsSpaWellness(p))
                    LuxPlaceCategory.wellness,

                ],

          tags: isMiami

              ? const ['beach', 'nature', 'relaxing', 'scenic', 'sunrise']

              : const ['springs', 'nature', 'relaxing', 'scenic'],

        ),

        DayBlockReason.morningCalm,

      );

    }



    // --- Midday: peak energy. ---

    final wantsAdventure = p.adventureInterest >= p.cultureInterest &&
        p.adventureInterest >= 40;
    final middayCategories = _experienceCategoriesFor(
      p,
      isMiami: isMiami,
      includeFamily: TripPreferenceGates.wantsFamilyAttractions(p),
    );

    if (wantsAdventure) {
      add(
        DayPhase.midday,
        pick(
          middayCategories,
          tags: isMiami
              ? const ['adventure', 'water', 'culture', 'outdoors', 'arts']
              : const [
                  'adventure',
                  'water',
                  'springs',
                  'thrill',
                  'outdoors',
                  'iconic',
                ],
        ),
        DayBlockReason.middayAdventure,
      );
    } else if (p.cultureInterest >= 40) {
      add(
        DayPhase.midday,
        pick(
          middayCategories,
          tags: const ['iconic', 'culture', 'historic', 'arts', 'trending'],
        ),
        DayBlockReason.middayCulture,
      );
    }

    if (blocks.length < 2) {
      add(
        DayPhase.midday,
        pick(
          middayCategories,
          tags: const ['iconic', 'trending', 'culture'],
        ),
        DayBlockReason.middayIcon,
      );
    }

    // --- Midday meal when the day has room (before afternoon downtime). ---

    if (p.foodieInterest >= 20 &&
        !blocks.any(
          (b) =>
              b.phase == DayPhase.midday &&
              (b.place.category == LuxPlaceCategory.dining ||
                  b.place.category == LuxPlaceCategory.romantic),
        )) {
      add(
        DayPhase.midday,
        pickDining(),
        DayBlockReason.middayLunch,
      );
    }



    // --- Afternoon: downtime (skipped for a packed pace unless poolside). ---

    final wantAfternoon =

        p.pace != PacePreference.packed || p.poolsideInterest >= 60;

    if (wantAfternoon) {

      final gemReason = p.discoveryStyle == DiscoveryStyle.hiddenGems;
      final allowWellness = TripPreferenceGates.wantsSpaWellness(p);

      add(

        DayPhase.afternoon,

        pick(

          isMiami

              ? [

                  LuxPlaceCategory.beach,

                  if (allowWellness) LuxPlaceCategory.wellness,

                  LuxPlaceCategory.nature,

                  LuxPlaceCategory.adventure,

                ]

              : [

                  if (allowWellness) LuxPlaceCategory.wellness,

                  LuxPlaceCategory.beach,

                  LuxPlaceCategory.springs,

                  LuxPlaceCategory.nature,

                ],

          tags: allowWellness

              ? const ['relaxing', 'pool', 'spa', 'beach', 'hidden', 'scenic']

              : const ['relaxing', 'beach', 'hidden', 'scenic', 'nature'],

        ),

        gemReason ? DayBlockReason.afternoonGem : DayBlockReason.afternoonDowntime,

      );

    }



    // --- Evening: the meal. ---

    if (p.foodieInterest >= 25) {

      add(

        DayPhase.evening,

        pickDining(),

        DayBlockReason.eveningDining,

      );

    }



    // --- Night: out late, only if nightlife is high enough for the pace. ---

    final nightThreshold = switch (p.pace) {

      PacePreference.packed => 25,

      PacePreference.balanced => 35,

      PacePreference.slow => 55,

    };

    if (p.nightlifeInterest >= nightThreshold &&

        !(p.occasion.isFamily || p.kids > 0)) {

      add(

        DayPhase.night,

        pick(

          const [LuxPlaceCategory.nightlife, LuxPlaceCategory.dining],

          tags: const ['nightlife', 'trending', 'social', 'bar'],

        ),

        DayBlockReason.nightOut,

      );

    }



    final minStops = switch (p.pace) {

      PacePreference.slow => 2,

      PacePreference.balanced => 3,

      PacePreference.packed => 4,

    };

    final fillPhases = [

      DayPhase.morning,

      DayPhase.midday,

      DayPhase.afternoon,

      DayPhase.evening,

    ];

    while (blocks.length < minStops) {

      final phase = fillPhases.firstWhere(

        (phase) => !blocks.any((b) => b.phase == phase),

        orElse: () => DayPhase.afternoon,

      );

      final filler = phase == DayPhase.evening

          ? pickDining()

          : ItineraryPlacePicker.pickDayFiller(ctx: pickCtx());

      if (filler == null) break;

      if (!used.contains(filler.id)) {

        used.add(filler.id);

        cursor = LatLng(filler.latitude, filler.longitude);

      }

      add(

        phase,

        filler,

        phase == DayPhase.evening

            ? DayBlockReason.eveningDining

            : DayBlockReason.middayIcon,

      );

    }



    var total = 0.0;

    var prev = start;

    for (final b in blocks) {

      final here = LatLng(b.place.latitude, b.place.longitude);

      total += PlaceDistance.milesBetween(prev, here);

      prev = here;

    }



    return DayFlow(

      blocks: blocks,

      start: start,

      totalMiles: total,

      homeBase: homeBase,

      emphases: _emphases(p),

    );

  }



  static List<DayInterest> _emphases(TripProfile p) {

    final scored = <(DayInterest, int)>[

      (DayInterest.foodie, p.foodieInterest),

      (DayInterest.poolside, p.poolsideInterest),

      (DayInterest.adventure, p.adventureInterest),

      (DayInterest.culture, p.cultureInterest),

      (DayInterest.nightlife, p.nightlifeInterest),

    ]..sort((a, b) => b.$2.compareTo(a.$2));

    return [

      for (final s in scored)

        if (s.$2 >= _highThreshold) s.$1,

    ].take(3).toList();
  }

  static List<LuxPlaceCategory> _experienceCategoriesFor(
    TripProfile profile, {
    required bool isMiami,
    required bool includeFamily,
  }) {
    if (isMiami) {
      return [
        LuxPlaceCategory.adventure,
        LuxPlaceCategory.beach,
        LuxPlaceCategory.nature,
        if (includeFamily) LuxPlaceCategory.family,
        if (TripPreferenceGates.isFriendsOrAdultSocialTrip(profile))
          LuxPlaceCategory.nightlife,
      ];
    }
    return [
      LuxPlaceCategory.adventure,
      if (includeFamily) LuxPlaceCategory.family,
      LuxPlaceCategory.springs,
      LuxPlaceCategory.beach,
      LuxPlaceCategory.nature,
      if (TripPreferenceGates.isFriendsOrAdultSocialTrip(profile))
        LuxPlaceCategory.romantic,
    ];
  }
}


