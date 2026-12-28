import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:luxora_ai/data/concierge_prompts.dart';
import 'package:luxora_ai/data/concierge_voice_acknowledgments.dart';
import 'package:luxora_ai/l10n/app_localizations.dart';
import 'package:luxora_ai/l10n/luxora_l10n_helpers.dart';
import 'package:luxora_ai/models/concierge/concierge_trip_context.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/active_trip_plan_store.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/concierge_ai_service.dart';
import 'package:luxora_ai/services/concierge_context_builder.dart';
import 'package:luxora_ai/services/concierge_conversation_archive.dart';
import 'package:luxora_ai/services/concierge_conversational_itinerary_control.dart';
import 'package:luxora_ai/services/concierge_conversational_research.dart';
import 'package:luxora_ai/services/concierge_itinerary_sync.dart';
import 'package:luxora_ai/services/concierge_local_responder.dart';
import 'package:luxora_ai/services/concierge_request_intent.dart';
import 'package:luxora_ai/services/concierge_session_memory.dart';
import 'package:luxora_ai/services/concierge_ticket_sync.dart';
import 'package:luxora_ai/services/concierge_trip_save_sync.dart';
import 'package:luxora_ai/services/concierge_voice_service.dart';
import 'package:luxora_ai/services/freemium_limits.dart';
import 'package:luxora_ai/services/freemium_service.dart';
import 'package:luxora_ai/services/review_prompt_service.dart';
import 'package:luxora_ai/services/saved_trips_store.dart';
import 'package:luxora_ai/services/trip_profile_store.dart';
import 'package:luxora_ai/services/trip_profile_storage.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/util/concierge_agenda_chat_format.dart';
import 'package:luxora_ai/util/concierge_explicit_location.dart';
import 'package:luxora_ai/util/lux_snack_bar.dart';
import 'package:luxora_ai/util/concierge_ai_user_message.dart';
import 'package:luxora_ai/util/traveler_name.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/widgets/concierge/concierge_offer_card.dart';
import 'package:luxora_ai/widgets/concierge/concierge_voice_orb.dart';
import 'package:luxora_ai/widgets/concierge/concierge_voice_settings_sheet.dart';
import 'package:luxora_ai/widgets/trip_name_fields.dart';
import 'package:luxora_ai/widgets/luxora_moment_chips.dart';
import 'package:luxora_ai/widgets/settings/luxora_premium_sheet_shell.dart';

typedef ConciergeBubble = ({
  bool user,
  String text,
  List<TicketDeal>? offers,
  bool failed,
});

class ConciergeScreen extends StatefulWidget {
  const ConciergeScreen({super.key});

  @override
  State<ConciergeScreen> createState() => _ConciergeScreenState();
}

class _ConciergeScreenState extends State<ConciergeScreen> {
  final _messages = <ConciergeBubble>[];
  final _apiHistory = <ConciergeChatMessage>[];
  final _controller = TextEditingController();
  final _scrollController = ScrollController();
  final _memory = ConciergeSessionMemory();
  String? _tripFeel;
  TripProfile? _profile;
  List<String> _stylePrefs = [];
  bool _isThinking = false;
  bool _isResearching = false;
  bool _voiceListening = false;
  bool _voiceStarting = false;
  bool _voiceReleaseQueued = false;
  bool _voiceFinishing = false;
  bool _voiceProcessing = false;
  bool _luxoraSpeaking = false;
  bool _ackPlaying = false;
  bool _tripToolsExpanded = false;
  bool _voiceMuted = false;
  String? _recallText;
  int _conciergeRemaining = FreemiumLimits.freeConciergeMessages;
  int _requestGeneration = 0;
  String _voicePartial = '';
  String? _lastItinerarySourceMessage;
  String? _researchStatusLabel;
  Timer? _progressAckTimer;
  Timer? _followUpTimer;
  Completer<void>? _ackCompleter;
  ConciergeConversationalResearchSession? _activeResearch;
  final _voice = ConciergeVoiceService.instance;

  @override
  void initState() {
    super.initState();
    unawaited(_voice.initialize());
    unawaited(_refreshConciergeRemaining());
    unawaited(_loadVoiceMute());
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _load();
      if (!mounted) return;
      final locale = Localizations.localeOf(context).languageCode;
      unawaited(_voice.warmAcknowledgmentCache(languageCode: locale));
    });
  }

  Future<void> _refreshConciergeRemaining() async {
    final remaining = await FreemiumService.conciergeMessagesRemaining();
    if (!mounted) return;
    setState(() => _conciergeRemaining = remaining);
  }

  Future<void> _loadVoiceMute() async {
    final muted = await ConciergeConversationArchive.instance.voiceMuted();
    if (!mounted) return;
    setState(() => _voiceMuted = muted);
  }

  bool get _conversationActive =>
      _messages.isNotEmpty || _isThinking || _voiceListening || _voiceProcessing;

  String _selectedDestination() {
    final fromProfile = _profile?.destination.trim() ?? '';
    if (fromProfile.isNotEmpty) return fromProfile;
    return CityPackRegistry.instance.active.cityName;
  }

  ConciergeVoiceOrbState get _voiceOrbState {
    if (_voiceListening) return ConciergeVoiceOrbState.listening;
    if (_voiceProcessing || _isThinking || _isResearching) {
      return ConciergeVoiceOrbState.thinking;
    }
    if (_luxoraSpeaking) return ConciergeVoiceOrbState.speaking;
    return ConciergeVoiceOrbState.idle;
  }

  void _persistCurrent() {
    unawaited(
      ConciergeConversationArchive.instance.saveCurrent(
        messages: [
          for (final message in _messages)
            (user: message.user, text: message.text),
        ],
        apiHistory: List<ConciergeChatMessage>.from(_apiHistory),
      ),
    );
  }

  void _boundApiHistory() {
    if (_apiHistory.length <= conciergeApiHistoryLimit) return;
    final bounded = boundConciergeApiHistory(_apiHistory);
    _apiHistory
      ..clear()
      ..addAll(bounded);
  }

  @override
  void dispose() {
    _progressAckTimer?.cancel();
    _followUpTimer?.cancel();
    _requestGeneration++;
    _activeResearch = null;
    unawaited(_cancelVoiceInput());
    unawaited(_voice.stopSpeaking());
    _controller.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  Future<void> _cancelInFlightRequest({bool stopSpeech = true}) async {
    _requestGeneration++;
    _progressAckTimer?.cancel();
    _progressAckTimer = null;
    _followUpTimer?.cancel();
    _followUpTimer = null;
    _activeResearch?.advance(ConciergeResearchStage.cancelled);
    _activeResearch = null;
    if (_ackCompleter != null && !(_ackCompleter!.isCompleted)) {
      _ackCompleter!.complete();
    }
    _ackCompleter = null;
    _ackPlaying = false;
    if (stopSpeech) {
      await _voice.stopSpeaking();
    }
    if (mounted) {
      setState(() {
        _isThinking = false;
        _isResearching = false;
        _researchStatusLabel = null;
        _luxoraSpeaking = false;
      });
    }
  }

  void _scheduleProgressAck({
    required int requestId,
    required String languageCode,
  }) {
    _progressAckTimer?.cancel();
    // First truthful progress only after research is actually in flight.
    _progressAckTimer = Timer(const Duration(seconds: 8), () {
      if (!mounted) return;
      if (requestId != _requestGeneration) return;
      final session = _activeResearch;
      if (session == null || session.requestId != requestId) return;
      if (!_isThinking || !_isResearching) return;
      if (session.stage != ConciergeResearchStage.researching &&
          session.stage != ConciergeResearchStage.clarifying) {
        return;
      }
      if (_luxoraSpeaking && !_ackPlaying) return;
      unawaited(() async {
        if (requestId != _requestGeneration) return;
        if (mounted) setState(() => _luxoraSpeaking = true);
        await _voice.speakResearchProgress(languageCode: languageCode);
        if (mounted && requestId == _requestGeneration) {
          setState(() => _luxoraSpeaking = false);
        }
      }());
    });
  }

  void _scheduleConversationalFollowUp({
    required int requestId,
    required String languageCode,
    required String userMessage,
  }) {
    _followUpTimer?.cancel();
    final session = _activeResearch;
    if (session == null || !session.complexPlanning) return;

    _followUpTimer = Timer(const Duration(milliseconds: 2800), () {
      if (!mounted) return;
      if (requestId != _requestGeneration) return;
      final active = _activeResearch;
      if (active == null || active.requestId != requestId) return;
      if (!_isResearching || !_isThinking) return;
      if (active.followUpSpoken) return;

      final followUpId = ConciergeConversationalResearch.suggestFollowUpId(
        userMessage: userMessage,
        profile: _profile,
        stylePrefs: _stylePrefs,
        alreadyAskedIds: active.askedFollowUpIds,
      );
      if (followUpId == null) return;

      active.pendingFollowUpId = followUpId;
      active.askedFollowUpIds.add(followUpId);
      active.followUpSpoken = true;
      active.advance(ConciergeResearchStage.clarifying);

      final phrase = ConciergeVoiceAcknowledgments.followUpPhrase(
        languageCode,
        followUpId,
      );
      if (phrase == null) return;

      unawaited(() async {
        if (requestId != _requestGeneration) return;
        // Wait briefly if ack still playing to avoid overlap.
        await _awaitAckIfNeeded(requestId);
        if (requestId != _requestGeneration || !mounted) return;
        if (!_isResearching) return;
        setState(() {
          _luxoraSpeaking = true;
          _messages.add((user: false, text: phrase, offers: null, failed: false));
          _researchStatusLabel =
              ConciergeVoiceAcknowledgments.statusLooking(languageCode);
        });
        _scrollToEnd();
        await _voice.speakConversationalFollowUp(
          languageCode: languageCode,
          followUpId: followUpId,
          onComplete: () {
            if (mounted && requestId == _requestGeneration) {
              setState(() => _luxoraSpeaking = false);
            }
          },
        );
      }());
    });
  }

  Future<void> _handleMidResearchClarification(
    String trimmed, {
    required bool fromVoice,
  }) async {
    final session = _activeResearch;
    if (session == null || !session.isActive) return;
    final locale = Localizations.localeOf(context).languageCode;

    final inferred = ConciergeSessionMemory.preferenceFromUserMessage(trimmed);
    if (inferred != null) {
      unawaited(_addStylePref(inferred));
    }
    session.addPreferenceNote(
      ConciergeConversationalResearch.preferenceNoteFromAnswer(
        trimmed,
        followUpId: session.pendingFollowUpId,
      ),
    );
    session.pendingFollowUpId = null;
    session.advance(ConciergeResearchStage.researching);

    setState(() {
      _messages.add((user: true, text: trimmed, offers: null, failed: false));
      _controller.clear();
    });
    _scrollToEnd();

    // Confirm without cancelling the in-flight house chat.
    if (fromVoice) {
      if (mounted) setState(() => _luxoraSpeaking = true);
      await _voice.speakGotIt(
        languageCode: locale,
        onComplete: () {
          if (mounted) setState(() => _luxoraSpeaking = false);
        },
      );
    } else {
      setState(() {
        _messages.add((
          user: false,
          text: ConciergeVoiceAcknowledgments.gotItPhrase(locale),
          offers: null, failed: false,
        ));
      });
      _scrollToEnd();
    }

    // Clarifications ride the open research turn — count lightly when quota remains.
    if (await FreemiumService.canSendConciergeMessage()) {
      await FreemiumService.recordConciergeUserMessage();
      await _refreshConciergeRemaining();
    }
  }

  Future<void> _awaitAckIfNeeded(int requestId) async {
    final completer = _ackCompleter;
    if (completer == null || completer.isCompleted) return;
    try {
      await completer.future.timeout(const Duration(seconds: 4));
    } catch (_) {
      /* reply takes priority after brief wait */
    }
    if (requestId != _requestGeneration) return;
  }

  Future<void> _load() async {
    final profile = await TripProfileStorage().load();
    final prefs = await _memory.load();
    final lastVisit = await _memory.lastVisit();
    final current = await ConciergeConversationArchive.instance.loadCurrent();
    if (!mounted) return;
    final l = AppLocalizations.of(context);
    final recall = _recallLine(l, profile, prefs, returning: lastVisit != null);
    setState(() {
      _profile = profile;
      _tripFeel = profile?.tripFeel;
      _stylePrefs = prefs;
      _recallText = recall;
      _messages.clear();
      _apiHistory.clear();
      if (current != null && current.messages.isNotEmpty) {
        for (final message in current.messages) {
          _messages.add((user: message.user, text: message.text, offers: null, failed: false));
        }
        _apiHistory.addAll(boundConciergeApiHistory(current.apiHistory));
      } else if (!ConciergeAiService.isConfigured) {
        _recallText = [
          if (recall != null) recall,
          l.conciergeLocalTryPlanning,
        ].join('\n');
      }
    });
    unawaited(_memory.markVisited());
  }

  /// Builds a personalized recall bubble for returning travelers — surfacing
  /// the style prefs and trip feel the concierge has remembered. Returns null
  /// for first-time visitors or when there's nothing to recall.
  String? _recallLine(
    AppLocalizations l,
    TripProfile? profile,
    List<String> prefs, {
    required bool returning,
  }) {
    if (!returning) return null;
    final parts = <String>[];
    if (prefs.isNotEmpty) {
      final pretty = prefs.map((p) => localizeStylePref(l, p)).join(' · ');
      parts.add(l.conciergeRecallStyle(pretty));
    }
    final feel = profile?.tripFeel;
    if (feel != null && feel.trim().isNotEmpty) {
      parts.add(l.conciergeRecallFeelLine(feel.trim()));
    }
    if (parts.isEmpty) return null;
    return '${l.conciergeRecallReturning} ${parts.join(' ')}';
  }

  Future<void> _updateTripName(TripProfile next) async {
    setState(() => _profile = next);
    await TripProfileStore.instance.save(next);
    final l = AppLocalizations.of(context);
    await SavedTripsStore.instance.upsertFromProfile(
      next,
      localeName: Localizations.localeOf(context).languageCode,
      flexibleDateLabel: l.tripsDatesFlexible,
    );
  }

  Future<void> _addStylePref(String pref) async {
    await _memory.add(pref);
    final updated = await _memory.load();
    if (!mounted) return;
    setState(() => _stylePrefs = updated);
  }

  Future<void> _removeStylePref(String pref) async {
    await _memory.remove(pref);
    final updated = await _memory.load();
    if (!mounted) return;
    setState(() => _stylePrefs = updated);
  }

  void _dismissKeyboard() {
    FocusManager.instance.primaryFocus?.unfocus();
    if (kIsWeb) {
      SystemChannels.textInput.invokeMethod('TextInput.hide');
    }
  }

  void _resetVoiceUi() {
    _voiceListening = false;
    _voiceStarting = false;
    _voiceFinishing = false;
    _voiceProcessing = false;
    _voiceReleaseQueued = false;
    _voicePartial = '';
  }

  Future<void> _speakLuxora(
    String text, {
    required int requestId,
    bool force = false,
  }) async {
    if (kIsWeb || !mounted) return;
    if (_voiceMuted && !force) return;
    if (requestId != _requestGeneration) return;
    final locale = Localizations.localeOf(context).languageCode;
    await _awaitAckIfNeeded(requestId);
    if (requestId != _requestGeneration || !mounted) return;
    if (mounted) setState(() => _luxoraSpeaking = true);
    await _voice.speak(
      text,
      languageCode: locale,
      onComplete: () {
        if (mounted && requestId == _requestGeneration) {
          setState(() => _luxoraSpeaking = false);
        }
      },
    );
  }

  Future<void> _replayAssistant(String text) async {
    await _cancelInFlightRequest(stopSpeech: true);
    if (!mounted) return;
    final requestId = _requestGeneration;
    await _speakLuxora(text, requestId: requestId, force: true);
  }

  Future<void> _toggleVoiceMute() async {
    final next = !_voiceMuted;
    await ConciergeConversationArchive.instance.setVoiceMuted(next);
    if (next) await _voice.stopSpeaking();
    if (!mounted) return;
    setState(() {
      _voiceMuted = next;
      if (next) _luxoraSpeaking = false;
    });
  }

  Future<void> _interruptLuxoraSpeech() async {
    await _cancelInFlightRequest(stopSpeech: true);
  }

  Future<void> _startVoiceInput(AppLocalizations l) async {
    if (_voiceFinishing) return;
    if (_isThinking || _luxoraSpeaking || _isResearching) {
      await _interruptLuxoraSpeech();
    }
    if (!mounted) return;
    if (_voiceListening || _voiceStarting || _voiceProcessing) return;

    final locale = Localizations.localeOf(context).languageCode;
    final messenger = ScaffoldMessenger.of(context);
    _voiceStarting = true;
    _voiceReleaseQueued = false;
    if (mounted) {
      setState(() {
        _voiceListening = true;
        _voicePartial = '';
      });
    }
    try {
      final started = await _voice.startListening(
        languageCode: locale,
        onPartial: (partial) {
          if (!mounted) return;
          setState(() => _voicePartial = partial);
        },
        onSessionEnded: () {
          if (!mounted || _voiceFinishing || !_voiceListening) return;
          if (_voicePartial.trim().isNotEmpty) {
            unawaited(_finishVoiceInput());
          }
        },
      );
      if (!mounted) return;
      if (!started) {
        setState(_resetVoiceUi);
        LuxSnackBar.show(context, message: l.conciergeVoiceSoon);
        return;
      }
      if (_voiceReleaseQueued) {
        unawaited(_finishVoiceInput());
      }
    } finally {
      _voiceStarting = false;
    }
  }

  Future<void> _finishVoiceInput() async {
    if (_voiceFinishing) return;
    if (!_voiceListening && _voicePartial.trim().isEmpty) return;

    _voiceFinishing = true;
    _voiceReleaseQueued = false;
    final heard = _voicePartial.trim();

    if (mounted) {
      setState(() {
        _voiceListening = false;
        _voiceProcessing = heard.isNotEmpty;
      });
    }

    try {
      final text =
          (await _voice.stopListeningAndTakeResult(fallback: heard)) ?? heard;
      if (!mounted) return;
      setState(() {
        _voiceProcessing = false;
        _voicePartial = '';
      });
      if (text.trim().isEmpty) {
        if (mounted) setState(_resetVoiceUi);
        LuxSnackBar.show(
          context,
          message: AppLocalizations.of(context).conciergeVoiceNoSpeech,
        );
        return;
      }
      HapticFeedback.lightImpact();
      await _send(text, fromVoice: true);
    } finally {
      _voiceFinishing = false;
      if (mounted) setState(_resetVoiceUi);
    }
  }

  Future<void> _cancelVoiceInput() async {
    if (!_voiceListening || _voiceFinishing) return;
    _voiceFinishing = true;
    try {
      await _voice.cancelListening();
      if (!mounted) return;
      setState(_resetVoiceUi);
    } finally {
      _voiceFinishing = false;
    }
  }

  void _onVoiceTap(AppLocalizations l) {
    if (_voiceListening || _voiceStarting) {
      _onVoicePointerRelease();
      return;
    }
    _onVoicePointerDown(l);
  }

  void _onVoicePointerDown(AppLocalizations l) {
    if (_voiceFinishing) return;
    if (_voiceListening || _voiceStarting || _voiceProcessing) return;
    if (_isThinking || _luxoraSpeaking || _isResearching) {
      unawaited(_interruptLuxoraSpeech().then((_) {
        if (mounted) _startVoiceInput(l);
      }));
      return;
    }
    unawaited(_startVoiceInput(l));
  }

  void _onVoicePointerRelease() {
    if (_voiceStarting) {
      _voiceReleaseQueued = true;
      return;
    }
    if (!_voiceListening) return;
    // iOS often fires cancel instead of up; always submit on release.
    unawaited(_finishVoiceInput());
  }

  Future<void> _send(
    String text, {
    bool fromVoice = false,
    bool retryFailed = false,
  }) async {
    final trimmed = text.trim();
    if (trimmed.isEmpty) return;

    // Concurrent conversation: preference answers refine research without cancel.
    final active = _activeResearch;
    if (_isThinking &&
        active != null &&
        active.isActive &&
        ConciergeConversationalResearch.looksLikeClarifyingAnswer(
          trimmed,
          researchActive: _isResearching,
          pendingFollowUpId: active.pendingFollowUpId,
        ) &&
        !ConciergeConversationalResearch.isHardCancelOrRedirect(trimmed)) {
      await _handleMidResearchClarification(trimmed, fromVoice: fromVoice);
      return;
    }

    if (_isThinking) {
      // Hard redirect / new topic cancels the in-flight research/voice turn.
      await _cancelInFlightRequest();
    }
    if (!await FreemiumService.canSendConciergeMessage()) {
      await FreemiumService.promptUnlock(
        context,
        trigger: FreemiumUnlockTrigger.conciergeLimit,
      );
      return;
    }
    await _refreshConciergeRemaining();
    if (!fromVoice) {
      HapticFeedback.selectionClick();
    }
    _dismissKeyboard();
    final l = AppLocalizations.of(context);
    final locale = Localizations.localeOf(context).languageCode;
    final inferred = ConciergeSessionMemory.preferenceFromUserMessage(trimmed);
    if (inferred != null) {
      unawaited(_addStylePref(inferred));
    }

    final requestId = ++_requestGeneration;
    final researchLikely = needsResearchAcknowledgment(trimmed);
    final complex = researchLikely &&
        ConciergeConversationalResearch.isComplexPlanningRequest(trimmed);
    final wantsSpokenAck = fromVoice && researchLikely;

    _activeResearch = researchLikely
        ? ConciergeConversationalResearchSession(
            requestId: requestId,
            originalUserMessage: trimmed,
            startedAtUtc: DateTime.now().toUtc(),
            complexPlanning: complex,
          )
        : null;
    _activeResearch?.advance(ConciergeResearchStage.researching);

    setState(() {
      if (retryFailed &&
          _messages.isNotEmpty &&
          !_messages.last.user &&
          _messages.last.failed) {
        _messages.removeLast();
      }
      if (!retryFailed) {
        _messages.add((user: true, text: trimmed, offers: null, failed: false));
      }
      _controller.clear();
      _isThinking = true;
      _isResearching = researchLikely;
      _researchStatusLabel = researchLikely
          ? ConciergeVoiceAcknowledgments.statusLooking(locale)
          : null;
    });
    _scrollToEnd();

    // Spoken ack starts immediately; research starts in parallel (do not await).
    if (wantsSpokenAck) {
      final ackDone = Completer<void>();
      _ackCompleter = ackDone;
      _ackPlaying = true;
      _activeResearch?.advance(ConciergeResearchStage.acknowledging);
      if (mounted) setState(() => _luxoraSpeaking = true);
      unawaited(() async {
        try {
          await _voice.speakResearchAcknowledgment(
            languageCode: locale,
            onComplete: () {
              if (mounted && requestId == _requestGeneration) {
                _activeResearch?.advance(ConciergeResearchStage.researching);
                setState(() {
                  _ackPlaying = false;
                  if (!_isThinking) _luxoraSpeaking = false;
                });
              } else {
                _ackPlaying = false;
              }
              if (!ackDone.isCompleted) ackDone.complete();
            },
          );
        } finally {
          if (!ackDone.isCompleted) ackDone.complete();
          _ackPlaying = false;
        }
      }());
      _scheduleProgressAck(requestId: requestId, languageCode: locale);
      _scheduleConversationalFollowUp(
        requestId: requestId,
        languageCode: locale,
        userMessage: trimmed,
      );
    }

    if (!ConciergeAiService.isConfigured) {
      final local = await ConciergeLocalResponder.respond(
        l: l,
        userMessage: trimmed,
        profile: _profile,
        localeName: locale,
      );
      if (!mounted || requestId != _requestGeneration) return;
      _progressAckTimer?.cancel();
      _followUpTimer?.cancel();
      _activeResearch?.advance(ConciergeResearchStage.complete);
      _activeResearch = null;
      setState(() {
        _isThinking = false;
        _isResearching = false;
        _researchStatusLabel = null;
        _messages.add((user: false, text: local.reply, offers: null, failed: false));
        final sync = local.sync;
        if (sync != null) {
          _profile = sync.profile;
          _tripFeel = sync.profile.tripFeel;
          _lastItinerarySourceMessage = trimmed;
        }
      });
      await FreemiumService.recordConciergeUserMessage();
      await _refreshConciergeRemaining();
      if (local.sync != null) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (!mounted) return;
          LuxSnackBar.show(
            context,
            message: l.conciergeAgendaUpdatedSnack,
            actionLabel: l.conciergeViewAgendaOnMap,
            onAction: () => context.go('/agenda'),
          );
        });
      }
      if (fromVoice) unawaited(_speakLuxora(local.reply, requestId: requestId));
      _scrollToEnd();
      return;
    }

    final alreadyQueued = retryFailed &&
        _apiHistory.isNotEmpty &&
        _apiHistory.last.role == 'user' &&
        _apiHistory.last.content == trimmed;
    if (!alreadyQueued) {
      _apiHistory.add(ConciergeChatMessage(role: 'user', content: trimmed));
      _boundApiHistory();
    }

    try {
      final explicitCityId =
          ConciergeExplicitLocation.cityIdFromUserMessage(trimmed);
      final contextPayload = ConciergeContextBuilder.build(
        profile: _profile,
        stylePrefs: _stylePrefs,
        localeCode: locale,
        userMessage: trimmed,
      );
      // Research / chat runs concurrently with acknowledgment + optional follow-up.
      _activeResearch?.advance(ConciergeResearchStage.researching);
      final aiResult = await ConciergeAiService.chatDetailed(
        messages: List<ConciergeChatMessage>.from(_apiHistory),
        context: contextPayload,
      );
      final reply = aiResult.reply;
      final runtimeOffers = aiResult.offers;
      if (requestId != _requestGeneration) return;
      _apiHistory.add(ConciergeChatMessage(role: 'assistant', content: reply));
      _boundApiHistory();
      if (!mounted) return;
      _progressAckTimer?.cancel();
      _followUpTimer?.cancel();
      _activeResearch?.advance(ConciergeResearchStage.synthesizing);

      // Fold mid-turn preferences into the recommendation when present.
      final sessionNotes = _activeResearch?.preferenceNotes ?? const <String>[];
      var spokenReply = reply;
      if (sessionNotes.isNotEmpty) {
        spokenReply =
            '$reply\n\nI also kept in mind what you shared while I was looking: ${sessionNotes.map((n) => n.replaceFirst(RegExp(r'^\[.*?\]\s*'), '')).join('; ')}.';
      }

      final voiceIsEdit =
          ConciergeConversationalItineraryControl.isEditIntent(trimmed);
      final planningSeed =
          _activeResearch?.enrichedPlanningMessage() ?? trimmed;
      final planningMessage = ConciergeAgendaChatFormat.resolvePlanningMessage(
        currentUserMessage: planningSeed,
        assistantReply: reply,
        history: [
          for (final msg in _apiHistory)
            (role: msg.role, content: msg.content),
        ],
        lastSyncedPlanningMessage: _lastItinerarySourceMessage,
        tripFeel: _profile?.tripFeel,
      );
      final promisedSync =
          ConciergeAgendaChatFormat.assistantPromisedAgendaSync(reply);
      await ActiveTripPlanStore.instance.load();
      final activeCity = (_profile?.cityId.isNotEmpty ?? false)
          ? _profile!.cityId
          : CityPackRegistry.instance.active.cityId;
      final existingPlan = ActiveTripPlanStore.instance.planFor(activeCity);
      final shouldPatch = ConciergeTripSaveSync.shouldPatchItinerary(
        planningMessage,
        existingPlan: existingPlan,
        profile: _profile,
      );
      final isItineraryEdit =
          ConciergeConversationalItineraryControl.isEditIntent(planningMessage) ||
              ConciergeConversationalItineraryControl.isEditIntent(trimmed);
      final authorizesAgenda = ConciergeRequestIntent.userAuthorizesAgendaMutation(trimmed) ||
          ConciergeRequestIntent.userAuthorizesAgendaMutation(planningMessage) ||
          isItineraryEdit;
      final engineWantsRebuild =
          ConciergeTripSaveSync.shouldRebuildItinerary(planningMessage);
      final shouldSync = authorizesAgenda &&
          (shouldPatch ||
              engineWantsRebuild ||
              (promisedSync && authorizesAgenda) ||
              isItineraryEdit);
      final sync = shouldSync
          ? await ConciergeItinerarySync.applyAfterChat(
              userMessage: isItineraryEdit ? trimmed : planningMessage,
              profile: _profile,
              explicitCityId: explicitCityId,
              forceRebuild: promisedSync &&
                  authorizesAgenda &&
                  !isItineraryEdit &&
                  !engineWantsRebuild,
            )
          : null;
      final editConfirmation =
          ConciergeItinerarySync.takeLastEditConfirmation();
      final editWarnings = ConciergeItinerarySync.takeLastEditWarnings();
      if (sync != null) {
        _lastItinerarySourceMessage =
            isItineraryEdit ? trimmed : planningMessage;
      }
      if (!mounted) return;
      var ticketDeals = sync?.attachedDeals ?? const <TicketDeal>[];
      // Prefer house runtime savings cards (no app rebuild required for new offers).
      if (runtimeOffers.isNotEmpty) {
        ticketDeals = runtimeOffers;
      } else if (ticketDeals.isEmpty &&
          ConciergeTicketSync.wantsTicketHelp(trimmed)) {
        final cityId = (_profile?.cityId.isNotEmpty ?? false)
            ? _profile!.cityId
            : 'orlando';
        ticketDeals = await ConciergeTicketSync.enrichActivePlanWithDeals(
          userMessage: trimmed,
          cityId: cityId,
          profile: _profile,
        );
      }
      ConciergeTripSaveResult? saveResult;
      if (ConciergeTripSaveSync.wantsSaveTrip(trimmed)) {
        saveResult = await ConciergeTripSaveSync.saveCurrentTrip(
          profile: sync?.profile ?? _profile,
          plan: sync?.plan,
          localeName: locale,
          l: l,
        );
      }
      String? savedTripsSummary;
      if (ConciergeTripSaveSync.wantsListSavedTrips(trimmed)) {
        savedTripsSummary = await ConciergeTripSaveSync.listSavedTripsSummary(
          l: l,
          cityId: _profile?.cityId,
        );
      }
      if (!mounted) return;
      final wantsAgendaDetail =
          ConciergeAgendaChatFormat.wantsAgendaDetailInChat(trimmed);
      var displayReply = reply;
      if (editConfirmation != null && editConfirmation.trim().isNotEmpty) {
        displayReply = editConfirmation;
        if (editWarnings.isNotEmpty) {
          displayReply = '$displayReply\n\n${editWarnings.join('\n')}';
        }
      } else if (sync != null) {
        if (wantsAgendaDetail) {
          final agendaText =
              ConciergeAgendaChatFormat.formatAgendaForChat(sync.plan);
          if (agendaText.isNotEmpty) {
            displayReply = '$reply\n\n$agendaText';
          }
        } else {
          displayReply = ConciergeAgendaChatFormat.condenseAssistantReply(
            reply,
            fallback: l.conciergeItinerarySynced,
          );
        }
      } else if (ConciergeAgendaChatFormat.assistantPromisedAgendaSync(reply) &&
          authorizesAgenda) {
        displayReply = l.conciergeAgendaSyncFailed;
      }
      if (!mounted || requestId != _requestGeneration) return;
      var finalDisplay = displayReply;
      if (sessionNotes.isNotEmpty &&
          !finalDisplay.toLowerCase().contains('while i was looking')) {
        finalDisplay =
            '$finalDisplay\n\nI also kept in mind what you shared while I was looking: ${sessionNotes.map((n) => n.replaceFirst(RegExp(r'^\[.*?\]\s*'), '')).join('; ')}.';
      }
      _activeResearch?.advance(ConciergeResearchStage.complete);
      _activeResearch = null;
      await FreemiumService.recordConciergeUserMessage();
      await _refreshConciergeRemaining();
      // Engagement after a completed concierge turn (and itinerary sync when present).
      // ignore: unawaited_futures
      ReviewPromptService.recordConciergeInteraction();
      if (sync != null) {
        // ignore: unawaited_futures
        ReviewPromptService.recordItineraryCreated();
      }
      setState(() {
        _isThinking = false;
        _isResearching = false;
        _researchStatusLabel = null;
        _messages.add((
          user: false,
          text: finalDisplay,
          offers: ticketDeals.isNotEmpty &&
                  (runtimeOffers.isNotEmpty ||
                      ConciergeTicketSync.wantsTicketHelp(trimmed))
              ? ticketDeals
              : null,
          failed: false,
        ));
        if (sync != null) {
          _profile = sync.profile;
          _tripFeel = sync.profile.tripFeel;
          final agendaDealsChat = ConciergeTicketSync.agendaSavingsChat(
            l,
            sync.plan,
            profile: sync.profile,
          );
          final showDealsInChat = wantsAgendaDetail ||
              ConciergeTicketSync.wantsTicketHelp(trimmed);
          if (showDealsInChat &&
              agendaDealsChat.isNotEmpty &&
              runtimeOffers.isEmpty) {
            _messages.add((user: false, text: agendaDealsChat, offers: null, failed: false));
          }
          if (authorizesAgenda) {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              if (!mounted) return;
              var snackMessage = l.conciergeAgendaUpdatedSnack;
              if (!showDealsInChat && agendaDealsChat.isNotEmpty) {
                snackMessage = '$snackMessage\n${l.conciergeAgendaDealsSnack}';
              }
              LuxSnackBar.show(
                context,
                message: snackMessage,
                actionLabel: l.conciergeViewAgendaOnMap,
                onAction: () => context.go('/agenda'),
              );
            });
          }
        }
        if (saveResult != null) {
          _messages.add((user: false, text: saveResult.chatMessage, offers: null, failed: false));
        }
        if (savedTripsSummary != null) {
          _messages.add((user: false, text: savedTripsSummary, offers: null, failed: false));
        }
        // Text summary only when cards were not attached on the main bubble.
        if (ticketDeals.isNotEmpty &&
            ConciergeTicketSync.wantsTicketHelp(trimmed) &&
            runtimeOffers.isEmpty) {
          _messages.add((
            user: false,
            text: ConciergeTicketSync.chatSummary(
              l,
              ticketDeals,
              profile: _profile,
            ),
            offers: ticketDeals,
            failed: false,
          ));
        }
      });
      if (fromVoice) {
        final spokenOut = ConciergeAgendaChatFormat.spokenDeliveryText(
          assistantReply: spokenReply,
          agendaSynced: sync != null,
          userAuthorizedAgenda: authorizesAgenda,
          editConfirmation: editConfirmation,
        );
        unawaited(_speakLuxora(spokenOut, requestId: requestId));
      }
    } on ConciergeAiException catch (e) {
      if (!mounted || requestId != _requestGeneration) return;
      _progressAckTimer?.cancel();
      _followUpTimer?.cancel();
      _activeResearch?.advance(ConciergeResearchStage.cancelled);
      _activeResearch = null;
      final msg = conciergeAiUserMessage(l, e);
      setState(() {
        _isThinking = false;
        _isResearching = false;
        _researchStatusLabel = null;
        _messages.add((user: false, text: msg.chatText, offers: null, failed: true));
      });
      if (fromVoice) {
        unawaited(_speakLuxora(msg.voiceText, requestId: requestId));
      }
    } catch (_) {
      if (!mounted || requestId != _requestGeneration) return;
      _progressAckTimer?.cancel();
      _followUpTimer?.cancel();
      _activeResearch?.advance(ConciergeResearchStage.cancelled);
      _activeResearch = null;
      final msg = conciergeAiUserMessage(l, Exception());
      setState(() {
        _isThinking = false;
        _isResearching = false;
        _researchStatusLabel = null;
        _messages.add((user: false, text: msg.chatText, offers: null, failed: true));
      });
      if (fromVoice) {
        unawaited(_speakLuxora(msg.voiceText, requestId: requestId));
      }
    } finally {
      if (mounted && requestId == _requestGeneration && _isThinking) {
        setState(() {
          _isThinking = false;
          _isResearching = false;
          _researchStatusLabel = null;
        });
      }
    }
    _scrollToEnd();
  }

  Future<void> _archiveAndStartFreshThread(
    AppLocalizations l, {
    String summary = '',
    bool showSnackBar = true,
  }) async {
    if (_messages.isEmpty && _apiHistory.isEmpty) {
      await _resetConversationSurface();
      return;
    }
    await _cancelInFlightRequest();
    await ConciergeConversationArchive.instance.archiveThread(
      messages: [
        for (final message in _messages)
          (user: message.user, text: message.text),
      ],
      apiHistory: List.from(_apiHistory),
      summary: summary,
    );
    await _resetConversationSurface();
    if (showSnackBar && mounted) {
      LuxSnackBar.show(
        context,
        message: l.conciergeThreadArchivedSnack,
      );
    }
  }

  Future<void> _resetConversationSurface() async {
    await _cancelInFlightRequest();
    await ConciergeConversationArchive.instance.saveCurrent(
      messages: const [],
      apiHistory: const [],
    );
    if (!mounted) return;
    setState(() {
      _messages.clear();
      _apiHistory.clear();
      _controller.clear();
      _tripToolsExpanded = false;
    });
  }

  Future<void> _startNewConversation(AppLocalizations l) async {
    if (_messages.isEmpty && _apiHistory.isEmpty) {
      await _resetConversationSurface();
      return;
    }
    await _archiveAndStartFreshThread(l, showSnackBar: false);
  }

  Future<void> _confirmClearConversation(AppLocalizations l) async {
    if (_messages.isEmpty && _apiHistory.isEmpty) return;
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) {
        return AlertDialog(
          title: Text(l.conciergeClearConfirmTitle),
          content: Text(l.conciergeClearConfirmBody),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(false),
              child: Text(l.commonCancel),
            ),
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(true),
              child: Text(l.conciergeClearConfirmAction),
            ),
          ],
        );
      },
    );
    if (confirmed != true || !mounted) return;
    await _archiveAndStartFreshThread(l, showSnackBar: false);
  }

  Future<void> _resumeArchivedThread(
    ConciergeArchivedThread thread,
    AppLocalizations l,
  ) async {
    if (_messages.isNotEmpty || _apiHistory.isNotEmpty) {
      await ConciergeConversationArchive.instance.archiveThread(
        messages: [
          for (final message in _messages)
            (user: message.user, text: message.text),
        ],
        apiHistory: List.from(_apiHistory),
      );
    }
    await _cancelInFlightRequest();
    if (!mounted) return;
    setState(() {
      _messages
        ..clear()
        ..addAll([
          for (final message in thread.messages)
            (user: message.user, text: message.text, offers: null, failed: false),
        ]);
      _apiHistory
        ..clear()
        ..addAll(boundConciergeApiHistory(thread.apiHistory));
    });
    _persistCurrent();
    _scrollToEnd();
  }

  Future<void> _showConversationHistory(AppLocalizations l) async {
    final t = luxThemeTokensOf(context);
    var threads = await ConciergeConversationArchive.instance.loadArchived();
    if (!mounted) return;
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: t.bgSecondary,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            return SafeArea(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 20),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            l.conciergeConversationHistory,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                        IconButton(
                          tooltip: l.commonClose,
                          onPressed: () => Navigator.of(ctx).pop(),
                          icon: const Icon(Icons.close_rounded),
                        ),
                      ],
                    ),
                    if (threads.isEmpty)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 28),
                        child: Text(
                          l.conciergeHistoryEmpty,
                          style: TextStyle(color: t.textMuted),
                        ),
                      )
                    else
                      ConstrainedBox(
                        constraints: BoxConstraints(
                          maxHeight: MediaQuery.sizeOf(ctx).height * 0.55,
                        ),
                        child: ListView.separated(
                          shrinkWrap: true,
                          itemCount: threads.length,
                          separatorBuilder: (_, __) => const Divider(height: 1),
                          itemBuilder: (context, index) {
                            final thread = threads[index];
                            final preview = thread.messages.isEmpty
                                ? thread.summary
                                : thread.messages.last.text;
                            return ListTile(
                              contentPadding: EdgeInsets.zero,
                              title: Text(
                                preview,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              subtitle: Text(
                                _historyTimestamp(context, thread.archivedAt),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              onTap: () async {
                                Navigator.of(ctx).pop();
                                await _resumeArchivedThread(thread, l);
                              },
                              trailing: IconButton(
                                tooltip: l.conciergeDeleteConversation,
                                icon: const Icon(Icons.delete_outline_rounded),
                                onPressed: () async {
                                  await ConciergeConversationArchive.instance
                                      .deleteArchived(thread.id);
                                  threads = await ConciergeConversationArchive
                                      .instance
                                      .loadArchived();
                                  setSheetState(() {});
                                },
                              ),
                            );
                          },
                        ),
                      ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  void _scrollToEnd() {
    _persistCurrent();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scrollController.hasClients) return;
      _scrollController.animateTo(
        _scrollController.position.maxScrollExtent,
        duration: const Duration(milliseconds: 280),
        curve: Curves.easeOut,
      );
    });
  }

  String _landingGreeting(AppLocalizations l) {
    final hour = DateTime.now().hour;
    final greeting = hour < 12
        ? l.conciergeGreetingMorning
        : hour < 18
            ? l.conciergeGreetingAfternoon
            : l.conciergeGreetingEvening;
    final firstName = TravelerNameDisplay.firstName(_profile?.travelerName);
    if (firstName == null) return greeting;
    return l.conciergeLandingNamed(firstName, greeting);
  }

  Future<void> _showStyleRefineSheet(AppLocalizations l) async {
    final t = luxThemeTokensOf(context);
    await showModalBottomSheet<void>(
      context: context,
      useSafeArea: true,
      backgroundColor: t.bgSecondary,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
      ),
      builder: (ctx) {
        final t = luxThemeTokensOf(ctx);
        return Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 42,
                  height: 4,
                  decoration: BoxDecoration(
                    color: t.borderSubtle,
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      l.conciergeStyleMemory,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  LuxSheetCloseButton(
                    color: t.textPrimary,
                    background: t.panelFill,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final s in styleMemoryCanonicalPrefs)
                    FilterChip(
                      label: Text(localizeStylePref(l, s)),
                      selected: _stylePrefs.contains(s),
                      onSelected: _stylePrefs.contains(s)
                          ? (_) => _removeStylePref(s)
                          : (_) => _addStylePref(s),
                      selectedColor: LuxColors.gemAccent.withValues(alpha: 0.2),
                      backgroundColor: t.panelFill,
                      checkmarkColor: LuxColors.gemAccent,
                    ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  String _historyTimestamp(BuildContext context, DateTime archivedAt) {
    final local = archivedAt.toLocal();
    final material = MaterialLocalizations.of(context);
    final date = material.formatShortDate(local);
    final time = material.formatTimeOfDay(TimeOfDay.fromDateTime(local));
    return '$date · $time';
  }

  List<ConciergePromptChip> _relevantPrompts(AppLocalizations l) {
    final destination = _selectedDestination();
    return [
      ConciergePromptChip(
        l.conciergeInspirationDinner,
        'Find somewhere wonderful for dinner in $destination — intimate, well reviewed, and easy to reach.',
      ),
      ConciergePromptChip(
        l.conciergeInspirationRomantic,
        'Plan a romantic evening in $destination with a beautiful table, a memorable view, and unhurried pacing.',
      ),
      ConciergePromptChip(
        l.conciergeInspirationUnexpected,
        'Discover something unexpected in $destination that most visitors miss.',
      ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final l = AppLocalizations.of(context);
    final t = luxThemeTokensOf(context);
    final keyboardInset = MediaQuery.viewInsetsOf(context).bottom;
    final prompts = _relevantPrompts(l);
    final showLanding = !_conversationActive;

    return SafeArea(
      child: Padding(
        padding: EdgeInsets.fromLTRB(16, 10, 16, 8 + (kIsWeb ? keyboardInset : 0)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _buildHeader(l, t),
            if (!FreemiumService.hasFullAccess() && _conciergeRemaining <= 0)
              Padding(
                padding: const EdgeInsets.only(top: 2, bottom: 2),
                child: GestureDetector(
                  onTap: _conciergeRemaining <= 0
                      ? () => FreemiumService.promptUnlock(
                            context,
                            trigger: FreemiumUnlockTrigger.conciergeLimit,
                          )
                      : null,
                  child: Text(
                    _conciergeRemaining <= 0
                        ? l.freemiumConciergeLimitReached
                        : l.freemiumConciergeRemaining(_conciergeRemaining),
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 11,
                      color: t.textMuted.withValues(alpha: 0.7),
                    ),
                  ),
                ),
              ),
            Expanded(
              child: showLanding
                  ? _buildLanding(l, t, prompts)
                  : _buildConversation(l, t),
            ),
            if (showLanding) _buildTripTools(l, t),
            const SizedBox(height: 8),
            _buildComposer(l, t),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader(AppLocalizations l, LuxThemeTokens t) {
    return Column(
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    l.conciergeBrand,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 2.4,
                      color: t.accent,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    l.conciergeScreenTitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 26,
                      height: 1.05,
                      fontWeight: FontWeight.w700,
                      color: t.textPrimary,
                    ),
                  ),
                ],
              ),
            ),
            if (_luxoraSpeaking)
              _HeaderIcon(
                tooltip: l.conciergeStopSpeaking,
                icon: Icons.stop_circle_outlined,
                color: t.accent,
                onPressed: () => unawaited(_interruptLuxoraSpeech()),
              ),
            if (_conversationActive || _voiceMuted)
              _HeaderIcon(
                tooltip: _voiceMuted
                    ? l.conciergeUnmutePlayback
                    : l.conciergeMutePlayback,
                icon: _voiceMuted
                    ? Icons.volume_off_rounded
                    : Icons.volume_up_outlined,
                color: t.accent,
                onPressed: () => unawaited(_toggleVoiceMute()),
              ),
            _HeaderIcon(
              tooltip: l.conciergeNewConversation,
              icon: Icons.edit_outlined,
              color: t.accent,
              onPressed: () => unawaited(_startNewConversation(l)),
            ),
            _HeaderIcon(
              tooltip: l.conciergeConversationHistory,
              icon: Icons.history_rounded,
              color: t.accent,
              onPressed: () => unawaited(_showConversationHistory(l)),
            ),
            if (_conversationActive)
              _HeaderIcon(
                tooltip: l.conciergeClearConversation,
                icon: Icons.delete_sweep_outlined,
                color: t.accent,
                onPressed: () => unawaited(_confirmClearConversation(l)),
              ),
          ],
        ),
        const SizedBox(height: 10),
        Divider(height: 1, color: t.borderSubtle.withValues(alpha: 0.7)),
      ],
    );
  }

  Widget _buildLanding(
    AppLocalizations l,
    LuxThemeTokens t,
    List<ConciergePromptChip> prompts,
  ) {
    final voiceLabel = _voiceProcessing
        ? l.conciergeVoiceProcessing
        : _voiceListening
            ? l.conciergeVoiceListening
            : _luxoraSpeaking
                ? l.conciergeVoiceSpeaking
                : l.conciergeTapToSpeak;
    return ListView(
      controller: _scrollController,
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      children: [
        const SizedBox(height: 18),
        Center(
          child: ConciergeVoiceOrb(
            state: _voiceOrbState,
            onTap: () => _onVoiceTap(l),
          ),
        ),
        const SizedBox(height: 18),
        Text(
          _landingGreeting(l),
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 22,
            height: 1.2,
            fontWeight: FontWeight.w600,
            color: t.accent,
          ),
        ),
        const SizedBox(height: 8),
        Text(
          l.conciergeAskDestination(_selectedDestination()),
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 16,
            height: 1.35,
            color: t.textPrimary,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          _voiceListening && _voicePartial.isNotEmpty
              ? _voicePartial
              : voiceLabel,
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 13, color: t.textMuted),
        ),
        const SizedBox(height: 22),
        Align(
          alignment: Alignment.centerLeft,
          child: Text(
            l.conciergeInspirationEyebrow,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              letterSpacing: 1.4,
              color: t.textMuted,
            ),
          ),
        ),
        const SizedBox(height: 10),
        for (var i = 0; i < prompts.length; i++) ...[
          _InspirationRow(
            icon: switch (i) {
              0 => Icons.restaurant_outlined,
              1 => Icons.local_florist_outlined,
              _ => Icons.explore_outlined,
            },
            label: prompts[i].label,
            accent: t.accent,
            fill: const Color(0xFF17140F),
            textColor: const Color(0xFFF6F1E8),
            muted: t.textMuted,
            onTap: _isThinking ? null : () => _send(prompts[i].prompt),
          ),
          const SizedBox(height: 8),
        ],
      ],
    );
  }

  Widget _buildConversation(AppLocalizations l, LuxThemeTokens t) {
    return ListView(
      controller: _scrollController,
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      padding: const EdgeInsets.only(top: 8, bottom: 8),
      children: [
        if (_voiceListening || _voiceProcessing || _luxoraSpeaking)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(
              children: [
                ConciergeVoiceOrb(
                  size: 42,
                  state: _voiceOrbState,
                  onTap: () => _onVoiceTap(l),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    _voiceProcessing
                        ? l.conciergeVoiceProcessing
                        : _voiceListening
                            ? (_voicePartial.isEmpty
                                ? l.conciergeVoiceListening
                                : _voicePartial)
                            : l.conciergeVoiceSpeaking,
                    style: TextStyle(fontSize: 13, color: t.textMuted),
                  ),
                ),
              ],
            ),
          ),
        for (final message in _messages) _buildMessageBubble(context, t, message),
        if (_isThinking)
          Align(
            alignment: Alignment.centerLeft,
            child: Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Text(
                _isResearching
                    ? (_researchStatusLabel ??
                        ConciergeVoiceAcknowledgments.statusLooking(
                          Localizations.localeOf(context).languageCode,
                        ))
                    : l.conciergeThinking,
                style: TextStyle(
                  fontSize: 14,
                  fontStyle: FontStyle.italic,
                  color: t.textMuted,
                ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildTripTools(AppLocalizations l, LuxThemeTokens t) {
    return Theme(
      data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
      child: ExpansionTile(
        tilePadding: EdgeInsets.zero,
        trailing: const SizedBox.shrink(),
        initiallyExpanded: _tripToolsExpanded,
        onExpansionChanged: (open) => setState(() => _tripToolsExpanded = open),
        title: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.tune_rounded, size: 16, color: t.accent),
            const SizedBox(width: 8),
            Text(
              l.conciergeTripToolsPreferences,
              style: TextStyle(
                fontWeight: FontWeight.w600,
                fontSize: 14,
                color: t.accent,
              ),
            ),
          ],
        ),
        children: [
          if (_profile != null) ...[
            Align(
              alignment: Alignment.centerLeft,
              child: Text(
                l.conciergeTripNameLabel,
                style: TextStyle(
                  fontWeight: FontWeight.w700,
                  fontSize: 13,
                  color: t.textPrimary,
                ),
              ),
            ),
            const SizedBox(height: 8),
            TripNameFields(
              profile: _profile!,
              compact: true,
              onChanged: (next) => unawaited(_updateTripName(next)),
            ),
            const SizedBox(height: 8),
          ],
          if (_tripFeel != null && _tripFeel!.trim().isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Text(
                AppLocalizations.of(context).conciergeTripFeel(_tripFeel!.trim()),
                style: TextStyle(fontSize: 13, color: t.textMuted),
              ),
            ),
          if (_recallText != null && _recallText!.trim().isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Text(
                _recallText!,
                style: TextStyle(fontSize: 13, height: 1.35, color: t.textMuted),
              ),
            ),
          LuxoraMomentChips(onMomentSelected: _send),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              onPressed: () => _showStyleRefineSheet(l),
              icon: const Icon(Icons.tune_rounded, size: 18),
              label: Text(l.conciergeRefineStyle),
            ),
          ),
          IconButton(
            tooltip: l.conciergeVoiceSettingsTitle,
            onPressed: () => ConciergeVoiceSettingsSheet.show(context),
            icon: Icon(Icons.record_voice_over_rounded, color: t.accent),
          ),
        ],
      ),
    );
  }

  Widget _buildComposer(AppLocalizations l, LuxThemeTokens t) {
    return TextField(
      controller: _controller,
      style: TextStyle(
        color: t.textPrimary,
        fontSize: 16,
        fontWeight: FontWeight.w500,
      ),
      decoration: InputDecoration(
        hintText: l.conciergeAskAnything,
        hintStyle: TextStyle(
          color: t.textMuted.withValues(alpha: 0.72),
          fontSize: 16,
        ),
        filled: true,
        fillColor: t.bg.withValues(alpha: 0.35),
        contentPadding: const EdgeInsets.symmetric(horizontal: 8, vertical: 14),
        prefixIcon: IconButton(
          tooltip: l.conciergeTapToSpeak,
          onPressed: () => _onVoiceTap(l),
          icon: Icon(
            _voiceListening ? Icons.graphic_eq_rounded : Icons.mic_none_rounded,
            color: t.accent,
          ),
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(28),
          borderSide: BorderSide(color: t.accent.withValues(alpha: 0.45)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(28),
          borderSide: BorderSide(color: t.accent.withValues(alpha: 0.45)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(28),
          borderSide: BorderSide(color: t.accent.withValues(alpha: 0.8), width: 1.2),
        ),
        suffixIcon: IconButton(
          icon: Icon(
            Icons.send_outlined,
            color: _isThinking ? t.textMuted.withValues(alpha: 0.4) : t.accent,
          ),
          onPressed: _isThinking ? null : () => _send(_controller.text),
        ),
      ),
      onSubmitted: _isThinking ? null : _send,
    );
  }

  Widget _buildMessageBubble(
    BuildContext context,
    LuxThemeTokens t,
    ConciergeBubble message,
  ) {
    final l = AppLocalizations.of(context);
    final offers = message.offers ?? const <TicketDeal>[];
    return Align(
      alignment: message.user ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        constraints: BoxConstraints(
          maxWidth: MediaQuery.sizeOf(context).width * 0.86,
        ),
        decoration: BoxDecoration(
          color: message.user ? t.accent.withValues(alpha: 0.18) : t.panelFill,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              message.text,
              style: TextStyle(
                fontSize: 14,
                height: 1.4,
                color: message.user ? t.textPrimary : t.textMuted,
              ),
            ),
            if (!message.user)
              Align(
                alignment: Alignment.centerRight,
                child: message.failed
                    ? TextButton(
                        onPressed: _isThinking
                            ? null
                            : () {
                                final index = _messages.indexWhere(
                                  (item) =>
                                      identical(item, message) ||
                                      (!item.user &&
                                          item.failed &&
                                          item.text == message.text),
                                );
                                if (index <= 0) return;
                                final prior = _messages[index - 1];
                                if (!prior.user) return;
                                unawaited(
                                  _send(prior.text, retryFailed: true),
                                );
                              },
                        child: Text(l.conciergeTryAgain),
                      )
                    : IconButton(
                        visualDensity: VisualDensity.compact,
                        tooltip: l.conciergeReplayResponse,
                        onPressed: () =>
                            unawaited(_replayAssistant(message.text)),
                        icon: Icon(
                          Icons.replay_rounded,
                          size: 16,
                          color: t.textMuted,
                        ),
                      ),
              ),
            if (!message.user && offers.isNotEmpty)
              ...offers.take(4).map(
                    (deal) => ConciergeOfferCard(
                      deal: deal,
                      onAddToItinerary: (d) async {
                        final cityId = (_profile?.cityId.isNotEmpty ?? false)
                            ? _profile!.cityId
                            : 'orlando';
                        await ConciergeTicketSync.enrichActivePlanWithDeals(
                          userMessage: d.title,
                          cityId: cityId,
                          profile: _profile,
                        );
                      },
                    ),
                  ),
          ],
        ),
      ),
    );
  }
}

class _HeaderIcon extends StatelessWidget {
  const _HeaderIcon({
    required this.tooltip,
    required this.icon,
    required this.color,
    required this.onPressed,
  });

  final String tooltip;
  final IconData icon;
  final Color color;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: tooltip,
      onPressed: onPressed,
      visualDensity: VisualDensity.compact,
      padding: EdgeInsets.zero,
      constraints: const BoxConstraints.tightFor(width: 34, height: 34),
      icon: Icon(icon, color: color, size: 22),
    );
  }
}

class _InspirationRow extends StatelessWidget {
  const _InspirationRow({
    required this.icon,
    required this.label,
    required this.accent,
    required this.fill,
    required this.textColor,
    required this.muted,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final Color accent;
  final Color fill;
  final Color textColor;
  final Color muted;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: fill.withValues(alpha: 0.72),
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
          child: Row(
            children: [
              Icon(icon, size: 18, color: accent),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 14.5,
                    fontWeight: FontWeight.w500,
                    color: textColor,
                  ),
                ),
              ),
              Icon(Icons.chevron_right_rounded, color: muted),
            ],
          ),
        ),
      ),
    );
  }
}
