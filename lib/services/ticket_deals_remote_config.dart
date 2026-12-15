import 'package:luxora_ai/data/city_pack_ui_catalog.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:luxora_ai/services/remote_destination_catalog.dart';

/// Remote ticket-deals feed — house CDN path preferred (no new paid host).
///
/// URL shape expected by [TicketDealsRepository]:
///   `{cdnBase}/deals_{city}.json`
///
/// House serves:
///   `https://luxora-api.disciplineaiapi.com/v1/ticket-deals/deals_orlando.json`
abstract final class TicketDealsRemoteConfig {
  /// Explicit override, e.g. https://luxora-api.disciplineaiapi.com/v1/ticket-deals
  static const cdnBase = String.fromEnvironment(
    'TICKET_DEALS_CDN_BASE',
    defaultValue: '',
  );

  /// Legacy Supabase public bucket name (optional; house is primary).
  static const storageBucket = String.fromEnvironment(
    'TICKET_DEALS_STORAGE_BUCKET',
    defaultValue: 'deals',
  );

  /// House enrolls all UI destinations; bundled assets may only cover a subset.
  static const _bundledAssetCities = ['orlando', 'miami'];

  /// Offline fallback when remote catalog has not loaded.
  static const _legacyHouseCities = [
    'orlando',
    'miami',
    'florida-keys',
    'tampa-bay',
    'st-augustine',
    'naples',
    'destin-30a',
    'vegas',
    'nyc',
  ];

  static List<String> get supportedCityIds {
    final remote = RemoteDestinationCatalog.instance.visibleDestinationIds;
    if (remote.isNotEmpty) {
      return remote.toList()..sort();
    }
    return List<String>.from(_legacyHouseCities);
  }

  static String assetPathForCity(String cityId) =>
      'assets/deals/deals_$cityId.json';

  static bool hasBundledCatalog(String cityId) =>
      _bundledAssetCities.contains(cityId);

  /// Prefer explicit CDN define, else house API `/v1/ticket-deals`.
  static String? get effectiveCdnBase {
    final explicit = cdnBase.trim().replaceAll(RegExp(r'/+$'), '');
    if (explicit.isNotEmpty) return explicit;
    if (HouseApiConfig.isConfigured) {
      return '${HouseApiConfig.normalizedBase}/v1/ticket-deals';
    }
    return null;
  }

  static bool get hasRemoteSource => effectiveCdnBase != null;

  /// Legacy constant kept for tests that referenced the static nine.
  static List<String> get legacyFallbackCityIds =>
      List<String>.from(CityPackUiCatalog.legacyVisibleCityIds);
}
