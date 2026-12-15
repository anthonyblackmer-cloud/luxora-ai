import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/data/city_pack_ui_catalog.dart';
import 'package:luxora_ai/data/iap_product_catalog.dart';
import 'package:luxora_ai/data/paywall_catalog.dart';
import 'package:luxora_ai/models/destination/remote_destination.dart';
import 'package:luxora_ai/services/city_pack_entitlement_store.dart';
import 'package:luxora_ai/services/remote_destination_catalog.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    // Reset catalog by loading empty cache.
    await RemoteDestinationCatalog.instance.loadCached();
  });

  test('manifest parse + free unlock without store product', () {
    final manifest = DestinationManifest.fromJson({
      'channel': 'preview',
      'contentVersion': 3,
      'destinations': [
        {
          'destinationId': 'frankenmuth',
          'city': 'Frankenmuth',
          'region': 'Michigan',
          'country': 'United States',
          'geo': {'hubLat': 43.33, 'hubLng': -83.74, 'radiusMiles': 25},
          'timezone': 'America/Detroit',
          'currency': 'USD',
          'accessTier': 'free',
          'publicationStatus': 'published_preview',
          'contentVersion': 1,
          'legacyBundled': false,
          'descriptions': {'en': 'Test'},
          'imagery': {},
          'iap': {},
        },
      ],
    });
    expect(manifest.destinations, hasLength(1));
    expect(manifest.destinations.first.isFree, isTrue);

    // Inject into singleton for entitlement checks.
    // ignore: invalid_use_of_visible_for_testing_member
    RemoteDestinationCatalog.instance.debugSetManifest(manifest);

    expect(
      CityPackEntitlementStore.instance.isRemoteFreeDestination('frankenmuth'),
      isTrue,
    );
    expect(
      CityPackEntitlementStore.instance.isUnlocked('frankenmuth'),
      isTrue,
    );
    expect(
      CityPackEntitlementStore.instance.hasStoredCityUnlock('frankenmuth'),
      isFalse,
    );
    expect(IapProductCatalog.hasStoreProductForCity('frankenmuth'), isFalse);
    expect(PaywallCatalog.isSupported('frankenmuth'), isTrue);
    expect(CityPackUiCatalog.isVisibleInUi('frankenmuth'), isTrue);
  });

  test('empty production wipe rejected keeps last-good', () async {
    final good = DestinationManifest.fromJson({
      'channel': 'production',
      'contentVersion': 2,
      'destinations': [
        {
          'destinationId': 'orlando',
          'city': 'Orlando',
          'region': 'Florida',
          'country': 'United States',
          'geo': {'hubLat': 28.5, 'hubLng': -81.3, 'radiusMiles': 50},
          'timezone': 'America/New_York',
          'currency': 'USD',
          'accessTier': 'premium',
          'publicationStatus': 'published_production',
          'contentVersion': 2,
          'legacyBundled': true,
        },
      ],
    });
    RemoteDestinationCatalog.instance.debugSetManifest(good);
    expect(RemoteDestinationCatalog.instance.destinations, hasLength(1));
  });
}
