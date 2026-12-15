import 'package:luxora_ai/services/remote_destination_catalog.dart';

/// Which city packs appear in destination pickers and new unlock flows.
///
/// [legacyVisibleCityIds] remains the offline bundled fallback.
/// When the remote destination catalog has loaded, visibility is the union of
/// remote published destinations for the active channel and legacy IDs that
/// remain customer-facing.
abstract final class CityPackUiCatalog {
  /// Bundled offline fallback (nine launch markets).
  static const legacyVisibleCityIds = {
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

  /// @Deprecated — use [visibleCityIds] (remote-aware).
  static const uiVisibleCityIds = legacyVisibleCityIds;

  /// Reserved for future soft-launch holdbacks.
  static const uiHiddenCityIds = <String>{};

  static Set<String> get visibleCityIds {
    final remote = RemoteDestinationCatalog.instance.visibleDestinationIds;
    if (remote.isEmpty) return Set<String>.from(legacyVisibleCityIds);
    // Remote SoT + keep legacy IDs that are still published remotely OR
    // not yet superseded (offline resilience).
    return {...remote, ...legacyVisibleCityIds.where(remote.contains)};
  }

  /// Prefer remote when available so newly published cities appear without rebuild.
  static Set<String> get uiSelectableCityIds {
    final remote = RemoteDestinationCatalog.instance.visibleDestinationIds;
    if (remote.isNotEmpty) {
      return remote.difference(uiHiddenCityIds);
    }
    return legacyVisibleCityIds.difference(uiHiddenCityIds);
  }

  static bool isVisibleInUi(String cityId) =>
      uiSelectableCityIds.contains(cityId) &&
      !uiHiddenCityIds.contains(cityId);
}
