import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:luxora_ai/l10n/app_localizations.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/my_savings_store.dart';
import 'package:luxora_ai/services/savings_presentation_policy.dart';
import 'package:luxora_ai/services/savings_telemetry_service.dart';
import 'package:luxora_ai/services/ticket_deals_repository.dart';
import 'package:luxora_ai/services/ticket_savings_service.dart';
import 'package:luxora_ai/services/trip_profile_store.dart';
import 'package:luxora_ai/theme/lux_breakpoints.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/glass_card.dart';
import 'package:luxora_ai/widgets/lux_responsive_frame.dart';
import 'package:luxora_ai/widgets/lux_secondary_app_bar.dart';
import 'package:luxora_ai/widgets/savings/savings_offer_detail_sheet.dart';
import 'package:luxora_ai/widgets/ticket_deal_card.dart';

/// Customer-facing Savings Center — live house offers + My Savings.
class SavingsCenterScreen extends StatefulWidget {
  const SavingsCenterScreen({super.key});

  @override
  State<SavingsCenterScreen> createState() => _SavingsCenterScreenState();
}

class _SavingsCenterScreenState extends State<SavingsCenterScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  SavingsCenterFilter _filter = SavingsCenterFilter.all;
  TicketDealSort _sort = TicketDealSort.highestSavings;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 2, vsync: this);
    unawaited(MySavingsStore.instance.load());
    unawaited(SavingsTelemetryService.record(
      kind: 'center_open',
      cityId: CityPackRegistry.instance.active.cityId,
    ));
    unawaited(
      TicketDealsRepository.instance.refresh(
        cityId: CityPackRegistry.instance.active.cityId,
      ),
    );
  }

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  List<TicketDeal> _allVerified() =>
      SavingsPresentationPolicy.verifiedDeals();

  List<TicketDeal> _applyFilter(
    List<TicketDeal> deals,
    SavingsCenterFilter filter,
  ) {
    final now = DateTime.now();
    return switch (filter) {
      SavingsCenterFilter.all => deals,
      SavingsCenterFilter.nearby =>
        TicketSavingsService.sort(deals, TicketDealSort.closestToMe)
            .take(40)
            .toList(),
      SavingsCenterFilter.accommodation =>
        deals.where((d) => d.category == TicketDealCategory.accommodation).toList(),
      SavingsCenterFilter.dining =>
        deals.where((d) => d.category == TicketDealCategory.diningExperiences).toList(),
      SavingsCenterFilter.attractions => deals
          .where((d) =>
              d.category == TicketDealCategory.attractions ||
              d.category == TicketDealCategory.themeParks ||
              d.category == TicketDealCategory.waterParks ||
              d.category == TicketDealCategory.tours ||
              d.category == TicketDealCategory.museumsCulture)
          .toList(),
      SavingsCenterFilter.recreation =>
        deals.where((d) => d.category == TicketDealCategory.recreation).toList(),
      SavingsCenterFilter.entertainment =>
        deals.where((d) => d.category == TicketDealCategory.entertainment).toList(),
      SavingsCenterFilter.transport =>
        deals.where((d) => d.category == TicketDealCategory.transport).toList(),
      SavingsCenterFilter.shopping =>
        deals.where((d) => d.category == TicketDealCategory.shopping).toList(),
      SavingsCenterFilter.family => deals
          .where((d) =>
              d.category == TicketDealCategory.familyActivities ||
              d.familyFriendly)
          .toList(),
      SavingsCenterFilter.freeExperiences => deals
          .where(SavingsPresentationPolicy.isFreeOrComplimentary)
          .toList(),
      SavingsCenterFilter.eligibility =>
        deals.where((d) => d.eligibility != null && d.eligibility!.isNotEmpty).toList(),
      // Never pad with unrelated deals — empty means hide this chip.
      SavingsCenterFilter.newlyDiscovered => () {
          final cut = now.subtract(const Duration(days: 14));
          return deals
              .where((d) =>
                  d.lastVerifiedAt != null && d.lastVerifiedAt!.isAfter(cut))
              .toList();
        }(),
      SavingsCenterFilter.expiring =>
        deals.where((d) => d.isExpiringSoon).toList(),
    };
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final compact = luxIsTablet(context);
    final cityName = CityPackRegistry.instance.active.cityName;

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: LuxSecondaryAppBar(title: l.savingsCenterTitle),
      body: SafeArea(
        top: false,
        child: LuxResponsiveFrame(
          child: Column(
            children: [
              TabBar(
                controller: _tabs,
                indicatorColor: LuxColors.gold,
                labelColor: LuxColors.gold,
                unselectedLabelColor: LuxColors.stone400,
                tabs: [
                  Tab(text: l.savingsCenterBrowse),
                  Tab(text: l.savingsCenterMySavings),
                ],
              ),
              Expanded(
                child: TabBarView(
                  controller: _tabs,
                  children: [
                    _buildBrowse(
                      context,
                      compact,
                      cityName,
                      l.ticketSavingsSubtitle,
                    ),
                    _buildMySavings(context, compact),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildBrowse(
    BuildContext context,
    bool compact,
    String cityName,
    String subtitle,
  ) {
    return ListenableBuilder(
      listenable: Listenable.merge([
        TicketDealsRepository.instance,
        CityPackRegistry.instance,
      ]),
      builder: (context, _) {
        final l = context.l10n;
        final profile = TripProfileStore.instance.profile.value;
        final adults = profile?.adults ?? 2;
        final kids = profile?.kids ?? 0;
        final allVerified = _allVerified();
        final coverage = SavingsPresentationPolicy.coverageFor();
        final visibleFilters =
            SavingsPresentationPolicy.nonEmptyFilters(allVerified);
        // Drop selection if that category emptied after a remote refresh.
        final activeFilter = visibleFilters.contains(_filter)
            ? _filter
            : SavingsCenterFilter.all;
        if (activeFilter != _filter) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) setState(() => _filter = activeFilter);
          });
        }
        final deals = _applyFilter(allVerified, activeFilter);
        final sorted = TicketSavingsService.sort(deals, _sort);
        final cityId = CityPackRegistry.instance.active.cityId;
        final repo = TicketDealsRepository.instance;
        final updated = repo.updatedAtFor(cityId);
        final showFilters =
            SavingsPresentationPolicy.showBrowseFilters() &&
                visibleFilters.length > 1;
        final showSort = SavingsPresentationPolicy.showSortControls();
        final showMarketing =
            SavingsPresentationPolicy.showMarketingSubtitle();

        return RefreshIndicator(
          onRefresh: () async {
            await repo.refresh(cityId: cityId);
            unawaited(SavingsTelemetryService.record(
              kind: 'center_refresh',
              cityId: cityId,
            ));
            if (mounted) setState(() {});
          },
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: EdgeInsets.all(compact ? 16 : 20),
            children: [
              if (coverage == SavingsCoverage.substantial) ...[
                Text(
                  l.savingsCenterEyebrow,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 2.5,
                    color: LuxColors.gold.withValues(alpha: 0.85),
                  ),
                ),
                const SizedBox(height: 6),
              ],
              Text(
                cityName,
                style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      color: LuxColors.cream,
                    ),
              ),
              const SizedBox(height: 6),
              if (coverage != SavingsCoverage.none || showMarketing)
                Text(
                  showMarketing ? subtitle : l.savingsCenterLimitedBody,
                  style: TextStyle(
                    color: LuxColors.stone300,
                    height: 1.4,
                    fontSize: 13,
                  ),
                ),
              if (coverage != SavingsCoverage.none) ...[
                const SizedBox(height: 8),
                Text(
                  updated != null
                      ? l.savingsCenterLiveUpdated(
                          DateFormat.MMMd().add_jm().format(updated.toLocal()),
                          repo.sourceLabelFor(cityId),
                        )
                      : l.savingsCenterPullToRefresh,
                  style: TextStyle(
                    color: LuxColors.stone500,
                    fontSize: 11.5,
                  ),
                ),
              ],
              if (repo.lastRefreshError != null)
                Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    l.savingsCenterRefreshIssue,
                    style: TextStyle(
                      color: LuxColors.sunset.withValues(alpha: 0.9),
                      fontSize: 12,
                    ),
                  ),
                ),
              if (showFilters) ...[
                const SizedBox(height: 14),
                SizedBox(
                  height: 40,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    children: [
                      for (final f in visibleFilters)
                        Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: ChoiceChip(
                            label: Text(_filterLabel(context, f)),
                            selected: activeFilter == f,
                            onSelected: (_) {
                              setState(() => _filter = f);
                              unawaited(SavingsTelemetryService.record(
                                kind: 'filter_applied',
                                cityId: cityId,
                                meta: {'filter': f.name},
                              ));
                            },
                            selectedColor:
                                LuxColors.gold.withValues(alpha: 0.25),
                            labelStyle: TextStyle(
                              color: activeFilter == f
                                  ? LuxColors.cream
                                  : LuxColors.stone300,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                            backgroundColor: LuxColors.gemSurface,
                          ),
                        ),
                    ],
                  ),
                ),
              ],
              if (showSort) ...[
                const SizedBox(height: 10),
                DropdownButtonHideUnderline(
                  child: DropdownButton<TicketDealSort>(
                    value: _sort,
                    dropdownColor: LuxColors.gemSurface,
                    style:
                        const TextStyle(color: LuxColors.cream, fontSize: 13),
                    items: [
                      for (final s in TicketDealSort.values)
                        DropdownMenuItem(
                          value: s,
                          child: Text(_sortLabel(l, s)),
                        ),
                    ],
                    onChanged: (v) {
                      if (v == null) return;
                      setState(() => _sort = v);
                    },
                  ),
                ),
              ],
              const SizedBox(height: 8),
              if (sorted.isEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 18),
                  child: GlassCard(
                    glow: false,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          l.savingsCenterEmptyTitle,
                          style: const TextStyle(
                            color: LuxColors.cream,
                            fontSize: 20,
                            fontWeight: FontWeight.w700,
                            height: 1.25,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          l.savingsCenterEmptyFilter,
                          style: const TextStyle(
                            color: LuxColors.stone300,
                            fontSize: 14,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 16),
                        FilledButton(
                          onPressed: () => context.go('/discover'),
                          child: Text(l.savingsCenterExploreCta),
                        ),
                        const SizedBox(height: 12),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            ActionChip(
                              label: Text(l.homeDining),
                              onPressed: () => context.push('/restaurants'),
                            ),
                            ActionChip(
                              label: Text(l.homeStays),
                              onPressed: () => context.push('/stays'),
                            ),
                            ActionChip(
                              label: Text(l.navMap),
                              onPressed: () => context.push('/map'),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                )
              else
                for (final deal in sorted.take(40))
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: TicketDealCard(
                      deal: deal,
                      familySavingsUsd: TicketSavingsService.familySavingsUsd(
                        deal: deal,
                        adults: adults,
                        kids: kids,
                      ),
                      onTap: () => showSavingsOfferDetailSheet(
                        context,
                        deal: deal,
                      ),
                    ),
                  ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildMySavings(BuildContext context, bool compact) {
    final l = context.l10n;
    return ListenableBuilder(
      listenable: MySavingsStore.instance,
      builder: (context, _) {
        final store = MySavingsStore.instance;
        final active = store.active;
        final expiring = store.expiringSoon;
        final redeemed = store.redeemed;
        final confirmed = store.customerConfirmedSavingsUsd;

        return ListView(
          padding: EdgeInsets.all(compact ? 16 : 20),
          children: [
            Text(
              l.savingsCenterMySavings,
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    color: LuxColors.cream,
                  ),
            ),
            const SizedBox(height: 8),
            Text(
              l.savingsCenterPotentialConfirmed(active.length, '\$$confirmed'),
              style: const TextStyle(color: LuxColors.stone300, height: 1.4),
            ),
            if (expiring.isNotEmpty) ...[
              const SizedBox(height: 16),
              Text(
                l.savingsCenterExpiringSoon,
                style: const TextStyle(
                  color: LuxColors.gold,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 8),
              for (final e in expiring)
                _myTile(context, e.deal, trailing: l.savingsCenterExpiresSoon),
            ],
            const SizedBox(height: 16),
            Text(
              l.savingsCenterSavedForTrips,
              style: const TextStyle(
                color: LuxColors.gold,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 8),
            if (active.isEmpty)
              Text(
                l.savingsCenterSaveHint,
                style: const TextStyle(color: LuxColors.stone400),
              )
            else
              for (final e in active)
                _myTile(
                  context,
                  e.deal,
                  trailing: e.downloadedAt != null
                      ? (e.informationalSummaryOnly
                          ? l.savingsCenterSummaryDownloaded
                          : l.savingsCenterCouponDownloaded)
                      : null,
                  onRemove: () => MySavingsStore.instance.remove(e.deal.id),
                ),
            if (redeemed.isNotEmpty) ...[
              const SizedBox(height: 16),
              Text(
                l.savingsCenterRedeemed,
                style: const TextStyle(
                  color: LuxColors.gold,
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 8),
              for (final e in redeemed)
                _myTile(
                  context,
                  e.deal,
                  trailing: e.confirmedSavingsUsd != null
                      ? l.savingsCenterConfirmedUsd('\$${e.confirmedSavingsUsd}')
                      : l.savingsCenterRedeemed,
                ),
            ],
          ],
        );
      },
    );
  }

  Widget _myTile(
    BuildContext context,
    TicketDeal deal, {
    String? trailing,
    VoidCallback? onRemove,
  }) {
    return ListTile(
      contentPadding: EdgeInsets.zero,
      title: Text(
        deal.title,
        style: const TextStyle(color: LuxColors.cream, fontWeight: FontWeight.w700),
      ),
      subtitle: Text(
        [
          deal.displayMerchant,
          if (trailing != null) trailing,
        ].join(' · '),
        style: const TextStyle(color: LuxColors.stone400, fontSize: 12),
      ),
      onTap: () => showSavingsOfferDetailSheet(context, deal: deal),
      trailing: onRemove == null
          ? null
          : IconButton(
              icon: const Icon(Icons.close, color: LuxColors.stone400, size: 18),
              onPressed: onRemove,
            ),
    );
  }

  String _sortLabel(AppLocalizations l, TicketDealSort s) => switch (s) {
        TicketDealSort.highestSavings => l.ticketSortHighestSavings,
        TicketDealSort.mostPopular => l.ticketSortMostPopular,
        TicketDealSort.familyFriendly => l.ticketSortFamilyFriendly,
        TicketDealSort.luxuryExperiences => l.ticketSortLuxury,
        TicketDealSort.closestToMe => l.ticketSortClosest,
      };

  String _filterLabel(BuildContext context, SavingsCenterFilter f) {
    final l = context.l10n;
    return switch (f) {
      SavingsCenterFilter.all => l.savingsFilterAll,
      SavingsCenterFilter.nearby => l.savingsFilterNearby,
      SavingsCenterFilter.accommodation => l.savingsFilterAccommodation,
      SavingsCenterFilter.dining => l.savingsFilterDining,
      SavingsCenterFilter.attractions => l.savingsFilterAttractions,
      SavingsCenterFilter.recreation => l.savingsFilterRecreation,
      SavingsCenterFilter.entertainment => l.savingsFilterEntertainment,
      SavingsCenterFilter.transport => l.savingsFilterTransport,
      SavingsCenterFilter.shopping => l.savingsFilterShopping,
      SavingsCenterFilter.family => l.savingsFilterFamily,
      SavingsCenterFilter.freeExperiences => l.savingsFilterFree,
      SavingsCenterFilter.eligibility => l.savingsFilterEligibility,
      SavingsCenterFilter.newlyDiscovered => l.savingsFilterNew,
      SavingsCenterFilter.expiring => l.savingsFilterExpiring,
    };
  }
}
