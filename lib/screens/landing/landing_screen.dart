import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/l10n/luxora_l10n_helpers.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/city_picker_actions.dart';
import 'package:luxora_ai/services/partner_sponsorship_service.dart';
import 'package:luxora_ai/services/paywall_service.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/attraction_detail_sheet.dart';
import 'package:luxora_ai/widgets/city_destination_picker.dart';
import 'package:luxora_ai/widgets/lux_background.dart';
import 'package:luxora_ai/widgets/lux_button.dart';
import 'package:luxora_ai/widgets/partner_sponsor_badge.dart';

class LandingScreen extends StatefulWidget {
  const LandingScreen({super.key});

  @override
  State<LandingScreen> createState() => _LandingScreenState();
}

class _LandingScreenState extends State<LandingScreen> {
  late String _cityId;

  @override
  void initState() {
    super.initState();
    _cityId = CityPackRegistry.instance.active.cityId;
  }

  Future<void> _enterApp() async {
    await PaywallService.talkToLuxora(context, cityId: _cityId);
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final display = Theme.of(context).textTheme.displayLarge;
    final tokens = luxThemeTokensOf(context);
    final titleSize = MediaQuery.sizeOf(context).width < 390 ? 34.0 : 40.0;

    return LuxBackground(
      child: Scaffold(
        backgroundColor: Colors.transparent,
        body: SafeArea(
          child: CustomScrollView(
            physics: const BouncingScrollPhysics(
              parent: AlwaysScrollableScrollPhysics(),
            ),
            slivers: [
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(24, 20, 24, 8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l.landingBadge,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 2.4,
                          color: LuxColors.gold.withValues(alpha: 0.9),
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        l.landingTitle1,
                        style: display?.copyWith(
                          fontSize: titleSize,
                          height: 1.05,
                          color: tokens.textPrimary,
                          shadows: [
                            Shadow(
                              color: Colors.black.withValues(alpha: 0.45),
                              blurRadius: 10,
                            ),
                          ],
                        ),
                      ),
                      ShaderMask(
                        shaderCallback: (bounds) => LinearGradient(
                          colors: [
                            tokens.textPrimary,
                            tokens.accent,
                            tokens.accentSecondary,
                          ],
                        ).createShader(bounds),
                        child: Text(
                          l.landingTitle2,
                          style: display?.copyWith(
                            fontSize: titleSize,
                            height: 1.05,
                            color: Colors.white,
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        l.landingSubtitle,
                        style: TextStyle(
                          fontSize: 15,
                          height: 1.4,
                          color: LuxColors.stone300.withValues(alpha: 0.95),
                        ),
                      ),
                      const SizedBox(height: 22),
                      // Destination + primary CTA as one unit (no dead Spacer).
                      DecoratedBox(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(20),
                          gradient: LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [
                              tokens.accent.withValues(alpha: 0.12),
                              tokens.bgSecondary.withValues(alpha: 0.2),
                            ],
                          ),
                          border: Border.all(
                            color: tokens.accent.withValues(alpha: 0.22),
                          ),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(14, 14, 14, 16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              CityDestinationPicker(
                                label: l.landingCityLabel,
                                selectedCityId: _cityId,
                                showUnlockStatus: false,
                                onChanged: (id) =>
                                    CityPickerActions.handleSelection(
                                  context,
                                  pickedId: id,
                                  currentCityId: _cityId,
                                  onCitySelected: (cityId) =>
                                      setState(() => _cityId = cityId),
                                ),
                              ),
                              const SizedBox(height: 16),
                              LuxButton(
                                label: l.landingBegin,
                                icon: Icons.arrow_forward_rounded,
                                onPressed: () => context
                                    .push('/onboarding?city=$_cityId'),
                              ),
                              const SizedBox(height: 10),
                              LuxButton(
                                label: l.landingTalk,
                                outline: true,
                                icon: Icons.auto_awesome_rounded,
                                onPressed: _enterApp,
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      LuxButton(
                        label: l.landingWhy,
                        outline: true,
                        icon: Icons.favorite_outline_rounded,
                        onPressed: () => context.push('/story'),
                      ),
                      const SizedBox(height: 18),
                      Row(
                        children: [
                          Icon(
                            Icons.auto_awesome_rounded,
                            size: 15,
                            color: LuxColors.gold.withValues(alpha: 0.8),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              l.landingValues,
                              style: TextStyle(
                                fontSize: 12,
                                color: LuxColors.stone500,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(24, 20, 24, 32),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l.landingRegionBadge,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 2.5,
                          color: LuxColors.gold.withValues(alpha: 0.75),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        l.landingRegionTitle,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 16),
                      FeaturedPartnerSection(
                        title: l.featuredCityHomeTitle,
                        subtitle: l.featuredCityHomeSubtitle,
                        items: PartnerSponsorshipService.featuredForCityHome(),
                        onItemTap: (item) {
                          if (item.place == null) return;
                          showAttractionDetailSheet(context, place: item.place!);
                        },
                        onCtaTap: (item) =>
                            PartnerSponsorshipService.openSponsorCta(
                          item.sponsorship,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: floridaCategoriesL10n(l)
                            .map(
                              (c) => Chip(
                                label: Text(c),
                                backgroundColor:
                                    Colors.white.withValues(alpha: 0.06),
                                side: BorderSide(
                                  color: Colors.white.withValues(alpha: 0.1),
                                ),
                                labelStyle: const TextStyle(
                                  color: LuxColors.stone300,
                                  fontSize: 13,
                                ),
                              ),
                            )
                            .toList(),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
