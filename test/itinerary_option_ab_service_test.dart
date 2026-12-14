import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/itinerary_option_ab_service.dart';

LuxPlace _place(
  String id,
  double lat,
  double lng, {
  LuxPlaceCategory category = LuxPlaceCategory.nature,
  List<String> tags = const [],
}) {
  return LuxPlace(
    id: id,
    slug: id,
    title: id,
    category: category,
    unsplashPhotoId: 'test-photo',
    location: 'Test Area',
    latitude: lat,
    longitude: lng,
    description: 'test place',
    moodTags: tags,
  );
}

void main() {
  test('Option A/B are distinct and both non-empty from unified pool', () async {
    final pool = <LuxPlace>[
      for (var i = 0; i < 24; i++)
        _place(
          'p$i',
          28.5 + i * 0.01,
          -81.3 - i * 0.01,
          category: i % 5 == 0
              ? LuxPlaceCategory.dining
              : LuxPlaceCategory.nature,
          tags: i % 7 == 0 ? const ['intelligence_verified'] : const [],
        ),
      _place(
        'intel-hidden-gem',
        28.55,
        -81.35,
        tags: const ['intelligence_verified'],
      ),
    ];

    final bundle = await ItineraryOptionAbService.generate(
      cityId: 'orlando',
      profile: const TripProfile(tripFeel: 'relaxed local food'),
      pool: pool,
      tryHouse: false,
    );

    expect(bundle.optionA.isEmpty, isFalse);
    expect(bundle.optionB.isEmpty, isFalse);
    expect(bundle.distinct, isTrue);
    expect(bundle.source, 'on_device');
  });

  test('swapActivity keeps day length', () async {
    final pool = <LuxPlace>[
      for (var i = 0; i < 16; i++)
        _place('s$i', 28.5 + i * 0.02, -81.3 - i * 0.02),
    ];
    final bundle = await ItineraryOptionAbService.generate(
      cityId: 'orlando',
      profile: const TripProfile(),
      pool: pool,
      tryHouse: false,
    );
    final swapped = ItineraryOptionAbService.swapActivity(
      flow: bundle.optionA,
      blockIndex: 0,
      pool: pool,
      profile: const TripProfile(),
    );
    expect(swapped.blocks.length, bundle.optionA.blocks.length);
  });

  test('regenerateKeepingLocks preserves locked ids', () async {
    final pool = <LuxPlace>[
      for (var i = 0; i < 20; i++)
        _place('r$i', 28.4 + i * 0.015, -81.2 - i * 0.015),
    ];
    final bundle = await ItineraryOptionAbService.generate(
      cityId: 'orlando',
      profile: const TripProfile(),
      pool: pool,
      tryHouse: false,
    );
    final lockId = bundle.optionA.orderedPlaceIds.first;
    final next = ItineraryOptionAbService.regenerateKeepingLocks(
      current: bundle.optionA,
      profile: const TripProfile(),
      pool: pool,
      lockedPlaceIds: {lockId},
      dayIndex: 22,
    );
    expect(next.orderedPlaceIds.contains(lockId), isTrue);
  });
}
