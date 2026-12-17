import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/unsplash_photo.dart';
import 'package:luxora_ai/services/unsplash_photo_registry.dart';

/// Photography rules for Concept C Home.
///
/// Destination heroes use a verified destination assignment when present.
/// Lake Eola / Tampa skyline stock, neutral placeholders, and reused generic
/// catalog stock never appear as Home heroes or venue cards.
abstract final class HomePhotography {
  static const lakeEolaOrTampaSkylineId = '7zLvXcOcu74';
  static const neutralPlaceholderId = 'luxora-neutral';

  static const genericStockIds = {
    lakeEolaOrTampaSkylineId,
    neutralPlaceholderId,
    'xEaAoizNFV8',
    'JZYQ_P94T-Q',
    'p0vZplFhKYI',
    'RibghBxKlKc',
    // Reused orange-fruit still life; not venue photography.
    'WPcKMcXZ7no',
  };

  static final _utilitarianHero = RegExp(
    r'(station|amtrak|parking[_ -]?lot|parking[_ -]?garage|airport[_ -]?terminal|construction|warehouse|billboard|street[_ -]?sign|plaque|locator[_ -]?map|satellite[_ -]?view|bus[_ -]?depot|rail[_ -]?yard)',
    caseSensitive: false,
  );

  static bool isRejectedPhotoId(String? photoId) {
    if (photoId == null || photoId.isEmpty) return true;
    return genericStockIds.contains(photoId);
  }

  /// Geographic accuracy is necessary and not sufficient for a premium Home hero.
  /// Utilitarian scenes such as stations, parking, and highway views fall back
  /// to typography even when the photograph is destination-true.
  static bool isPremiumHeroPhoto(UnsplashPhoto? photo) {
    if (photo == null) return false;
    if (isRejectedPhotoId(photo.id)) return false;
    final blob =
        '${photo.id} ${photo.unsplashPhotoPageUrl} ${photo.hotlinkUrl} ${photo.photographerName}';
    if (_utilitarianHero.hasMatch(blob)) return false;
    return true;
  }

  static String? destinationHeroId({
    required String cityId,
    String? packHeroId,
    UnsplashPhotoRegistry? registry,
  }) {
    final photos = registry ?? UnsplashPhotoRegistry.instance;
    final assigned = photos.assignedUnsplashId('destination', cityId);
    if (!isMismatchedDestinationPhoto(cityId, assigned) &&
        isPremiumHeroPhoto(photos.byId(assigned))) {
      return assigned;
    }
    if (!isMismatchedDestinationPhoto(cityId, packHeroId) &&
        isPremiumHeroPhoto(photos.byId(packHeroId))) {
      return packHeroId;
    }
    return null;
  }

  static UnsplashPhoto? destinationHeroPhoto({
    required String cityId,
    String? packHeroId,
    UnsplashPhotoRegistry? registry,
  }) {
    final photos = registry ?? UnsplashPhotoRegistry.instance;
    return photos.byId(
      destinationHeroId(
        cityId: cityId,
        packHeroId: packHeroId,
        registry: photos,
      ),
    );
  }

  /// Destination heroes that resolve, but do not represent the destination.
  static const mismatchedDestinationPhotoIds = {
    'nashville': {'commons-3323101'},
    'wisconsin-dells': {'commons-96113041'},
  };

  static bool isMismatchedDestinationPhoto(String cityId, String? photoId) {
    if (photoId == null || photoId.isEmpty) return false;
    return mismatchedDestinationPhotoIds[cityId]?.contains(photoId) ?? false;
  }

  /// Known mismatched or non-venue photographs. Closed or live venues must not
  /// inherit another restaurant, spa, or generic still life.
  static const mismatchedPlacePhotoIds = {
    'dining-luma-on-park': {'BQCuGbkIPR0', 'xEaAoizNFV8'},
    'place-woodhouse-winter-park': {'WPcKMcXZ7no'},
    'place-amore-domani-spa': {'WPcKMcXZ7no'},
    'place-sanford-riverwalk': {'M4RVCkMpb1I'},
  };

  static bool isMismatchedPlacePhoto(LuxPlace place, String? photoId) {
    if (photoId == null || photoId.isEmpty) return false;
    return mismatchedPlacePhotoIds[place.id]?.contains(photoId) ?? false;
  }

  static bool placeHasAuthenticPhoto(LuxPlace place) {
    final photo = place.unsplashPhoto;
    if (photo == null) return false;
    if (isRejectedPhotoId(photo.id)) return false;
    if (isMismatchedPlacePhoto(place, photo.id)) return false;
    return true;
  }

  static bool isClosedVenue(LuxPlace place) {
    final blob = '${place.title} ${place.description}'.toLowerCase();
    return blob.contains('permanently closed') ||
        blob.contains('do not recommend');
  }
}
