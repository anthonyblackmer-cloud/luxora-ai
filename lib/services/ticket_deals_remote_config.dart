import 'package:luxora_ai/services/house_api_config.dart';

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

  static const _supportedCities = ['orlando', 'miami'];

  static List<String> get supportedCityIds => _supportedCities;

  static String assetPathForCity(String cityId) =>
      'assets/deals/deals_$cityId.json';

  static bool hasBundledCatalog(String cityId) =>
      _supportedCities.contains(cityId);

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
}
