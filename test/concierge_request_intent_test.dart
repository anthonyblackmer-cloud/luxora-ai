import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/services/concierge_request_intent.dart';

void main() {
  test('lunch in Orlando is recommendation-only', () {
    const msg = 'somewhere to have lunch today in Orlando';
    expect(ConciergeRequestIntent.isRecommendationOrExploration(msg), isTrue);
    expect(ConciergeRequestIntent.userAuthorizesAgendaMutation(msg), isFalse);
  });

  test('plan my day authorizes agenda', () {
    expect(
      ConciergeRequestIntent.userAuthorizesAgendaMutation(
        'plan my Orlando day with lunch and a museum',
      ),
      isTrue,
    );
  });

  test('add to agenda authorizes mutation', () {
    expect(
      ConciergeRequestIntent.userAuthorizesAgendaMutation(
        'add that restaurant to my agenda',
      ),
      isTrue,
    );
  });
}