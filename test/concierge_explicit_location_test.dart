import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/util/concierge_explicit_location.dart';

void main() {
  test('Orlando lunch request resolves orlando not miami aliases', () {
    expect(
      ConciergeExplicitLocation.cityIdFromUserMessage(
        'somewhere to have lunch today in Orlando',
      ),
      'orlando',
    );
    expect(
      ConciergeExplicitLocation.cityIdFromUserMessage(
        'dinner in Key Biscayne',
      ),
      'miami',
    );
  });
}