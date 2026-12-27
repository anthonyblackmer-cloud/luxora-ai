import 'package:luxora_ai/services/concierge_voice_service.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('ConciergeVoiceService.scriptFromLines', () {
    test('joins non-empty lines with pauses', () {
      expect(
        ConciergeVoiceService.scriptFromLines([
          'Hi, I\'m Luxora.',
          'Your concierge.',
          '',
          'Let\'s plan.',
        ]),
        'Hi, I\'m Luxora. Your concierge. Let\'s plan.',
      );
    });
  });

  group('ConciergeVoiceService.speechChunks', () {
    test('keeps short replies as a single chunk', () {
      expect(
        ConciergeVoiceService.speechChunks('Hello from Luxora.'),
        ['Hello from Luxora.'],
      );
    });

    test('splits long multi-sentence replies so TTS can start early', () {
      final chunks = ConciergeVoiceService.speechChunks(
        'I found a great dinner spot near the park. '
        'It is walkable from your hotel and open late. '
        'Want me to add it to tonight\'s agenda?',
        maxChars: 80,
      );
      expect(chunks.length, greaterThan(1));
      expect(chunks.first.toLowerCase(), contains('dinner'));
      expect(chunks.join(' '), contains('agenda'));
    });
  });

  group('Concierge speech engine', () {
    test('OpenAI speaks unless a phone voice is being previewed', () {
      expect(
        conciergeUsesOpenAiSpeech(
          prefersOpenAi: true,
          previewingDeviceVoice: false,
        ),
        isTrue,
      );
      expect(
        conciergeUsesDeviceSpeech(
          prefersOpenAi: true,
          previewingDeviceVoice: false,
        ),
        isFalse,
      );
    });

    test('phone voice speaks only when OpenAI is off or a phone voice is previewed', () {
      expect(
        conciergeUsesOpenAiSpeech(
          prefersOpenAi: false,
          previewingDeviceVoice: false,
        ),
        isFalse,
      );
      expect(
        conciergeUsesDeviceSpeech(
          prefersOpenAi: false,
          previewingDeviceVoice: false,
        ),
        isTrue,
      );
      expect(
        conciergeUsesDeviceSpeech(
          prefersOpenAi: true,
          previewingDeviceVoice: true,
        ),
        isTrue,
      );
      expect(
        conciergeUsesOpenAiSpeech(
          prefersOpenAi: true,
          previewingDeviceVoice: true,
        ),
        isFalse,
      );
    });
  });

  group('mergeVoiceTranscripts', () {
    test('prefers final transcript over partial and fallback', () {
      expect(
        mergeVoiceTranscripts(
          finalText: 'Plan dinner in Orlando',
          partialText: 'Plan dinner',
          latestText: 'Plan',
          fallback: 'fallback',
        ),
        'Plan dinner in Orlando',
      );
    });

    test('falls back through partial and UI text', () {
      expect(
        mergeVoiceTranscripts(
          partialText: 'Where should we eat',
          fallback: 'Where should',
        ),
        'Where should we eat',
      );
    });

    test('returns empty when nothing was heard', () {
      expect(mergeVoiceTranscripts(), '');
    });
  });
}
