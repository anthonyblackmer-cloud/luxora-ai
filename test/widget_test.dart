import 'package:flutter_test/flutter_test.dart';
import 'package:luxora_ai/services/customer_facing_offer.dart';
import 'package:luxora_ai/models/ticket_deal.dart';

/// Smoke compile/link check — full LuxoraApp bootstrap is covered on device.
void main() {
  test('customer-facing gate is wired', () {
    final estimated = TicketDeal(
      id: 'x',
      title: 'Est',
      category: TicketDealCategory.attractions,
      officialPriceUsd: 10,
      discountPriceUsd: 8,
      sourceName: 'S',
      expiresAt: DateTime.now().add(const Duration(days: 3)),
      confidence: DealConfidence.estimated,
    );
    expect(CustomerFacingOffer.isCustomerFacing(estimated), isFalse);
  });
}
