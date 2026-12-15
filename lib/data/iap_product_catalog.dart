import 'package:flutter/foundation.dart';
import 'package:luxora_ai/data/city_pack_ui_catalog.dart';
import 'package:luxora_ai/services/remote_destination_catalog.dart';

/// Store product IDs — bundled launch SKUs + remote associations.
///
/// Bundle id: `com.luxora.luxoraAi`
///
/// Remote premium destinations may declare product IDs in the house registry.
/// Store console product creation remains required for paid unlocks; that is
/// not the same as a mobile application rebuild.
abstract final class IapProductCatalog {
  static const _prefix = 'com.luxora.luxoraAi';

  /// City packs offered for new purchase in the UI (legacy launch set).
  static const launchCityIds = CityPackUiCatalog.legacyVisibleCityIds;

  static const cityProducts = <String, String>{
    'orlando': '$_prefix.city.orlando',
    'miami': '$_prefix.city.miami',
    'florida-keys': '$_prefix.city.florida_keys',
    'tampa-bay': '$_prefix.city.tampa_bay',
    'st-augustine': '$_prefix.city.st_augustine',
    'naples': '$_prefix.city.naples',
    'destin-30a': '$_prefix.city.destin_30a',
    'vegas': '$_prefix.city.vegas',
    'nyc': '$_prefix.city.nyc',
  };

  static const addonProducts = <String, String>{
    'theme-parks': '$_prefix.addon.orlando_theme_parks',
  };

  static String? _remoteProductIdForCity(String cityId) {
    final remote = RemoteDestinationCatalog.instance.byId(cityId);
    if (remote == null || remote.isFree) return null;
    if (defaultTargetPlatform == TargetPlatform.iOS) {
      return remote.iosProductId ?? remote.androidProductId;
    }
    if (defaultTargetPlatform == TargetPlatform.android) {
      return remote.androidProductId ?? remote.iosProductId;
    }
    return remote.iosProductId ?? remote.androidProductId;
  }

  static Set<String> get allProductIds {
    final ids = <String>{
      ...cityProducts.values,
      ...addonProducts.values,
    };
    for (final d in RemoteDestinationCatalog.instance.destinations) {
      if (d.isFree) continue;
      if (d.iosProductId != null && d.iosProductId!.isNotEmpty) {
        ids.add(d.iosProductId!);
      }
      if (d.androidProductId != null && d.androidProductId!.isNotEmpty) {
        ids.add(d.androidProductId!);
      }
    }
    return ids;
  }

  static bool hasStoreProductForCity(String cityId) {
    final remote = RemoteDestinationCatalog.instance.byId(cityId);
    if (remote != null && remote.isFree) return false;
    if (cityProducts.containsKey(cityId)) return true;
    return _remoteProductIdForCity(cityId) != null;
  }

  static String? productIdForCity(String cityId) =>
      cityProducts[cityId] ?? _remoteProductIdForCity(cityId);

  static String? productIdForAddon(String addonId) => addonProducts[addonId];

  static String? cityIdForProduct(String productId) {
    for (final entry in cityProducts.entries) {
      if (entry.value == productId) return entry.key;
    }
    for (final d in RemoteDestinationCatalog.instance.destinations) {
      if (d.iosProductId == productId || d.androidProductId == productId) {
        return d.destinationId;
      }
    }
    return null;
  }

  static String? addonIdForProduct(String productId) {
    for (final entry in addonProducts.entries) {
      if (entry.value == productId) return entry.key;
    }
    return null;
  }
}
