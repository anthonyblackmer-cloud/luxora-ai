import 'package:luxora_ai/data/curated_places_dining.dart';
import 'package:luxora_ai/data/curated_places_lodging.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/trip_plan.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/places_repository.dart';

/// Destination-aware Home recommendations that rotate on a six-hour cadence
/// without leaving the verified catalog or featuring closed venues.
abstract final class HomeRecommendations {
  static const rotationHours = 6;
  static const poolSize = 8;

  static int rotationBucket([DateTime? now]) {
    final t = now ?? DateTime.now();
    return t.year * 100000 + t.month * 1000 + t.day * 10 + (t.hour ~/ rotationHours);
  }

  static LuxPlace? dining({DateTime? now, PlacesRepository? repository}) {
    return _rotate(_ranked(_diningCandidates(repository ?? PlacesRepository.instance)), now);
  }

  static LuxPlace? gem({DateTime? now, PlacesRepository? repository}) {
    return _rotate(_ranked(_gemCandidates(repository ?? PlacesRepository.instance)), now);
  }

  static LuxPlace? stay({DateTime? now, PlacesRepository? repository}) {
    return _rotate(_ranked(_stayCandidates(repository ?? PlacesRepository.instance)), now);
  }

  static TripItem? upNext(TripPlan? plan, {DateTime? now}) {
    if (plan == null || plan.days.isEmpty) return null;
    final items = <TripItem>[
      for (final day in plan.days) ...day.items,
    ];
    if (items.isEmpty) return null;
    final t = now ?? DateTime.now();
    for (final item in items) {
      final minutes = _minutesOf(item.time);
      if (minutes != null && minutes >= t.hour * 60 + t.minute) {
        return item;
      }
    }
    return items.first;
  }

  static List<LuxPlace> _diningCandidates(PlacesRepository repo) {
    final pack = CityPackRegistry.instance.active;
    final preferredIds = <String>[
      ...pack.featuredRestaurantIds,
      if (pack.cityId == 'orlando')
        for (final place in curatedPlacesDining) place.id,
    ];
    return _collect(
      repo: repo,
      preferredIds: preferredIds,
      match: (p) => p.category == LuxPlaceCategory.dining,
    );
  }

  static List<LuxPlace> _gemCandidates(PlacesRepository repo) {
    final preferredIds = CityPackRegistry.instance.gemPlaceIds.values.toList();
    final preferred = _collect(
      repo: repo,
      preferredIds: preferredIds,
      match: (p) =>
          p.category != LuxPlaceCategory.dining &&
          p.category != LuxPlaceCategory.hotel &&
          !p.moodTags.contains('trip-cover'),
    ).where((p) => preferredIds.contains(p.id)).toList();
    if (preferred.isNotEmpty) return preferred;
    return _collect(
      repo: repo,
      preferredIds: preferredIds,
      match: (p) =>
          p.category != LuxPlaceCategory.dining &&
          p.category != LuxPlaceCategory.hotel &&
          !p.moodTags.contains('trip-cover') &&
          (p.moodTags.contains('hidden') ||
              p.moodTags.contains('gem') ||
              p.category == LuxPlaceCategory.springs ||
              p.category == LuxPlaceCategory.nature),
    );
  }

  static List<LuxPlace> _stayCandidates(PlacesRepository repo) {
    final pack = CityPackRegistry.instance.active;
    final preferredIds = <String>[
      ...pack.featuredHotelIds,
      if (pack.cityId == 'orlando')
        for (final place in curatedPlacesLodging) place.id,
    ];
    return _collect(
      repo: repo,
      preferredIds: preferredIds,
      match: (p) => p.category == LuxPlaceCategory.hotel,
    );
  }

  static List<LuxPlace> _collect({
    required PlacesRepository repo,
    required List<String> preferredIds,
    required bool Function(LuxPlace place) match,
  }) {
    final preferred = <LuxPlace>[
      for (final id in preferredIds)
        if (repo.byId(id) != null) repo.byId(id)!,
    ];
    final rest = repo.activePlaces.where(match).toList()
      ..sort((a, b) => a.sortOrder.compareTo(b.sortOrder));
    return _eligible([...preferred, ...rest]);
  }

  static List<LuxPlace> _eligible(List<LuxPlace> places) {
    final seen = <String>{};
    final out = <LuxPlace>[];
    for (final place in places) {
      if (!seen.add(place.id)) continue;
      if (HomePhotography.isClosedVenue(place)) continue;
      if (!CityPackRegistry.instance.placeBelongsToActivePack(place.cityPackId)) {
        continue;
      }
      out.add(place);
    }
    return out;
  }

  static List<LuxPlace> _ranked(List<LuxPlace> places) {
    final ranked = [...places]
      ..sort((a, b) {
        final byQuality = _quality(b).compareTo(_quality(a));
        if (byQuality != 0) return byQuality;
        return a.sortOrder.compareTo(b.sortOrder);
      });
    final authentic = ranked
        .where(HomePhotography.placeHasAuthenticPhoto)
        .toList();
    final pool = authentic.isNotEmpty ? authentic : ranked;
    if (pool.length <= poolSize) return pool;
    return pool.take(poolSize).toList();
  }

  static int _quality(LuxPlace place) {
    var score = 0;
    if (HomePhotography.placeHasAuthenticPhoto(place)) score += 8;
    final tags = place.moodTags.map((t) => t.toLowerCase()).toSet();
    if (tags.contains('luxury') ||
        tags.contains('foodie') ||
        tags.contains('gem') ||
        tags.contains('hidden') ||
        tags.contains('iconic')) {
      score += 3;
    }
    if (place.sortOrder > 0 && place.sortOrder < 200) score += 1;
    return score;
  }

  static LuxPlace? _rotate(List<LuxPlace> places, DateTime? now) {
    if (places.isEmpty) return null;
    final index = rotationBucket(now) % places.length;
    return places[index];
  }

  static int? _minutesOf(String? label) {
    if (label == null || label.trim().isEmpty) return null;
    final match = RegExp(r'(\d{1,2}):(\d{2})').firstMatch(label);
    if (match == null) return null;
    return int.parse(match.group(1)!) * 60 + int.parse(match.group(2)!);
  }
}

abstract final class HomeLocalTime {
  static const _utcOffsets = <String, int>{
    'orlando': -5,
    'miami': -5,
    'florida-keys': -5,
    'tampa-bay': -5,
    'st-augustine': -5,
    'naples': -5,
    'destin-30a': -6,
    'vegas': -8,
    'nyc': -5,
    'frankenmuth': -5,
    'wisconsin-dells': -6,
    'charleston': -5,
  };

  static DateTime nowForCity(String cityId, [DateTime? utcNow]) {
    final utc = (utcNow ?? DateTime.now().toUtc());
    final offset = _utcOffsets[cityId] ?? utc.toLocal().timeZoneOffset.inHours;
    return utc.add(Duration(hours: offset));
  }

  static String daypart(DateTime local) {
    if (local.hour < 12) return 'morning';
    if (local.hour < 17) return 'afternoon';
    return 'evening';
  }
}
