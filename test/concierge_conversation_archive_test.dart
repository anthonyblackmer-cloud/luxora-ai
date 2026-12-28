import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/models/concierge/concierge_trip_context.dart';
import 'package:luxora_ai/services/concierge_conversation_archive.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  test('archiveThread persists and reloads', () async {
    final archive = ConciergeConversationArchive.instance;
    await archive.archiveThread(
      messages: [
        (user: true, text: 'Plan a luxury day'),
        (user: false, text: 'Sounds wonderful.'),
      ],
      apiHistory: const [
        ConciergeChatMessage(role: 'user', content: 'Plan a luxury day'),
        ConciergeChatMessage(role: 'assistant', content: 'Sounds wonderful.'),
      ],
      summary: 'Stop A → Stop B',
    );

    final loaded = await archive.loadArchived();
    expect(loaded.length, 1);
    expect(loaded.first.id, isNotEmpty);
    expect(loaded.first.summary, 'Stop A → Stop B');
    expect(loaded.first.messages.length, 2);
    expect(loaded.first.apiHistory.length, 2);
  });

  test('deleteArchived removes only the selected thread', () async {
    final archive = ConciergeConversationArchive.instance;
    await archive.archiveThread(
      messages: [(user: true, text: 'First')],
      apiHistory: const [ConciergeChatMessage(role: 'user', content: 'First')],
    );
    await archive.archiveThread(
      messages: [(user: true, text: 'Second')],
      apiHistory: const [ConciergeChatMessage(role: 'user', content: 'Second')],
    );
    final loaded = await archive.loadArchived();
    expect(loaded.length, 2);
    await archive.deleteArchived(loaded.first.id);
    final remaining = await archive.loadArchived();
    expect(remaining.length, 1);
    expect(remaining.first.messages.first.text, 'First');
  });

  test('clearing the current thread leaves trips, favorites, and allowance keys', () async {
    SharedPreferences.setMockInitialValues({
      'luxora_saved_trips_v1': '[{"id":"trip-1"}]',
      'luxora_freemium_concierge_user_msgs': 2,
      'luxora_saved_place_ids': '["prato"]',
      'luxora_unlocked_city_pack_ids': '["orlando"]',
    });
    final archive = ConciergeConversationArchive.instance;
    await archive.saveCurrent(
      messages: [(user: true, text: 'What should I wear tonight?')],
      apiHistory: const [
        ConciergeChatMessage(role: 'user', content: 'What should I wear tonight?'),
      ],
    );
    await archive.saveCurrent(messages: const [], apiHistory: const []);
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('luxora_saved_trips_v1'), '[{"id":"trip-1"}]');
    expect(prefs.getInt('luxora_freemium_concierge_user_msgs'), 2);
    expect(prefs.getString('luxora_saved_place_ids'), '["prato"]');
    expect(prefs.getString('luxora_unlocked_city_pack_ids'), '["orlando"]');
    expect(await archive.loadCurrent(), isNull);
  });

  test('current thread save and clear does not touch archive', () async {
    final archive = ConciergeConversationArchive.instance;
    await archive.archiveThread(
      messages: [(user: true, text: 'Archived')],
      apiHistory: const [
        ConciergeChatMessage(role: 'user', content: 'Archived'),
      ],
    );
    await archive.saveCurrent(
      messages: [(user: true, text: 'Current')],
      apiHistory: const [
        ConciergeChatMessage(role: 'user', content: 'Current'),
      ],
    );
    final current = await archive.loadCurrent();
    expect(current?.messages.first.text, 'Current');
    await archive.saveCurrent(messages: const [], apiHistory: const []);
    expect(await archive.loadCurrent(), isNull);
    expect((await archive.loadArchived()).length, 1);
  });

  test('boundConciergeApiHistory keeps recent turns and a digest', () {
    final history = [
      for (var i = 0; i < 20; i++)
        ConciergeChatMessage(role: i.isEven ? 'user' : 'assistant', content: 'Turn $i'),
    ];
    final bounded = boundConciergeApiHistory(history);
    expect(bounded.length, conciergeApiHistoryLimit + 1);
    expect(bounded.first.role, 'system');
    expect(bounded.first.content, contains('Turn 0'));
    expect(bounded.last.content, 'Turn 19');
  });
}
