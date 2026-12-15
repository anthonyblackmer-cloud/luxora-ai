import 'package:luxora_ai/models/ticket_deal.dart';

/// Remote or bundled ticket-deals payload — one file per city.
class TicketDealCatalogBundle {
  const TicketDealCatalogBundle({
    required this.version,
    required this.cityId,
    required this.updatedAt,
    required this.deals,
  });

  final int version;
  final String cityId;
  final DateTime updatedAt;
  final List<TicketDeal> deals;

  Map<String, dynamic> toJson() => {
        'version': version,
        'cityId': cityId,
        'updatedAt': updatedAt.toUtc().toIso8601String(),
        'deals': deals.map(TicketDealJson.toMap).toList(),
      };

  static TicketDealCatalogBundle fromJson(Map<String, dynamic> json) {
    final dealsRaw = json['deals'] as List<dynamic>? ?? [];
    return TicketDealCatalogBundle(
      version: json['version'] as int? ?? 1,
      cityId: json['cityId'] as String? ?? 'orlando',
      updatedAt: DateTime.tryParse(json['updatedAt'] as String? ?? '') ??
          DateTime.fromMillisecondsSinceEpoch(0, isUtc: true),
      deals: [
        for (final item in dealsRaw)
          if (item is Map<String, dynamic>)
            TicketDealJson.fromMap(item),
      ],
    );
  }
}

/// JSON encoding for [TicketDeal] — sponsorship resolved at runtime via registry.
abstract final class TicketDealJson {
  static Map<String, dynamic> toMap(TicketDeal deal) {
    final daysUntilExpiry = deal.expiresAt.difference(DateTime.now()).inDays;
    return {
      'id': deal.id,
      'title': deal.title,
      'category': deal.category.name,
      'officialPriceUsd': deal.officialPriceUsd,
      'discountPriceUsd': deal.discountPriceUsd,
      'sourceName': deal.sourceName,
      if (daysUntilExpiry >= 0) 'expiresInDays': daysUntilExpiry,
      'expiresAt': deal.expiresAt.toUtc().toIso8601String(),
      if (deal.placeId != null) 'placeId': deal.placeId,
      if (deal.unsplashPhotoId != null) 'unsplashPhotoId': deal.unsplashPhotoId,
      if (deal.discountPercent != null) 'discountPercent': deal.discountPercent,
      'familyFriendly': deal.familyFriendly,
      'luxury': deal.luxury,
      'popularityScore': deal.popularityScore,
      'milesFromOrlando': deal.milesFromOrlando,
      if (deal.itineraryTags.isNotEmpty) 'itineraryTags': deal.itineraryTags,
      if (deal.conciergeBestDay != null) 'conciergeBestDay': deal.conciergeBestDay,
      if (deal.conciergeCrowd != null) 'conciergeCrowd': deal.conciergeCrowd,
      if (deal.conciergeResidentNote != null)
        'conciergeResidentNote': deal.conciergeResidentNote,
      if (deal.bundleOpportunity != null)
        'bundleOpportunity': deal.bundleOpportunity,
      'confidence': deal.confidence.name,
      if (deal.sourceUrl != null) 'sourceUrl': deal.sourceUrl,
      if (deal.merchant != null) 'merchant': deal.merchant,
      if (deal.location != null) 'location': deal.location,
      if (deal.offerDescription != null)
        'offerDescription': deal.offerDescription,
      if (deal.benefitSummary != null) 'benefitSummary': deal.benefitSummary,
      if (deal.eligibility != null) 'eligibility': deal.eligibility,
      'requiresEligibilityConfirm': deal.requiresEligibilityConfirm,
      if (deal.restrictionsNote != null)
        'restrictionsNote': deal.restrictionsNote,
      if (deal.lastVerifiedAt != null)
        'lastVerifiedAtUtc': deal.lastVerifiedAt!.toUtc().toIso8601String(),
      if (deal.offerKind != null) 'offerKind': deal.offerKind,
      'percentOffIsUpTo': deal.percentOffIsUpTo,
      'monetarySavingsClaimable': deal.monetarySavingsClaimable,
      'isPermanentAmenity': deal.isPermanentAmenity,
      'merchantConfirmed': deal.merchantConfirmed,
      if (deal.discountPercent != null) 'percentOff': deal.discountPercent,
      if (deal.promoCode != null) 'promoCode': deal.promoCode,
      if (deal.couponAssetUrl != null) 'couponAssetUrl': deal.couponAssetUrl,
      if (deal.couponKind != null) 'couponKind': deal.couponKind,
      'merchantAuthorizedCoupon': deal.merchantAuthorizedCoupon,
      if (deal.barcodePayload != null) 'barcodePayload': deal.barcodePayload,
      if (deal.blackoutDates != null) 'blackoutDates': deal.blackoutDates,
      if (deal.directionsUrl != null) 'directionsUrl': deal.directionsUrl,
      if (deal.cityId != null) 'cityId': deal.cityId,
      if (deal.verificationStatus != null)
        'verificationStatus': deal.verificationStatus,
      if (deal.customerFacing != null) 'customerFacing': deal.customerFacing,
    };
  }

  static TicketDeal fromMap(Map<String, dynamic> map) {
    final expiresAt = _parseExpiresAt(map);
    final pct = map['discountPercent'] as int? ?? map['percentOff'] as int?;
    final lastVerified = DateTime.tryParse(
      map['lastVerifiedAtUtc'] as String? ??
          map['lastVerifiedAt'] as String? ??
          '',
    );
    final verification = map['verification'];
    String? verificationStatus = map['verificationStatus'] as String? ??
        map['availabilityStatus'] as String?;
    if (verificationStatus == null && verification is Map) {
      verificationStatus = verification['status'] as String?;
    }
    final restrictions = map['restrictions'];
    String? restrictionsNote = map['restrictionsNote'] as String?;
    if (restrictionsNote == null && restrictions is Map) {
      final parts = <String>[
        if (restrictions['mandatoryFeesNote'] != null)
          restrictions['mandatoryFeesNote'].toString(),
        if (restrictions['blackoutDates'] != null)
          'Blackouts: ${restrictions['blackoutDates']}',
      ];
      if (parts.isNotEmpty) restrictionsNote = parts.join(' · ');
    }
    final confidence = _parseConfidence(map['confidence'] as String?);
    // Never default estimated priced pairs to claimable "$ saved".
    final monetaryClaimable = map['monetarySavingsClaimable'] as bool? ??
        (confidence == DealConfidence.verified &&
            _asInt(map['officialPriceUsd'] ?? map['originalPriceUsd']) > 0 &&
            _asInt(map['discountPriceUsd'] ?? map['discountedPriceUsd']) > 0);
    return TicketDeal(
      id: map['id'] as String? ?? 'unknown',
      title: map['title'] as String? ?? 'Verified offer',
      category: _parseCategory(
        map['category'] as String? ?? map['savingsCategory'] as String?,
      ),
      officialPriceUsd: _asInt(map['officialPriceUsd'] ?? map['originalPriceUsd']),
      discountPriceUsd:
          _asInt(map['discountPriceUsd'] ?? map['discountedPriceUsd']),
      sourceName: map['sourceName'] as String? ??
          map['supportingSource'] as String? ??
          map['merchant'] as String? ??
          'Official source',
      expiresAt: expiresAt,
      placeId: map['placeId'] as String?,
      unsplashPhotoId: map['unsplashPhotoId'] as String?,
      discountPercent: pct,
      percentOffIsUpTo: map['percentOffIsUpTo'] as bool? ?? false,
      familyFriendly: map['familyFriendly'] as bool? ?? true,
      luxury: map['luxury'] as bool? ?? false,
      popularityScore: map['popularityScore'] as int? ?? 50,
      milesFromOrlando: (map['milesFromOrlando'] as num?)?.toDouble() ?? 15,
      itineraryTags: (map['itineraryTags'] as List<dynamic>?)
              ?.map((e) => e as String)
              .toList() ??
          const [],
      conciergeBestDay: map['conciergeBestDay'] as String?,
      conciergeCrowd: map['conciergeCrowd'] as String?,
      conciergeResidentNote: map['conciergeResidentNote'] as String?,
      bundleOpportunity: map['bundleOpportunity'] as String?,
      confidence: confidence,
      sourceUrl: map['sourceUrl'] as String? ?? map['redemptionUrl'] as String?,
      merchant: map['merchant'] as String?,
      location: map['location'] as String? ?? map['cityId'] as String?,
      offerDescription: map['offerDescription'] as String?,
      benefitSummary: map['benefitSummary'] as String?,
      eligibility: map['eligibility'] as String?,
      requiresEligibilityConfirm:
          map['requiresEligibilityConfirm'] as bool? ??
              (map['eligibility'] != null),
      restrictionsNote: restrictionsNote,
      lastVerifiedAt: lastVerified?.toLocal(),
      offerKind: map['offerKind'] as String?,
      monetarySavingsClaimable: monetaryClaimable,
      isPermanentAmenity: map['isPermanentAmenity'] as bool? ?? false,
      merchantConfirmed: map['merchantConfirmed'] as bool? ?? false,
      promoCode: map['promoCode'] as String?,
      couponAssetUrl: map['couponAssetUrl'] as String?,
      couponKind: map['couponKind'] as String?,
      merchantAuthorizedCoupon:
          map['merchantAuthorizedCoupon'] as bool? ?? false,
      barcodePayload: map['barcodePayload'] as String?,
      blackoutDates: map['blackoutDates'] is String
          ? map['blackoutDates'] as String
          : map['blackoutDates']?.toString(),
      directionsUrl: map['directionsUrl'] as String?,
      cityId: map['cityId'] as String?,
      verificationStatus: verificationStatus,
      customerFacing: map['customerFacing'] as bool?,
    );
  }

  static int _asInt(dynamic v) {
    if (v is int) return v;
    if (v is num) return v.round();
    return 0;
  }

  static DealConfidence _parseConfidence(String? raw) {
    final v = (raw ?? 'estimated').trim();
    for (final c in DealConfidence.values) {
      if (c.name == v) return c;
    }
    return DealConfidence.estimated;
  }

  static TicketDealCategory _parseCategory(String? raw) {
    final v = (raw ?? 'attractions').trim();
    for (final c in TicketDealCategory.values) {
      if (c.name == v) return c;
    }
    // Map Savings Intelligence taxonomy → Flutter enums
    return switch (v) {
      'theme_park_tickets' => TicketDealCategory.themeParks,
      'dining' => TicketDealCategory.diningExperiences,
      'water_parks' => TicketDealCategory.waterParks,
      'outdoor_tours' => TicketDealCategory.tours,
      'museums_culture' => TicketDealCategory.museumsCulture,
      'family_packages' => TicketDealCategory.familyActivities,
      'free_admission' => TicketDealCategory.freeAdmission,
      'transport_parking' => TicketDealCategory.transport,
      'eligibility_discounts' => TicketDealCategory.attractions,
      'seasonal_promos' => TicketDealCategory.attractions,
      'accommodation' => TicketDealCategory.accommodation,
      'shopping' => TicketDealCategory.shopping,
      'recreation' => TicketDealCategory.recreation,
      _ => TicketDealCategory.attractions,
    };
  }

  static DateTime _parseExpiresAt(Map<String, dynamic> map) {
    final iso = map['expiresAt'] as String?;
    if (iso != null) {
      final parsed = DateTime.tryParse(iso);
      if (parsed != null) return parsed.toLocal();
    }
    final inDays = map['expiresInDays'] as int?;
    if (inDays != null) {
      return DateTime.now().add(Duration(days: inDays));
    }
    return DateTime.now().add(const Duration(days: 14));
  }
}
