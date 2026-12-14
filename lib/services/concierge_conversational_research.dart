import 'package:luxora_ai/models/trip_profile.dart';

/// Stages of an active Concierge research turn — progress speech may only
/// reflect real transitions (never fabricated discoveries).
enum ConciergeResearchStage {
  idle,
  acknowledging,
  researching,
  clarifying,
  synthesizing,
  complete,
  cancelled,
}

/// Active concurrent research + conversation session.
///
/// Mid-turn preference answers update [preferenceNotes] without restarting
/// the primary chat Future. Soft redirects cancel; clarifications merge.
class ConciergeConversationalResearchSession {
  ConciergeConversationalResearchSession({
    required this.requestId,
    required this.originalUserMessage,
    required this.startedAtUtc,
    this.complexPlanning = false,
  });

  final int requestId;
  final String originalUserMessage;
  final DateTime startedAtUtc;
  final bool complexPlanning;

  ConciergeResearchStage stage = ConciergeResearchStage.acknowledging;
  final List<String> preferenceNotes = [];
  final List<String> askedFollowUpIds = [];
  String? pendingFollowUpId;
  bool followUpSpoken = false;
  bool preliminaryFindingSpoken = false;

  bool get isActive =>
      stage != ConciergeResearchStage.complete &&
      stage != ConciergeResearchStage.cancelled;

  void advance(ConciergeResearchStage next) {
    if (!isActive) return;
    stage = next;
  }

  void addPreferenceNote(String note) {
    final t = note.trim();
    if (t.isEmpty) return;
    if (preferenceNotes.any((n) => n.toLowerCase() == t.toLowerCase())) return;
    preferenceNotes.add(t);
  }

  /// Enriched planning message for itinerary sync after chat returns.
  String enrichedPlanningMessage() {
    if (preferenceNotes.isEmpty) return originalUserMessage;
    return '$originalUserMessage\n\n'
        'Additional preferences shared while planning: '
        '${preferenceNotes.join('; ')}.';
  }
}

/// Determines whether concurrent clarification is appropriate and which
/// follow-up (if any) to ask — without interrogating or re-asking known facts.
abstract final class ConciergeConversationalResearch {
  static bool isComplexPlanningRequest(String message) {
    final t = message.trim().toLowerCase();
    if (t.length < 24 && !t.contains(' ')) return false;
    const markers = [
      'plan',
      'itinerary',
      'day',
      'weekend',
      'trip',
      'recommend',
      'suggest',
      'options',
      'for us',
      'for my',
      'family',
      'kids',
      'romantic',
      'budget',
      'where should',
      'what should',
      'help me',
      'build',
      'schedule',
    ];
    var hits = 0;
    for (final m in markers) {
      if (t.contains(m)) hits++;
    }
    return hits >= 1 && (t.split(RegExp(r'\s+')).length >= 6 || hits >= 2);
  }

  /// Short answers during research that refine preferences (do not cancel).
  static bool looksLikeClarifyingAnswer(
    String message, {
    required bool researchActive,
    String? pendingFollowUpId,
  }) {
    if (!researchActive) return false;
    final t = message.trim();
    if (t.isEmpty) return false;
    final lower = t.toLowerCase();

    // Explicit cancel / hard redirect → not a soft clarification.
    if (_isHardRedirect(lower)) return false;

    final words = lower.split(RegExp(r'\s+')).where((w) => w.isNotEmpty).length;
    if (pendingFollowUpId != null && words <= 24) return true;
    if (words <= 14 && _looksLikePreferenceFragment(lower)) return true;
    return false;
  }

  static bool _isHardRedirect(String lower) {
    const hard = [
      'stop',
      'cancel',
      'never mind',
      'nevermind',
      'forget it',
      'different question',
      'new question',
      'start over',
      'scratch that',
    ];
    return hard.any(lower.contains);
  }

  static bool isHardCancelOrRedirect(String message) {
    return _isHardRedirect(message.trim().toLowerCase());
  }

  static bool _looksLikePreferenceFragment(String lower) {
    const frags = [
      'relax',
      'adventur',
      'quiet',
      'lively',
      'budget',
      'spend',
      'cheap',
      'expensive',
      'kids',
      'family',
      'couple',
      'romantic',
      'walk',
      'drive',
      'food',
      'dinner',
      'lunch',
      'outdoor',
      'indoor',
      'museum',
      'beach',
      'park',
      'local',
      'nightlife',
      'pool',
      'yes',
      'no',
      'either',
      'both',
      'more ',
      'less ',
      'prefer',
    ];
    return frags.any(lower.contains);
  }

  /// Pick at most one follow-up id based on gaps in profile / message.
  static String? suggestFollowUpId({
    required String userMessage,
    required TripProfile? profile,
    required List<String> stylePrefs,
    required List<String> alreadyAskedIds,
  }) {
    final lower = userMessage.toLowerCase();
    final feel = (profile?.tripFeel ?? '').toLowerCase();
    final known = '$lower $feel ${stylePrefs.join(' ')}'.toLowerCase();

    bool asked(String id) => alreadyAskedIds.contains(id);
    bool covered(List<String> needles) => needles.any(known.contains);

    if (!asked('pace') &&
        !covered(['relax', 'adventur', 'chill', 'packed', 'slow', 'busy'])) {
      return 'pace';
    }
    if (!asked('companions') &&
        (profile?.kids ?? 0) == 0 &&
        !covered(['kids', 'family', 'couple', 'solo', 'friends', 'husband', 'wife'])) {
      // Only ask companions when the request sounds group-ambiguous.
      if (lower.contains('we ') ||
          lower.contains('us ') ||
          lower.contains('our ')) {
        return 'companions';
      }
    }
    if (!asked('dining') &&
        !covered(['dinner', 'lunch', 'food', 'restaurant', 'cuisine', 'eat'])) {
      if (lower.contains('day') || lower.contains('plan') || lower.contains('itinerary')) {
        return 'dining';
      }
    }
    if (!asked('budget') &&
        !covered(['budget', 'cheap', 'expensive', 'splurge', 'affordable', '\$'])) {
      if (lower.contains('recommend') || lower.contains('options')) {
        return 'budget';
      }
    }
    return null;
  }

  static String preferenceNoteFromAnswer(String answer, {String? followUpId}) {
    final t = answer.trim();
    if (followUpId == null || followUpId.isEmpty) return t;
    return '[$followUpId] $t';
  }
}
