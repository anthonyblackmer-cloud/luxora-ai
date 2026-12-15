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
import 'package:luxora_ai/util/lux_snack_bar.dart';
import 'package:luxora_ai/util/concierge_ai_user_message.dart';
import 'package:luxora_ai/util/traveler_name.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/widgets/glass_card.dart';
import 'package:luxora_ai/widgets/concierge/concierge_offer_card.dart';
import 'package:luxora_ai/widgets/concierge/concierge_voice_settings_sheet.dart';
import 'package:luxora_ai/widgets/trip_name_fields.dart';
import 'package:luxora_ai/widgets/luxora_moment_chips.dart';
import 'package:luxora_ai/widgets/freemium/freemium_concierge_banner.dart';
import 'package:luxora_ai/widgets/settings/luxora_premium_sheet_shell.dart';

typedef ConciergeBubble = ({
  bool user,
  String text,
  List<TicketDeal>? offers,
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
          _messages.add((user: false, text: phrase, offers: null));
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
      _messages.add((user: true, text: trimmed, offers: null));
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
          offers: null,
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
    if (!mounted) return;
    final l = AppLocalizations.of(context);
    final recall = _recallLine(l, profile, prefs, returning: lastVisit != null);
    final firstName = TravelerNameDisplay.firstName(profile?.travelerName);
    final welcome = firstName == null
        ? l.conciergeWelcome
        : l.conciergeWelcomeNamed(firstName);
    setState(() {
      _profile = profile;
      _tripFeel = profile?.tripFeel;
      _stylePrefs = prefs;
      _messages.add((user: false, text: welcome, offers: null));
      if (recall != null) {
        _messages.add((user: false, text: recall, offers: null));
      }
      if (!ConciergeAiService.isConfigured) {
        _messages.add((
          user: false,
          text: l.conciergeLocalTryPlanning,
          offers: null,
        ));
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

  Future<void> _speakLuxora(String text, {required int requestId}) async {
    if (kIsWeb || !mounted) return;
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

  Future<void> _send(String text, {bool fromVoice = false}) async {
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
    await FreemiumService.recordConciergeUserMessage();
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
      _messages.add((user: true, text: trimmed, offers: null));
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
        _messages.add((user: false, text: local.reply, offers: null));
        final sync = local.sync;
        if (sync != null) {
          _profile = sync.profile;
          _tripFeel = sync.profile.tripFeel;
          _lastItinerarySourceMessage = trimmed;
        }
      });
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

    _apiHistory.add(ConciergeChatMessage(role: 'user', content: trimmed));

    try {
      final contextPayload = ConciergeContextBuilder.build(
        profile: _profile,
        stylePrefs: _stylePrefs,
        localeCode: locale,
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

      // Deliver spoken answer as soon as ready (after brief ack wait if needed).
      // Itinerary edits speak the confirmation after state mutation instead.
      final voiceIsEdit =
          ConciergeConversationalItineraryControl.isEditIntent(trimmed);
      if (fromVoice && !voiceIsEdit) {
        unawaited(_speakLuxora(spokenReply, requestId: requestId));
      }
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
      final shouldSync = shouldPatch ||
          ConciergeTripSaveSync.shouldRebuildItinerary(
            planningMessage,
          ) ||
          promisedSync ||
          isItineraryEdit;
      final sync = shouldSync
          ? await ConciergeItinerarySync.applyAfterChat(
              userMessage: isItineraryEdit ? trimmed : planningMessage,
              profile: _profile,
              forceRebuild: promisedSync &&
                  !isItineraryEdit &&
                  !ConciergeTripSaveSync.shouldRebuildItinerary(
                    planningMessage,
                  ),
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
      } else if (ConciergeAgendaChatFormat.assistantPromisedAgendaSync(reply)) {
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
            _messages.add((user: false, text: agendaDealsChat, offers: null));
          }
          WidgetsBinding.instance.addPostFrameCallback((_) async {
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
            await Future<void>.delayed(const Duration(milliseconds: 1200));
            if (!mounted) return;
            await _archiveAndStartFreshThread(
              l,
              summary: ConciergeItinerarySync.timelineSnapshot(
                sync.flow,
                plan: sync.plan,
              ),
              showSnackBar: false,
            );
          });
        }
        if (saveResult != null) {
          _messages.add((user: false, text: saveResult.chatMessage, offers: null));
        }
        if (savedTripsSummary != null) {
          _messages.add((user: false, text: savedTripsSummary, offers: null));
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
          ));
        }
      });
      if (fromVoice && voiceIsEdit) {
        final spokenEdit = (editConfirmation != null &&
                editConfirmation.trim().isNotEmpty)
            ? editConfirmation
            : spokenReply;
        unawaited(_speakLuxora(spokenEdit, requestId: requestId));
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
        _apiHistory.removeLast();
        _messages.add((user: false, text: msg.chatText, offers: null));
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
        _apiHistory.removeLast();
        _messages.add((user: false, text: msg.chatText, offers: null));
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
    if (_messages.isEmpty && _apiHistory.isEmpty) return;
    await ConciergeConversationArchive.instance.archiveThread(
      messages: List.from(_messages),
      apiHistory: List.from(_apiHistory),
      summary: summary,
    );
    if (!mounted) return;
    setState(() {
      _messages
        ..clear()
        ..add((user: false, text: l.conciergeFreshThread, offers: null));
      _apiHistory.clear();
    });
    _scrollToEnd();
    if (showSnackBar && mounted) {
      LuxSnackBar.show(
        context,
        message: l.conciergeThreadArchivedSnack,
      );
    }
  }

  void _scrollToEnd() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!_scrollController.hasClients) return;
      _scrollController.animateTo(
        _scrollController.position.maxScrollExtent,
        duration: const Duration(milliseconds: 280),
        curve: Curves.easeOut,
      );
    });
  }

  String _greeting(AppLocalizations l) {
    final hour = DateTime.now().hour;
    if (hour < 12) return l.conciergeGreetingMorning;
    if (hour < 18) return l.conciergeGreetingAfternoon;
    return l.conciergeGreetingEvening;
  }

  String _welcomeWarmLine(AppLocalizations l) {
    final firstName = TravelerNameDisplay.firstName(_profile?.travelerName);
    final warm = firstName == null
        ? l.conciergeWelcomeWarm
        : l.conciergeWelcomeWarmNamed(firstName);
    return '${_greeting(l)} $warm';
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

  @override
  Widget build(BuildContext context) {
    final l = AppLocalizations.of(context);
    final t = luxThemeTokensOf(context);
    final prompts = conciergePromptChipsL10n(l);
    final primaryPrompts = [
      prompts[0], // Romantic
      prompts[1], // Wellness
      prompts[2], // Family
      prompts[6], // Adventure
    ];
    final activeStylePreview = _stylePrefs.take(5).toList();

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            FreemiumConciergeBanner(remaining: _conciergeRemaining),
            Expanded(
              child: GlassCard(
                padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
                child: ListView(
                  controller: _scrollController,
                  keyboardDismissBehavior:
                      ScrollViewKeyboardDismissBehavior.onDrag,
                  padding: const EdgeInsets.only(bottom: 8),
                  children: [
                    ..._buildIntroSection(
                      l,
                      t,
                      primaryPrompts,
                      activeStylePreview,
                    ),
                    for (var i = 0; i < _messages.length; i++)
                      _buildMessageBubble(context, t, _messages[i]),
                    if (_isThinking)
                      Align(
                        alignment: Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 10,
                          ),
                          decoration: BoxDecoration(
                            color: t.panelFill,
                            borderRadius: BorderRadius.circular(16),
                            border: _isResearching
                                ? Border.all(
                                    color: t.accent.withValues(alpha: 0.28),
                                  )
                                : null,
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              if (_isResearching) ...[
                                SizedBox(
                                  width: 14,
                                  height: 14,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: t.accent.withValues(alpha: 0.85),
                                  ),
                                ),
                                const SizedBox(width: 10),
                              ],
                              Flexible(
                                child: Text(
                                  _isResearching
                                      ? (_researchStatusLabel ??
                                          ConciergeVoiceAcknowledgments
                                              .statusLooking(
                                            Localizations.localeOf(context)
                                                .languageCode,
                                          ))
                                      : l.conciergeThinking,
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontStyle: FontStyle.italic,
                                    color: t.textMuted,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _controller,
              style: TextStyle(
                color: t.textPrimary,
                fontSize: 16,
                fontWeight: FontWeight.w500,
              ),
              decoration: InputDecoration(
                hintText: l.conciergeInputHint,
                hintStyle: TextStyle(
                  color: t.textMuted.withValues(alpha: 0.72),
                  fontSize: 16,
                ),
                filled: true,
                fillColor: t.panelFill,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(26),
                  borderSide: BorderSide(
                    color: t.accent.withValues(alpha: 0.2),
                  ),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(26),
                  borderSide: BorderSide(
                    color: t.accent.withValues(alpha: 0.22),
                  ),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(26),
                  borderSide: BorderSide(
                    color: t.accent.withValues(alpha: 0.55),
                    width: 1.2,
                  ),
                ),
                suffixIcon: IconButton(
                  icon: Icon(
                    Icons.send_rounded,
                    color: _isThinking
                        ? t.textMuted.withValues(alpha: 0.4)
                        : t.accent,
                  ),
                  onPressed:
                      _isThinking ? null : () => _send(_controller.text),
                ),
              ),
              onSubmitted: _isThinking ? null : _send,
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _buildIntroSection(
    AppLocalizations l,
    LuxThemeTokens t,
    List<ConciergePromptChip> primaryPrompts,
    List<String> activeStylePreview,
  ) {
    return [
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
                    letterSpacing: 3,
                    color: t.accent.withValues(alpha: 0.85),
                  ),
                ),
                Text(
                  l.conciergeTitle,
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                if (_tripFeel != null && _tripFeel!.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(
                    l.conciergeTripFeel(_tripFeel!),
                    style: TextStyle(
                      color: t.textMuted,
                      fontSize: 13,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
      const SizedBox(height: 14),
      Container(
        width: double.infinity,
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
        decoration: BoxDecoration(
          color: t.panelFill,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: t.borderSubtle),
        ),
        child: Text(
          _welcomeWarmLine(l),
          style: TextStyle(
            fontSize: 15,
            height: 1.42,
            color: t.textMuted.withValues(alpha: 0.96),
          ),
        ),
      ),
      if (_profile != null) ...[
        const SizedBox(height: 14),
        Text(
          l.conciergeTripNameLabel,
          style: TextStyle(
            fontWeight: FontWeight.w700,
            fontSize: 13,
            color: t.textPrimary,
          ),
        ),
        const SizedBox(height: 8),
        TripNameFields(
          profile: _profile!,
          compact: true,
          onChanged: (next) => unawaited(_updateTripName(next)),
        ),
      ],
      const SizedBox(height: 14),
      LuxoraMomentChips(onMomentSelected: _send),
      const SizedBox(height: 12),
      Row(
        children: [
          Expanded(
            child: Listener(
              behavior: HitTestBehavior.opaque,
              onPointerDown: (_) => _onVoicePointerDown(l),
              onPointerUp: (_) => _onVoicePointerRelease(),
              onPointerCancel: (_) => _onVoicePointerRelease(),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                padding: const EdgeInsets.symmetric(vertical: 10),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  color: (_voiceListening ||
                          _voiceProcessing ||
                          _luxoraSpeaking ||
                          _isResearching)
                      ? t.accent.withValues(alpha: 0.12)
                      : null,
                  border: Border.all(
                    color: (_voiceListening ||
                            _voiceProcessing ||
                            _luxoraSpeaking ||
                            _isResearching)
                        ? t.accent.withValues(alpha: 0.55)
                        : t.accent.withValues(alpha: 0.25),
                  ),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        if (_voiceProcessing ||
                            (_isResearching && !_voiceListening))
                          SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: t.accent.withValues(alpha: 0.9),
                            ),
                          )
                        else
                          Icon(
                            _voiceListening
                                ? Icons.graphic_eq_rounded
                                : _luxoraSpeaking
                                    ? Icons.volume_up_rounded
                                    : Icons.mic_rounded,
                            size: 18,
                            color: t.accent.withValues(alpha: 0.9),
                          ),
                        const SizedBox(width: 8),
                        Flexible(
                          child: Text(
                            _voiceProcessing
                                ? l.conciergeVoiceProcessing
                                : _voiceListening
                                    ? l.conciergeVoiceListening
                                    : _isResearching
                                        ? (_researchStatusLabel ??
                                            ConciergeVoiceAcknowledgments
                                                .statusLooking(
                                              Localizations.localeOf(context)
                                                  .languageCode,
                                            ))
                                        : _luxoraSpeaking
                                            ? l.conciergeVoiceSpeaking
                                            : l.conciergeVoiceHold,
                            style: TextStyle(
                              fontSize: 13,
                              color: t.textMuted,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                    if (_voiceListening && !_voiceProcessing) ...[
                      const SizedBox(height: 4),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        child: Text(
                          _voicePartial.isEmpty
                              ? l.conciergeVoiceRelease
                              : _voicePartial,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 12,
                            height: 1.3,
                            color: _voicePartial.isEmpty
                                ? t.textMuted.withValues(alpha: 0.8)
                                : t.textPrimary,
                          ),
                        ),
                      ),
                      if (_voicePartial.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        TextButton(
                          onPressed: _voiceFinishing
                              ? null
                              : () => unawaited(_finishVoiceInput()),
                          child: Text(l.conciergeVoiceSend),
                        ),
                      ],
                    ],
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(width: 10),
          IconButton(
            tooltip: l.conciergeVoiceSettingsTitle,
            onPressed: () => ConciergeVoiceSettingsSheet.show(context),
            style: IconButton.styleFrom(
              backgroundColor: t.panelFill,
              foregroundColor: t.accent,
              side: BorderSide(color: t.accent.withValues(alpha: 0.25)),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            icon: const Icon(Icons.record_voice_over_rounded),
          ),
        ],
      ),
      const SizedBox(height: 16),
      Text(
        l.conciergeQuickPrompts,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.5,
          color: t.textMuted.withValues(alpha: 0.9),
        ),
      ),
      const SizedBox(height: 10),
      SizedBox(
        height: 122,
        child: IgnorePointer(
          ignoring: _isThinking,
          child: Opacity(
            opacity: _isThinking ? 0.45 : 1,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: primaryPrompts.length,
              separatorBuilder: (_, index) => const SizedBox(width: 10),
              itemBuilder: (context, i) {
                final chip = primaryPrompts[i];
                return SizedBox(
                  width: 176,
                  child: Material(
                    color: Colors.transparent,
                    child: InkWell(
                      onTap: () => _send(chip.prompt),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(16),
                          gradient: LinearGradient(
                            colors: [
                              t.accent.withValues(alpha: 0.15),
                              t.panelFill,
                            ],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          border: Border.all(
                            color: t.accent.withValues(alpha: 0.35),
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: t.accent.withValues(alpha: 0.07),
                              blurRadius: 14,
                            ),
                          ],
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Icon(
                              switch (i) {
                                0 => Icons.favorite_rounded,
                                1 => Icons.spa_rounded,
                                2 => Icons.family_restroom_rounded,
                                _ => Icons.explore_rounded,
                              },
                              color: t.accent.withValues(alpha: 0.95),
                              size: 20,
                            ),
                            Text(
                              chip.label,
                              style: const TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w700,
                                height: 1.2,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ),
      ),
      const SizedBox(height: 12),
      OutlinedButton.icon(
        onPressed: () => _showStyleRefineSheet(l),
        icon: const Icon(Icons.tune_rounded, size: 18),
        label: Text(l.conciergeRefineStyle),
        style: OutlinedButton.styleFrom(
          foregroundColor: t.textPrimary,
          side: BorderSide(
            color: LuxColors.gemAccent.withValues(alpha: 0.42),
          ),
          padding: const EdgeInsets.symmetric(vertical: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          backgroundColor: t.panelFill,
        ),
      ),
      if (activeStylePreview.isNotEmpty) ...[
        const SizedBox(height: 8),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: [
            for (final s in activeStylePreview)
              InputChip(
                label: Text(localizeStylePref(l, s)),
                onDeleted: () => _removeStylePref(s),
                labelStyle: const TextStyle(fontSize: 11),
                deleteIcon: const Icon(Icons.close, size: 14),
                backgroundColor: LuxColors.gemSurface.withValues(alpha: 0.86),
                side: BorderSide(
                  color: LuxColors.gemAccent.withValues(alpha: 0.35),
                ),
              ),
            if (_stylePrefs.length > activeStylePreview.length)
              Chip(
                label: Text('+${_stylePrefs.length - activeStylePreview.length}'),
                backgroundColor: t.panelFill,
              ),
          ],
        ),
      ],
      const SizedBox(height: 16),
    ];
  }

  Widget _buildMessageBubble(
    BuildContext context,
    LuxThemeTokens t,
    ConciergeBubble message,
  ) {
    final offers = message.offers ?? const <TicketDeal>[];
    return Align(
      alignment: message.user ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 10,
        ),
        constraints: BoxConstraints(
          maxWidth: MediaQuery.sizeOf(context).width * 0.86,
        ),
        decoration: BoxDecoration(
          color: message.user
              ? t.accent.withValues(alpha: 0.18)
              : t.panelFill,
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
