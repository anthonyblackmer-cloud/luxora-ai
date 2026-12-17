import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/unsplash_photo.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/home_recommendations.dart';

void main() {
  test('rejects Lake Eola, neutral, and reused generic stock ids', () {
    expect(HomePhotography.isRejectedPhotoId('7zLvXcOcu74'), isTrue);
    expect(HomePhotography.isRejectedPhotoId('luxora-neutral'), isTrue);
    expect(HomePhotography.isRejectedPhotoId('xEaAoizNFV8'), isTrue);
    expect(HomePhotography.isRejectedPhotoId(null), isTrue);
    expect(HomePhotography.isRejectedPhotoId('commons-6002154'), isFalse);
  });

  test('does not use a rejected pack hero when no destination assignment exists', () {
    expect(
      HomePhotography.destinationHeroId(
        cityId: 'orlando',
        packHeroId: '7zLvXcOcu74',
      ),
      isNull,
    );
    expect(
      HomePhotography.destinationHeroId(
        cityId: 'orlando',
        packHeroId: 'xEaAoizNFV8',
      ),
      isNull,
    );
  });

  test('uses the bundled Orlando destination hero when metadata is present', () {
    const disney = UnsplashPhoto(
      id: 'commons-6002154',
      hotlinkUrl:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Disney_World%2C_Orlando_Florida.jpg/1280px-Disney_World%2C_Orlando_Florida.jpg',
      photographerName: 'Juliancolton',
      photographerProfileUrl:
          'https://commons.wikimedia.org/wiki/File:Disney_World,_Orlando_Florida.jpg',
      unsplashPhotoPageUrl:
          'https://commons.wikimedia.org/wiki/File:Disney_World,_Orlando_Florida.jpg',
      downloadLocation:
          'https://commons.wikimedia.org/wiki/File:Disney_World,_Orlando_Florida.jpg',
      source: 'wikimedia',
      sourceName: 'Wikimedia Commons',
    );
    expect(HomePhotography.isPremiumHeroPhoto(disney), isTrue);
    expect(HomePhotography.isRejectedPhotoId('commons-6002154'), isFalse);
  });

  test('rejects destination heroes that do not represent the city', () {
    expect(
      HomePhotography.isMismatchedDestinationPhoto(
        'nashville',
        'commons-3323101',
      ),
      isTrue,
    );
    expect(
      HomePhotography.destinationHeroId(
        cityId: 'nashville',
        packHeroId: 'commons-3323101',
      ),
      isNull,
    );
  });

  test('rejects geographically accurate but utilitarian destination heroes', () {
    const station = UnsplashPhoto(
      id: 'commons-96113041',
      hotlinkUrl:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Wisconsin_Dells_station.jpg/1280px-Wisconsin_Dells_station.jpg',
      photographerName: 'Cr4410',
      photographerProfileUrl:
          'https://commons.wikimedia.org/wiki/File:Wisconsin_Dells_station.jpg',
      unsplashPhotoPageUrl:
          'https://commons.wikimedia.org/wiki/File:Wisconsin_Dells_station.jpg',
      downloadLocation:
          'https://commons.wikimedia.org/wiki/File:Wisconsin_Dells_station.jpg',
      source: 'wikimedia',
      sourceName: 'Wikimedia Commons',
    );
    expect(HomePhotography.isPremiumHeroPhoto(station), isFalse);
  });

  test('keeps a scenic destination highway hero that is visually compelling', () {
    const keys = UnsplashPhoto(
      id: '-_RKsFzbQcA',
      hotlinkUrl: 'https://images.unsplash.com/photo-1740990556921-6131d2a9d16c',
      photographerName: 'Zoshua Colah',
      photographerProfileUrl: 'https://unsplash.com/@zoshuacolah',
      unsplashPhotoPageUrl:
          'https://unsplash.com/photos/an-aerial-view-of-a-highway-near-the-ocean--_RKsFzbQcA',
      downloadLocation:
          'https://api.unsplash.com/photos/-_RKsFzbQcA/download',
      source: 'unsplash',
      sourceName: 'Unsplash',
    );
    expect(HomePhotography.isPremiumHeroPhoto(keys), isTrue);
  });

  test('accepts a destination-defining scenic hero', () {
    const disney = UnsplashPhoto(
      id: 'commons-6002154',
      hotlinkUrl:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Disney_World%2C_Orlando_Florida.jpg/1280px-Disney_World%2C_Orlando_Florida.jpg',
      photographerName: 'Juliancolton',
      photographerProfileUrl:
          'https://commons.wikimedia.org/wiki/File:Disney_World,_Orlando_Florida.jpg',
      unsplashPhotoPageUrl:
          'https://commons.wikimedia.org/wiki/File:Disney_World,_Orlando_Florida.jpg',
      downloadLocation:
          'https://commons.wikimedia.org/wiki/File:Disney_World,_Orlando_Florida.jpg',
      source: 'wikimedia',
      sourceName: 'Wikimedia Commons',
    );
    expect(HomePhotography.isPremiumHeroPhoto(disney), isTrue);
  });

  test('treats closed catalog dining as ineligible for Home featuring', () {
    const closed = LuxPlace(
      id: 'dining-luma-on-park',
      slug: 'luma-on-park',
      title: 'Luma on Park',
      category: LuxPlaceCategory.dining,
      unsplashPhotoId: 'xEaAoizNFV8',
      location: 'Winter Park, FL',
      latitude: 28.6,
      longitude: -81.3,
      description:
          'Permanently closed in 2020. Do not recommend Luma on Park; the former space is a different restaurant.',
    );
    expect(HomePhotography.isClosedVenue(closed), isTrue);
    expect(HomePhotography.placeHasAuthenticPhoto(closed), isFalse);
  });

  test('rotates recommendation buckets every six hours', () {
    final morning = DateTime(2026, 12, 16, 8);
    final laterMorning = DateTime(2026, 12, 16, 11);
    final afternoon = DateTime(2026, 12, 16, 13);
    expect(
      HomeRecommendations.rotationBucket(morning),
      HomeRecommendations.rotationBucket(laterMorning),
    );
    expect(
      HomeRecommendations.rotationBucket(morning) ==
          HomeRecommendations.rotationBucket(afternoon),
      isFalse,
    );
  });
}
