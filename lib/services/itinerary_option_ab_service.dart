import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:latlong2/latlong.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/day_flow_planner.dart';
import 'package:luxora_ai/services/day_flow_rerouter.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:luxora_ai/services/luxora_intelligence_cutover.dart';
import 'package:luxora_ai/util/place_distance.dart';

/// Two complete itinerary alternatives for the same traveler requirements.
///
/// Both options use the unified Places pool (curated + OSM + verified intel-*).
/// Personalities differ by pacing / geography emphasis — never a permanent
/// "A = parks, B = local" lock.
class ItineraryOptionBundle {
  const ItineraryOptionBundle({
    required this.cityId,
    required this.optionA,
    required this.optionB,
    required this.labelA,
    required this.labelB,
    required this.source,
    this.houseBundle,
    this.validationNotes = const [],
  });

  final String cityId;
  final DayFlow optionA;
  final DayFlow optionB;
  final String labelA;
  final String labelB;
  final String source; // on_device | house_enriched | house_unavailable_fallback
  final Map<String, dynamic>? houseBundle;
  final List<String> validationNotes;

  bool get distinct {
    final a = optionA.orderedPlaceIds.join('|');
    final b = optionB.orderedPlaceIds.join('|');
    return a.isNotEmpty && b.isNotEmpty && a != b;
  }
}

/// Customer-facing Option A/B: review, select, lock, swap, mix, regenerate.
abstract final class ItineraryOptionAbService {
  /// Build two independently valid alternatives for [profile].
  static Future<ItineraryOptionBundle> generate({
    required String cityId,
    required TripProfile? profile,
    required List<LuxPlace> pool,
    LuxPlace? homeBase,
    Set<String> savedIds = const {},
    bool rainLikely = false,
    bool tryHouse = true,
  }) async {
    final notes = <String>[];
    Map<String, dynamic>? house;

    if (tryHouse &&
        HouseApiConfig.isConfigured &&
        LuxoraIntelligenceCutover.dayFlowAgendaProductionEnabled) {
      house = await _fetchHouseBundle(cityId: cityId, profile: profile);
      if (house != null) {
        notes.add('house_option_ab_available');
      } else {
        notes.add('house_option_ab_unavailable_using_on_device');
      }
    }

    // On-device dual DayFlow — both respect the same profile; different seeds.
    var flowA = DayFlowPlanner.plan(
      profile: profile,
      pool: pool,
      homeBase: homeBase,
      savedIds: savedIds,
      dayIndex: 0,
    );
    final excludeA = flowA.orderedPlaceIds.toSet();
    var flowB = DayFlowPlanner.plan(
      profile: profile,
      pool: pool,
      homeBase: homeBase,
      savedIds: savedIds,
      excludePlaceIds: excludeA,
      dayIndex: 13,
    );

    if (rainLikely) {
      flowA = DayFlowRerouter.apply(
        flow: flowA,
        pool: pool,
        profile: profile,
        rainLikely: true,
        savedIds: savedIds,
      ).flow;
      flowB = DayFlowRerouter.apply(
        flow: flowB,
        pool: pool,
        profile: profile,
        rainLikely: true,
        savedIds: savedIds,
      ).flow;
      notes.add('rain_aware_reroute_applied');
    }

    flowA = _softValidateFlow(flowA, notes, 'A');
    flowB = _softValidateFlow(flowB, notes, 'B');

    if (flowA.orderedPlaceIds.join('|') == flowB.orderedPlaceIds.join('|')) {
      flowB = DayFlowPlanner.plan(
        profile: profile,
        pool: pool,
        homeBase: homeBase,
        savedIds: savedIds,
        excludePlaceIds: flowA.orderedPlaceIds.toSet(),
        dayIndex: 29,
      );
      notes.add('option_b_regenerated_for_distinctness');
    }

    return ItineraryOptionBundle(
      cityId: cityId,
      optionA: flowA,
      optionB: flowB,
      labelA: _labelFor(flowA, secondary: false),
      labelB: _labelFor(flowB, secondary: true),
      source: house != null ? 'house_enriched' : 'on_device',
      houseBundle: house,
      validationNotes: notes,
    );
  }

  /// Swap one unlocked stop with a nearby alternative from the unified pool.
  static DayFlow swapActivity({
    required DayFlow flow,
    required int blockIndex,
    required List<LuxPlace> pool,
    required TripProfile? profile,
    Set<String> lockedPlaceIds = const {},
    Set<String> savedIds = const {},
  }) {
    if (blockIndex < 0 || blockIndex >= flow.blocks.length) return flow;
    final block = flow.blocks[blockIndex];
    if (lockedPlaceIds.contains(block.place.id)) return flow;

    final used = {for (final b in flow.blocks) b.place.id};
    used.remove(block.place.id);
    final cursor = LatLng(block.place.latitude, block.place.longitude);
    final alt = _nearestCompatible(
      pool: pool,
      used: used,
      near: cursor,
      category: block.place.category,
      preferIndoor: false,
    );
    if (alt == null) return flow;

    final blocks = [...flow.blocks];
    blocks[blockIndex] = DayBlock(
      phase: block.phase,
      place: alt,
      reason: block.reason,
    );
    return _rebuildFlow(flow, blocks);
  }

  /// Mix selected place IDs from A and B into one day (order preserved).
  static DayFlow mixFromBoth({
    required DayFlow optionA,
    required DayFlow optionB,
    required List<String> preferredPlaceIds,
    LuxPlace? homeBase,
  }) {
    final byId = <String, DayBlock>{
      for (final b in optionA.blocks) b.place.id: b,
      for (final b in optionB.blocks) b.place.id: b,
    };
    final blocks = <DayBlock>[];
    for (final id in preferredPlaceIds) {
      final b = byId[id];
      if (b != null) blocks.add(b);
    }
    if (blocks.isEmpty) return optionA;
    return _rebuildFlow(
      DayFlow(
        blocks: blocks,
        start: homeBase != null
            ? LatLng(homeBase.latitude, homeBase.longitude)
            : optionA.start,
        totalMiles: 0,
        homeBase: homeBase ?? optionA.homeBase,
        emphases: optionA.emphases,
      ),
      blocks,
    );
  }

  /// Regenerate while keeping locked place IDs.
  static DayFlow regenerateKeepingLocks({
    required DayFlow current,
    required TripProfile? profile,
    required List<LuxPlace> pool,
    LuxPlace? homeBase,
    Set<String> savedIds = const {},
    Set<String> lockedPlaceIds = const {},
    int dayIndex = 17,
    bool rainLikely = false,
  }) {
    final lockedBlocks =
        current.blocks.where((b) => lockedPlaceIds.contains(b.place.id)).toList();
    var fresh = DayFlowPlanner.plan(
      profile: profile,
      pool: pool,
      homeBase: homeBase,
      savedIds: savedIds,
      excludePlaceIds: lockedPlaceIds,
      dayIndex: dayIndex,
    );
    if (rainLikely) {
      fresh = DayFlowRerouter.apply(
        flow: fresh,
        pool: pool,
        profile: profile,
        rainLikely: true,
        savedIds: savedIds,
      ).flow;
    }
    if (lockedBlocks.isEmpty) return fresh;

    final used = {for (final b in lockedBlocks) b.place.id};
    final merged = [...lockedBlocks];
    for (final b in fresh.blocks) {
      if (used.contains(b.place.id)) continue;
      if (merged.length >= (current.blocks.isEmpty ? 6 : current.blocks.length)) {
        break;
      }
      merged.add(b);
      used.add(b.place.id);
    }
    return _rebuildFlow(current, merged);
  }

  static DayFlow _rebuildFlow(DayFlow template, List<DayBlock> blocks) {
    var miles = 0.0;
    var prev = template.start;
    for (final b in blocks) {
      final here = LatLng(b.place.latitude, b.place.longitude);
      miles += PlaceDistance.milesBetween(prev, here);
      prev = here;
    }
    return DayFlow(
      blocks: blocks,
      start: template.start,
      totalMiles: miles,
      homeBase: template.homeBase,
      emphases: template.emphases,
    );
  }

  static DayFlow _softValidateFlow(
    DayFlow flow,
    List<String> notes,
    String tag,
  ) {
    if (flow.isEmpty) {
      notes.add('option_${tag}_empty');
      return flow;
    }
    final seen = <String>{};
    final blocks = <DayBlock>[];
    for (final b in flow.blocks) {
      if (seen.contains(b.place.id)) {
        notes.add('option_${tag}_removed_duplicate_${b.place.id}');
        continue;
      }
      seen.add(b.place.id);
      blocks.add(b);
    }
    if (blocks.length == flow.blocks.length) return flow;
    return _rebuildFlow(flow, blocks);
  }

  static String _labelFor(DayFlow flow, {required bool secondary}) {
    if (flow.isEmpty) return secondary ? 'Option B' : 'Option A';
    final denser = flow.totalMiles < 18;
    if (!secondary) {
      return denser ? 'Option A · compact day' : 'Option A · wider loop';
    }
    return denser ? 'Option B · compact alternate' : 'Option B · different route';
  }

  static LuxPlace? _nearestCompatible({
    required List<LuxPlace> pool,
    required Set<String> used,
    required LatLng near,
    required LuxPlaceCategory category,
    required bool preferIndoor,
  }) {
    LuxPlace? best;
    var bestMiles = double.infinity;
    for (final p in pool) {
      if (used.contains(p.id)) continue;
      if (p.category != category &&
          !(category == LuxPlaceCategory.dining &&
              p.category == LuxPlaceCategory.romantic)) {
        continue;
      }
      if (preferIndoor &&
          p.moodTags.any((t) => t.toLowerCase().contains('outdoor-only'))) {
        continue;
      }
      final m = PlaceDistance.milesBetween(
        near,
        LatLng(p.latitude, p.longitude),
      );
      if (m < bestMiles && m < 18) {
        bestMiles = m;
        best = p;
      }
    }
    return best;
  }

  static Future<Map<String, dynamic>?> _fetchHouseBundle({
    required String cityId,
    required TripProfile? profile,
  }) async {
    try {
      final uri = HouseApiConfig.intelligenceItineraryUri();
      final body = jsonEncode({
        'cityId': cityId,
        'profile': {
          if (profile != null) ...{
            'tripFeel': profile.tripFeel,
            'pace': profile.pace.name,
            'cityId': profile.cityId,
          },
        },
        'days': 2,
      });
      final res = await http
          .post(
            uri,
            headers: HouseApiConfig.headers(jsonBody: true),
            body: body,
          )
          .timeout(const Duration(seconds: 8));
      if (res.statusCode < 200 || res.statusCode >= 300) return null;
      final decoded = jsonDecode(res.body);
      if (decoded is Map<String, dynamic>) return decoded;
      return null;
    } catch (_) {
      return null;
    }
  }
}
