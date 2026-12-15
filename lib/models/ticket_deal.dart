import 'package:luxora_ai/models/partner_sponsorship.dart';

/// Category filters for Smart Ticket Savings / Savings Intelligence.
enum TicketDealCategory {
  themeParks,
  attractions,
  tours,
  diningExperiences,
  waterParks,
  familyActivities,
  entertainment,
  accommodation,
  shopping,
  transport,
  freeAdmission,
  recreation,
  museumsCulture,
}

/// Sort modes for deal lists.
enum TicketDealSort {
  highestSavings,
  mostPopular,
  familyFriendly,
  luxuryExperiences,
  closestToMe,
}

/// How strongly Luxora trusts a listed offer (authorized reseller heuristic).
enum DealConfidence { high, verified, limited, estimated, historical }

/// Curated ticket / experience savings opportunity.
class TicketDeal {
  const TicketDeal({
    required this.id,
    required this.title,
    required this.category,
    required this.officialPriceUsd,
    required this.discountPriceUsd,
    required this.sourceName,
    required this.expiresAt,
    this.sourceUrl,
    this.placeId,
    this.unsplashPhotoId,
    this.discountPercent,
    this.percentOffIsUpTo = false,
    this.familyFriendly = true,
    this.luxury = false,
    this.popularityScore = 50,
    this.milesFromOrlando = 15,
    this.itineraryTags = const [],
    this.conciergeBestDay,
    this.conciergeCrowd,
    this.conciergeResidentNote,
    this.bundleOpportunity,
    this.confidence = DealConfidence.estimated,
    this.sponsorship,
    this.merchant,
    this.location,
    this.offerDescription,
    this.benefitSummary,
    this.eligibility,
    this.requiresEligibilityConfirm = false,
    this.restrictionsNote,
    this.lastVerifiedAt,
    this.offerKind,
    this.monetarySavingsClaimable = true,
    this.isPermanentAmenity = false,
    this.merchantConfirmed = false,
    this.promoCode,
    this.couponAssetUrl,
    this.couponKind,
    this.merchantAuthorizedCoupon = false,
    this.barcodePayload,
    this.blackoutDates,
    this.directionsUrl,
    this.cityId,
    this.verificationStatus,
    this.customerFacing,
  });

  final String id;
  final String title;
  final TicketDealCategory category;
  final int officialPriceUsd;
  final int discountPriceUsd;
  final String sourceName;
  final String? sourceUrl;
  final DateTime expiresAt;
  final String? placeId;
  final String? unsplashPhotoId;
  final int? discountPercent;
  final bool percentOffIsUpTo;
  final bool familyFriendly;
  final bool luxury;
  final int popularityScore;
  final double milesFromOrlando;
  final List<String> itineraryTags;
  final String? conciergeBestDay;
  final String? conciergeCrowd;
  final String? conciergeResidentNote;
  final String? bundleOpportunity;
  final DealConfidence confidence;
  final PartnerSponsorship? sponsorship;
  final String? merchant;
  final String? location;
  final String? offerDescription;
  final String? benefitSummary;
  final String? eligibility;
  final bool requiresEligibilityConfirm;
  final String? restrictionsNote;
  final DateTime? lastVerifiedAt;
  final String? offerKind;
  final bool monetarySavingsClaimable;
  final bool isPermanentAmenity;
  final bool merchantConfirmed;
  /// Verified promotional code only — never invented client-side.
  final String? promoCode;
  /// Merchant-authorized coupon PDF/image URL when permitted.
  final String? couponAssetUrl;
  /// e.g. merchant_pdf | printable | promo_code | barcode | informational_summary
  final String? couponKind;
  final bool merchantAuthorizedCoupon;
  final String? barcodePayload;
  final String? blackoutDates;
  final String? directionsUrl;
  final String? cityId;
  /// House verification lane (`verified_active`, etc.).
  final String? verificationStatus;
  /// Explicit customer-facing flag from house; null = infer from confidence/kind.
  final bool? customerFacing;

  bool get isExpired => !expiresAt.isAfter(DateTime.now());

  bool get isExpiringSoon {
    final days = expiresAt.difference(DateTime.now()).inDays;
    return days >= 0 && days <= 7;
  }

  bool get hasMerchantCoupon =>
      merchantAuthorizedCoupon &&
      ((couponAssetUrl != null && couponAssetUrl!.trim().isNotEmpty) ||
          (promoCode != null && promoCode!.trim().isNotEmpty) ||
          (barcodePayload != null && barcodePayload!.trim().isNotEmpty));

  int get savingsUsd =>
      monetarySavingsClaimable
          ? (officialPriceUsd - discountPriceUsd).clamp(0, 99999)
          : 0;

  int get effectiveDiscountPercent =>
      discountPercent ??
      (officialPriceUsd <= 0
          ? 0
          : ((savingsUsd / officialPriceUsd) * 100).round());

  bool get hasDiscount =>
      savingsUsd > 0 ||
      (discountPercent != null && discountPercent! > 0) ||
      (benefitSummary != null && benefitSummary!.trim().isNotEmpty);

  String get displayMerchant =>
      (merchant != null && merchant!.trim().isNotEmpty)
          ? merchant!.trim()
          : sourceName;

  String get verifiedBenefitLabel {
    if (benefitSummary != null && benefitSummary!.trim().isNotEmpty) {
      return benefitSummary!.trim();
    }
    if (discountPercent != null && discountPercent! > 0) {
      return percentOffIsUpTo
          ? 'Up to $discountPercent% off'
          : '$discountPercent% off';
    }
    if (savingsUsd > 0) return 'Save ~\$$savingsUsd';
    return offerDescription?.trim().isNotEmpty == true
        ? offerDescription!.trim()
        : title;
  }
}

/// AI-style bundle or pass recommendation tied to the user's plan.
class TicketSavingsInsight {
  const TicketSavingsInsight({
    required this.message,
    required this.estimatedFamilySavingsUsd,
    this.relatedDealIds = const [],
  });

  final String message;
  final int estimatedFamilySavingsUsd;
  final List<String> relatedDealIds;
}

/// Itinerary-level savings rollup (potential ≠ customer-confirmed).
class TripSavingsSummary {
  const TripSavingsSummary({
    this.estimatedItineraryCostUsd,
    required this.potentialSavingsUsd,
    this.revisedEstimatedItineraryCostUsd,
    this.applicableDeals = const [],
    this.offersRequiringAction = const [],
    this.potentialNotActual = true,
  });

  final int? estimatedItineraryCostUsd;
  final int potentialSavingsUsd;
  final int? revisedEstimatedItineraryCostUsd;
  final List<TicketDeal> applicableDeals;
  final List<TicketDeal> offersRequiringAction;
  final bool potentialNotActual;
}
