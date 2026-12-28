import 'package:luxora_ai/data/paywall_catalog.dart';
import 'package:luxora_ai/data/ticket_deals_resolver.dart';
import 'package:luxora_ai/models/concierge/concierge_trip_context.dart';
import 'package:luxora_ai/models/discover_radius.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/concierge_trip_save_sync.dart';
import 'package:luxora_ai/services/discover_radius_controller.dart';
import 'package:luxora_ai/services/onboarding_preference_mapper.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/trip_name_generator.dart';
import 'package:luxora_ai/util/concierge_explicit_location.dart';
import 'package:luxora_ai/util/traveler_name.dart';

/// Assembles trip + catalog context for the live concierge backend.
abstract final class ConciergeContextBuilder {
  static const _maxPlaces = 18;

  static ConciergeTripContext build({
    TripProfile? profile,
    List<String> stylePrefs = const [],
    required String localeCode,
    String? userMessage,
  }) {
    final p = profile ?? const TripProfile();
    final explicitCity =
        userMessage == null ? null : ConciergeExplicitLocation.cityIdFromUserMessage(userMessage);
    final cityId = explicitCity ??
        (p.cityId.isNotEmpty
            ? p.cityId
            : CityPackRegistry.instance.active.cityId);
    final offer = PaywallCatalog.isSupported(cityId)
        ? PaywallCatalog.offerFor(cityId)
        : PaywallCatalog.offerFor(CityPackRegistry.instance.active.cityId);

    final radius = DiscoverRadiusController.instance.radius;
    final repo = PlacesRepository.instance;

    final gems = repo.gemsWithinRadius(radius);
    final radiusPool = repo.placesWithinRadius(
      radius == DiscoverRadius.allFlorida ? DiscoverRadius.miles100 : radius,
    );
    // Verified Luxora Intelligence overlay (mood tag) — no app release required.
    final intelVerified = radiusPool
        .where((p) => p.moodTags.contains('intelligence_verified'))
        .toList();
    final basePool = gems.isNotEmpty ? gems : radiusPool;
    // Mix trusted catalog/gems with independently verified discoveries.
    final seen = <String>{};
    final pool = <LuxPlace>[];
    for (final p in [...intelVerified.take(6), ...basePool]) {
      if (seen.add(p.id)) pool.add(p);
    }

    final places = pool.take(_maxPlaces).map((place) {
      return ConciergePlaceHint(
        id: place.id,
        title: place.title,
        category: place.category.name,
        location: place.location,
        moodTags: place.moodTags.take(4).toList(),
      );
    }).toList();

    final ticketDeals = TicketDealsResolver.allDealsForActive()
      ..sort((a, b) => b.savingsUsd.compareTo(a.savingsUsd));
    final dealHints = ticketDeals.take(10).map((deal) {
      return ConciergeTicketDealHint(
        id: deal.id,
        title: deal.title,
        discountPriceUsd: deal.discountPriceUsd,
        savingsUsd: deal.savingsUsd,
        sourceName: deal.sourceName,
        placeId: deal.placeId,
      );
    }).toList();

    final savedTripHints = ConciergeTripSaveSync.savedTripsForContext(
      cityId: offer.cityId,
    ).map((trip) {
      return ConciergeSavedTripHint(
        title: trip['title']!,
        dateRange: trip['dateRange']!,
        status: trip['status']!,
      );
    }).toList();

    return ConciergeTripContext(
      cityId: offer.cityId,
      cityName: offer.cityName,
      region: offer.regionLabel,
      locale: localeCode,
      tripName: TripNameGenerator.resolve(p),
      travelerName: TravelerNameDisplay.firstName(p.travelerName),
      tripFeel: p.tripFeel,
      moods: p.moods.map((m) => m.name).toList(),
      stylePrefs: [
        ...stylePrefs,
        ...OnboardingPreferenceMapper.conciergeMemoryLines(p),
      ],
      budgetUsd: p.budgetUsd,
      adults: p.adults,
      kids: p.kids,
      occasion: p.occasion.name,
      places: places,
      ticketDeals: dealHints,
      savedTrips: savedTripHints,
    );
  }
}
