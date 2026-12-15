import 'package:luxora_ai/models/ticket_deal.dart';

/// Client mirror of house `isCustomerFacingOffer` — never show estimated /
/// historical / Internal MR fixtures as verified customer savings.
abstract final class CustomerFacingOffer {
  static const _customerValueKinds = {
    'verified_percent_discount',
    'verified_monetary_discount',
    'eligibility_restricted_offer',
    'permanent_free_amenity',
    'free_experience',
    'verified_package',
    'official_promo_package',
  };

  static bool isCustomerFacing(TicketDeal deal) {
    final blob =
        '${deal.merchant ?? ''} ${deal.sourceName} ${deal.id} ${deal.offerDescription ?? ''}';
    if (RegExp(
      r'luxora internal mr test|internal_e2e|luxora-mr-internal-test',
      caseSensitive: false,
    ).hasMatch(blob)) {
      return false;
    }

    if (deal.isExpired) return false;

    final conf = deal.confidence;
    if (conf == DealConfidence.estimated ||
        conf == DealConfidence.historical ||
        conf == DealConfidence.limited) {
      return false;
    }

    final st = (deal.verificationStatus ?? '').trim();
    if (st.isNotEmpty &&
        const {
          'estimated_not_live_verified',
          'awaiting_verification',
          'official_verified_discount_unverified',
          'source_blocked_or_unavailable',
          'expired',
          'rejected',
        }.contains(st)) {
      if (!(st == 'verified_active' && conf == DealConfidence.verified)) {
        return false;
      }
    }

    if (deal.customerFacing == false) {
      final typed = _isTypedValue(deal);
      if (!typed) return false;
    }

    if (conf != DealConfidence.verified &&
        conf != DealConfidence.high &&
        st != 'verified_active') {
      return false;
    }

    if (_isTypedValue(deal)) return true;

    if (conf == DealConfidence.verified &&
        deal.officialPriceUsd > 0 &&
        deal.discountPriceUsd > 0 &&
        deal.discountPriceUsd < deal.officialPriceUsd) {
      return true;
    }

    // Verified % / amenity without priced pair
    if (conf == DealConfidence.verified &&
        ((deal.discountPercent != null && deal.discountPercent! > 0) ||
            deal.isPermanentAmenity ||
            (deal.benefitSummary != null &&
                deal.benefitSummary!.trim().isNotEmpty))) {
      return true;
    }

    return false;
  }

  static bool _isTypedValue(TicketDeal deal) {
    final kind = deal.offerKind ?? '';
    if (_customerValueKinds.contains(kind)) return true;
    if (deal.isPermanentAmenity) return true;
    if (kind.contains('verified_') ||
        kind.contains('eligibility_restricted') ||
        kind.contains('free_experience') ||
        kind.contains('permanent_free')) {
      return true;
    }
    return false;
  }

  /// Soft fingerprint: merchant + title + eligibility + kind + %.
  static String softKey(TicketDeal d) => [
        (d.merchant ?? d.sourceName).toLowerCase().trim(),
        d.title.toLowerCase().trim(),
        (d.eligibility ?? '').toLowerCase().trim(),
        d.offerKind ?? '',
        '${d.discountPercent ?? ''}',
        d.cityId ?? '',
      ].join('|');

  /// Prefer verified; drop soft duplicates + hard id collisions.
  static List<TicketDeal> dedupe(List<TicketDeal> deals) {
    final byId = <String, TicketDeal>{};
    final byFp = <String, TicketDeal>{};
    final out = <TicketDeal>[];
    for (final d in deals) {
      if (byId.containsKey(d.id)) continue;
      final fp = softKey(d);
      if (byFp.containsKey(fp)) continue;
      byId[d.id] = d;
      byFp[fp] = d;
      out.add(d);
    }
    return out;
  }

  static List<TicketDeal> filterCustomerFacing(Iterable<TicketDeal> deals) =>
      dedupe(deals.where(isCustomerFacing).toList());
}
