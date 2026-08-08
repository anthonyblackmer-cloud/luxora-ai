// CI localization gate for Luxora (same 12 locales as Discipline AI).
// 1) After `flutter gen-l10n`, fails if Flutter reports untranslated keys.
// 2) Fails on missing keys vs app_en.arb.
// 3) Fails on broken ICU placeholder names (non-plural).
// 4) Fails on classic mojibake sequences.
// 5) Fails if high-visibility UI keys still mirror English.
//
// Run: flutter gen-l10n && dart run tool/l10n_verify_ci.dart
import 'dart:convert';
import 'dart:io';

const supportedNonEn = <String>{
  'de',
  'es',
  'fr',
  'hi',
  'it',
  'ja',
  'ko',
  'pt',
  'ru',
  'tr',
  'zh',
};

/// Brand / product labels that may stay English.
const englishMirrorAllowlist = <String>{
  'appTitle',
  'conciergeBrand',
  'navConcierge',
  'conciergeTitle',
  'vibeViral',
  'vibeFoodie',
  'vibeWellness',
  'feedMoodFoodie',
  'moodSocial',
  'storySourceTikTok',
  'storySourceGoogleMaps',
  'detailGoogleMaps',
  'hotelLuxoraScore',
  'commonLive',
  'commonRoadmap',
  'conciergeVoiceRateNatural',
  'weatherRadarSpeedNormal',
  'weatherPackPoncho',
  'dayFlowReasonMiddayLunch',
  'onboardV2StepSummaryEyebrow',
  'onboardWelcomeEyebrow',
  'conciergeSavedTripLine',
  'landingBadge',
  'placeCatHotel',
  'moreSectionAccount',
  'moreCardNotificationsTitle',
  'ticketFilterLabel',
  'ticketFilterAttractions',
  'discoverFilterHotels',
  'discoverFilterRestaurants',
  'discoverFilterDestinations',
  'navRestaurants',
  'agendaTabRestaurants',
  'restaurantsPageTitle',
  'radiusDesc50Miami',
  'hotelScoreRomance',
  'weatherVisibilityMiles',
  'weatherRadarMinutesAhead',
};

/// Must not ship as English in any non-en locale.
const highVisibilityKeys = <String>{
  'settings',
  'language',
  'appearance',
  'commonContinue',
  'commonClose',
  'navMap',
  'navTrips',
  'navFeed',
  'navGems',
  'navTimeline',
  'paywallHeroHeadline',
  'mapParkingAtStop',
  'detailParkingOutlook',
  'miamiBeachParking',
  'keysMoodRouteStart',
  'tripStoryBeatMoods',
  'onboardingContinue',
  'cityPickerUnlocked',
};

bool keepEnglish(String key) {
  if (englishMirrorAllowlist.contains(key)) return true;
  if (key.startsWith('theme')) return true;
  if (key.startsWith('mapSkin')) return true;
  return false;
}

Map<String, String> arbStrings(File f) {
  final raw = jsonDecode(f.readAsStringSync()) as Map<String, dynamic>;
  final out = <String, String>{};
  for (final e in raw.entries) {
    if (e.key.startsWith('@')) continue;
    out[e.key] = e.value.toString();
  }
  return out;
}

List<String> placeholderNames(String text) {
  return RegExp(r'\{(\w+)\}')
      .allMatches(text)
      .map((m) => m.group(1)!)
      .toList()
    ..sort();
}

bool brokenPlaceholders(String en, String loc) {
  if (en.contains('plural')) {
    final enNames = placeholderNames(en).toSet();
    final locNames = placeholderNames(loc).toSet();
    if (enNames.contains('count') && !locNames.contains('count')) return true;
    return false;
  }
  final enNames = placeholderNames(en).join(',');
  final locNames = placeholderNames(loc).join(',');
  if (enNames != locNames) return true;
  if (loc.contains('}') && !loc.contains('{')) return true;
  return false;
}

bool hasMojibake(String s) {
  // Classic UTF-8 mis-decoded as Windows-1252 — not legitimate Ã/Ñ/Ç letters.
  return RegExp(
    r'â€™|â€œ|â€|â€“|â€”|â€¦|ðŸ|Â£|Â©|Â®|Ã¢â‚¬',
  ).hasMatch(s);
}

void main() {
  final errors = <String>[];

  final untranslatedPath = File('tool/untranslated_l10n.json');
  if (untranslatedPath.existsSync()) {
    final raw = untranslatedPath.readAsStringSync().trim();
    if (raw.isNotEmpty && raw != '{}') {
      final decoded = jsonDecode(raw);
      if (decoded is Map && decoded.isNotEmpty) {
        errors.add(
          'Flutter untranslated messages still present in '
          'tool/untranslated_l10n.json (${decoded.length} locales).',
        );
      }
    }
  }

  final enFile = File('lib/l10n/app_en.arb');
  if (!enFile.existsSync()) {
    stderr.writeln('Missing lib/l10n/app_en.arb');
    exit(1);
  }
  final en = arbStrings(enFile);

  for (final loc in supportedNonEn) {
    final f = File('lib/l10n/app_$loc.arb');
    if (!f.existsSync()) {
      errors.add('Missing lib/l10n/app_$loc.arb');
      continue;
    }
    final arb = arbStrings(f);
    for (final key in en.keys) {
      if (!arb.containsKey(key)) {
        errors.add('$loc missing key: $key');
        continue;
      }
      final enVal = en[key]!;
      final locVal = arb[key]!;
      if (brokenPlaceholders(enVal, locVal)) {
        errors.add('$loc placeholder mismatch: $key → "$locVal"');
      }
      if (hasMojibake(locVal)) {
        errors.add('$loc mojibake: $key → "${locVal.substring(0, locVal.length.clamp(0, 80))}"');
      }
      if (highVisibilityKeys.contains(key) &&
          !keepEnglish(key) &&
          locVal == enVal &&
          enVal.length > 2) {
        errors.add('$loc English mirror (high-vis): $key');
      }
    }
  }

  if (errors.isEmpty) {
    stdout.writeln(
      'l10n_verify_ci: OK (${en.length} keys × '
      '${supportedNonEn.length} locales)',
    );
    exit(0);
  }

  stderr.writeln('l10n_verify_ci: ${errors.length} issue(s)');
  for (final e in errors.take(80)) {
    stderr.writeln('  • $e');
  }
  if (errors.length > 80) {
    stderr.writeln('  … ${errors.length - 80} more');
  }
  exit(1);
}
