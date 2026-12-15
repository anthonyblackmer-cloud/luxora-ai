import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/services/remote_destination_catalog.dart';

void main() {
  test('customer builds default to production destination channel', () {
    // FromEnvironment default is production when dart-define omitted.
    expect(DestinationChannelConfig.channel, anyOf('production', 'preview'));
    // This test binary does not pass preview — expect production.
    expect(DestinationChannelConfig.normalized, 'production');
    expect(DestinationChannelConfig.isPreview, isFalse);
  });
}
