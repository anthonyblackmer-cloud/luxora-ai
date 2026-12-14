import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';

/// Disk + memory cache for short OpenAI TTS acknowledgment clips.
///
/// Avoids repeated TTS API calls for fixed phrases. Uses existing house TTS only.
class ConciergeAckAudioCache {
  ConciergeAckAudioCache._();

  static final ConciergeAckAudioCache instance = ConciergeAckAudioCache._();

  final Map<String, Uint8List> _memory = {};
  Directory? _dir;
  bool _dirReady = false;

  static String cacheKey({
    required String text,
    required String voice,
    required double speed,
    required String languageCode,
  }) {
    final payload =
        '${languageCode.toLowerCase()}|$voice|${speed.toStringAsFixed(2)}|${text.trim()}';
    // FNV-1a 64-bit style digest — no extra package; stable across runs.
    var hash = 0xcbf29ce484222325;
    for (final b in utf8.encode(payload)) {
      hash ^= b;
      hash = (hash * 0x100000001b3) & 0xFFFFFFFFFFFFFFFF;
    }
    return hash.toRadixString(16);
  }

  Future<void> _ensureDir() async {
    if (_dirReady || kIsWeb) return;
    try {
      final base = await getTemporaryDirectory();
      _dir = Directory('${base.path}/luxora_tts_ack_cache');
      if (!await _dir!.exists()) {
        await _dir!.create(recursive: true);
      }
      _dirReady = true;
    } catch (_) {
      _dirReady = false;
    }
  }

  Future<Uint8List?> get(String key) async {
    final mem = _memory[key];
    if (mem != null && mem.isNotEmpty) return mem;
    if (kIsWeb) return null;
    await _ensureDir();
    final dir = _dir;
    if (dir == null) return null;
    try {
      final file = File('${dir.path}/$key.mp3');
      if (!await file.exists()) return null;
      final bytes = await file.readAsBytes();
      if (bytes.isEmpty) return null;
      _memory[key] = bytes;
      return bytes;
    } catch (_) {
      return null;
    }
  }

  Future<void> put(String key, Uint8List bytes) async {
    if (bytes.isEmpty) return;
    _memory[key] = bytes;
    if (kIsWeb) return;
    await _ensureDir();
    final dir = _dir;
    if (dir == null) return;
    try {
      final file = File('${dir.path}/$key.mp3');
      await file.writeAsBytes(bytes, flush: false);
    } catch (_) {
      /* best-effort disk cache */
    }
  }
}
