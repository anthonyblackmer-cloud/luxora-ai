import 'package:luxora_ai/data/paywall_catalog.dart';

/// Parses an explicitly named destination in the traveler's utterance.
///
/// Explicit location beats active city pack, saved profile, and prior itinerary.
abstract final class ConciergeExplicitLocation {
  ConciergeExplicitLocation._();

  static const _aliases = <String, String>{
    'orlando': 'orlando',
    'walt disney world': 'orlando',
    'disney world': 'orlando',
    'universal orlando': 'orlando',
    'miami': 'miami',
    'miami beach': 'miami',
    'south beach': 'miami',
    'key biscayne': 'miami',
    'brickell': 'miami',
    'tampa': 'tampa-bay',
    'tampa bay': 'tampa-bay',
    'st. augustine': 'st-augustine',
    'st augustine': 'st-augustine',
    'saint augustine': 'st-augustine',
    'naples': 'naples',
    'destin': 'destin-30a',
    '30a': 'destin-30a',
    'seaside': 'destin-30a',
  };

  /// Returns a supported [PaywallCatalog] city id when [message] names one.
  static String? cityIdFromUserMessage(String message) {
    final lower = message.toLowerCase().replaceAll('ё', 'е').trim();
    if (lower.isEmpty) return null;

    final sorted = _aliases.keys.toList()
      ..sort((a, b) => b.length.compareTo(a.length));
    for (final alias in sorted) {
      if (!lower.contains(alias)) continue;
      final id = _aliases[alias]!;
      if (PaywallCatalog.isSupported(id)) return id;
    }

    for (final id in PaywallCatalog.offers.keys) {
      if (lower.contains(id.replaceAll('-', ' ')) || lower.contains(id)) {
        return id;
      }
    }
    return null;
  }
}