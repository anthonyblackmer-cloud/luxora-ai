import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/customer_facing_offer.dart';
import 'package:luxora_ai/services/ticket_savings_service.dart';

/// Browse filters for Savings Center (content-aware — empty ones are hidden).
enum SavingsCenterFilter {
  all,
  nearby,
  accommodation,
  dining,
  attractions,
  recreation,
  entertainment,
  transport,
  shopping,
  family,
  freeExperiences,
  eligibility,
  newlyDiscovered,
  expiring,
}

/// How much verified customer-facing inventory exists for a destination.
///
/// Drives chrome density — never fabricates offers. Thresholds are live from
/// the active catalog so presentation expands automatically as house research
/// publishes more verified inventory (no mobile rebuild).
enum SavingsCoverage {
  /// No verified offers — suppress promo chrome; keep My Savings + quiet empty.
  none,

  /// A few verified offers — show them quietly; hide empty categories.
  limited,

  /// Enough inventory for full Savings Center browse chrome.
  substantial,
}

/// Content-aware Savings presentation decisions (destination-dynamic).
abstract final class SavingsPresentationPolicy {
  /// Live CF deals for the active destination catalog.
  ///
  /// [cityId] is reserved for future multi-city overlays; today the resolver
  /// already scopes [TicketSavingsService.allDeals] to the active city pack.
  static List<TicketDeal> verifiedDeals({String? cityId}) {
    // ignore: unused_local_variable
    final _ = cityId ?? CityPackRegistry.instance.active.cityId;
    return TicketSavingsService.allDeals()
        .where((d) => !d.isExpired)
        .where(CustomerFacingOffer.isCustomerFacing)
        .toList();
  }

  static int verifiedCount({String? cityId}) =>
      verifiedDeals(cityId: cityId).length;

  static SavingsCoverage coverageFor({String? cityId}) {
    final n = verifiedCount(cityId: cityId);
    if (n <= 0) return SavingsCoverage.none;
    if (n <= 4) return SavingsCoverage.limited;
    return SavingsCoverage.substantial;
  }

  /// Prominent itinerary / marketing banners only when there is real inventory
  /// or a concrete agenda match (caller still supplies matches).
  static bool showPromotionalBanner({
    String? cityId,
    int agendaMatchCount = 0,
  }) {
    if (agendaMatchCount > 0) return true;
    return coverageFor(cityId: cityId) == SavingsCoverage.substantial;
  }

  static bool showBrowseFilters({String? cityId}) =>
      coverageFor(cityId: cityId) != SavingsCoverage.none;

  static bool showSortControls({String? cityId}) =>
      coverageFor(cityId: cityId) == SavingsCoverage.substantial;

  static bool showMarketingSubtitle({String? cityId}) =>
      coverageFor(cityId: cityId) == SavingsCoverage.substantial;

  /// Filters that currently have ≥1 matching verified deal.
  static List<SavingsCenterFilter> nonEmptyFilters(
    List<TicketDeal> deals,
  ) {
    final out = <SavingsCenterFilter>[SavingsCenterFilter.all];
    for (final f in SavingsCenterFilter.values) {
      if (f == SavingsCenterFilter.all) continue;
      if (_filterMatches(deals, f).isNotEmpty) out.add(f);
    }
    return out;
  }

  static List<TicketDeal> _filterMatches(
    List<TicketDeal> deals,
    SavingsCenterFilter filter,
  ) {
    final now = DateTime.now();
    return switch (filter) {
      SavingsCenterFilter.all => deals,
      SavingsCenterFilter.nearby => deals,
      SavingsCenterFilter.accommodation => deals
          .where((d) => d.category == TicketDealCategory.accommodation)
          .toList(),
      SavingsCenterFilter.dining => deals
          .where((d) => d.category == TicketDealCategory.diningExperiences)
          .toList(),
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
      SavingsCenterFilter.entertainment => deals
          .where((d) => d.category == TicketDealCategory.entertainment)
          .toList(),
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
          .where((d) =>
              d.category == TicketDealCategory.freeAdmission ||
              d.isPermanentAmenity ||
              RegExp(r'free', caseSensitive: false).hasMatch(d.title) ||
              (d.offerKind ?? '').contains('free'))
          .toList(),
      SavingsCenterFilter.eligibility => deals
          .where((d) => d.eligibility != null && d.eligibility!.isNotEmpty)
          .toList(),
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

  /// Verified offers tied to a place (exact placeId only — no tag guesses that
  /// could attach unrelated discounts to a venue).
  static List<TicketDeal> verifiedDealsForPlace(String placeId) {
    if (placeId.isEmpty) return const [];
    return verifiedDeals()
        .where((d) => d.placeId == placeId)
        .toList()
      ..sort((a, b) => b.savingsUsd.compareTo(a.savingsUsd));
  }

  static bool isFreeOrComplimentary(TicketDeal d) =>
      d.category == TicketDealCategory.freeAdmission ||
      d.isPermanentAmenity ||
      (d.offerKind ?? '').contains('free') ||
      RegExp(r'\bfree\b', caseSensitive: false).hasMatch(d.title);
}
