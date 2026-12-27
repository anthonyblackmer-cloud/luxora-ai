import 'package:flutter/foundation.dart';
import 'package:luxora_ai/models/concierge/concierge_voice_preset.dart';
import 'package:luxora_ai/models/concierge/openai_concierge_voice.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _presetKey = 'luxora_concierge_voice_preset_v1';
const _rateKey = 'luxora_concierge_voice_rate_v1';
const _deviceVoiceKey = 'luxora_concierge_device_voice_v1';
const _engineKey = 'luxora_concierge_voice_engine_v2';
const _openaiVoiceKey = 'luxora_concierge_openai_voice_v1';

enum ConciergeVoiceEngine {
  /// OpenAI neural TTS via Luxora house API (preferred when configured).
  openai,
  /// On-device flutter_tts voices.
  device,
}

/// Persisted Luxora voice persona + speaking pace.
class ConciergeVoiceSettingsStore extends ChangeNotifier {
  ConciergeVoiceSettingsStore._();

  static final ConciergeVoiceSettingsStore instance =
      ConciergeVoiceSettingsStore._();

  String _presetId = ConciergeVoicePresets.defaultId;
  String? _deviceVoiceKeyValue;
  double _speechRate = 0.43;
  ConciergeVoiceEngine _engine = ConciergeVoiceEngine.openai;
  OpenAiConciergeVoiceId _openaiVoiceId = OpenAiConciergeVoice.defaultId;
  bool _loaded = false;

  String get presetId => _presetId;
  String? get deviceVoiceKey => _deviceVoiceKeyValue;
  double get speechRate => _speechRate;
  ConciergeVoiceEngine get engine => _engine;
  OpenAiConciergeVoiceId get openaiVoiceId => _openaiVoiceId;
  OpenAiConciergeVoice get openaiVoice =>
      OpenAiConciergeVoice.byId(_openaiVoiceId);

  /// OpenAI wire name for house TTS (independent of locale persona presets).
  String get openaiVoiceApiName => openaiVoice.apiName;

  ConciergeVoicePreset get preset => ConciergeVoicePresets.byId(_presetId);
  bool get usesCustomDeviceVoice =>
      _deviceVoiceKeyValue != null && _deviceVoiceKeyValue!.isNotEmpty;

  /// Neural OpenAI when house API is baked in and the phone voice is off.
  bool get prefersOpenAiTts =>
      _engine == ConciergeVoiceEngine.openai && HouseApiConfig.isConfigured;

  /// Phone TTS only after the customer turns it on, or when OpenAI cannot run.
  bool get usesDeviceTts => !prefersOpenAiTts;

  Future<void> load() async {
    if (_loaded) return;
    final prefs = await SharedPreferences.getInstance();
    _presetId = prefs.getString(_presetKey) ?? ConciergeVoicePresets.defaultId;
    _deviceVoiceKeyValue = prefs.getString(_deviceVoiceKey);
    _speechRate = prefs.getDouble(_rateKey) ?? 0.43;
    _openaiVoiceId =
        OpenAiConciergeVoice.tryParseId(prefs.getString(_openaiVoiceKey)) ??
            OpenAiConciergeVoice.defaultId;
    final engineRaw = prefs.getString(_engineKey);
    if (engineRaw == 'device') {
      _engine = ConciergeVoiceEngine.device;
    } else {
      // OpenAI is the Concierge voice until the customer turns the phone voice on.
      _engine = ConciergeVoiceEngine.openai;
      _deviceVoiceKeyValue = null;
    }
    if (!ConciergeVoicePresets.all.any((p) => p.id == _presetId)) {
      _presetId = ConciergeVoicePresets.defaultId;
    }
    _loaded = true;
  }

  Future<void> setEngine(ConciergeVoiceEngine engine) async {
    await load();
    if (_engine == engine &&
        (engine != ConciergeVoiceEngine.openai || !usesCustomDeviceVoice)) {
      return;
    }
    _engine = engine;
    if (engine == ConciergeVoiceEngine.openai) {
      _deviceVoiceKeyValue = null;
    }
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _engineKey,
      engine == ConciergeVoiceEngine.openai ? 'openai' : 'device',
    );
    if (engine == ConciergeVoiceEngine.openai) {
      await prefs.remove(_deviceVoiceKey);
    }
  }

  Future<void> setPreset(String id) async {
    await load();
    final changedPreset = _presetId != id;
    final hadDevice = usesCustomDeviceVoice;
    if (!changedPreset && !hadDevice) return;
    _presetId = id;
    _deviceVoiceKeyValue = null;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_presetKey, id);
    await prefs.remove(_deviceVoiceKey);
  }

  /// Persists OpenAI neural voice only — never clears chat or itinerary state.
  Future<void> setOpenAiVoice(OpenAiConciergeVoiceId id) async {
    await load();
    if (_openaiVoiceId == id) return;
    _openaiVoiceId = id;
    _engine = ConciergeVoiceEngine.openai;
    _deviceVoiceKeyValue = null;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_openaiVoiceKey, id.name);
    await prefs.setString(_engineKey, 'openai');
    await prefs.remove(_deviceVoiceKey);
  }

  Future<void> setDeviceVoice(String? storageKey) async {
    await load();
    final trimmed = storageKey?.trim();
    if (trimmed == _deviceVoiceKeyValue) return;
    _deviceVoiceKeyValue =
        (trimmed == null || trimmed.isEmpty) ? null : trimmed;
    if (_deviceVoiceKeyValue != null) {
      _engine = ConciergeVoiceEngine.device;
    }
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    if (_deviceVoiceKeyValue == null) {
      await prefs.remove(_deviceVoiceKey);
    } else {
      await prefs.setString(_deviceVoiceKey, _deviceVoiceKeyValue!);
      await prefs.setString(_engineKey, 'device');
    }
  }

  Future<void> setSpeechRate(double rate) async {
    await load();
    final clamped = rate.clamp(0.32, 0.62);
    if ((_speechRate - clamped).abs() < 0.001) return;
    _speechRate = clamped;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setDouble(_rateKey, clamped);
  }
}
