import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:luxora_ai/l10n/catalog_localizer.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/lux_place.dart';
import 'package:luxora_ai/models/unsplash_photo.dart';
import 'package:luxora_ai/services/active_trip_plan_store.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/city_picker_actions.dart';
import 'package:luxora_ai/services/home_photography.dart';
import 'package:luxora_ai/services/home_recommendations.dart';
import 'package:luxora_ai/services/places_repository.dart';
import 'package:luxora_ai/services/savings_presentation_policy.dart';
import 'package:luxora_ai/services/ticket_deals_repository.dart';
import 'package:luxora_ai/services/unsplash_photo_registry.dart';
import 'package:luxora_ai/services/weather_service.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/attraction_detail_sheet.dart';
import 'package:luxora_ai/widgets/city_destination_picker.dart';
import 'package:luxora_ai/widgets/lux_place_image.dart';
import 'package:luxora_ai/widgets/settings/luxora_settings_sheet.dart';
import 'package:luxora_ai/widgets/unsplash_image.dart';
import 'package:luxora_ai/widgets/weather_ui.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late String _cityId;
  LuxWeather? _weather;
  String? _weatherCityId;

  @override
  void initState() {
    super.initState();
    _cityId = CityPackRegistry.instance.active.cityId;
    unawaited(_loadWeather());
  }

  Future<void> _loadWeather() async {
    final pack = CityPackRegistry.instance.active;
    final weather = await WeatherService.instance.fetch(
      pack.mapCenterLat,
      pack.mapCenterLng,
    );
    if (!mounted) return;
    setState(() {
      _weather = weather;
      _weatherCityId = pack.cityId;
    });
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.sizeOf(context);
    final tablet = size.shortestSide >= 600;
    final landscape = size.width > size.height;
    final wide = tablet || landscape;

    return ListenableBuilder(
      listenable: Listenable.merge([
        CityPackRegistry.instance,
        UnsplashPhotoRegistry.instance,
        ActiveTripPlanStore.instance,
        TicketDealsRepository.instance,
        PlacesRepository.instance,
      ]),
      builder: (context, _) {
        final l = context.l10n;
        final tokens = luxThemeTokensOf(context);
        final pack = CityPackRegistry.instance.active;
        if (_cityId != pack.cityId) {
          _cityId = pack.cityId;
          unawaited(_loadWeather());
        }
        _cityId = pack.cityId;
        final localNow = HomeLocalTime.nowForCity(pack.cityId);
        final daypart = HomeLocalTime.daypart(localNow);
        final hero = HomePhotography.destinationHeroPhoto(
          cityId: pack.cityId,
          packHeroId: pack.heroImageUrl,
        );
        final dining = HomeRecommendations.dining(now: localNow);
        final gem = HomeRecommendations.gem(now: localNow);
        final stay = HomeRecommendations.stay(now: localNow);
        final plan = ActiveTripPlanStore.instance.planFor(pack.cityId);
        final upNext = HomeRecommendations.upNext(plan, now: localNow);
        final savingsCount = SavingsPresentationPolicy.verifiedCount(
          cityId: pack.cityId,
        );
        final weather =
            _weatherCityId == pack.cityId ? _weather : null;

        final header = _HomeHeader(
          cityId: _cityId,
          onCityChanged: (cityId) => setState(() => _cityId = cityId),
        );
        final heroPanel = _HeroPanel(
          photo: hero,
          cityName: pack.cityName,
          regionLabel: pack.hubLabel ?? pack.cityName,
          typographic: hero == null,
          height: tablet
              ? (landscape ? 240 : 320)
              : (landscape ? 96 : 220),
        );
        final intro = _HomeIntro(
          daypart: daypart,
          cityName: pack.cityName,
          compact: landscape && !tablet,
        );
        final ask = _AskLuxoraBar(
          onAsk: () => context.go('/concierge'),
          onMic: () => context.go('/concierge'),
        );
        final tiles = _HomeTiles(compact: landscape && !tablet);
        final trip = upNext == null
            ? null
            : _TripCard(
                title:
                    '${l.homeUpNext} · ${catalogText(context, upNext.title)}',
                subtitle: [
                  if (plan != null) plan.title,
                  upNext.location,
                  upNext.emotionalLine,
                ].where((s) => s.trim().isNotEmpty).join(' · '),
                onTap: () => context.push('/agenda'),
              );
        final handpicked = (dining == null && gem == null)
            ? null
            : _HandpickedRow(dining: dining, gem: gem);
        final rightNow = _RightNowPanel(
          daypart: switch (daypart) {
            'morning' => l.homeDaypartMorning,
            'afternoon' => l.homeDaypartAfternoon,
            _ => l.homeDaypartEvening,
          },
          cityName: pack.cityName,
          weather: weather,
          stay: stay,
          nearby: gem,
          planTitle: plan?.title,
          savingsCount: savingsCount,
        );
        final savings = savingsCount <= 0
            ? null
            : _SavingsCard(
                count: savingsCount,
                onTap: () => context.push('/savings-center'),
              );

        final primary = <Widget>[
          header,
          SizedBox(height: landscape && !tablet ? 4 : 8),
          heroPanel,
          SizedBox(height: landscape && !tablet ? 8 : 16),
          intro,
          SizedBox(height: landscape && !tablet ? 8 : 16),
          ask,
          SizedBox(height: landscape && !tablet ? 8 : 14),
          tiles,
          if (trip != null) ...[
            const SizedBox(height: 16),
            trip,
          ],
          if (savings != null && !wide) ...[
            const SizedBox(height: 12),
            savings,
          ],
          if (handpicked != null) ...[
            const SizedBox(height: 22),
            handpicked,
          ],
        ];

        return SafeArea(
          child: CustomScrollView(
            physics: const BouncingScrollPhysics(
              parent: AlwaysScrollableScrollPhysics(),
            ),
            slivers: [
              SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(
                    wide ? 28 : 20,
                    landscape && !tablet ? 6 : 12,
                    wide ? 28 : 20,
                    landscape && !tablet ? 12 : 28,
                  ),
                  child: wide
                      ? Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              flex: 6,
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: primary,
                              ),
                            ),
                            const SizedBox(width: 18),
                            Expanded(
                              flex: 4,
                              child: rightNow,
                            ),
                          ],
                        )
                      : Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            ...primary,
                            if (weather != null) ...[
                              const SizedBox(height: 14),
                              Text(
                                l.homeRightNowWeather(
                                  '${weather.temperatureF.round()}° · ${weatherConditionLabel(l, weather.condition)}',
                                ),
                                style: TextStyle(
                                  color: tokens.textMuted,
                                  height: 1.35,
                                ),
                              ),
                            ],
                          ],
                        ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _HomeHeader extends StatelessWidget {
  const _HomeHeader({
    required this.cityId,
    required this.onCityChanged,
  });

  final String cityId;
  final ValueChanged<String> onCityChanged;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Text(
              'LUXORA',
              style: TextStyle(
                letterSpacing: 3.2,
                fontWeight: FontWeight.w700,
                fontSize: 13,
                color: tokens.accent,
              ),
            ),
            const Spacer(),
            _HeaderIconButton(
              tooltip: l.moreCardProfileTitle,
              icon: Icons.person_outline_rounded,
              onPressed: () => context.push('/onboarding'),
            ),
            const SizedBox(width: 8),
            _HeaderIconButton(
              tooltip: l.settings,
              icon: Icons.tune_rounded,
              onPressed: () => LuxoraSettingsSheet.show(context),
            ),
          ],
        ),
        const SizedBox(height: 8),
        CityDestinationPicker(
          selectedCityId: cityId,
          showUnlockStatus: false,
          compact: true,
          onChanged: (id) => CityPickerActions.handleSelection(
            context,
            pickedId: id,
            currentCityId: cityId,
            onCitySelected: onCityChanged,
          ),
        ),
      ],
    );
  }
}

class _HeaderIconButton extends StatelessWidget {
  const _HeaderIconButton({
    required this.tooltip,
    required this.icon,
    required this.onPressed,
  });

  final String tooltip;
  final IconData icon;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return Tooltip(
      message: tooltip,
      child: Material(
        color: Colors.transparent,
        shape: CircleBorder(
          side: BorderSide(color: tokens.accent.withValues(alpha: 0.45)),
        ),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: onPressed,
          child: SizedBox(
            width: 36,
            height: 36,
            child: Icon(icon, size: 18, color: tokens.textPrimary),
          ),
        ),
      ),
    );
  }
}

class _HomeIntro extends StatelessWidget {
  const _HomeIntro({
    required this.daypart,
    required this.cityName,
    this.compact = false,
  });

  final String daypart;
  final String cityName;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    final eyebrow = switch (daypart) {
      'morning' => l.homeMorningEyebrow,
      'afternoon' => l.homeAfternoonEyebrow,
      _ => l.homeEveningEyebrow,
    };
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          eyebrow,
          style: TextStyle(
            fontSize: 11,
            letterSpacing: 2.2,
            fontWeight: FontWeight.w700,
            color: tokens.accent,
          ),
        ),
        SizedBox(height: compact ? 4 : 8),
        Text(
          l.homeHeadline,
          style: (compact
                  ? Theme.of(context).textTheme.headlineSmall
                  : Theme.of(context).textTheme.displaySmall)
              ?.copyWith(
                color: tokens.accent,
                height: 1.05,
                fontWeight: FontWeight.w600,
              ),
        ),
        SizedBox(height: compact ? 2 : 6),
        Text(
          l.homeSubtitle(cityName),
          style: TextStyle(
            fontSize: compact ? 13 : 16,
            color: tokens.textMuted,
          ),
        ),
      ],
    );
  }
}

class _HomeTiles extends StatelessWidget {
  const _HomeTiles({required this.compact});

  final bool compact;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return Row(
      children: [
        _HomeTile(
          icon: Icons.restaurant_rounded,
          label: l.homeDining,
          compact: compact,
          onTap: () => context.push('/restaurants'),
        ),
        const SizedBox(width: 8),
        _HomeTile(
          icon: Icons.hotel_rounded,
          label: l.homeStays,
          compact: compact,
          onTap: () => context.push('/stays'),
        ),
        const SizedBox(width: 8),
        _HomeTile(
          icon: Icons.near_me_outlined,
          label: l.homeNearby,
          compact: compact,
          onTap: () => context.push('/map'),
        ),
        const SizedBox(width: 8),
        _HomeTile(
          icon: Icons.event_note_outlined,
          label: l.homeToday,
          compact: compact,
          onTap: () => context.push('/agenda'),
        ),
      ],
    );
  }
}

class _HeroPanel extends StatelessWidget {
  const _HeroPanel({
    required this.photo,
    required this.cityName,
    required this.regionLabel,
    required this.typographic,
    required this.height,
  });

  final UnsplashPhoto? photo;
  final String cityName;
  final String regionLabel;
  final bool typographic;
  final double height;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return ClipRRect(
      borderRadius: BorderRadius.circular(22),
      child: SizedBox(
        height: height,
        child: typographic || photo == null
            ? DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      tokens.bgSecondary,
                      Color.lerp(tokens.bg, tokens.accent, 0.18)!,
                    ],
                  ),
                ),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(22, 22, 22, 22),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      Text(
                        regionLabel.toUpperCase(),
                        style: TextStyle(
                          letterSpacing: 2.4,
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: tokens.accent,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        cityName,
                        style: Theme.of(context).textTheme.displaySmall?.copyWith(
                              color: tokens.textPrimary,
                            ),
                      ),
                    ],
                  ),
                ),
              )
            : UnsplashImage(
                photo: photo!,
                height: height,
                compactAttribution: true,
              ),
      ),
    );
  }
}

class _AskLuxoraBar extends StatelessWidget {
  const _AskLuxoraBar({required this.onAsk, required this.onMic});

  final VoidCallback onAsk;
  final VoidCallback onMic;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    return Material(
      color: tokens.cardFill,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(color: tokens.accent.withValues(alpha: 0.38)),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: onAsk,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(14, 12, 8, 12),
          child: Row(
            children: [
              Icon(Icons.auto_awesome_rounded, color: tokens.accent),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l.homeAskLuxora,
                      style: TextStyle(
                        fontWeight: FontWeight.w700,
                        color: tokens.textPrimary,
                      ),
                    ),
                    Text(
                      l.homeAskHint,
                      style: TextStyle(color: tokens.textMuted, fontSize: 13),
                    ),
                  ],
                ),
              ),
              IconButton(
                tooltip: l.navConcierge,
                onPressed: onMic,
                icon: Icon(Icons.mic_none_rounded, color: tokens.accent),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _HomeTile extends StatelessWidget {
  const _HomeTile({
    required this.icon,
    required this.label,
    required this.onTap,
    required this.compact,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return Expanded(
      child: Material(
        color: tokens.cardFill,
        borderRadius: BorderRadius.circular(16),
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: onTap,
          child: Padding(
            padding: EdgeInsets.symmetric(vertical: compact ? 8 : 12),
            child: Column(
              children: [
                Icon(icon, color: tokens.accent),
                const SizedBox(height: 6),
                Text(
                  label,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: tokens.textPrimary,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _HandpickedRow extends StatelessWidget {
  const _HandpickedRow({required this.dining, required this.gem});

  final LuxPlace? dining;
  final LuxPlace? gem;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          l.homeHandpicked,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                color: tokens.textPrimary,
                fontWeight: FontWeight.w700,
              ),
        ),
        const SizedBox(height: 12),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (dining != null)
              Expanded(
                child: _HandpickedCard(
                  place: dining!,
                  caption:
                      '${l.homeExceptionalDining} · ${dining!.location.split(',').first}',
                ),
              ),
            if (dining != null && gem != null) const SizedBox(width: 10),
            if (gem != null)
              Expanded(
                child: _HandpickedCard(
                  place: gem!,
                  caption:
                      '${l.homeHiddenGems} · ${catalogText(context, gem!.title)}',
                ),
              ),
          ],
        ),
      ],
    );
  }
}

class _HandpickedCard extends StatelessWidget {
  const _HandpickedCard({required this.place, required this.caption});

  final LuxPlace place;
  final String caption;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    final authentic = HomePhotography.placeHasAuthenticPhoto(place);
    return InkWell(
      borderRadius: BorderRadius.circular(16),
      onTap: () => showAttractionDetailSheet(context, place: place),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(16),
            child: SizedBox(
              height: 148,
              width: double.infinity,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  authentic
                      ? LuxPlaceImage(
                          place: place,
                          presentation: LuxImagePresentation.feedHero,
                        )
                      : DecoratedBox(
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                tokens.bgSecondary,
                                Color.lerp(tokens.bg, tokens.accent, 0.16)!,
                              ],
                            ),
                          ),
                        ),
                  const DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [
                          Colors.transparent,
                          Color(0xCC000000),
                        ],
                      ),
                    ),
                  ),
                  Positioned(
                    left: 10,
                    right: 10,
                    bottom: 10,
                    child: Text(
                      catalogText(context, place.title),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: tokens.textPrimary,
                            fontWeight: FontWeight.w700,
                          ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            caption,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(color: tokens.textMuted, fontSize: 12),
          ),
        ],
      ),
    );
  }
}

class _TripCard extends StatelessWidget {
  const _TripCard({
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  final String title;
  final String subtitle;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return Material(
      color: tokens.cardFill,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: tokens.textPrimary,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                subtitle,
                style: TextStyle(color: tokens.textMuted, fontSize: 13),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SavingsCard extends StatelessWidget {
  const _SavingsCard({required this.count, required this.onTap});

  final int count;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    return _TripCard(
      title: l.homeVerifiedSavings,
      subtitle: l.homeSavingsCount(count),
      onTap: onTap,
    );
  }
}

class _RightNowPanel extends StatelessWidget {
  const _RightNowPanel({
    required this.daypart,
    required this.cityName,
    required this.weather,
    required this.stay,
    required this.nearby,
    required this.planTitle,
    required this.savingsCount,
  });

  final String daypart;
  final String cityName;
  final LuxWeather? weather;
  final LuxPlace? stay;
  final LuxPlace? nearby;
  final String? planTitle;
  final int savingsCount;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final tokens = luxThemeTokensOf(context);
    final weatherLine = weather == null
        ? null
        : '${weather!.temperatureF.round()}° · ${weatherConditionLabel(l, weather!.condition)}';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          l.homeRightNow,
          style: TextStyle(
            fontSize: 11,
            letterSpacing: 2.0,
            fontWeight: FontWeight.w700,
            color: tokens.accent,
          ),
        ),
        const SizedBox(height: 8),
        Text(
          l.homeDaypartTitle(cityName, daypart),
          style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                color: tokens.textPrimary,
              ),
        ),
        const SizedBox(height: 6),
        Text(
          weatherLine == null
              ? l.homeRightNowFallback
              : l.homeRightNowWeather(weatherLine),
          style: TextStyle(color: tokens.textMuted, height: 1.35),
        ),
        if (stay != null) ...[
          const SizedBox(height: 12),
          _IntelRow(
            place: stay!,
            subtitle: l.homeStayIntel,
          ),
        ],
        if (nearby != null) ...[
          const SizedBox(height: 8),
          _IntelRow(
            place: nearby!,
            subtitle: l.homeNearbyIntel,
          ),
        ],
        const SizedBox(height: 12),
        OutlinedButton(
          onPressed: () => context.push('/map'),
          child: Text(l.homeOpenMap),
        ),
        if (planTitle != null && planTitle!.trim().isNotEmpty) ...[
          const SizedBox(height: 8),
          FilledButton(
            onPressed: () => context.push('/agenda'),
            child: Text(l.homeResumeTrip(planTitle!)),
          ),
        ],
        if (savingsCount > 0) ...[
          const SizedBox(height: 8),
          _SavingsCard(
            count: savingsCount,
            onTap: () => context.push('/savings-center'),
          ),
        ],
      ],
    );
  }
}

class _IntelRow extends StatelessWidget {
  const _IntelRow({required this.place, required this.subtitle});

  final LuxPlace place;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    final authentic = HomePhotography.placeHasAuthenticPhoto(place);
    return Material(
      color: tokens.cardFill,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: () => showAttractionDetailSheet(context, place: place),
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Row(
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(10),
                child: SizedBox(
                  width: 52,
                  height: 52,
                  child: authentic
                      ? LuxPlaceImage(
                          place: place,
                          presentation: LuxImagePresentation.feedHero,
                        )
                      : ColoredBox(
                          color: tokens.bgSecondary,
                          child: Icon(Icons.place_outlined, color: tokens.accent),
                        ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      catalogText(context, place.title),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontWeight: FontWeight.w700,
                        color: tokens.textPrimary,
                      ),
                    ),
                    Text(
                      subtitle,
                      style: TextStyle(color: tokens.textMuted, fontSize: 12),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
