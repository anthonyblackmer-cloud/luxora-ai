import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/data/concierge_voice_acknowledgments.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/concierge_conversational_research.dart';

void main() {
  test('complex planning detected; short social is not', () {
    expect(
      ConciergeConversationalResearch.isComplexPlanningRequest(
        'Can you plan a relaxing weekend for us with good food?',
      ),
      isTrue,
    );
    expect(
      ConciergeConversationalResearch.isComplexPlanningRequest('thanks'),
      isFalse,
    );
  });

  test('clarifying answers merge; hard redirects cancel', () {
    expect(
      ConciergeConversationalResearch.looksLikeClarifyingAnswer(
        'more relaxing please',
        researchActive: true,
        pendingFollowUpId: 'pace',
      ),
      isTrue,
    );
    expect(
      ConciergeConversationalResearch.isHardCancelOrRedirect('cancel that'),
      isTrue,
    );
    expect(
      ConciergeConversationalResearch.looksLikeClarifyingAnswer(
        'cancel that',
        researchActive: true,
        pendingFollowUpId: 'pace',
      ),
      isFalse,
    );
  });

  test('follow-up respects known preferences (no re-ask)', () {
    final id = ConciergeConversationalResearch.suggestFollowUpId(
      userMessage: 'Plan a day with great food for our relaxing trip',
      profile: const TripProfile(tripFeel: 'relaxed foodie weekend'),
      stylePrefs: const ['Slow mornings'],
      alreadyAskedIds: const [],
    );
    // Pace/dining already covered by message + tripFeel → budget or companions or null.
    expect(id == 'pace' || id == 'dining', isFalse);
  });

  test('session enriches planning message with mid-turn notes', () {
    final session = ConciergeConversationalResearchSession(
      requestId: 1,
      originalUserMessage: 'Plan a nice day in Orlando',
      startedAtUtc: DateTime.now().toUtc(),
      complexPlanning: true,
    );
    session.addPreferenceNote('[pace] more relaxing');
    session.addPreferenceNote('[dining] casual local');
    final enriched = session.enrichedPlanningMessage();
    expect(enriched.contains('Plan a nice day in Orlando'), isTrue);
    expect(enriched.contains('more relaxing'), isTrue);
    expect(enriched.contains('casual local'), isTrue);
  });

  test('follow-up phrases exist for supported languages', () {
    for (final lang in ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'zh']) {
      final phrase = ConciergeVoiceAcknowledgments.followUpPhrase(lang, 'pace');
      expect(phrase, isNotNull);
      expect(phrase!.isNotEmpty, isTrue);
      expect(ConciergeVoiceAcknowledgments.gotItPhrase(lang).isNotEmpty, isTrue);
    }
  });

  test('cache warm set includes follow-ups without fabricating research', () {
    final warm = ConciergeVoiceAcknowledgments.cacheWarmPhrases('en');
    expect(warm.any((p) => p.contains('relaxing or adventurous')), isTrue);
    expect(warm.any((p) => p.contains('Got it')), isTrue);
  });
}
