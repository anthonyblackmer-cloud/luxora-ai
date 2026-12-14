import 'package:flutter/material.dart';
import 'package:luxora_ai/theme/lux_theme.dart';

/// Premium backdrop — restrained champagne wash, no oversized neon orbs.
class LuxBackground extends StatelessWidget {
  const LuxBackground({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final tokens = luxThemeTokensOf(context);
    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: tokens.isLight
              ? [
                  tokens.bg,
                  Color.lerp(tokens.bg, tokens.accent, 0.018)!,
                  tokens.bgSecondary,
                ]
              : [
                  tokens.bg,
                  Color.lerp(tokens.bg, tokens.accent, 0.035)!,
                  tokens.bgSecondary,
                ],
          stops: const [0.0, 0.45, 1.0],
        ),
      ),
      child: Material(
        color: Colors.transparent,
        child: child,
      ),
    );
  }
}
