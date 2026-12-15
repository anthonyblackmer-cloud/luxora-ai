import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/models/ticket_deal_catalog.dart';
import 'package:luxora_ai/services/customer_facing_offer.dart';
import 'package:luxora_ai/services/saved_offers_store.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Personal Savings collection — saved, downloaded, redeemed, confirmed.
/// Potential savings stay separate from customer-confirmed amounts.
class MySavingsEntry {
  const MySavingsEntry({
    required this.deal,
    required this.savedAt,
    this.downloadedAt,
    this.redeemedAt,
    this.confirmedSavingsUsd,
    this.couponLocalPath,
    this.informationalSummaryOnly = false,
  });

  final TicketDeal deal;
  final DateTime savedAt;
  final DateTime? downloadedAt;
  final DateTime? redeemedAt;
  final int? confirmedSavingsUsd;
  final String? couponLocalPath;
  final bool informationalSummaryOnly;

  bool get isRedeemed => redeemedAt != null;
  bool get isExpiringSoon => deal.isExpiringSoon;

  Map<String, dynamic> toJson() => {
        'deal': TicketDealJson.toMap(deal),
        'savedAt': savedAt.toUtc().toIso8601String(),
        if (downloadedAt != null)
          'downloadedAt': downloadedAt!.toUtc().toIso8601String(),
        if (redeemedAt != null)
          'redeemedAt': redeemedAt!.toUtc().toIso8601String(),
        if (confirmedSavingsUsd != null)
          'confirmedSavingsUsd': confirmedSavingsUsd,
        if (couponLocalPath != null) 'couponLocalPath': couponLocalPath,
        'informationalSummaryOnly': informationalSummaryOnly,
      };

  static MySavingsEntry? fromJson(Map<String, dynamic> map) {
    try {
      final dealMap = map['deal'];
      if (dealMap is! Map) return null;
      return MySavingsEntry(
        deal: TicketDealJson.fromMap(Map<String, dynamic>.from(dealMap)),
        savedAt: DateTime.tryParse(map['savedAt'] as String? ?? '')?.toLocal() ??
            DateTime.now(),
        downloadedAt:
            DateTime.tryParse(map['downloadedAt'] as String? ?? '')?.toLocal(),
        redeemedAt:
            DateTime.tryParse(map['redeemedAt'] as String? ?? '')?.toLocal(),
        confirmedSavingsUsd: map['confirmedSavingsUsd'] as int?,
        couponLocalPath: map['couponLocalPath'] as String?,
        informationalSummaryOnly:
            map['informationalSummaryOnly'] as bool? ?? false,
      );
    } catch (_) {
      return null;
    }
  }
}

/// ChangeNotifier for My Savings + compatibility with [SavedOffersStore].
class MySavingsStore extends ChangeNotifier {
  MySavingsStore._();
  static final MySavingsStore instance = MySavingsStore._();

  static const _key = 'luxora_my_savings_v2';

  List<MySavingsEntry> _entries = [];
  bool _loaded = false;

  List<MySavingsEntry> get entries => List.unmodifiable(_entries);

  /// Active = not expired and still passes customer-facing integrity gate.
  /// Demoted / Internal MR / estimated snapshots are dropped from presentation.
  List<MySavingsEntry> get active => _entries
      .where((e) => !e.deal.isExpired && CustomerFacingOffer.isCustomerFacing(e.deal))
      .toList();

  List<MySavingsEntry> get expiringSoon =>
      active.where((e) => e.isExpiringSoon).toList();

  List<MySavingsEntry> get redeemed =>
      _entries.where((e) => e.isRedeemed).toList();

  int get potentialSavedCount => active.length;

  int get customerConfirmedSavingsUsd => _entries
      .where((e) => e.confirmedSavingsUsd != null)
      .fold<int>(0, (n, e) => n + (e.confirmedSavingsUsd ?? 0));

  Future<void> load() async {
    if (_loaded) return;
    _loaded = true;
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    if (raw != null && raw.isNotEmpty) {
      try {
        final list = jsonDecode(raw) as List<dynamic>;
        _entries = [
          for (final item in list)
            if (item is Map)
              MySavingsEntry.fromJson(Map<String, dynamic>.from(item)),
        ].whereType<MySavingsEntry>().toList();
      } catch (_) {
        _entries = [];
      }
    }
    // Migrate legacy SavedOffersStore once.
    if (_entries.isEmpty) {
      final legacy = await SavedOffersStore.list();
      for (final d in legacy) {
        _entries.add(MySavingsEntry(deal: d, savedAt: DateTime.now()));
      }
      if (_entries.isNotEmpty) await _persist();
    }
    notifyListeners();
  }

  Future<bool> isSaved(String id) async {
    await load();
    return _entries.any((e) => e.deal.id == id);
  }

  Future<void> save(TicketDeal deal) async {
    await load();
    if (!CustomerFacingOffer.isCustomerFacing(deal)) return;
    _entries = [
      MySavingsEntry(deal: deal, savedAt: DateTime.now()),
      ..._entries.where((e) => e.deal.id != deal.id),
    ].take(60).toList();
    await _persist();
    await SavedOffersStore.save(deal);
    notifyListeners();
  }

  Future<void> remove(String id) async {
    await load();
    _entries = _entries.where((e) => e.deal.id != id).toList();
    await _persist();
    await SavedOffersStore.remove(id);
    notifyListeners();
  }

  Future<void> markDownloaded(
    String id, {
    String? localPath,
    bool informationalSummaryOnly = false,
  }) async {
    await load();
    _entries = [
      for (final e in _entries)
        if (e.deal.id == id)
          MySavingsEntry(
            deal: e.deal,
            savedAt: e.savedAt,
            downloadedAt: DateTime.now(),
            redeemedAt: e.redeemedAt,
            confirmedSavingsUsd: e.confirmedSavingsUsd,
            couponLocalPath: localPath ?? e.couponLocalPath,
            informationalSummaryOnly: informationalSummaryOnly,
          )
        else
          e,
    ];
    await _persist();
    notifyListeners();
  }

  Future<void> markRedeemed(String id) async {
    await load();
    _entries = [
      for (final e in _entries)
        if (e.deal.id == id)
          MySavingsEntry(
            deal: e.deal,
            savedAt: e.savedAt,
            downloadedAt: e.downloadedAt,
            redeemedAt: DateTime.now(),
            confirmedSavingsUsd: e.confirmedSavingsUsd,
            couponLocalPath: e.couponLocalPath,
            informationalSummaryOnly: e.informationalSummaryOnly,
          )
        else
          e,
    ];
    await _persist();
    notifyListeners();
  }

  Future<void> confirmSavings(String id, int usd) async {
    await load();
    final amount = usd.clamp(0, 99999);
    _entries = [
      for (final e in _entries)
        if (e.deal.id == id)
          MySavingsEntry(
            deal: e.deal,
            savedAt: e.savedAt,
            downloadedAt: e.downloadedAt,
            redeemedAt: e.redeemedAt ?? DateTime.now(),
            confirmedSavingsUsd: amount,
            couponLocalPath: e.couponLocalPath,
            informationalSummaryOnly: e.informationalSummaryOnly,
          )
        else
          e,
    ];
    await _persist();
    notifyListeners();
  }

  Future<void> _persist() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _key,
      jsonEncode(_entries.map((e) => e.toJson()).toList()),
    );
  }

  Future<void> clearAll() async {
    _entries = [];
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_key);
    notifyListeners();
  }
}
