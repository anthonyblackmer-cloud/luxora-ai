import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:luxora_ai/theme/lux_theme.dart';

enum ConciergeVoiceOrbState { idle, listening, thinking, speaking }

/// Gold voice orb whose rings and waveform follow the real concierge voice state.
class ConciergeVoiceOrb extends StatefulWidget {
  const ConciergeVoiceOrb({
    super.key,
    required this.state,
    this.onTap,
    this.onHoldStart,
    this.onHoldEnd,
    this.size = 118,
  });

  final ConciergeVoiceOrbState state;
  final VoidCallback? onTap;
  final VoidCallback? onHoldStart;
  final VoidCallback? onHoldEnd;
  final double size;

  @override
  State<ConciergeVoiceOrb> createState() => _ConciergeVoiceOrbState();
}

class _ConciergeVoiceOrbState extends State<ConciergeVoiceOrb>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1800),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = luxThemeTokensOf(context);
    final ring = widget.size * 1.28;
    return GestureDetector(
      onTap: widget.onTap,
      child: Listener(
        behavior: HitTestBehavior.opaque,
        onPointerDown:
            widget.onHoldStart == null ? null : (_) => widget.onHoldStart!(),
        onPointerUp: widget.onHoldEnd == null ? null : (_) => widget.onHoldEnd!(),
        onPointerCancel:
            widget.onHoldEnd == null ? null : (_) => widget.onHoldEnd!(),
        child: AnimatedBuilder(
          animation: _controller,
          builder: (context, _) {
            final pulse = switch (widget.state) {
              ConciergeVoiceOrbState.idle =>
                0.5 + 0.5 * math.sin(_controller.value * math.pi * 2),
              ConciergeVoiceOrbState.listening =>
                0.45 + 0.55 * math.sin(_controller.value * math.pi * 5).abs(),
              ConciergeVoiceOrbState.thinking =>
                0.35 + 0.25 * math.sin(_controller.value * math.pi * 2),
              ConciergeVoiceOrbState.speaking =>
                0.4 + 0.6 * math.sin(_controller.value * math.pi * 7).abs(),
            };
            return SizedBox(
              width: ring,
              height: ring,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Container(
                    width: ring,
                    height: ring,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: t.accent.withValues(alpha: 0.16 + 0.12 * pulse),
                      ),
                    ),
                  ),
                  Container(
                    width: widget.size * 1.12,
                    height: widget.size * 1.12,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: t.accent.withValues(alpha: 0.28 + 0.18 * pulse),
                      ),
                    ),
                  ),
                  Transform.scale(
                    scale: 1 + 0.02 * pulse,
                    child: Container(
                      width: widget.size,
                      height: widget.size,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: RadialGradient(
                          colors: [
                            const Color(0xFFFFF1C2),
                            t.accent,
                            const Color(0xFF7A5A22),
                          ],
                          stops: const [0.0, 0.48, 1.0],
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: t.accent.withValues(alpha: 0.28 + 0.28 * pulse),
                            blurRadius: 22 + 18 * pulse,
                          ),
                        ],
                      ),
                      child: CustomPaint(
                        painter: _WaveformPainter(
                          progress: _controller.value,
                          state: widget.state,
                          color: const Color(0xFF1A1408).withValues(alpha: 0.82),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _WaveformPainter extends CustomPainter {
  const _WaveformPainter({
    required this.progress,
    required this.state,
    required this.color,
  });

  final double progress;
  final ConciergeVoiceOrbState state;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeCap = StrokeCap.round
      ..strokeWidth = math.max(2.2, size.width * 0.035);
    const bars = 5;
    final midY = size.height / 2;
    final gap = size.width * 0.08;
    final startX = size.width / 2 - ((bars - 1) * gap) / 2;
    for (var i = 0; i < bars; i++) {
      final wave = math.sin((progress * math.pi * 2) + i * 0.9).abs();
      final base = switch (state) {
        ConciergeVoiceOrbState.idle => 0.18 + 0.08 * (i == 2 ? 1.4 : 1),
        ConciergeVoiceOrbState.listening => 0.22 + 0.28 * wave,
        ConciergeVoiceOrbState.thinking => 0.14 + 0.1 * wave,
        ConciergeVoiceOrbState.speaking => 0.2 + 0.34 * wave,
      };
      final half = size.height * base;
      final x = startX + i * gap;
      canvas.drawLine(Offset(x, midY - half), Offset(x, midY + half), paint);
    }
  }

  @override
  bool shouldRepaint(covariant _WaveformPainter oldDelegate) =>
      oldDelegate.progress != progress ||
      oldDelegate.state != state ||
      oldDelegate.color != color;
}
