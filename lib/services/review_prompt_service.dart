import 'package:flutter/foundation.dart';
import 'package:in_app_review/in_app_review.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

/// Engagement-based native review prompts for Luxora Concierge.
///
/// Engagement only — never sentiment. Cooldown + caps. No incentives / gating.
abstract final class ReviewPromptService {
  static const _kItineraries = 'lux_review_itineraries';
  static const _kConciergeTurns = 'lux_review_concierge_turns';
  static const _kSavedPlaces = 'lux_review_saved_places';
  static const _kSessionOpens = 'lux_review_session_opens';
  static const _kLastPromptMs = 'lux_review_last_ms';
  static const _kPromptCount = 'lux_review_prompt_count';

  static const appleWriteReviewUrl =
      'https://apps.apple.com/app/id6762983341?action=write-review';
  static const appleListingUrl =
      'https://apps.apple.com/us/app/luxora-ai/id6762983341';

  static const int _minItineraries = 1;
  static const int _minConcierge = 3;
  static const int _minSaved = 3;
  static const int _minSessions = 4;
  static const int _cooldownDays = 90;
  static const int _maxLifetimePrompts = 3;

  static bool _promptInFlight = false;

  static Future<SharedPreferences> get _prefs => SharedPreferences.getInstance();

  static Future<void> recordAppOpen() async {
    final p = await _prefs;
    await p.setInt(_kSessionOpens, (p.getInt(_kSessionOpens) ?? 0) + 1);
  }

  static Future<void> recordItineraryCreated() async {
    final p = await _prefs;
    await p.setInt(_kItineraries, (p.getInt(_kItineraries) ?? 0) + 1);
    await maybeRequestReview(reason: 'itinerary');
  }

  static Future<void> recordConciergeInteraction() async {
    final p = await _prefs;
    await p.setInt(_kConciergeTurns, (p.getInt(_kConciergeTurns) ?? 0) + 1);
    await maybeRequestReview(reason: 'concierge');
  }

  static Future<void> recordPlaceSaved() async {
    final p = await _prefs;
    await p.setInt(_kSavedPlaces, (p.getInt(_kSavedPlaces) ?? 0) + 1);
    await maybeRequestReview(reason: 'saved_place');
  }

  /// Settings → Rate & Review: open write-review URL; try native first.
  static Future<void> openRateAndReviewFromSettings() async {
    final native = await _requestNativeOrFalse();
    if (native) return;
    final uri = Uri.parse(appleWriteReviewUrl);
    try {
      if (await canLaunchUrl(uri)) {
        await launchUrl(uri, mode: LaunchMode.externalApplication);
      }
    } catch (_) {}
  }

  static Future<void> maybeRequestReview({required String reason}) async {
    if (kIsWeb) return;
    if (_promptInFlight) return;
    final p = await _prefs;
    if ((p.getInt(_kPromptCount) ?? 0) >= _maxLifetimePrompts) return;
    final lastMs = p.getInt(_kLastPromptMs);
    if (lastMs != null) {
      final elapsed = DateTime.now().millisecondsSinceEpoch - lastMs;
      if (elapsed < _cooldownDays * 24 * 60 * 60 * 1000) return;
    }

    final itineraries = p.getInt(_kItineraries) ?? 0;
    final concierge = p.getInt(_kConciergeTurns) ?? 0;
    final saved = p.getInt(_kSavedPlaces) ?? 0;
    final sessions = p.getInt(_kSessionOpens) ?? 0;
    final eligible = itineraries >= _minItineraries ||
        concierge >= _minConcierge ||
        saved >= _minSaved ||
        sessions >= _minSessions;
    if (!eligible) return;

    _promptInFlight = true;
    try {
      await Future<void>.delayed(const Duration(milliseconds: 900));
      final shown = await _requestNativeOrFalse();
      if (!shown) return;
      await p.setInt(_kLastPromptMs, DateTime.now().millisecondsSinceEpoch);
      await p.setInt(_kPromptCount, (p.getInt(_kPromptCount) ?? 0) + 1);
      debugPrint('[LuxoraReviewPrompt] shown reason=$reason');
    } finally {
      _promptInFlight = false;
    }
  }

  static Future<bool> _requestNativeOrFalse() async {
    if (kIsWeb) return false;
    try {
      final review = InAppReview.instance;
      if (!await review.isAvailable()) return false;
      await review.requestReview();
      return true;
    } catch (_) {
      return false;
    }
  }
}
