import 'package:latlong2/latlong.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/util/place_distance.dart';

/// Customer-facing venue integrity: closures stay in saved plans, but they
/// are flagged and paired with a verified alternative. Plans are not rewritten.
abstract final class VenueIntegrity {
  static bool isClosedTripPlace(LuxPlace? place) =>
      place != null && HomePhotography.isClosedVenue(place);

  static LuxPlace? verifiedAlternative(LuxPlace closed) {
    final repo = PlacesRepository.instance;
    final packId = closed.cityPackId ?? CityPackRegistry.instance.active.cityId;
    final pool = repo.activePlaces.where((place) {
      if (place.id == closed.id) return false;
      if (!repo.isCustomerDiscoverable(place)) return false;
      if (place.category != closed.category) return false;
      final placePack = place.cityPackId ?? 'orlando';
      return placePack == packId;
    }).toList();
    if (pool.isEmpty) return null;
    pool.sort((a, b) {
      final da = PlaceDistance.milesBetween(
        LatLng(closed.latitude, closed.longitude),
        LatLng(a.latitude, a.longitude),
      );
      final db = PlaceDistance.milesBetween(
        LatLng(closed.latitude, closed.longitude),
        LatLng(b.latitude, b.longitude),
      );
      return da.compareTo(db);
    });
    return pool.first;
  }
}
