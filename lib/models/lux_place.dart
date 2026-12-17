import 'package:luxora_ai/models/partner_sponsorship.dart';
import 'package:luxora_ai/models/unsplash_photo.dart';
import 'package:luxora_ai/services/unsplash_photo_registry.dart';

/// Curated place media — maps to Supabase `places` + Unsplash photo id.
enum LuxPlaceCategory {
  beach,
  dining,
  nature,
  nightlife,
  wellness,
  family,
  springs,
  romantic,
  adventure,
  hotel,
}

enum LuxImageRole { hero, card, thumb }

enum LuxPlaceSource { curated, osm }

class LuxPlace {
  const LuxPlace({
    required this.id,
    required this.slug,
    required this.title,
    required this.category,
    required this.unsplashPhotoId,
    required this.location,
    required this.latitude,
    required this.longitude,
    required this.description,
    this.storagePath,
    this.moodTags = const [],
    this.aspectRole = LuxImageRole.hero,
    this.sortOrder = 0,
    this.isActive = true,
    this.website,
    this.source = LuxPlaceSource.curated,
    this.sponsorship,
    this.cityPackId,
  });

  final String id;
  final String slug;
  final String title;
  final LuxPlaceCategory category;
  final String unsplashPhotoId;
  final String? storagePath;
  final String location;
  final double latitude;
  final double longitude;
  final String description;
  final List<String> moodTags;
  final LuxImageRole aspectRole;
  final int sortOrder;
  final bool isActive;

  /// Public website / homepage when known (e.g. from the OSM import). Used to
  /// deep-link directly to a venue's live menu instead of a web search.
  final String? website;

  /// Where the record originated — `curated` (hand-authored / editorial) vs
  /// `osm` (bulk OpenStreetMap import). Lets the UI keep the curated map clean.
  final LuxPlaceSource source;

  /// Optional partner campaign — organic ranking must ignore when absent/null.
  final PartnerSponsorship? sponsorship;

  /// Which [CityPack] owns this place — null legacy rows default to orlando.
  final String? cityPackId;

  UnsplashPhoto? get unsplashPhoto {
    final registry = UnsplashPhotoRegistry.instance;
    final remoteId = registry.assignedUnsplashId('place', id);
    // Prefer remote assignment when resolvable; never blank a bundled hero
    // because the assignment ID is not yet in the merged photo map.
    final resolvedRemote = _usablePhotoId(remoteId);
    final resolvedLocal = _usablePhotoId(unsplashPhotoId);
    return registry.byId(resolvedRemote) ?? registry.byId(resolvedLocal);
  }

  String? _usablePhotoId(String? photoId) {
    if (photoId == null || photoId.isEmpty) return null;
    if (photoId == 'luxora-neutral') return null;
    final lakeEola = photoId == '7zLvXcOcu74';
    final isLakeEolaVenue = title.toLowerCase().contains('lake eola');
    if (lakeEola && !isLakeEolaVenue) return null;
    return photoId;
  }

  /// Supabase `places` row (see `supabase/migrations/002_places_geo.sql`).
  static LuxPlace? fromSupabaseRow(Map<String, dynamic> row) {
    final externalId = row['external_id'] as String?;
    final slug = row['slug'] as String?;
    final title = row['title'] as String?;
    final lat = (row['latitude'] as num?)?.toDouble();
    final lng = (row['longitude'] as num?)?.toDouble();
    final unsplashId = row['unsplash_photo_id'] as String?;
    if (externalId == null ||
        slug == null ||
        title == null ||
        lat == null ||
        lng == null ||
        unsplashId == null) {
      return null;
    }
    final categoryRaw = row['category'] as String? ?? 'nature';
    final category = LuxPlaceCategory.values.firstWhere(
      (c) => c.name == categoryRaw,
      orElse: () => LuxPlaceCategory.nature,
    );
    final moodTags = (row['mood_tags'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList() ??
        const <String>[];

    final website = (row['website'] as String?)?.trim();
    return LuxPlace(
      id: externalId,
      slug: slug,
      title: title,
      category: category,
      unsplashPhotoId: unsplashId,
      location: row['location'] as String? ?? '',
      latitude: lat,
      longitude: lng,
      description: row['description'] as String? ?? '',
      moodTags: moodTags,
      storagePath: row['storage_path'] as String?,
      aspectRole: _aspectRoleFromString(row['aspect_role'] as String?),
      sortOrder: (row['sort_order'] as num?)?.toInt() ?? 0,
      isActive: row['is_active'] as bool? ?? true,
      website: (website != null && website.isNotEmpty) ? website : null,
      source: _sourceFromString(row['source'] as String?),
      cityPackId: row['city_pack_id'] as String?,
    );
  }

  static LuxPlaceSource _sourceFromString(String? raw) => switch (raw) {
        'osm' => LuxPlaceSource.osm,
        _ => LuxPlaceSource.curated,
      };

  static LuxImageRole _aspectRoleFromString(String? raw) => switch (raw) {
        'card' => LuxImageRole.card,
        'thumb' => LuxImageRole.thumb,
        _ => LuxImageRole.hero,
      };

  String get categoryLabel => switch (category) {
        LuxPlaceCategory.beach => 'Beach',
        LuxPlaceCategory.dining => 'Dining',
        LuxPlaceCategory.nature => 'Nature',
        LuxPlaceCategory.nightlife => 'Nightlife',
        LuxPlaceCategory.wellness => 'Wellness',
        LuxPlaceCategory.family => 'Family',
        LuxPlaceCategory.springs => 'Springs',
        LuxPlaceCategory.romantic => 'Romantic',
        LuxPlaceCategory.adventure => 'Adventure',
        LuxPlaceCategory.hotel => 'Hotel',
      };
}
