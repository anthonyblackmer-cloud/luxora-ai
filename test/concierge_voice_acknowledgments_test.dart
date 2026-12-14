import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/data/concierge_voice_acknowledgments.dart';

void main() {
  test('skips ack for simple greetings and thanks', () {
    expect(needsResearchAcknowledgment('hi'), isFalse);
    expect(needsResearchAcknowledgment('Thanks'), isFalse);
    expect(needsResearchAcknowledgment('ok'), isFalse);
    expect(needsResearchAcknowledgment('merci'), isFalse);
  });

  test('acks research-style requests', () {
    expect(
      needsResearchAcknowledgment(
        'Can you recommend a quiet restaurant near Winter Park?',
      ),
      isTrue,
    );
    expect(
      needsResearchAcknowledgment('Where should we go for a rainy day?'),
      isTrue,
    );
    expect(
      needsResearchAcknowledgment(
        'Plan a romantic evening with dinner and a garden walk',
      ),
      isTrue,
    );
  });

  test('every supported language has acknowledgments and progress copy', () {
    const langs = [
      'en',
      'es',
      'fr',
      'de',
      'it',
      'pt',
      'ru',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
    ];
    for (final lang in langs) {
      final acks = ConciergeVoiceAcknowledgments.acknowledgmentPhrases(lang);
      final progress = ConciergeVoiceAcknowledgments.progressPhrases(lang);
      expect(acks.length, greaterThanOrEqualTo(4), reason: lang);
      expect(progress, isNotEmpty, reason: lang);
      expect(
        ConciergeVoiceAcknowledgments.statusLooking(lang),
        isNotEmpty,
        reason: lang,
      );
      expect(
        ConciergeVoiceAcknowledgments.pickAcknowledgment(lang),
        isNotEmpty,
      );
    }
  });

  test('cache warm set includes acks and progress', () {
    final warm = ConciergeVoiceAcknowledgments.cacheWarmPhrases('en');
    expect(warm.length, greaterThanOrEqualTo(6));
  });
}
