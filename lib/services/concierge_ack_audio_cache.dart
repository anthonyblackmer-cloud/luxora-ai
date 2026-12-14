import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/foundation.dart';

import 'concierge_ack_audio_cache_io.dart'
    if (dart.library.html) 'concierge_ack_audio_cache_stub.dart' as ack_fs;

/// Disk + memory cache for short OpenAI TTS acknowledgment clips.
///
/// Avoids repeated TTS API calls for fixed phrases. Uses existing house TTS only.
class ConciergeAckAudioCache {
  ConciergeAckAudioCache._();

  static final ConciergeAckAudioCache instance = ConciergeAckAudioCache._();

  final Map<String, Uint8List> _memory = {};
  /// Platform directory handle (`dart:io` Directory on mobile; stub on web).
  Object? _dir;
  bool _dirReady = false;

  static String cacheKey({
    required String text,
    required String voice,
    required double speed,
    required String languageCode,
  }) {
    final payload =
        '${languageCode.toLowerCase()}|$voice|${speed.toStringAsFixed(2)}|${text.trim()}';
    // FNV-1a 32-bit digest — JS-safe integers for Flutter web.
    var hash = 0x811c9dc5;
    for (final b in utf8.encode(payload)) {
      hash ^= b;
      hash = (hash * 0x01000193) & 0xFFFFFFFF;
    }
    return hash.toRadixString(16);
  }

  Future<void> _ensureDir() async {
    if (_dirReady || kIsWeb) return;
    _dir = await ack_fs.resolveAckCacheDirectory();
    _dirReady = _dir != null;
  }

  Future<Uint8List?> get(String key) async {
    final mem = _memory[key];
    if (mem != null && mem.isNotEmpty) return mem;
    if (kIsWeb) return null;
    await _ensureDir();
    final dir = _dir;
    if (dir == null) return null;
    final bytes = await ack_fs.readAckCacheFile(dir, key);
    if (bytes == null || bytes.isEmpty) return null;
    _memory[key] = bytes;
    return bytes;
  }

  Future<void> put(String key, Uint8List bytes) async {
    if (bytes.isEmpty) return;
    _memory[key] = bytes;
    if (kIsWeb) return;
    await _ensureDir();
    final dir = _dir;
    if (dir == null) return;
    await ack_fs.writeAckCacheFile(dir, key, bytes);
  }
}
