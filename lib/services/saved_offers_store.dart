import 'dart:convert';

import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/models/ticket_deal_catalog.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Local save for verified savings offers (not private conversation text).
abstract final class SavedOffersStore {
  static const _key = 'luxora_saved_offers_v1';

  static Future<List<TicketDeal>> list() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    if (raw == null || raw.isEmpty) return const [];
    try {
      final list = jsonDecode(raw) as List<dynamic>;
      return [
        for (final item in list)
          if (item is Map<String, dynamic>) TicketDealJson.fromMap(item),
      ];
    } catch (_) {
      return const [];
    }
  }

  static Future<bool> isSaved(String id) async {
    final all = await list();
    return all.any((d) => d.id == id);
  }

  static Future<void> save(TicketDeal deal) async {
    final prefs = await SharedPreferences.getInstance();
    final current = await list();
    final next = [
      deal,
      ...current.where((d) => d.id != deal.id),
    ].take(40).toList();
    await prefs.setString(
      _key,
      jsonEncode(next.map(TicketDealJson.toMap).toList()),
    );
  }

  static Future<void> remove(String id) async {
    final prefs = await SharedPreferences.getInstance();
    final next = (await list()).where((d) => d.id != id).toList();
    await prefs.setString(
      _key,
      jsonEncode(next.map(TicketDealJson.toMap).toList()),
    );
  }
}
