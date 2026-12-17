import 'package:luxora_ai/data/city_pack_ui_catalog.dart';
import 'package:luxora_ai/models/paywall/paywall_city_offer.dart';
import 'package:luxora_ai/services/remote_destination_catalog.dart';
import 'package:luxora_ai/services/unsplash_photo_registry.dart';

/// City-pack offers — bundled legacy + remote destination registry.
abstract final class PaywallCatalog {
  static const defaultPriceUsd = 9.99;

  static const offers = <String, PaywallCityOffer>{
    'orlando': PaywallCityOffer(
      cityId: 'orlando',
      cityName: 'Orlando',
      regionLabel: 'Florida',
      heroUnsplashId: 'xEaAoizNFV8',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 2000,
      vacationCostMaxUsd: 5000,
      couplesHeroUnsplashId: 'RE1uPSyVuls',
      familyHeroUnsplashId: 'M4RVCkMpb1I',
      luxuryHeroUnsplashId: 'xEaAoizNFV8',
      adventureHeroUnsplashId: 'AK2vwEobto4',
      foodieHeroUnsplashId: 'p0vZplFhKYI',
    ),
    'miami': PaywallCityOffer(
      cityId: 'miami',
      cityName: 'Miami',
      regionLabel: 'Florida',
      heroUnsplashId: 'JZYQ_P94T-Q',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 2500,
      vacationCostMaxUsd: 6000,
      couplesHeroUnsplashId: 'RE1uPSyVuls',
      familyHeroUnsplashId: 'M4RVCkMpb1I',
      luxuryHeroUnsplashId: 'xEaAoizNFV8',
      adventureHeroUnsplashId: 'AK2vwEobto4',
      foodieHeroUnsplashId: 'p0vZplFhKYI',
    ),
    'tampa-bay': PaywallCityOffer(
      cityId: 'tampa-bay',
      cityName: 'Tampa Bay',
      regionLabel: 'Florida',
      heroUnsplashId: '7zLvXcOcu74',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 1800,
      vacationCostMaxUsd: 4500,
      couplesHeroUnsplashId: 'RE1uPSyVuls',
      familyHeroUnsplashId: 'X_LNSoZ7xeM',
      adventureHeroUnsplashId: 'AK2vwEobto4',
      foodieHeroUnsplashId: 'p0vZplFhKYI',
    ),
    'st-augustine': PaywallCityOffer(
      cityId: 'st-augustine',
      cityName: 'St. Augustine',
      regionLabel: 'Florida',
      heroUnsplashId: 'r0vmse5Apt4',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 1600,
      vacationCostMaxUsd: 4200,
      couplesHeroUnsplashId: 'r0vmse5Apt4',
    ),
    'naples': PaywallCityOffer(
      cityId: 'naples',
      cityName: 'Naples',
      regionLabel: 'Florida',
      heroUnsplashId: 'sLUwiXCRHJU',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 2400,
      vacationCostMaxUsd: 6500,
      luxuryHeroUnsplashId: 'sLUwiXCRHJU',
      couplesHeroUnsplashId: 'sLUwiXCRHJU',
    ),
    'destin-30a': PaywallCityOffer(
      cityId: 'destin-30a',
      cityName: 'Destin & 30A',
      regionLabel: 'Florida',
      heroUnsplashId: 'Pg7ZPx-cvHc',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 1900,
      vacationCostMaxUsd: 4800,
      familyHeroUnsplashId: 'Pg7ZPx-cvHc',
      adventureHeroUnsplashId: 'AK2vwEobto4',
    ),
    'florida-keys': PaywallCityOffer(
      cityId: 'florida-keys',
      cityName: 'Florida Keys',
      regionLabel: 'Florida',
      heroUnsplashId: 'AK2vwEobto4',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 2200,
      vacationCostMaxUsd: 5500,
      adventureHeroUnsplashId: 'AK2vwEobto4',
      couplesHeroUnsplashId: 'AK2vwEobto4',
    ),
    'nashville': PaywallCityOffer(
      cityId: 'nashville',
      cityName: 'Nashville',
      regionLabel: 'Tennessee',
      heroUnsplashId: 'X_LNSoZ7xeM',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 1500,
      vacationCostMaxUsd: 4000,
      foodieHeroUnsplashId: 'p0vZplFhKYI',
    ),
    'vegas': PaywallCityOffer(
      cityId: 'vegas',
      cityName: 'Las Vegas',
      regionLabel: 'Nevada',
      heroUnsplashId: 'yFD7UytTePE',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 2000,
      vacationCostMaxUsd: 6000,
      luxuryHeroUnsplashId: 'yFD7UytTePE',
      couplesHeroUnsplashId: 'yFD7UytTePE',
    ),
    'nyc': PaywallCityOffer(
      cityId: 'nyc',
      cityName: 'New York City',
      regionLabel: 'New York',
      heroUnsplashId: '_QdFx92MO2U',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 3000,
      vacationCostMaxUsd: 8000,
      luxuryHeroUnsplashId: '_QdFx92MO2U',
      foodieHeroUnsplashId: 'p0vZplFhKYI',
    ),
    'paris': PaywallCityOffer(
      cityId: 'paris',
      cityName: 'Paris',
      regionLabel: 'France',
      heroUnsplashId: 'xMMA_mtJ8xM',
      priceUsd: defaultPriceUsd,
      vacationCostMinUsd: 2800,
      vacationCostMaxUsd: 7000,
      couplesHeroUnsplashId: 'xMMA_mtJ8xM',
      luxuryHeroUnsplashId: 'xMMA_mtJ8xM',
      foodieHeroUnsplashId: 'p0vZplFhKYI',
    ),
  };

  static PaywallCityOffer _offerFromRemote(String cityId) {
    final remote = RemoteDestinationCatalog.instance.byId(cityId);
    if (remote == null) {
      return PaywallCityOffer(
        cityId: cityId,
        cityName: cityId,
        regionLabel: '',
        heroUnsplashId: 'xEaAoizNFV8',
        priceUsd: defaultPriceUsd,
        vacationCostMinUsd: 1000,
        vacationCostMaxUsd: 4000,
      );
    }
    return PaywallCityOffer(
      cityId: remote.destinationId,
      cityName: remote.city,
      regionLabel: remote.region,
      heroUnsplashId: remote.unsplashId ?? 'xEaAoizNFV8',
      priceUsd: remote.isFree ? 0 : defaultPriceUsd,
      vacationCostMinUsd: 1000,
      vacationCostMaxUsd: 4000,
    );
  }

  static String? _usableDestinationHero(String cityId, String? photoId) {
    if (photoId == null || photoId.isEmpty || photoId == 'luxora-neutral') {
      return null;
    }
    if (photoId == '7zLvXcOcu74' && cityId != 'orlando') return null;
    return photoId;
  }

  static PaywallCityOffer offerFor(String cityId) {
    final base = offers[cityId] ?? _offerFromRemote(cityId);
    final assigned =
        UnsplashPhotoRegistry.instance.assignedUnsplashId('destination', cityId);
    final remote = RemoteDestinationCatalog.instance.byId(cityId)?.unsplashId;
    final hero = _usableDestinationHero(cityId, assigned) ??
        _usableDestinationHero(cityId, remote) ??
        _usableDestinationHero(cityId, base.heroUnsplashId) ??
        base.heroUnsplashId;
    if (hero == base.heroUnsplashId) return base;
    return PaywallCityOffer(
      cityId: base.cityId,
      cityName: base.cityName,
      regionLabel: base.regionLabel,
      heroUnsplashId: hero,
      priceUsd: base.priceUsd,
      vacationCostMinUsd: base.vacationCostMinUsd,
      vacationCostMaxUsd: base.vacationCostMaxUsd,
      couplesHeroUnsplashId: base.couplesHeroUnsplashId,
      familyHeroUnsplashId: base.familyHeroUnsplashId,
      luxuryHeroUnsplashId: base.luxuryHeroUnsplashId,
      adventureHeroUnsplashId: base.adventureHeroUnsplashId,
      foodieHeroUnsplashId: base.foodieHeroUnsplashId,
    );
  }

  static bool isSupported(String cityId) =>
      offers.containsKey(cityId) ||
      RemoteDestinationCatalog.instance.byId(cityId) != null;

  /// Destinations travelers can pick in the UI (remote SoT + legacy).
  static List<PaywallCityOffer> get uiSelectableOffers {
    final ids = CityPackUiCatalog.uiSelectableCityIds;
    final list = <PaywallCityOffer>[
      for (final id in ids) offerFor(id),
    ]..sort((a, b) {
        final byRegion = a.regionLabel.compareTo(b.regionLabel);
        if (byRegion != 0) return byRegion;
        return a.cityName.compareTo(b.cityName);
      });
    return list;
  }

  /// All unlockable destinations — sorted by region, then city name.
  static List<PaywallCityOffer> get selectableOffers => uiSelectableOffers;

  /// Every registered offer (including UI-hidden packs).
  static List<PaywallCityOffer> get allOffers {
    final list = offers.values.toList()
      ..sort((a, b) {
        final byRegion = a.regionLabel.compareTo(b.regionLabel);
        if (byRegion != 0) return byRegion;
        return a.cityName.compareTo(b.cityName);
      });
    return list;
  }
}

