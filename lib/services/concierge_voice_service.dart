import 'dart:async';
import 'dart:typed_data';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:luxora_ai/data/concierge_voice_acknowledgments.dart';
import 'package:luxora_ai/models/concierge/concierge_device_voice.dart';
import 'package:luxora_ai/models/concierge/concierge_voice_preset.dart';
import 'package:luxora_ai/services/concierge_ack_audio_cache.dart';
import 'package:luxora_ai/services/concierge_openai_tts_client.dart';
import 'package:luxora_ai/services/concierge_voice_settings_store.dart';
import 'package:speech_to_text/speech_to_text.dart';

class _DeviceVoice {
  const _DeviceVoice({
    required this.name,
    required this.locale,
    this.identifier,
  });

  final String name;
  final String locale;
  final String? identifier;

  ConciergeDeviceVoice toPublic() => ConciergeDeviceVoice(
        name: name,
        locale: locale,
        identifier: identifier,
      );
}

/// Picks the best transcript from partial/final STT callbacks and UI fallback.
String mergeVoiceTranscripts({
  String finalText = '',
  String partialText = '',
  String latestText = '',
  String fallback = '',
}) {
  for (final candidate in [finalText, latestText, partialText, fallback]) {
    final trimmed = candidate.trim();
    if (trimmed.isNotEmpty) return trimmed;
  }
  return '';
}

/// OpenAI speaks Concierge replies unless the customer turns the phone voice on.
///
/// A device-voice preview may use phone TTS. Concierge replies use one engine.
bool conciergeUsesOpenAiSpeech({
  required bool prefersOpenAi,
  required bool previewingDeviceVoice,
}) =>
    prefersOpenAi && !previewingDeviceVoice;

/// Phone TTS runs for an explicit phone-voice preview, or when OpenAI is off.
bool conciergeUsesDeviceSpeech({
  required bool prefersOpenAi,
  required bool previewingDeviceVoice,
}) =>
    previewingDeviceVoice || !prefersOpenAi;

/// On-device voice in/out for the Concierge tab (TTS replies + hold-to-speak).
class ConciergeVoiceService {
  ConciergeVoiceService._();

  static final ConciergeVoiceService instance = ConciergeVoiceService._();

  final FlutterTts _tts = FlutterTts();
  final SpeechToText _stt = SpeechToText();
  final AudioPlayer _audio = AudioPlayer();
  final ConciergeOpenAiTtsClient _openaiTts = ConciergeOpenAiTtsClient();
  final ConciergeVoiceSettingsStore _settings =
      ConciergeVoiceSettingsStore.instance;

  bool _initialized = false;
  bool _sttAvailable = false;
  bool _listening = false;
  bool _speaking = false;
  int _speakGeneration = 0;
  int _listenGeneration = 0;
  String _lastHeard = '';
  String _lastPartial = '';
  String _lastFinal = '';
  Completer<void>? _speakCompleter;
  List<_DeviceVoice> _deviceVoices = const [];
  final ConciergeAckAudioCache _ackCache = ConciergeAckAudioCache.instance;
  String? _lastAckPhrase;
  String? _lastProgressPhrase;
  String? _warmedLanguage;
  Future<void>? _warmInFlight;

  VoidCallback? _onSessionEnded;
  VoidCallback? _onSpeakComplete;

  bool get isListening => _listening;
  bool get isSpeaking => _speaking;
  bool get isAvailable => _sttAvailable && !kIsWeb;
  int get speakGeneration => _speakGeneration;

  /// Reloads voices from the OS — call when opening voice settings or after
  /// downloading new iPhone voice packs.
  Future<List<ConciergeDeviceVoice>> refreshDeviceVoices({
    String? languageCode,
    bool includeAllLanguages = false,
  }) async {
    if (kIsWeb) return const [];
    await initialize();
    _deviceVoices = await _loadDeviceVoices();
    return listDeviceVoices(
      languageCode: languageCode,
      includeAllLanguages: includeAllLanguages,
    );
  }

  List<ConciergeDeviceVoice> listDeviceVoices({
    String? languageCode,
    bool includeAllLanguages = false,
  }) {
    final voices = _deviceVoices.map((v) => v.toPublic()).toList()
      ..sort((a, b) {
        final locale = a.locale.compareTo(b.locale);
        if (locale != 0) return locale;
        return a.name.compareTo(b.name);
      });

    if (includeAllLanguages || languageCode == null) return voices;

    final lang = languageCode.toLowerCase().split('-').first;
    return voices.where((v) => v.matchesLanguage(lang)).toList();
  }

  Future<void> initialize() async {
    if (_initialized) return;
    await _settings.load();

    if (!kIsWeb) {
      await _tts.setSharedInstance(true);
      if (defaultTargetPlatform == TargetPlatform.iOS) {
        await _tts.setIosAudioCategory(
          IosTextToSpeechAudioCategory.playback,
          [
            IosTextToSpeechAudioCategoryOptions.defaultToSpeaker,
            IosTextToSpeechAudioCategoryOptions.allowBluetooth,
          ],
        );
        // iOS can hang forever when awaiting completion on some voices.
        await _tts.awaitSpeakCompletion(false);
      } else {
        await _tts.awaitSpeakCompletion(true);
      }
      await _tts.setPitch(1.02);
      await _tts.setVolume(1.0);
      _tts.setCompletionHandler(() async {
        _speaking = false;
        if (defaultTargetPlatform == TargetPlatform.iOS) {
          // Let the last syllables finish before chaining another utterance.
          await Future<void>.delayed(const Duration(milliseconds: 220));
        }
        final done = _onSpeakComplete;
        _onSpeakComplete = null;
        done?.call();
        _finishSpeakWait();
        if (defaultTargetPlatform == TargetPlatform.iOS) {
          unawaited(_prepareIosAudioAfterSpeech());
        }
      });
      _deviceVoices = await _loadDeviceVoices();
    }

    _sttAvailable = await _stt.initialize(
      onError: (error) {
        if (kDebugMode) {
          debugPrint('ConciergeVoice STT error: $error');
        }
      },
      onStatus: (status) {
        if (kDebugMode) {
          debugPrint('ConciergeVoice STT status: $status');
        }
        if (status == 'done' || status == 'notListening') {
          _listening = false;
          _onSessionEnded?.call();
        }
      },
    );
    _initialized = true;
  }

  static String scriptFromLines(Iterable<String> lines) {
    final parts = <String>[];
    for (final raw in lines) {
      final line = _normalizeForSpeech(raw);
      if (line.isNotEmpty) parts.add(line);
    }
    return parts.join(' ');
  }

  /// Splits reply text into short speakable chunks so neural TTS can start
  /// on the first sentence instead of waiting for the full MP3.
  static List<String> speechChunks(String text, {int maxChars = 220}) {
    final normalized = _normalizeForSpeech(text);
    if (normalized.isEmpty) return const [];
    if (normalized.length <= maxChars) return [normalized];

    final sentenceParts = normalized
        .split(RegExp(r'(?<=[.!?])\s+'))
        .map((s) => s.trim())
        .where((s) => s.isNotEmpty)
        .toList();
    if (sentenceParts.isEmpty) return [normalized];

    final chunks = <String>[];
    final buf = StringBuffer();
    for (final sentence in sentenceParts) {
      if (sentence.length > maxChars) {
        if (buf.isNotEmpty) {
          chunks.add(buf.toString().trim());
          buf.clear();
        }
        // Hard-split long sentences on commas / spaces.
        var rest = sentence;
        while (rest.length > maxChars) {
          var cut = rest.lastIndexOf(RegExp(r'[,;:]'), maxChars);
          if (cut < maxChars ~/ 3) {
            cut = rest.lastIndexOf(' ', maxChars);
          }
          if (cut < maxChars ~/ 3) cut = maxChars;
          chunks.add(rest.substring(0, cut).trim());
          rest = rest.substring(cut).trim();
        }
        if (rest.isNotEmpty) {
          if (buf.isNotEmpty) buf.write(' ');
          buf.write(rest);
        }
        continue;
      }
      final nextLen = buf.isEmpty ? sentence.length : buf.length + 1 + sentence.length;
      if (buf.isNotEmpty && nextLen > maxChars) {
        chunks.add(buf.toString().trim());
        buf.clear();
      }
      if (buf.isNotEmpty) buf.write(' ');
      buf.write(sentence);
    }
    if (buf.isNotEmpty) chunks.add(buf.toString().trim());
    return chunks.where((c) => c.isNotEmpty).toList();
  }

  static String _normalizeForSpeech(String text) {
    return text
        .replaceAll('\n', ' ')
        .replaceAll('…', '.')
        .replaceAll(RegExp(r'\s+'), ' ')
        .trim();
  }

  /// Speaks a short research acknowledgment ASAP (cached neural TTS when possible).
  /// Does not block callers who start research concurrently.
  Future<bool> speakResearchAcknowledgment({
    required String languageCode,
    VoidCallback? onComplete,
  }) async {
    final phrase = ConciergeVoiceAcknowledgments.pickAcknowledgment(
      languageCode,
      avoidPhrase: _lastAckPhrase,
    );
    _lastAckPhrase = phrase;
    unawaited(warmAcknowledgmentCache(languageCode: languageCode));
    return speakCachedOrLive(
      phrase,
      languageCode: languageCode,
      onComplete: onComplete,
      preferCache: true,
    );
  }

  /// Occasional truthful progress line during unusually long research.
  Future<bool> speakResearchProgress({
    required String languageCode,
    VoidCallback? onComplete,
  }) async {
    final phrase = ConciergeVoiceAcknowledgments.pickProgress(
      languageCode,
      avoidPhrase: _lastProgressPhrase,
    );
    _lastProgressPhrase = phrase;
    return speakCachedOrLive(
      phrase,
      languageCode: languageCode,
      onComplete: onComplete,
      preferCache: true,
    );
  }

  /// Soft clarifying question while research continues (cached phrase bank).
  Future<bool> speakConversationalFollowUp({
    required String languageCode,
    required String followUpId,
    VoidCallback? onComplete,
  }) async {
    final phrase = ConciergeVoiceAcknowledgments.followUpPhrase(
      languageCode,
      followUpId,
    );
    if (phrase == null || phrase.isEmpty) {
      onComplete?.call();
      return false;
    }
    return speakCachedOrLive(
      phrase,
      languageCode: languageCode,
      onComplete: onComplete,
      preferCache: true,
    );
  }

  /// Brief confirmation after a mid-research preference answer.
  Future<bool> speakGotIt({
    required String languageCode,
    VoidCallback? onComplete,
  }) async {
    final phrase = ConciergeVoiceAcknowledgments.gotItPhrase(languageCode);
    return speakCachedOrLive(
      phrase,
      languageCode: languageCode,
      onComplete: onComplete,
      preferCache: true,
    );
  }

  /// Pre-synthesize acknowledgment phrases for [languageCode] (best-effort).
  Future<void> warmAcknowledgmentCache({required String languageCode}) async {
    if (kIsWeb || !_settings.prefersOpenAiTts) return;
    if (!ConciergeOpenAiTtsClient.isAvailable) return;
    if (_warmedLanguage == languageCode && _warmInFlight == null) return;
    if (_warmInFlight != null) {
      await _warmInFlight;
      return;
    }
    final future = _warmAcknowledgmentCacheInner(languageCode);
    _warmInFlight = future;
    try {
      await future;
    } finally {
      if (identical(_warmInFlight, future)) _warmInFlight = null;
    }
  }

  Future<void> _warmAcknowledgmentCacheInner(String languageCode) async {
    await initialize();
    final preset = _settings.preset;
    final speed =
        (0.75 + ((_settings.speechRate - 0.32) / 0.30) * 0.50).clamp(0.75, 1.25);
    for (final phrase in ConciergeVoiceAcknowledgments.cacheWarmPhrases(
      languageCode,
    )) {
      final key = ConciergeAckAudioCache.cacheKey(
        text: phrase,
        voice: preset.openaiVoice,
        speed: speed,
        languageCode: languageCode,
      );
      final existing = await _ackCache.get(key);
      if (existing != null && existing.isNotEmpty) continue;
      final bytes = await _openaiTts.synthesize(
        text: phrase,
        voice: preset.openaiVoice,
        speed: speed,
      );
      if (bytes != null && bytes.isNotEmpty) {
        await _ackCache.put(key, bytes);
      }
    }
    _warmedLanguage = languageCode;
  }

  /// Speak using cache when available; otherwise synthesize (and cache if short).
  Future<bool> speakCachedOrLive(
    String text, {
    required String languageCode,
    VoidCallback? onComplete,
    bool preferCache = false,
    String? presetId,
  }) async {
    final trimmed = _normalizeForSpeech(text);
    if (trimmed.isEmpty || kIsWeb) return false;
    try {
      await initialize();
      await _endSttSession();
      await stopSpeaking();
      final generation = _speakGeneration;
      await _configureIosAudioForSpeaking();

      final useOpenAi = conciergeUsesOpenAiSpeech(
        prefersOpenAi: _settings.prefersOpenAiTts,
        previewingDeviceVoice: false,
      );
      if (useOpenAi) {
        final preset = presetId == null
            ? _settings.preset
            : ConciergeVoicePresets.byId(presetId);
        final speed = (0.75 + ((_settings.speechRate - 0.32) / 0.30) * 0.50)
            .clamp(0.75, 1.25);
        final key = ConciergeAckAudioCache.cacheKey(
          text: trimmed,
          voice: preset.openaiVoice,
          speed: speed,
          languageCode: languageCode,
        );
        Uint8List? bytes;
        if (preferCache) {
          bytes = await _ackCache.get(key);
        }
        bytes ??= await _openaiTts.synthesize(
          text: trimmed,
          voice: preset.openaiVoice,
          speed: speed,
        );
        if (generation != _speakGeneration) return false;
        if (bytes != null && bytes.isNotEmpty) {
          if (preferCache || trimmed.length <= 160) {
            unawaited(_ackCache.put(key, bytes));
          }
          final ok = await _playMpegBytes(
            bytes,
            generation: generation,
            approxText: trimmed,
            onComplete: onComplete,
          );
          if (ok) return generation == _speakGeneration;
        }
        if (generation == _speakGeneration) onComplete?.call();
        return false;
      }

      if (!conciergeUsesDeviceSpeech(
        prefersOpenAi: _settings.prefersOpenAiTts,
        previewingDeviceVoice: false,
      )) {
        return false;
      }
      if (presetId != null) {
        await _applyVoiceSelection(
          languageCode: languageCode,
          deviceVoice: null,
          preset: ConciergeVoicePresets.byId(presetId),
        );
      } else {
        await _applyVoice(languageCode: languageCode);
      }
      if (generation != _speakGeneration) return false;
      _speakCompleter = Completer<void>();
      _onSpeakComplete = () {
        if (generation != _speakGeneration) return;
        onComplete?.call();
      };
      _speaking = true;
      final result = await _tts.speak(trimmed);
      if (generation != _speakGeneration) return false;
      if (result != 1) {
        _speaking = false;
        _onSpeakComplete = null;
        _finishSpeakWait();
        return false;
      }
      await _waitForSpeechEnd(trimmed, generation);
      return generation == _speakGeneration;
    } catch (_) {
      _speaking = false;
      _onSpeakComplete = null;
      _finishSpeakWait();
      return false;
    }
  }

  Future<bool> _playMpegBytes(
    Uint8List bytes, {
    required int generation,
    required String approxText,
    VoidCallback? onComplete,
  }) async {
    _speaking = true;
    _speakCompleter = Completer<void>();
    final sub = _audio.onPlayerComplete.listen((_) {
      if (generation != _speakGeneration) return;
      _finishSpeakWait();
    });
    try {
      await _audio.play(BytesSource(bytes, mimeType: 'audio/mpeg'));
      if (generation != _speakGeneration) {
        await sub.cancel();
        await _audio.stop();
        return false;
      }
      await _waitForSpeechEnd(approxText, generation);
      if (generation != _speakGeneration) {
        await _audio.stop();
        return false;
      }
      _speaking = false;
      onComplete?.call();
      return true;
    } catch (_) {
      _speaking = false;
      _finishSpeakWait();
      return false;
    } finally {
      await sub.cancel();
    }
  }

  /// Speaks [text] with OpenAI, or with the phone voice after it is turned on.
  Future<bool> speak(
    String text, {
    required String languageCode,
    VoidCallback? onComplete,
    ConciergeDeviceVoice? deviceVoice,
    String? presetId,
  }) async {
    final trimmed = _normalizeForSpeech(text);
    if (trimmed.isEmpty || kIsWeb) return false;
    try {
      await initialize();
      await _endSttSession();
      await stopSpeaking();
      final generation = _speakGeneration;
      await _configureIosAudioForSpeaking();

      final previewingDeviceVoice = deviceVoice != null;
      final useOpenAi = conciergeUsesOpenAiSpeech(
        prefersOpenAi: _settings.prefersOpenAiTts,
        previewingDeviceVoice: previewingDeviceVoice,
      );

      if (useOpenAi) {
        final ok = await _speakOpenAi(
          trimmed,
          generation: generation,
          languageCode: languageCode,
          presetId: presetId,
          onComplete: onComplete,
        );
        if (generation != _speakGeneration) return false;
        if (ok) return true;
        onComplete?.call();
        return false;
      }

      if (!conciergeUsesDeviceSpeech(
        prefersOpenAi: _settings.prefersOpenAiTts,
        previewingDeviceVoice: previewingDeviceVoice,
      )) {
        return false;
      }
      if (generation != _speakGeneration) return false;

      if (deviceVoice != null || presetId != null) {
        await _applyVoiceSelection(
          languageCode: languageCode,
          deviceVoice: deviceVoice,
          preset: presetId == null
              ? null
              : ConciergeVoicePresets.byId(presetId),
        );
      } else {
        await _applyVoice(languageCode: languageCode);
      }
      _speakCompleter = Completer<void>();
      _onSpeakComplete = () {
        if (generation != _speakGeneration) return;
        onComplete?.call();
      };
      _speaking = true;
      final result = await _tts.speak(trimmed);
      if (generation != _speakGeneration) return false;
      if (result != 1) {
        _speaking = false;
        _onSpeakComplete = null;
        _finishSpeakWait();
        return false;
      }
      await _waitForSpeechEnd(trimmed, generation);
      return generation == _speakGeneration;
    } catch (_) {
      _speaking = false;
      _onSpeakComplete = null;
      _finishSpeakWait();
      return false;
    }
  }

  Future<bool> _speakOpenAi(
    String text, {
    required int generation,
    required String languageCode,
    String? presetId,
    VoidCallback? onComplete,
  }) async {
    // Map device speechRate (0.32–0.62) toward OpenAI speed (0.75–1.25).
    final speed =
        (0.75 + ((_settings.speechRate - 0.32) / 0.30) * 0.50).clamp(0.75, 1.25);

    final chunks = speechChunks(text);
    if (chunks.isEmpty) return false;

    // Pipeline: synthesize chunk N+1 while chunk N plays so speech starts
    // after the first short sentence (~1–3s) instead of the full reply (~10–15s).
    // Customer-selected OpenAI voice (nova default) — not locale persona mapping.
    // [presetId] reserved for device-TTS path; OpenAI uses persisted voice id.
    final openAiVoice = _settings.openaiVoiceApiName;
    Future<Uint8List?> nextBytes = _openaiTts.synthesize(
      text: chunks.first,
      voice: openAiVoice,
      speed: speed,
    );

    _speaking = true;
    var playedAny = false;

    try {
      for (var i = 0; i < chunks.length; i++) {
        if (generation != _speakGeneration) return false;
        final bytes = await nextBytes;
        if (bytes == null || bytes.isEmpty) {
          // If first chunk fails, fall back to device TTS for whole text.
          if (!playedAny) return false;
          break;
        }
        if (i + 1 < chunks.length) {
          nextBytes = _openaiTts.synthesize(
            text: chunks[i + 1],
            voice: openAiVoice,
            speed: speed,
          );
        }

        _speakCompleter = Completer<void>();
        final sub = _audio.onPlayerComplete.listen((_) {
          if (generation != _speakGeneration) return;
          _finishSpeakWait();
        });
        try {
          await _audio.play(BytesSource(bytes, mimeType: 'audio/mpeg'));
          playedAny = true;
          if (generation != _speakGeneration) {
            await sub.cancel();
            await _audio.stop();
            return false;
          }
          await _waitForSpeechEnd(chunks[i], generation);
          if (generation != _speakGeneration) {
            await _audio.stop();
            return false;
          }
        } finally {
          await sub.cancel();
        }
      }

      if (generation != _speakGeneration) return false;
      _speaking = false;
      onComplete?.call();
      return playedAny;
    } catch (_) {
      _speaking = false;
      _finishSpeakWait();
      return playedAny;
    }
  }

  Future<void> _waitForSpeechEnd(String text, int generation) async {
    final completer = _speakCompleter;
    if (completer == null) return;
    final seconds = (text.length / 10).ceil().clamp(12, 180);
    try {
      await completer.future.timeout(Duration(seconds: seconds));
    } catch (_) {
      if (generation == _speakGeneration) {
        _speaking = false;
      }
    }
  }

  void _finishSpeakWait() {
    final completer = _speakCompleter;
    if (completer != null && !completer.isCompleted) {
      completer.complete();
    }
    _speakCompleter = null;
  }

  Future<bool> previewVoice({
    required String sample,
    required String languageCode,
  }) =>
      previewSample(sample: sample, languageCode: languageCode);

  /// Plays bundled prerecorded OpenAI voice sample — no house/OpenAI charge.
  Future<bool> previewOpenAiVoiceAsset(String assetPath) async {
    if (kIsWeb || assetPath.trim().isEmpty) return false;
    await initialize();
    await _endSttSession();
    await stopSpeaking();
    await _configureIosAudioForSpeaking();
    final generation = ++_speakGeneration;
    _speaking = true;
    _speakCompleter = Completer<void>();
    final sub = _audio.onPlayerComplete.listen((_) {
      if (generation != _speakGeneration) return;
      _finishSpeakWait();
    });
    try {
      await _audio.play(AssetSource(assetPath.replaceFirst('assets/', '')));
      if (generation != _speakGeneration) return false;
      await _waitForSpeechEnd('preview', generation);
      return generation == _speakGeneration;
    } catch (_) {
      return false;
    } finally {
      await sub.cancel();
      if (generation == _speakGeneration) _speaking = false;
    }
  }

  /// Plays [sample] with a specific device voice or persona without saving it.
  Future<bool> previewSample({
    required String sample,
    required String languageCode,
    ConciergeDeviceVoice? deviceVoice,
    String? presetId,
  }) async {
    if (kIsWeb || sample.trim().isEmpty) return false;
    await initialize();
    await _endSttSession();
    await stopSpeaking();
    await _configureIosAudioForSpeaking();
    await _tts.setSpeechRate(_settings.speechRate);
    if (_deviceVoices.isEmpty) {
      _deviceVoices = await _loadDeviceVoices();
    }
    // Device-voice preview always uses on-device TTS.
    if (deviceVoice != null) {
      await _applyVoiceSelection(
        languageCode: languageCode,
        deviceVoice: deviceVoice,
        preset: null,
      );
      return speak(
        sample,
        languageCode: languageCode,
        deviceVoice: deviceVoice,
      );
    }
    return speak(
      sample,
      languageCode: languageCode,
      presetId: presetId,
    );
  }

  Future<void> stopSpeaking() async {
    _speakGeneration++;
    _speaking = false;
    _onSpeakComplete = null;
    _finishSpeakWait();
    try {
      await _audio.stop();
    } catch (_) {}
    await _tts.stop();
  }

  Future<void> _prepareIosAudioAfterSpeech() async {
    await Future<void>.delayed(const Duration(milliseconds: 180));
    await _configureIosAudioForListening();
  }

  /// Clears any in-flight STT session so mic can be used again after TTS.
  Future<void> _endSttSession() async {
    _listenGeneration++;
    _onSessionEnded = null;
    if (_stt.isListening || _listening) {
      try {
        await _stt.stop().timeout(const Duration(seconds: 2));
      } catch (_) {
        try {
          await _stt.cancel();
        } catch (_) {}
      }
    }
    _listening = false;
    _resetTranscript();
    await Future<void>.delayed(const Duration(milliseconds: 120));
  }

  Future<void> _configureIosAudioForListening() async {
    if (kIsWeb || defaultTargetPlatform != TargetPlatform.iOS) return;
    await _tts.setIosAudioCategory(
      IosTextToSpeechAudioCategory.playAndRecord,
      [
        IosTextToSpeechAudioCategoryOptions.defaultToSpeaker,
        IosTextToSpeechAudioCategoryOptions.allowBluetooth,
        IosTextToSpeechAudioCategoryOptions.allowBluetoothA2DP,
      ],
    );
  }

  Future<void> _configureIosAudioForSpeaking() async {
    if (kIsWeb || defaultTargetPlatform != TargetPlatform.iOS) return;
    await _tts.setIosAudioCategory(
      IosTextToSpeechAudioCategory.playback,
      [
        IosTextToSpeechAudioCategoryOptions.defaultToSpeaker,
        IosTextToSpeechAudioCategoryOptions.allowBluetooth,
      ],
    );
  }

  Future<bool> startListening({
    required String languageCode,
    required void Function(String text) onPartial,
    VoidCallback? onSessionEnded,
  }) async {
    if (kIsWeb) return false;
    await initialize();
    if (!_sttAvailable) return false;

    await stopSpeaking();
    await _endSttSession();
    await _configureIosAudioForListening();
    await Future<void>.delayed(const Duration(milliseconds: 80));

    final generation = _listenGeneration;
    _onSessionEnded = () {
      if (generation != _listenGeneration) return;
      onSessionEnded?.call();
    };
    final locale = await _resolveSttLocale(languageCode);
    _resetTranscript();
    _listening = true;

    final started = await _stt.listen(
      onResult: (result) {
        final words = result.recognizedWords.trim();
        if (words.isEmpty) return;

        _lastHeard = words;
        if (result.finalResult) {
          _lastFinal = words;
        } else {
          _lastPartial = words;
        }
        onPartial(words);
      },
      listenOptions: SpeechListenOptions(
        localeId: locale,
        listenMode: ListenMode.dictation,
        partialResults: true,
        cancelOnError: false,
        listenFor: const Duration(seconds: 60),
        pauseFor: const Duration(seconds: 4),
      ),
    );

    if (!started) {
      _listening = false;
      _resetTranscript();
      _onSessionEnded = null;
    }
    return started;
  }

  Future<String?> stopListeningAndTakeResult({String fallback = ''}) async {
    final backup = fallback.trim();

    if (_stt.isListening) {
      try {
        await _stt.stop().timeout(const Duration(seconds: 2));
      } catch (_) {
        try {
          await _stt.cancel();
        } catch (_) {}
      }
    } else if (_listening &&
        _lastFinal.isEmpty &&
        _lastHeard.isEmpty &&
        backup.isEmpty) {
      try {
        await _stt.cancel();
      } catch (_) {}
    }

    for (var i = 0; i < 8; i++) {
      if (_lastFinal.trim().isNotEmpty) break;
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }

    _listening = false;
    final words = mergeVoiceTranscripts(
      finalText: _lastFinal,
      partialText: _lastPartial,
      latestText: _lastHeard,
      fallback: backup,
    );
    _resetTranscript();
    _listenGeneration++;
    _onSessionEnded = null;
    return words.isEmpty ? null : words;
  }

  Future<void> cancelListening() async {
    await _endSttSession();
  }

  void dispose() {
    _tts.stop();
    _audio.dispose();
    _stt.stop();
  }

  void _resetTranscript() {
    _lastHeard = '';
    _lastPartial = '';
    _lastFinal = '';
  }

  Future<void> _applyVoice({required String languageCode}) async {
    await _settings.load();
    await _tts.setSpeechRate(_settings.speechRate);

    if (_deviceVoices.isEmpty) {
      _deviceVoices = await _loadDeviceVoices();
    }

    final customKey = _settings.deviceVoiceKey;
    if (customKey != null && customKey.isNotEmpty) {
      final custom = _voiceForStorageKey(customKey);
      if (custom != null && await _setDeviceVoice(custom)) return;
    }

    await _applyVoiceSelection(languageCode: languageCode);
  }

  Future<void> _applyVoiceSelection({
    required String languageCode,
    ConciergeDeviceVoice? deviceVoice,
    ConciergeVoicePreset? preset,
  }) async {
    if (deviceVoice != null) {
      if (await _setDeviceVoice(deviceVoice)) return;
      await _tts.setLanguage(deviceVoice.locale);
      return;
    }

    final active = preset ?? _settings.preset;
    final locale = active.matchesAppLanguage
        ? ConciergeVoicePresets.localeForAppLanguage(languageCode)
        : active.ttsLocale;

    if (active.matchesAppLanguage) {
      final luxora = _pickLuxoraDefaultVoice(locale);
      if (luxora != null && await _setDeviceVoiceInternal(luxora)) return;
    }

    final picked = _pickDeviceVoice(active, locale);
    if (picked != null && await _setDeviceVoiceInternal(picked)) return;
    await _tts.setLanguage(locale);
  }

  _DeviceVoice? _pickLuxoraDefaultVoice(String locale) {
    if (_deviceVoices.isEmpty) return null;

    bool isPremiumOrEnhanced(String name) {
      final n = name.toLowerCase();
      return n.contains('premium') || n.contains('enhanced');
    }

    bool isKate(String name) => name.toLowerCase().contains('kate');

    bool isPremiumFemale(_DeviceVoice voice) =>
        _matchesGender(voice.name, ConciergeVoiceGender.female) &&
        isPremiumOrEnhanced(voice.name) &&
        !_isCompactVoice(voice.name);

    _DeviceVoice? bestKate(Iterable<_DeviceVoice> voices) {
      _DeviceVoice? katePremium;
      _DeviceVoice? kateAny;
      for (final voice in voices) {
        if (!isKate(voice.name) || _isCompactVoice(voice.name)) continue;
        if (!_matchesGender(voice.name, ConciergeVoiceGender.female)) continue;
        kateAny ??= voice;
        if (isPremiumOrEnhanced(voice.name)) {
          katePremium = voice;
          break;
        }
      }
      return katePremium ?? kateAny;
    }

    final englishPool = _deviceVoices
        .where((v) => v.locale.toLowerCase().startsWith('en'))
        .where((v) => !_isCompactVoice(v.name))
        .toList();
    final kate = bestKate(englishPool);
    if (kate != null) return kate;

    final target = locale.toLowerCase();
    final lang = target.split('-').first;
    final localePool = _deviceVoices.where((v) {
      final l = v.locale.toLowerCase();
      if (l == target) return true;
      if (target.contains('-gb')) {
        return l.contains('gb') || l.contains('uk');
      }
      if (target.contains('-us')) {
        return l.contains('us') || (lang == 'en' && !l.contains('gb'));
      }
      return l.startsWith(lang);
    }).where((v) => !_isCompactVoice(v.name)).toList();

    final localeKate = bestKate(localePool);
    if (localeKate != null) return localeKate;

    for (final voice in localePool) {
      if (isPremiumFemale(voice)) return voice;
    }
    for (final voice in englishPool) {
      if (isPremiumFemale(voice)) return voice;
    }

    if (localePool.isEmpty) return null;
    return _bestVoiceFromPool(
      localePool,
      ConciergeVoicePresets.byId('match_app'),
    );
  }

  ConciergeDeviceVoice? _voiceForStorageKey(String key) {
    for (final voice in _deviceVoices) {
      if (voice.toPublic().storageKey == key) {
        return voice.toPublic();
      }
    }
    return null;
  }

  Future<bool> _setDeviceVoice(ConciergeDeviceVoice voice) async {
    try {
      if (defaultTargetPlatform == TargetPlatform.iOS &&
          voice.identifier != null &&
          voice.identifier!.isNotEmpty) {
        final byId = await _tts.setVoice({'identifier': voice.identifier!});
        if (byId == 1) return true;
      }

      final byName = await _tts.setVoice({
        'name': voice.name,
        'locale': voice.locale,
      });
      if (byName == 1) return true;

      if (voice.identifier != null && voice.identifier!.isNotEmpty) {
        final byId = await _tts.setVoice({'identifier': voice.identifier!});
        if (byId == 1) return true;
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  Future<bool> _setDeviceVoiceInternal(_DeviceVoice voice) =>
      _setDeviceVoice(voice.toPublic());

  _DeviceVoice? _pickDeviceVoice(ConciergeVoicePreset preset, String locale) {
    if (_deviceVoices.isEmpty) return null;

    final target = locale.toLowerCase();
    final lang = target.split('-').first;

    bool localeMatches(_DeviceVoice v) {
      final l = v.locale.toLowerCase();
      if (l == target) return true;
      if (preset.ttsLocale.isEmpty) return l.startsWith(lang);
      if (target.contains('-gb')) {
        return l.contains('gb') || l.contains('uk');
      }
      if (target.contains('-us')) {
        return l.contains('us') || (lang == 'en' && !l.contains('gb'));
      }
      return l.startsWith(lang);
    }

    final pool = _deviceVoices
        .where(localeMatches)
        .where((voice) => !_isCompactVoice(voice.name))
        .toList();
    if (pool.isEmpty) {
      final fallback = _deviceVoices.where(localeMatches).toList();
      if (fallback.isEmpty) return null;
      return _bestVoiceFromPool(fallback, preset);
    }

    return _bestVoiceFromPool(pool, preset);
  }

  bool _isCompactVoice(String name) {
    final n = name.toLowerCase();
    return n.contains('compact') || n.contains('low quality');
  }

  _DeviceVoice? _bestVoiceFromPool(
    List<_DeviceVoice> pool,
    ConciergeVoicePreset preset,
  ) {
    final sorted = List<_DeviceVoice>.from(pool)
      ..sort((a, b) {
        int rank(String name) {
          final n = name.toLowerCase();
          if (n.contains('premium') || n.contains('enhanced')) return 0;
          if (n.contains('compact')) return 2;
          return 1;
        }

        final byQuality = rank(a.name).compareTo(rank(b.name));
        if (byQuality != 0) return byQuality;
        return a.name.compareTo(b.name);
      });

    for (final hint in preset.nameHints) {
      final h = hint.toLowerCase();
      for (final voice in sorted) {
        if (voice.name.toLowerCase().contains(h)) return voice;
      }
    }

    for (final voice in sorted) {
      if (_matchesGender(voice.name, preset.gender)) return voice;
    }

    return sorted.first;
  }

  bool _matchesGender(String name, ConciergeVoiceGender gender) {
    final n = name.toLowerCase();
    const femaleHints = [
      'female',
      'woman',
      'samantha',
      'nicky',
      'martha',
      'kate',
      'milena',
      'monica',
      'amelie',
      'anna',
      'zoe',
      'karen',
      'moira',
      'tessa',
    ];
    const maleHints = [
      'male',
      'man',
      'aaron',
      'daniel',
      'yuri',
      'jorge',
      'thomas',
      'evan',
      'nathan',
      'gordon',
    ];
    final hints =
        gender == ConciergeVoiceGender.female ? femaleHints : maleHints;
    return hints.any(n.contains);
  }

  Future<List<_DeviceVoice>> _loadDeviceVoices() async {
    if (kIsWeb) return const [];
    try {
      final raw = await _tts.getVoices;
      if (raw is! List) return const [];
      final out = <_DeviceVoice>[];
      for (final item in raw) {
        if (item is! Map) continue;
        final name = item['name']?.toString() ?? '';
        final locale = (item['locale'] ?? item['language'])?.toString() ?? '';
        final identifier = item['identifier']?.toString();
        if (name.isEmpty || locale.isEmpty) continue;
        out.add(
          _DeviceVoice(
            name: name,
            locale: locale,
            identifier: identifier,
          ),
        );
      }
      return out;
    } catch (_) {
      return const [];
    }
  }

  Future<String?> _resolveSttLocale(String code) async {
    final locales = await _stt.locales();
    final preferred = _sttLocale(code);
    if (preferred == null) return null;
    if (locales.isEmpty) return preferred;

    for (final locale in locales) {
      if (locale.localeId == preferred) return preferred;
    }

    final lang = code.toLowerCase();
    for (final locale in locales) {
      if (locale.localeId.toLowerCase().startsWith(lang)) {
        return locale.localeId;
      }
    }
    return preferred;
  }

  String? _sttLocale(String code) => switch (code) {
        'en' => 'en_US',
        'es' => 'es_ES',
        'fr' => 'fr_FR',
        'de' => 'de_DE',
        'it' => 'it_IT',
        'pt' => 'pt_BR',
        'ru' => 'ru_RU',
        'ja' => 'ja_JP',
        'ko' => 'ko_KR',
        'zh' => 'zh_CN',
        'hi' => 'hi_IN',
        'tr' => 'tr_TR',
        _ => 'en_US',
      };
}
