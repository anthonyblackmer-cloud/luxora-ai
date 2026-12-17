import 'package:flutter/material.dart';
import 'package:luxora_ai/l10n/catalog_localizer.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/trip_budget_mapper.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/util/place_vibe_resolver.dart';
import 'package:luxora_ai/widgets/attraction_detail_sheet.dart';
import 'package:luxora_ai/widgets/glass_card.dart';
import 'package:luxora_ai/widgets/lux_place_image.dart';
import 'package:luxora_ai/widgets/place_vibe_chip.dart';

/// Photographic restaurant card — authentic venue photo when verified.
class RestaurantEditorialCard extends StatelessWidget {
  const RestaurantEditorialCard({
    super.key,
    required this.place,
    this.reason,
  });

  final LuxPlace place;
  final String? reason;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    final closed = HomePhotography.isClosedVenue(place);
    final tier = TripBudgetMapper.tierForPlace(place);
    final price = switch (tier) {
      DiningPriceTier.budget => l.hotelPriceBudget,
      DiningPriceTier.moderate => l.hotelPriceModerate,
      DiningPriceTier.upscale => l.hotelPriceUpscale,
      DiningPriceTier.luxury => l.hotelPriceLuxury,
    };
    final cuisine = _cuisineLabel(place);
    final explanation = (reason ?? place.description).trim();
    final vibes = PlaceVibeResolver.forPlace(place).take(3).toList();

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(18),
          onTap: () => showAttractionDetailSheet(context, place: place),
          child: GlassCard(
            padding: EdgeInsets.zero,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(
                    top: Radius.circular(16),
                  ),
                  child: closed
                      ? SizedBox(
                          height: 140,
                          child: ColoredBox(
                            color: tokens.bgSecondary,
                            child: Center(
                              child: Icon(
                                Icons.restaurant_rounded,
                                color: tokens.accent,
                                size: 28,
                              ),
                            ),
                          ),
                        )
                      : LuxPlaceImage(
                          place: place,
                          presentation: LuxImagePresentation.feedHero,
                          borderRadius: const BorderRadius.vertical(
                            top: Radius.circular(16),
                          ),
                        ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        catalogText(context, place.title),
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: tokens.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        [
                          if (cuisine.isNotEmpty) cuisine,
                          price,
                          catalogText(context, place.location),
                        ].join(' · '),
                        style: TextStyle(
                          fontSize: 12,
                          height: 1.35,
                          color: tokens.textMuted,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        closed
                            ? l.restaurantVerifiedClosed
                            : l.restaurantHoursUnverified,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: closed ? LuxColors.sunset : tokens.accent,
                        ),
                      ),
                      if (vibes.isNotEmpty) ...[
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: [
                            for (final vibe in vibes) PlaceVibeChip(vibe: vibe),
                          ],
                        ),
                      ],
                      if (explanation.isNotEmpty) ...[
                        const SizedBox(height: 10),
                        Text(
                          catalogText(context, explanation),
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 13,
                            height: 1.4,
                            color: tokens.textMuted,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  static String _cuisineLabel(LuxPlace place) {
    const known = [
      'italian',
      'spanish',
      'mexican',
      'japanese',
      'sushi',
      'steak',
      'seafood',
      'french',
      'thai',
      'indian',
      'mediterranean',
      'american',
      'southern',
      'cuban',
      'korean',
      'chinese',
      'vegan',
      'tapas',
    ];
    final blob =
        '${place.title} ${place.description} ${place.moodTags.join(' ')}'
            .toLowerCase();
    for (final cuisine in known) {
      if (blob.contains(cuisine)) {
        return cuisine[0].toUpperCase() + cuisine.substring(1);
      }
    }
    return '';
  }
}
