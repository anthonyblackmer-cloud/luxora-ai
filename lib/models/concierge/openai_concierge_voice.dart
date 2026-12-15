import 'package:luxora_ai/models/concierge/concierge_voice_preset.dart';

/// Customer-facing OpenAI neural voices for Luxora Concierge.
///
/// Compatibility (OpenAI Speech API docs, Dec 2026):
/// - `tts-1` / `tts-1-hd`: alloy, ash, coral, echo, fable, onyx, nova, sage, shimmer
/// - `gpt-4o-mini-tts` + Realtime: also marin, cedar (and others)
///
/// Default remains [nova]. Marin/Cedar require a premium Speech model or Realtime
/// migration — never force a costlier model without house env approval.
enum OpenAiConciergeVoiceId {
  nova,
  marin,
  coral,
  cedar,
  ash,
}

class OpenAiConciergeVoice {
  const OpenAiConciergeVoice({
    required this.id,
    required this.apiName,
    required this.gender,
    required this.requiresPremiumSpeechModel,
    required this.previewAsset,
  });

  final OpenAiConciergeVoiceId id;

  /// Wire name sent to house `/v1/concierge/tts`.
  final String apiName;
  final ConciergeVoiceGender gender;

  /// True when current default house model (`tts-1`) cannot render this voice.
  final bool requiresPremiumSpeechModel;

  /// Bundled prerecorded sample — never hits OpenAI on preview tap.
  final String previewAsset;

  static const defaultId = OpenAiConciergeVoiceId.nova;

  static const all = <OpenAiConciergeVoice>[
    OpenAiConciergeVoice(
      id: OpenAiConciergeVoiceId.nova,
      apiName: 'nova',
      gender: ConciergeVoiceGender.female,
      requiresPremiumSpeechModel: false,
      previewAsset: 'assets/voice_previews/nova.mp3',
    ),
    OpenAiConciergeVoice(
      id: OpenAiConciergeVoiceId.marin,
      apiName: 'marin',
      gender: ConciergeVoiceGender.female,
      requiresPremiumSpeechModel: true,
      previewAsset: 'assets/voice_previews/marin.mp3',
    ),
    OpenAiConciergeVoice(
      id: OpenAiConciergeVoiceId.coral,
      apiName: 'coral',
      gender: ConciergeVoiceGender.female,
      requiresPremiumSpeechModel: false,
      previewAsset: 'assets/voice_previews/coral.mp3',
    ),
    OpenAiConciergeVoice(
      id: OpenAiConciergeVoiceId.cedar,
      apiName: 'cedar',
      gender: ConciergeVoiceGender.male,
      requiresPremiumSpeechModel: true,
      previewAsset: 'assets/voice_previews/cedar.mp3',
    ),
    OpenAiConciergeVoice(
      id: OpenAiConciergeVoiceId.ash,
      apiName: 'ash',
      gender: ConciergeVoiceGender.male,
      requiresPremiumSpeechModel: false,
      previewAsset: 'assets/voice_previews/ash.mp3',
    ),
  ];

  static OpenAiConciergeVoice byId(OpenAiConciergeVoiceId id) =>
      all.firstWhere((v) => v.id == id, orElse: () => all.first);

  static OpenAiConciergeVoice byApiName(String raw) {
    final name = raw.trim().toLowerCase();
    return all.firstWhere(
      (v) => v.apiName == name,
      orElse: () => byId(defaultId),
    );
  }

  static OpenAiConciergeVoiceId? tryParseId(String? raw) {
    if (raw == null || raw.isEmpty) return null;
    for (final v in OpenAiConciergeVoiceId.values) {
      if (v.name == raw || v.name == raw.toLowerCase()) return v;
    }
    final byApi = all.where((v) => v.apiName == raw.toLowerCase());
    if (byApi.isNotEmpty) return byApi.first.id;
    return null;
  }
}
