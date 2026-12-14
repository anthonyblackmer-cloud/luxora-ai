import 'dart:io';
import 'dart:typed_data';

import 'package:path_provider/path_provider.dart';

Future<Directory?> resolveAckCacheDirectory() async {
  try {
    final base = await getTemporaryDirectory();
    final dir = Directory('${base.path}/luxora_tts_ack_cache');
    if (!await dir.exists()) {
      await dir.create(recursive: true);
    }
    return dir;
  } catch (_) {
    return null;
  }
}

Future<Uint8List?> readAckCacheFile(Directory dir, String key) async {
  try {
    final file = File('${dir.path}/$key.mp3');
    if (!await file.exists()) return null;
    final bytes = await file.readAsBytes();
    return bytes.isEmpty ? null : bytes;
  } catch (_) {
    return null;
  }
}

Future<void> writeAckCacheFile(
  Directory dir,
  String key,
  Uint8List bytes,
) async {
  try {
    final file = File('${dir.path}/$key.mp3');
    await file.writeAsBytes(bytes, flush: false);
  } catch (_) {
    /* best-effort disk cache */
  }
}
