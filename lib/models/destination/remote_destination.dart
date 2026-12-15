/// Compact destination row from house `GET /v1/destinations/manifest`.
class RemoteDestination {
  const RemoteDestination({
    required this.destinationId,
    required this.city,
    required this.region,
    required this.country,
    required this.hubLat,
    required this.hubLng,
    required this.radiusMiles,
    required this.timezone,
    required this.currency,
    required this.accessTier,
    required this.publicationStatus,
    required this.contentVersion,
    required this.legacyBundled,
    this.descriptions = const {},
    this.heroUrl,
    this.unsplashId,
    this.iosProductId,
    this.androidProductId,
    this.hubLabel,
    this.supportedCategories = const [],
    this.updatedAtUtc,
  });

  final String destinationId;
  final String city;
  final String region;
  final String country;
  final double hubLat;
  final double hubLng;
  final double radiusMiles;
  final String timezone;
  final String currency;
  final String accessTier;
  final String publicationStatus;
  final int contentVersion;
  final bool legacyBundled;
  final Map<String, String> descriptions;
  final String? heroUrl;
  final String? unsplashId;
  final String? iosProductId;
  final String? androidProductId;
  final String? hubLabel;
  final List<String> supportedCategories;
  final String? updatedAtUtc;

  bool get isFree => accessTier == 'free';
  bool get isPremium => accessTier == 'premium';

  String descriptionFor(String locale) {
    if (descriptions.isEmpty) return city;
    return descriptions[locale] ??
        descriptions['en'] ??
        descriptions.values.first;
  }

  factory RemoteDestination.fromJson(Map<String, dynamic> json) {
    final geo = (json['geo'] as Map?)?.cast<String, dynamic>() ?? const {};
    final imagery =
        (json['imagery'] as Map?)?.cast<String, dynamic>() ?? const {};
    final iap = (json['iap'] as Map?)?.cast<String, dynamic>() ?? const {};
    final descriptionsRaw =
        (json['descriptions'] as Map?)?.cast<String, dynamic>() ?? const {};
    return RemoteDestination(
      destinationId: json['destinationId'] as String,
      city: json['city'] as String? ?? json['destinationId'] as String,
      region: json['region'] as String? ?? '',
      country: json['country'] as String? ?? '',
      hubLat: (geo['hubLat'] as num?)?.toDouble() ?? 0,
      hubLng: (geo['hubLng'] as num?)?.toDouble() ?? 0,
      radiusMiles: (geo['radiusMiles'] as num?)?.toDouble() ?? 40,
      timezone: json['timezone'] as String? ?? 'America/New_York',
      currency: json['currency'] as String? ?? 'USD',
      accessTier: json['accessTier'] as String? ?? 'premium',
      publicationStatus:
          json['publicationStatus'] as String? ?? 'published_production',
      contentVersion: (json['contentVersion'] as num?)?.toInt() ?? 1,
      legacyBundled: json['legacyBundled'] == true,
      descriptions: descriptionsRaw.map(
        (k, v) => MapEntry(k.toString(), v.toString()),
      ),
      heroUrl: imagery['heroUrl'] as String?,
      unsplashId: imagery['unsplashId'] as String?,
      iosProductId: iap['iosProductId'] as String?,
      androidProductId: iap['androidProductId'] as String?,
      hubLabel: json['hubLabel'] as String?,
      supportedCategories: (json['supportedCategories'] as List?)
              ?.map((e) => e.toString())
              .toList() ??
          const [],
      updatedAtUtc: json['updatedAtUtc'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'destinationId': destinationId,
        'city': city,
        'region': region,
        'country': country,
        'geo': {
          'hubLat': hubLat,
          'hubLng': hubLng,
          'radiusMiles': radiusMiles,
        },
        'timezone': timezone,
        'currency': currency,
        'accessTier': accessTier,
        'publicationStatus': publicationStatus,
        'contentVersion': contentVersion,
        'legacyBundled': legacyBundled,
        'descriptions': descriptions,
        'imagery': {
          if (heroUrl != null) 'heroUrl': heroUrl,
          if (unsplashId != null) 'unsplashId': unsplashId,
        },
        'iap': {
          if (iosProductId != null) 'iosProductId': iosProductId,
          if (androidProductId != null) 'androidProductId': androidProductId,
        },
        if (hubLabel != null) 'hubLabel': hubLabel,
        'supportedCategories': supportedCategories,
        if (updatedAtUtc != null) 'updatedAtUtc': updatedAtUtc,
      };
}

class DestinationManifest {
  const DestinationManifest({
    required this.channel,
    required this.contentVersion,
    required this.destinations,
    this.atUtc,
  });

  final String channel;
  final int contentVersion;
  final List<RemoteDestination> destinations;
  final String? atUtc;

  factory DestinationManifest.fromJson(Map<String, dynamic> json) {
    final list = (json['destinations'] as List?) ?? const [];
    return DestinationManifest(
      channel: json['channel'] as String? ?? 'production',
      contentVersion: (json['contentVersion'] as num?)?.toInt() ?? 0,
      atUtc: json['atUtc'] as String?,
      destinations: list
          .whereType<Map>()
          .map((e) => RemoteDestination.fromJson(e.cast<String, dynamic>()))
          .toList(),
    );
  }

  Map<String, dynamic> toJson() => {
        'schema': 'luxora_destination_manifest_v1',
        'channel': channel,
        'contentVersion': contentVersion,
        if (atUtc != null) 'atUtc': atUtc,
        'destinations': destinations.map((d) => d.toJson()).toList(),
      };
}
