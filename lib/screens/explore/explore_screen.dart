import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:luxora_ai/l10n/catalog_localizer.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/screens/experiences/feed_list.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/discover_radius_controller.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/unsplash_photo_registry.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/attraction_detail_sheet.dart';
import 'package:luxora_ai/widgets/lux_place_image.dart';

class ExploreScreen extends StatelessWidget {
  const ExploreScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    return ListenableBuilder(
      listenable: Listenable.merge([
        CityPackRegistry.instance,
        PlacesRepository.instance,
        UnsplashPhotoRegistry.instance,
        DiscoverRadiusController.instance,
      ]),
      builder: (context, _) {
        final pack = CityPackRegistry.instance.active;
        final radius = DiscoverRadiusController.instance.radius;
        final pool = PlacesRepository.instance.placesWithinRadius(radius);
        final seen = <String>{};
        return SafeArea(
          child: CustomScrollView(
            slivers: [
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
                sliver: SliverToBoxAdapter(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l.exploreKicker(pack.cityName.toUpperCase()),
                        style: TextStyle(
                          fontSize: 11,
                          letterSpacing: 2.0,
                          fontWeight: FontWeight.w700,
                          color: tokens.accent,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        l.exploreHeadline,
                        style:
                            Theme.of(context).textTheme.headlineSmall?.copyWith(
                                  color: tokens.textPrimary,
                                  fontWeight: FontWeight.w600,
                                  height: 1.15,
                                ),
                      ),
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          _ExploreChip(
                            label: l.homeHiddenGems,
                            onPressed: () => context.push('/gems'),
                          ),
                          _ExploreChip(
                            label: l.homeDining,
                            onPressed: () => context.push('/restaurants'),
                          ),
                          _ExploreChip(
                            label: l.homeStays,
                            onPressed: () => context.push('/stays'),
                          ),
                          _ExploreChip(
                            label: l.navMap,
                            onPressed: () => context.push('/map'),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              ..._section(
                context,
                title: l.exploreSectionAttractions,
                places: _take(
                  pool.where((p) =>
                      p.category == LuxPlaceCategory.family ||
                      p.category == LuxPlaceCategory.adventure ||
                      p.moodTags.any((t) => t.toLowerCase() == 'iconic')),
                  seen,
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 4),
                sliver: SliverToBoxAdapter(
                  child: Text(
                    l.exploreSectionLiveIntel,
                    style: TextStyle(
                      fontSize: 11,
                      letterSpacing: 1.6,
                      fontWeight: FontWeight.w700,
                      color: tokens.accent,
                    ),
                  ),
                ),
              ),
              const SliverToBoxAdapter(
                child: FeedList(embedded: true),
              ),
              ..._section(
                context,
                title: l.exploreSectionHiddenGems,
                places: _gems(pool, seen),
              ),
              ..._section(
                context,
                title: l.exploreSectionEntertainment,
                places: _take(
                  pool.where((p) =>
                      p.moodTags.any((t) =>
                          t.toLowerCase() == 'trending' ||
                          t.toLowerCase() == 'iconic') &&
                      p.category != LuxPlaceCategory.dining),
                  seen,
                ),
              ),
              ..._section(
                context,
                title: l.exploreSectionOutdoor,
                places: _take(
                  pool.where((p) =>
                      p.category == LuxPlaceCategory.nature ||
                      p.category == LuxPlaceCategory.springs ||
                      p.category == LuxPlaceCategory.beach ||
                      p.category == LuxPlaceCategory.adventure),
                  seen,
                ),
              ),
              ..._section(
                context,
                title: l.exploreSectionNightlife,
                places: _take(
                  pool.where((p) => p.category == LuxPlaceCategory.nightlife),
                  seen,
                ),
              ),
              ..._section(
                context,
                title: l.exploreSectionDining,
                places: _take(
                  pool.where((p) =>
                      p.category == LuxPlaceCategory.dining ||
                      p.category == LuxPlaceCategory.romantic),
                  seen,
                ),
              ),
              ..._section(
                context,
                title: l.exploreSectionDestination(pack.cityName),
                places: _destinationSpecific(
                  pool,
                  pack.featuredExperienceIds,
                  seen,
                ),
              ),
              const SliverToBoxAdapter(child: SizedBox(height: 24)),
            ],
          ),
        );
      },
    );
  }

  List<Widget> _section(
    BuildContext context, {
    required String title,
    required List<LuxPlace> places,
  }) {
    if (places.isEmpty) return const [];
    final tokens = luxThemeTokensOf(context);
    return [
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(20, 14, 20, 8),
        sliver: SliverToBoxAdapter(
          child: Text(
            title,
            style: TextStyle(
              fontSize: 11,
              letterSpacing: 1.6,
              fontWeight: FontWeight.w700,
              color: tokens.accent,
            ),
          ),
        ),
      ),
      SliverPadding(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        sliver: SliverList.separated(
          itemCount: places.length,
          separatorBuilder: (_, _) => const SizedBox(height: 12),
          itemBuilder: (context, index) =>
              _ExploreEditorialCard(place: places[index]),
        ),
      ),
    ];
  }

  List<LuxPlace> _take(
    Iterable<LuxPlace> places,
    Set<String> seen, {
    int limit = 4,
  }) {
    final out = <LuxPlace>[];
    for (final place in places) {
      if (seen.contains(place.id)) continue;
      if (HomePhotography.isClosedVenue(place)) continue;
      seen.add(place.id);
      out.add(place);
      if (out.length >= limit) break;
    }
    return out;
  }

  List<LuxPlace> _gems(List<LuxPlace> pool, Set<String> seen) {
    final ids = CityPackRegistry.instance.gemPlaceIds.values.toSet();
    return _take(pool.where((p) => ids.contains(p.id)), seen);
  }

  List<LuxPlace> _destinationSpecific(
    List<LuxPlace> pool,
    List<String> featuredIds,
    Set<String> seen,
  ) {
    final repo = PlacesRepository.instance;
    final featured = <LuxPlace>[
      for (final id in featuredIds)
        if (repo.byId(id) case final place?) place,
    ];
    if (featured.isNotEmpty && featured.length <= 12) {
      return _take(featured, seen);
    }
    return _take(pool.where((p) => p.source != LuxPlaceSource.osm), seen);
  }
}

class _ExploreChip extends StatelessWidget {
  const _ExploreChip({required this.label, required this.onPressed});

  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return ActionChip(
      label: Text(label),
      onPressed: onPressed,
      backgroundColor: tokens.cardFill,
      side: BorderSide(color: tokens.accent.withValues(alpha: 0.28)),
      labelStyle: TextStyle(
        color: tokens.textPrimary,
        fontWeight: FontWeight.w600,
      ),
    );
  }
}

class _ExploreEditorialCard extends StatelessWidget {
  const _ExploreEditorialCard({required this.place});

  final LuxPlace place;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    final authentic = HomePhotography.placeHasAuthenticPhoto(place);
    final subtitle = [
      catalogText(context, place.category.name),
      place.location,
    ].where((s) => s.trim().isNotEmpty).join(' · ');
    return Material(
      color: tokens.cardFill,
      borderRadius: BorderRadius.circular(18),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: () => showAttractionDetailSheet(context, place: place),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ClipRRect(
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(18),
              ),
              child: SizedBox(
                height: 168,
                child: authentic
                    ? LuxPlaceImage(
                        place: place,
                        presentation: LuxImagePresentation.feedHero,
                      )
                    : ColoredBox(
                        color: tokens.bgSecondary,
                        child: Icon(
                          Icons.place_outlined,
                          color: tokens.accent,
                          size: 28,
                        ),
                      ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    catalogText(context, place.title),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 17,
                      color: tokens.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    subtitle,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: tokens.textMuted,
                      fontSize: 12,
                      height: 1.3,
                    ),
                  ),
                  if (place.description.trim().isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Text(
                      catalogText(context, place.description),
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        color: tokens.textMuted,
                        fontSize: 13,
                        height: 1.35,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
