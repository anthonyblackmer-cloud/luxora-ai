import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/data/curated_places_catalog.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/home_recommendations.dart';
import 'package:luxora_ai/services/places_repository.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    await CityPackRegistry.instance.load();
    await PlacesRepository.instance.initialize();
  });

  test('Orlando hidden-gem recommendations stay inside the curated gem set', () {
    final gemIds = kGemPlaceIds.values.toSet();
    final afternoon = DateTime(2026, 12, 16, 15);
    final evening = DateTime(2026, 12, 16, 19);
    final first = HomeRecommendations.gem(now: afternoon);
    final later = HomeRecommendations.gem(now: evening);

    expect(first, isNotNull);
    expect(gemIds, contains(first!.id));
    expect(first.id, isNot('place-volcano-bay'));
    expect(first.category, isNot(LuxPlaceCategory.dining));
    expect(first.category, isNot(LuxPlaceCategory.hotel));

    expect(later, isNotNull);
    expect(gemIds, contains(later!.id));
    expect(later.id, isNot('place-volcano-bay'));
  });

  test('Orlando dining recommendations stay in the dining catalog', () {
    final dining = HomeRecommendations.dining(now: DateTime(2026, 12, 16, 15));
    expect(dining, isNotNull);
    expect(dining!.category, LuxPlaceCategory.dining);
    expect(dining.cityPackId == null || dining.cityPackId == 'orlando', isTrue);
  });
}
