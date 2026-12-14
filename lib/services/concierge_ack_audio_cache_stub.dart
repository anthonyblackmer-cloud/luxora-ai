import 'dart:typed_data';

/// Web stub — no dart:io disk cache.
Future<Object?> resolveAckCacheDirectory() async => null;

Future<Uint8List?> readAckCacheFile(Object dir, String key) async => null;

Future<void> writeAckCacheFile(
  Object dir,
  String key,
  Uint8List bytes,
) async {}
