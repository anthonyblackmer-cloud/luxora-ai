import 'package:flutter/material.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/savings_presentation_policy.dart';
import 'package:luxora_ai/services/ticket_deals_repository.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/savings/savings_offer_detail_sheet.dart';

/// Verified Savings offers for a specific place — hidden when none exist.
///
/// Exact `placeId` match only (no itinerary-tag guesses) so unrelated discounts
/// are never attached to a venue.
class PlaceVerifiedOffersSection extends StatelessWidget {
  const PlaceVerifiedOffersSection({
    super.key,
    required this.placeId,
    this.maxItems = 3,
  });

  final String placeId;
  final int maxItems;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: TicketDealsRepository.instance,
      builder: (context, _) {
        final deals =
            SavingsPresentationPolicy.verifiedDealsForPlace(placeId);
        if (deals.isEmpty) return const SizedBox.shrink();

        final l = context.l10n;
        final shown = deals.take(maxItems).toList();

        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(14),
              color: Colors.white.withValues(alpha: 0.04),
              border: Border.all(color: Colors.white.withValues(alpha: 0.08)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  l.placeVerifiedOffersTitle,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                    letterSpacing: 0.4,
                    color: LuxColors.gold.withValues(alpha: 0.9),
                  ),
                ),
                const SizedBox(height: 10),
                for (var i = 0; i < shown.length; i++) ...[
                  _OfferRow(
                    deal: shown[i],
                    onTap: () => showSavingsOfferDetailSheet(
                      context,
                      deal: shown[i],
                    ),
                  ),
                  if (i < shown.length - 1) const SizedBox(height: 8),
                ],
              ],
            ),
          ),
        );
      },
    );
  }
}

class _OfferRow extends StatelessWidget {
  const _OfferRow({
    required this.deal,
    required this.onTap,
  });

  final TicketDeal deal;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final free = SavingsPresentationPolicy.isFreeOrComplimentary(deal);
    final amenity = deal.isPermanentAmenity;
    final label = free
        ? (amenity
            ? l.savingsOfferPermanentAmenity
            : l.placeVerifiedOfferFreeLabel)
        : (deal.savingsUsd > 0
            ? l.ticketSaveAmount('\$${deal.savingsUsd}')
            : l.placeVerifiedOfferLabel);

    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(10),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(
                free ? Icons.celebration_outlined : Icons.savings_outlined,
                size: 18,
                color: LuxColors.gold.withValues(alpha: 0.9),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      deal.title,
                      style: const TextStyle(
                        color: LuxColors.cream,
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                        height: 1.3,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      [deal.displayMerchant, label].join(' · '),
                      style: const TextStyle(
                        color: LuxColors.stone400,
                        fontSize: 11.5,
                        height: 1.35,
                      ),
                    ),
                  ],
                ),
              ),
              const Icon(
                Icons.chevron_right_rounded,
                color: LuxColors.stone500,
                size: 20,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
