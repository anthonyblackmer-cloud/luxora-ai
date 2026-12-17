import 'dart:convert';

import 'package:luxora_ai/models/concierge/concierge_trip_context.dart';
import 'package:shared_preferences/shared_preferences.dart';

int _archiveSeq = 0;

const _archiveKey = 'luxora_concierge_archived_threads_v1';
const _currentKey = 'luxora_concierge_current_thread_v1';
const _muteKey = 'luxora_concierge_voice_muted_v1';
const _maxArchived = 20;
const conciergeApiHistoryLimit = 16;
const conciergeVisibleMessageLimit = 40;

/// An archived Concierge thread (UI + model history snapshot).
class ConciergeArchivedThread {
  const ConciergeArchivedThread({
    required this.id,
    required this.archivedAt,
    required this.summary,
    required this.messages,
    required this.apiHistory,
  });

  final String id;
  final DateTime archivedAt;
  final String summary;
  final List<ConciergeArchivedMessage> messages;
  final List<ConciergeChatMessage> apiHistory;

  Map<String, dynamic> toJson() => {
        'id': id,
        'archivedAt': archivedAt.toIso8601String(),
        'summary': summary,
        'messages': [for (final m in messages) m.toJson()],
        'apiHistory': [
          for (final m in apiHistory) {'role': m.role, 'content': m.content},
        ],
      };

  static ConciergeArchivedThread fromJson(Map<String, dynamic> json) {
    final archivedAt = DateTime.tryParse(json['archivedAt'] as String? ?? '') ??
        DateTime.fromMillisecondsSinceEpoch(0);
    final id = (json['id'] as String?)?.trim();
    return ConciergeArchivedThread(
      id: (id == null || id.isEmpty)
          ? archivedAt.toIso8601String()
          : id,
      archivedAt: archivedAt,
      summary: json['summary'] as String? ?? '',
      messages: [
        for (final raw in (json['messages'] as List<dynamic>? ?? const []))
          if (raw is Map<String, dynamic>)
            ConciergeArchivedMessage.fromJson(raw),
      ],
      apiHistory: [
        for (final raw in (json['apiHistory'] as List<dynamic>? ?? const []))
          if (raw is Map<String, dynamic>)
            ConciergeChatMessage(
              role: raw['role'] as String? ?? 'user',
              content: raw['content'] as String? ?? '',
            ),
      ],
    );
  }
}

class ConciergeArchivedMessage {
  const ConciergeArchivedMessage({required this.user, required this.text});

  final bool user;
  final String text;

  Map<String, dynamic> toJson() => {'user': user, 'text': text};

  static ConciergeArchivedMessage fromJson(Map<String, dynamic> json) =>
      ConciergeArchivedMessage(
        user: json['user'] as bool? ?? false,
        text: json['text'] as String? ?? '',
      );
}

/// Keeps recent turns and a short digest so requests cannot grow without bound.
List<ConciergeChatMessage> boundConciergeApiHistory(
  List<ConciergeChatMessage> history, {
  int limit = conciergeApiHistoryLimit,
}) {
  if (history.length <= limit) {
    return List<ConciergeChatMessage>.from(history);
  }
  final dropped = history.sublist(0, history.length - limit);
  final kept = history.sublist(history.length - limit);
  final digest = StringBuffer('Earlier in this conversation: ');
  var used = 0;
  for (final message in dropped) {
    final snippet = message.content.replaceAll(RegExp(r'\s+'), ' ').trim();
    if (snippet.isEmpty) continue;
    final clipped =
        snippet.length > 140 ? '${snippet.substring(0, 140)}…' : snippet;
    final piece = '${message.role}: $clipped ';
    if (used + piece.length > 700) break;
    digest.write(piece);
    used += piece.length;
  }
  return [
    ConciergeChatMessage(role: 'system', content: digest.toString().trim()),
    ...kept,
  ];
}

/// Persists past Concierge threads locally before starting a fresh one.
class ConciergeConversationArchive {
  ConciergeConversationArchive._();

  static final ConciergeConversationArchive instance =
      ConciergeConversationArchive._();

  Future<void> archiveThread({
    required List<({bool user, String text})> messages,
    required List<ConciergeChatMessage> apiHistory,
    String summary = '',
  }) async {
    if (messages.isEmpty && apiHistory.isEmpty) return;

    final prefs = await SharedPreferences.getInstance();
    final existing = _readAll(prefs);
    final now = DateTime.now();
    existing.insert(
      0,
      ConciergeArchivedThread(
        id: '${now.toUtc().microsecondsSinceEpoch}-${_archiveSeq++}',
        archivedAt: now,
        summary: summary.trim(),
        messages: [
          for (final m in messages)
            ConciergeArchivedMessage(user: m.user, text: m.text),
        ],
        apiHistory: boundConciergeApiHistory(apiHistory),
      ),
    );
    while (existing.length > _maxArchived) {
      existing.removeLast();
    }
    await prefs.setString(
      _archiveKey,
      jsonEncode([for (final t in existing) t.toJson()]),
    );
  }

  Future<List<ConciergeArchivedThread>> loadArchived() async {
    final prefs = await SharedPreferences.getInstance();
    return _readAll(prefs);
  }

  Future<void> deleteArchived(String id) async {
    final prefs = await SharedPreferences.getInstance();
    final existing = _readAll(prefs)..removeWhere((thread) => thread.id == id);
    await prefs.setString(
      _archiveKey,
      jsonEncode([for (final t in existing) t.toJson()]),
    );
  }

  Future<void> saveCurrent({
    required List<({bool user, String text})> messages,
    required List<ConciergeChatMessage> apiHistory,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    if (messages.isEmpty && apiHistory.isEmpty) {
      await prefs.remove(_currentKey);
      return;
    }
    final visible = messages.length <= conciergeVisibleMessageLimit
        ? messages
        : messages.sublist(messages.length - conciergeVisibleMessageLimit);
    await prefs.setString(
      _currentKey,
      jsonEncode({
        'messages': [
          for (final m in visible) {'user': m.user, 'text': m.text},
        ],
        'apiHistory': [
          for (final m in boundConciergeApiHistory(apiHistory))
            {'role': m.role, 'content': m.content},
        ],
      }),
    );
  }

  Future<ConciergeArchivedThread?> loadCurrent() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_currentKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      final decoded = jsonDecode(raw);
      if (decoded is! Map<String, dynamic>) return null;
      return ConciergeArchivedThread.fromJson({
        'id': 'current',
        'archivedAt': DateTime.now().toIso8601String(),
        'summary': '',
        ...decoded,
      });
    } catch (_) {
      return null;
    }
  }

  Future<bool> voiceMuted() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool(_muteKey) ?? false;
  }

  Future<void> setVoiceMuted(bool muted) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_muteKey, muted);
  }

  List<ConciergeArchivedThread> _readAll(SharedPreferences prefs) {
    try {
      final raw = prefs.getString(_archiveKey);
      if (raw == null) return [];
      final decoded = jsonDecode(raw) as List<dynamic>;
      return [
        for (final item in decoded)
          if (item is Map<String, dynamic>)
            ConciergeArchivedThread.fromJson(item),
      ];
    } catch (_) {
      return [];
    }
  }
}
