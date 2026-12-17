import 'package:flutter/material.dart';
import 'package:luxora_ai/l10n/app_localizations.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/trip_profile.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/discover_radius_controller.dart';
import 'package:luxora_ai/services/freemium_limits.dart';
import 'package:luxora_ai/services/freemium_service.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/stay_dining_catalog_service.dart';
import 'package:luxora_ai/services/trip_profile_store.dart';
import 'package:luxora_ai/theme/lux_breakpoints.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/destination_search_sheet.dart';
import 'package:luxora_ai/widgets/discover_radius_selector.dart';
import 'package:luxora_ai/widgets/discover_scope_banner.dart';
import 'package:luxora_ai/widgets/lux_responsive_frame.dart';
import 'package:luxora_ai/widgets/lux_secondary_app_bar.dart';
import 'package:luxora_ai/widgets/restaurant_editorial_card.dart';
import 'package:luxora_ai/widgets/stay_dining/categorized_browse_section.dart';

/// Premium restaurant discovery — editorial collections plus full catalog search.
class RestaurantsScreen extends StatefulWidget {
  const RestaurantsScreen({super.key, this.embedded = false});

  final bool embedded;

  @override
  State<RestaurantsScreen> createState() => _RestaurantsScreenState();
}

class _RestaurantsScreenState extends State<RestaurantsScreen> {
  RestaurantDiscoveryCollection _collection =
      RestaurantDiscoveryCollection.romantic;
  RestaurantBrowseCategory? _filter;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    final compact = luxIsTablet(context);

    final body = ListenableBuilder(
      listenable: Listenable.merge([
        CityPackRegistry.instance,
        DiscoverRadiusController.instance,
        PlacesRepository.instance,
      ]),
      builder: (context, _) {
        return ValueListenableBuilder<TripProfile?>(
          valueListenable: TripProfileStore.instance.profile,
          builder: (context, profile, _) {
            final trip = profile ?? const TripProfile();
            final collectionPlaces = _filter == null
                ? StayDiningCatalogService.restaurantsForCollection(
                    collection: _collection,
                    profile: trip,
                  )
                : StayDiningCatalogService.restaurantsForCategory(
                    category: _filter!,
                    profile: trip,
                  );
            final preview = FreemiumService.previewSlice(
              collectionPlaces,
              FreemiumUnlockTrigger.restaurantsPreview,
            );

            return ListView(
              shrinkWrap: widget.embedded,
              physics: widget.embedded
                  ? const NeverScrollableScrollPhysics()
                  : const AlwaysScrollableScrollPhysics(),
              padding: EdgeInsets.fromLTRB(
                compact ? 16 : 20,
                widget.embedded ? 0 : 8,
                compact ? 16 : 20,
                24,
              ),
              children: [
                if (!widget.embedded) ...[
                  Text(
                    l.restaurantsPageTitle,
                    style: Theme.of(context)
                        .textTheme
                        .headlineMedium
                        ?.copyWith(fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    l.restaurantsPageSubtitle,
                    style: TextStyle(
                      color: tokens.textMuted,
                      height: 1.4,
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(height: 14),
                ],
                DestinationSearchBar(
                  hint: l.browseSearchAllRestaurants,
                  initialFilter: PlaceSearchFilter.restaurants,
                ),
                const SizedBox(height: 14),
                Text(
                  l.restaurantCollectionsTitle,
                  style: TextStyle(
                    fontSize: 11,
                    letterSpacing: 1.6,
                    fontWeight: FontWeight.w700,
                    color: tokens.accent,
                  ),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final collection
                        in RestaurantDiscoveryCollection.values)
                      ChoiceChip(
                        label: Text(_collectionLabel(l, collection)),
                        selected: _filter == null && _collection == collection,
                        onSelected: (_) => setState(() {
                          _filter = null;
                          _collection = collection;
                        }),
                      ),
                  ],
                ),
                const SizedBox(height: 8),
                ExpansionTile(
                  tilePadding: EdgeInsets.zero,
                  title: Text(l.ticketFilterLabel),
                  children: [
                    Align(
                      alignment: Alignment.centerLeft,
                      child: Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final cat in RestaurantBrowseCategory.values)
                            FilterChip(
                              label: Text(_filterLabel(l, cat)),
                              selected: _filter == cat,
                              onSelected: (selected) => setState(() {
                                _filter = selected ? cat : null;
                              }),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 8),
                  ],
                ),
                const SizedBox(height: 8),
                if (preview.isEmpty)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 24),
                    child: Text(
                      l.browseCategoryEmpty,
                      style: TextStyle(color: tokens.textMuted),
                    ),
                  )
                else
                  for (final place in preview)
                    RestaurantEditorialCard(place: place),
                const SizedBox(height: 8),
                const DiscoverRadiusSelector(),
                const SizedBox(height: 12),
                const DiscoverScopeBanner(),
                const SizedBox(height: 16),
                CategorizedRestaurantSection(profile: trip, compact: true),
              ],
            );
          },
        );
      },
    );

    if (widget.embedded) return body;

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: LuxSecondaryAppBar(title: l.navRestaurants),
      body: SafeArea(
        top: false,
        child: LuxResponsiveFrame(child: body),
      ),
    );
  }

  String _collectionLabel(
    AppLocalizations l,
    RestaurantDiscoveryCollection collection,
  ) {
    return switch (collection) {
      RestaurantDiscoveryCollection.romantic => l.restaurantCollectionRomantic,
      RestaurantDiscoveryCollection.localFavorites =>
        l.restaurantCollectionLocalFavorites,
      RestaurantDiscoveryCollection.family => l.restaurantCollectionFamily,
      RestaurantDiscoveryCollection.fineDining =>
        l.restaurantCollectionFineDining,
      RestaurantDiscoveryCollection.budget => l.restaurantCollectionBudget,
      RestaurantDiscoveryCollection.daypart => l.restaurantCollectionDaypart,
    };
  }

  String _filterLabel(AppLocalizations l, RestaurantBrowseCategory cat) {
    return switch (cat) {
      RestaurantBrowseCategory.recommended => l.browseCatRecommended,
      RestaurantBrowseCategory.themeParkDining => l.browseCatThemeParkDining,
      RestaurantBrowseCategory.budgetFriendly => l.browseCatBudgetFriendly,
      RestaurantBrowseCategory.upscaleFineDining => l.browseCatUpscaleDining,
    };
  }
}
