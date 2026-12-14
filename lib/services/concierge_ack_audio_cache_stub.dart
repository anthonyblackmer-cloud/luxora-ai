import 'dart:typed_data';

/// Web stub — no dart:io disk cache.
class Directory {
  Directory(this.path);
  final String path;
}

Future<Directory?> resolveAckCacheDirectory() async => null;

Future<Uint8List?> readAckCacheFile(Directory dir, String key) async => null;

Future<void> writeAckCacheFile(
  Directory dir,
  String key,
  Uint8List bytes,
) async {}
