import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/savings_presentation_policy.dart';

TicketDeal _deal({
  required String id,
  required TicketDealCategory category,
  String title = 'Offer',
  bool amenity = false,
  String? offerKind,
  DateTime? lastVerifiedAt,
}) {
  return TicketDeal(
    id: id,
    title: title,
    category: category,
    officialPriceUsd: 40,
    discountPriceUsd: amenity ? 0 : 30,
    sourceName: 'Official',
    expiresAt: DateTime.now().add(const Duration(days: 30)),
    confidence: DealConfidence.verified,
    verificationStatus: 'verified_active',
    offerKind: offerKind,
    isPermanentAmenity: amenity,
    lastVerifiedAt: lastVerifiedAt,
  );
}

void main() {
  test('hides empty category filters and never pads newlyDiscovered', () {
    final free = _deal(
      id: 'f1',
      category: TicketDealCategory.freeAdmission,
      title: 'FREE admission',
      offerKind: 'free_experience',
    );
    final stay = _deal(
      id: 'a1',
      category: TicketDealCategory.accommodation,
      title: 'Complimentary valet',
      amenity: true,
      offerKind: 'permanent_free_amenity',
    );

    expect(SavingsPresentationPolicy.isFreeOrComplimentary(free), isTrue);
    expect(SavingsPresentationPolicy.isFreeOrComplimentary(stay), isTrue);

    final filters = SavingsPresentationPolicy.nonEmptyFilters([free, stay]);
    expect(filters.first, SavingsCenterFilter.all);
    expect(filters, contains(SavingsCenterFilter.freeExperiences));
    expect(filters, contains(SavingsCenterFilter.accommodation));
    expect(filters, isNot(contains(SavingsCenterFilter.dining)));
    expect(filters, isNot(contains(SavingsCenterFilter.newlyDiscovered)));
    expect(filters, isNot(contains(SavingsCenterFilter.shopping)));
  });

  test('agenda matches always allow promotional banner', () {
    expect(
      SavingsPresentationPolicy.showPromotionalBanner(agendaMatchCount: 1),
      isTrue,
    );
  });
}
