import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/stay_dining_catalog_service.dart';
import 'package:luxora_ai/services/venue_integrity.dart';
import 'package:luxora_ai/services/weather_service.dart';

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    await CityPackRegistry.instance.load();
    PlacesRepository.instance.ensureLocalCatalogLoaded();
  });

  test('closed dining stays resolvable but is excluded from discovery', () {
    final repo = PlacesRepository.instance;
    for (final id in [
      'dining-luma-on-park',
      'dining-soco-thornton-park',
      'dining-dovecote',
    ]) {
      final place = repo.byId(id);
      expect(place, isNotNull, reason: id);
      expect(HomePhotography.isClosedVenue(place!), isTrue);
      expect(repo.isCustomerDiscoverable(place), isFalse);
      expect(repo.mappablePlaces.any((p) => p.id == id), isFalse);
      expect(
        StayDiningCatalogService.allRestaurants().any((p) => p.id == id),
        isFalse,
      );
    }
  });

  test('saved closed stops keep the original record and offer an alternative', () {
    final luma = PlacesRepository.instance.byId('dining-luma-on-park')!;
    expect(VenueIntegrity.isClosedTripPlace(luma), isTrue);
    final alt = VenueIntegrity.verifiedAlternative(luma);
    expect(alt, isNotNull);
    expect(alt!.id, isNot(luma.id));
    expect(HomePhotography.isClosedVenue(alt), isFalse);
  });

  test('mismatched venue photography is not treated as authentic', () {
    final luma = PlacesRepository.instance.byId('dining-luma-on-park')!;
    final woodhouse =
        PlacesRepository.instance.byId('place-woodhouse-winter-park')!;
    expect(HomePhotography.placeHasAuthenticPhoto(luma), isFalse);
    expect(HomePhotography.placeHasAuthenticPhoto(woodhouse), isFalse);
    expect(HomePhotography.isRejectedPhotoId('WPcKMcXZ7no'), isTrue);
  });

  test('weather forecasts are limited to the supported horizon', () {
    final now = DateTime(2026, 12, 16, 17);
    expect(WeatherService.isWithinForecastHorizon(now, now: now), isTrue);
    expect(
      WeatherService.isWithinForecastHorizon(
        now.add(const Duration(days: 1)),
        now: now,
      ),
      isTrue,
    );
    expect(
      WeatherService.isWithinForecastHorizon(
        now.add(const Duration(days: 2)),
        now: now,
      ),
      isFalse,
    );
  });

  test('mismatched destination heroes are not used', () {
    expect(
      HomePhotography.isMismatchedDestinationPhoto(
        'nashville',
        'commons-3323101',
      ),
      isTrue,
    );
    expect(
      HomePhotography.isMismatchedDestinationPhoto(
        'wisconsin-dells',
        'commons-96113041',
      ),
      isTrue,
    );
    expect(
      HomePhotography.destinationHeroId(
        cityId: 'nashville',
        packHeroId: 'commons-3323101',
      ),
      isNull,
    );
  });

  test('restaurant collections return open catalog matches', () {
    const profile = TripProfile();
    for (final collection in RestaurantDiscoveryCollection.values) {
      final picks = StayDiningCatalogService.restaurantsForCollection(
        collection: collection,
        profile: profile,
        now: DateTime(2026, 12, 16, 19),
      );
      for (final place in picks) {
        expect(HomePhotography.isClosedVenue(place), isFalse);
      }
    }
  });
}
