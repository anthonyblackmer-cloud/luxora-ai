import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/customer_facing_offer.dart';

TicketDeal _deal({
  required String id,
  DealConfidence confidence = DealConfidence.verified,
  String? offerKind,
  String? merchant,
  String title = 'Test offer',
  bool? customerFacing,
  String? verificationStatus,
  int official = 100,
  int discount = 80,
}) {
  return TicketDeal(
    id: id,
    title: title,
    category: TicketDealCategory.attractions,
    officialPriceUsd: official,
    discountPriceUsd: discount,
    sourceName: merchant ?? 'Source',
    merchant: merchant,
    expiresAt: DateTime.now().add(const Duration(days: 7)),
    confidence: confidence,
    offerKind: offerKind,
    customerFacing: customerFacing,
    verificationStatus: verificationStatus,
    monetarySavingsClaimable: confidence == DealConfidence.verified,
  );
}

void main() {
  test('rejects estimated and Internal MR fixtures', () {
    expect(
      CustomerFacingOffer.isCustomerFacing(
        _deal(id: 'e1', confidence: DealConfidence.estimated),
      ),
      isFalse,
    );
    expect(
      CustomerFacingOffer.isCustomerFacing(
        _deal(
          id: 'mr1',
          offerKind: 'verified_percent_discount',
          merchant: 'Luxora Internal MR Test Venue',
          verificationStatus: 'verified_active',
        ),
      ),
      isFalse,
    );
  });

  test('accepts typed verified offers and soft-dedupes', () {
    final a = _deal(
      id: 'promo-ver-a',
      offerKind: 'eligibility_restricted_offer',
      verificationStatus: 'verified_active',
      merchant: 'Zoo',
    );
    final b = _deal(
      id: 'promo-ver-b',
      offerKind: 'eligibility_restricted_offer',
      verificationStatus: 'verified_active',
      merchant: 'Zoo',
    );
    expect(CustomerFacingOffer.isCustomerFacing(a), isTrue);
    final out = CustomerFacingOffer.filterCustomerFacing([a, b]);
    expect(out, hasLength(1));
  });
}
