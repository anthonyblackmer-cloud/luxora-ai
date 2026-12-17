import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:luxora_ai/l10n/app_localizations.dart';
import 'package:luxora_ai/theme/lux_breakpoints.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/widgets/lux_background.dart';
import 'package:luxora_ai/widgets/lux_responsive_frame.dart';

/// Five-tab shell — Home · Explore · Concierge · Trips · More.
/// Concierge is the raised central action.
class MainShell extends StatelessWidget {
  const MainShell({super.key, required this.navigationShell});

  final StatefulNavigationShell navigationShell;

  @override
  Widget build(BuildContext context) {
    final l = AppLocalizations.of(context);
    final tokens = luxThemeTokensOf(context);
    final tablet = luxIsTablet(context);

    return LuxBackground(
      child: Scaffold(
        backgroundColor: Colors.transparent,
        resizeToAvoidBottomInset: !kIsWeb,
        body: LuxResponsiveFrame(
          fullBleed: tablet,
          child: navigationShell,
        ),
        bottomNavigationBar: _ConceptCNavBar(
          selectedIndex: navigationShell.currentIndex,
          onSelect: navigationShell.goBranch,
          labels: [
            l.navHome,
            l.navExplore,
            l.navConcierge,
            l.navTrips,
            l.navMore,
          ],
          accent: tokens.accent,
          background: tokens.bg.withValues(alpha: 0.96),
          muted: tokens.textMuted,
          primary: tokens.textPrimary,
        ),
      ),
    );
  }
}

class _ConceptCNavBar extends StatelessWidget {
  const _ConceptCNavBar({
    required this.selectedIndex,
    required this.onSelect,
    required this.labels,
    required this.accent,
    required this.background,
    required this.muted,
    required this.primary,
  });

  final int selectedIndex;
  final ValueChanged<int> onSelect;
  final List<String> labels;
  final Color accent;
  final Color background;
  final Color muted;
  final Color primary;

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.paddingOf(context).bottom;
    final landscape = MediaQuery.sizeOf(context).width >
        MediaQuery.sizeOf(context).height;
    return Material(
      color: background,
      child: Padding(
        padding: EdgeInsets.fromLTRB(8, landscape ? 4 : 8, 8, (landscape ? 4 : 8) + bottom),
        child: SizedBox(
          height: landscape ? 64 : 78,
          child: Row(
            children: [
              _NavItem(
                icon: Icons.home_outlined,
                selectedIcon: Icons.home_rounded,
                label: labels[0],
                selected: selectedIndex == 0,
                accent: accent,
                muted: muted,
                primary: primary,
                onTap: () => onSelect(0),
              ),
              _NavItem(
                icon: Icons.explore_outlined,
                selectedIcon: Icons.explore_rounded,
                label: labels[1],
                selected: selectedIndex == 1,
                accent: accent,
                muted: muted,
                primary: primary,
                onTap: () => onSelect(1),
              ),
              Expanded(
                child: Semantics(
                  button: true,
                  selected: selectedIndex == 2,
                  label: labels[2],
                  child: InkWell(
                    onTap: () => onSelect(2),
                    customBorder: const CircleBorder(),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: landscape ? 44 : 52,
                          height: landscape ? 44 : 52,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: accent,
                            boxShadow: [
                              BoxShadow(
                                color: accent.withValues(alpha: 0.35),
                                blurRadius: 16,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Icon(
                            selectedIndex == 2
                                ? Icons.mic_rounded
                                : Icons.mic_none_rounded,
                            color: Colors.black,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          labels[2],
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: selectedIndex == 2 ? primary : muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              _NavItem(
                icon: Icons.luggage_outlined,
                selectedIcon: Icons.luggage_rounded,
                label: labels[3],
                selected: selectedIndex == 3,
                accent: accent,
                muted: muted,
                primary: primary,
                onTap: () => onSelect(3),
              ),
              _NavItem(
                icon: Icons.more_horiz_rounded,
                selectedIcon: Icons.more_horiz,
                label: labels[4],
                selected: selectedIndex == 4,
                accent: accent,
                muted: muted,
                primary: primary,
                onTap: () => onSelect(4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  const _NavItem({
    required this.icon,
    required this.selectedIcon,
    required this.label,
    required this.selected,
    required this.accent,
    required this.muted,
    required this.primary,
    required this.onTap,
  });

  final IconData icon;
  final IconData selectedIcon;
  final String label;
  final bool selected;
  final Color accent;
  final Color muted;
  final Color primary;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final color = selected ? accent : muted;
    return Expanded(
      child: Semantics(
        button: true,
        selected: selected,
        label: label,
        child: InkWell(
          onTap: onTap,
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(selected ? selectedIcon : icon, color: color),
              const SizedBox(height: 4),
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
                  color: selected ? primary : muted,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
