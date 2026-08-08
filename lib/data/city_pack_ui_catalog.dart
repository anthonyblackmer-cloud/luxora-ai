/// Which city packs appear in destination pickers and new unlock flows.
///
/// Pack code and IAP products stay registered — flip [uiVisibleCityIds]
/// / [uiHiddenCityIds] when holding back markets.
abstract final class CityPackUiCatalog {
  /// Shown in onboarding, landing, paywall, and More destination pickers.
  static const uiVisibleCityIds = {
    'orlando',
    'miami',
    'florida-keys',
    'tampa-bay',
    'st-augustine',
    'naples',
    'destin-30a',
    'vegas',
    'nyc',
  };

  /// Reserved for future soft-launch holdbacks (empty = all built packs visible).
  static const uiHiddenCityIds = <String>{};

  static bool isVisibleInUi(String cityId) => uiVisibleCityIds.contains(cityId);
}
