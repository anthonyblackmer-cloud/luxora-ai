import 'dart:async';

import 'package:flutter/material.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/discover_radius_controller.dart';
import 'package:luxora_ai/services/home_base_store.dart';
import 'package:luxora_ai/services/itinerary_option_ab_service.dart';
import 'package:luxora_ai/services/itinerary_option_ab_store.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/saved_places_storage.dart';
import 'package:luxora_ai/services/trip_profile_store.dart';
import 'package:luxora_ai/services/weather_service.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/glass_card.dart';
import 'package:luxora_ai/widgets/lux_button.dart';

/// Customer Option A/B — two complete itineraries from the unified intelligence pool.
class AgendaOptionAbCard extends StatefulWidget {
  const AgendaOptionAbCard({super.key});

  @override
  State<AgendaOptionAbCard> createState() => _AgendaOptionAbCardState();
}

class _AgendaOptionAbCardState extends State<AgendaOptionAbCard> {
  bool _busy = false;
  String? _error;

  Future<void> _generate() async {
    if (_busy) return;
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await PlacesRepository.instance.initialize();
      final cityId = CityPackRegistry.instance.active.cityId;
      final radius = DiscoverRadiusController.instance.radius;
      final pool = PlacesRepository.instance.placesWithinRadius(radius);
      final profile = TripProfileStore.instance.profile.value;
      final savedIds = SavedPlacesStorage.instance.savedIds.value;
      final homeId = HomeBaseStore.instance.placeId.value;
      final home =
          homeId == null ? null : PlacesRepository.instance.byId(homeId);
      final lat = home?.latitude ?? CityPackRegistry.instance.hubCenter.latitude;
      final lng =
          home?.longitude ?? CityPackRegistry.instance.hubCenter.longitude;
      final weather = await WeatherService.instance.fetch(lat, lng);
      final bundle = await ItineraryOptionAbService.generate(
        cityId: cityId,
        profile: profile,
        pool: pool,
        homeBase: home,
        savedIds: savedIds,
        rainLikely: weather?.rainLikely ?? false,
      );
      await ItineraryOptionAbStore.instance.setBundle(bundle);
      if (!mounted) return;
      setState(() {});
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _select(String option) async {
    await ItineraryOptionAbStore.instance.selectOption(option);
    if (!mounted) return;
    final l = context.l10n;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          option == 'B'
              ? 'Option B applied to Agenda'
              : 'Option A applied to Agenda',
        ),
        behavior: SnackBarBehavior.floating,
        action: SnackBarAction(
          label: l.navAgenda,
          onPressed: () {},
        ),
      ),
    );
    setState(() {});
  }

  Future<void> _regenPreferred() async {
    final store = ItineraryOptionAbStore.instance;
    final bundle = store.bundle;
    if (bundle == null || _busy) return;
    setState(() => _busy = true);
    try {
      await PlacesRepository.instance.initialize();
      final radius = DiscoverRadiusController.instance.radius;
      final pool = PlacesRepository.instance.placesWithinRadius(radius);
      final profile = TripProfileStore.instance.profile.value;
      final savedIds = SavedPlacesStorage.instance.savedIds.value;
      final homeId = HomeBaseStore.instance.placeId.value;
      final home =
          homeId == null ? null : PlacesRepository.instance.byId(homeId);
      final current =
          store.preferredOption == 'B' ? bundle.optionB : bundle.optionA;
      final next = ItineraryOptionAbService.regenerateKeepingLocks(
        current: current,
        profile: profile,
        pool: pool,
        homeBase: home,
        savedIds: savedIds,
        lockedPlaceIds: store.lockedPlaceIds,
        dayIndex: DateTime.now().millisecondsSinceEpoch % 40,
      );
      final updated = ItineraryOptionBundle(
        cityId: bundle.cityId,
        optionA: store.preferredOption == 'B' ? bundle.optionA : next,
        optionB: store.preferredOption == 'B' ? next : bundle.optionB,
        labelA: bundle.labelA,
        labelB: bundle.labelB,
        source: bundle.source,
        houseBundle: bundle.houseBundle,
        validationNotes: [
          ...bundle.validationNotes,
          'selective_regen_kept_locks',
        ],
      );
      await store.setBundle(updated);
      await store.selectOption(store.preferredOption);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    final store = ItineraryOptionAbStore.instance;

    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final b = store.bundle;
        return GlassCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Two itinerary options',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.w800,
                      color: tokens.textPrimary,
                    ),
              ),
              const SizedBox(height: 4),
              Text(
                'Both use the same destination intelligence. Pick one, mix stops, or regenerate unlocked parts.',
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: tokens.textMuted,
                      height: 1.35,
                    ),
              ),
              const SizedBox(height: 12),
              if (_error != null)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Text(
                    _error!,
                    style: TextStyle(color: tokens.accentSecondary, fontSize: 12),
                  ),
                ),
              if (b == null)
                LuxButton(
                  label: _busy ? 'Building options…' : 'Build Option A & B',
                  onPressed: _busy ? null : () => unawaited(_generate()),
                )
              else ...[
                _OptionSummary(
                  title: b.labelA,
                  stops: b.optionA.blocks.length,
                  miles: b.optionA.totalMiles,
                  selected: store.preferredOption == 'A',
                  onSelect: () => unawaited(_select('A')),
                ),
                const SizedBox(height: 8),
                _OptionSummary(
                  title: b.labelB,
                  stops: b.optionB.blocks.length,
                  miles: b.optionB.totalMiles,
                  selected: store.preferredOption == 'B',
                  onSelect: () => unawaited(_select('B')),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    OutlinedButton(
                      onPressed: _busy ? null : () => unawaited(_generate()),
                      child: const Text('Rebuild both'),
                    ),
                    OutlinedButton(
                      onPressed:
                          _busy ? null : () => unawaited(_regenPreferred()),
                      child: const Text('Regen unlocked'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  b.source == 'house_enriched'
                      ? 'House intelligence available · on-device Agenda sequencing'
                      : 'On-device options · works offline',
                  style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: tokens.textMuted,
                      ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}

class _OptionSummary extends StatelessWidget {
  const _OptionSummary({
    required this.title,
    required this.stops,
    required this.miles,
    required this.selected,
    required this.onSelect,
  });

  final String title;
  final int stops;
  final double miles;
  final bool selected;
  final VoidCallback onSelect;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return Material(
      color: selected
          ? tokens.accent.withValues(alpha: 0.12)
          : tokens.cardFill,
      borderRadius: BorderRadius.circular(12),
      child: InkWell(
        onTap: onSelect,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          child: Row(
            children: [
              Icon(
                selected ? Icons.check_circle : Icons.circle_outlined,
                color: selected ? tokens.accent : tokens.textMuted,
                size: 20,
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: Theme.of(context).textTheme.titleSmall?.copyWith(
                            fontWeight: FontWeight.w700,
                            color: tokens.textPrimary,
                          ),
                    ),
                    Text(
                      '$stops stops · ${miles.toStringAsFixed(1)} mi loop',
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                            color: tokens.textMuted,
                          ),
                    ),
                  ],
                ),
              ),
              Text(
                selected ? 'Active' : 'Use',
                style: TextStyle(
                  color: selected ? tokens.accent : tokens.textMuted,
                  fontWeight: FontWeight.w700,
                  fontSize: 12,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
