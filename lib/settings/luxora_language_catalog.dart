import 'package:flutter/widgets.dart';

/// Supported app locales — Simplified + Traditional Chinese both first-class.
abstract final class LuxoraLanguageCatalog {
  static const supportedCodes = [
    'en',
    'es',
    'fr',
    'de',
    'zh',
    'zh_Hant',
    'ko',
    'ja',
    'ru',
    'it',
    'hi',
    'pt',
    'tr',
  ];

  static const nativeNames = <String, String>{
    'en': 'English',
    'es': 'Español',
    'fr': 'Français',
    'de': 'Deutsch',
    'zh': '简体中文',
    'zh_Hant': '繁體中文',
    'ko': '한국어',
    'ja': '日本語',
    'ru': 'Русский',
    'it': 'Italiano',
    'hi': 'हिन्दी',
    'pt': 'Português',
    'tr': 'Türkçe',
  };

  static const englishNames = <String, String>{
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'zh': 'Chinese (Simplified)',
    'zh_Hant': 'Chinese (Traditional)',
    'ko': 'Korean',
    'ja': 'Japanese',
    'ru': 'Russian',
    'it': 'Italian',
    'hi': 'Hindi',
    'pt': 'Portuguese',
    'tr': 'Turkish',
  };

  static const flagEmojis = <String, String>{
    'en': '🇺🇸',
    'es': '🇪🇸',
    'fr': '🇫🇷',
    'de': '🇩🇪',
    'zh': '🇨🇳',
    'zh_Hant': '🇹🇼',
    'ko': '🇰🇷',
    'ja': '🇯🇵',
    'ru': '🇷🇺',
    'it': '🇮🇹',
    'hi': '🇮🇳',
    'pt': '🇵🇹',
    'tr': '🇹🇷',
  };

  static String flagEmoji(String code) => flagEmojis[code] ?? '🌐';

  static String displayName(String code) => nativeNames[code] ?? code;

  static String primaryLabel(String code, String uiLocale) =>
      uiLocale == 'en' ? (englishNames[code] ?? displayName(code)) : displayName(code);

  static String? secondaryLabel(String code, String uiLocale) {
    final primary = primaryLabel(code, uiLocale);
    final native = displayName(code);
    return primary == native ? null : native;
  }

  /// MaterialApp locale from stored code (`zh_Hant` → scriptCode Hant).
  static Locale materialLocale(String code) {
    if (code == 'zh_Hant') {
      return const Locale.fromSubtags(languageCode: 'zh', scriptCode: 'Hant');
    }
    if (code == 'zh') {
      return const Locale.fromSubtags(languageCode: 'zh', scriptCode: 'Hans');
    }
    return Locale(code);
  }

  static String codeFromDeviceLocale(Locale locale) {
    if (locale.languageCode == 'zh') {
      final script = locale.scriptCode?.toLowerCase();
      final country = locale.countryCode?.toUpperCase();
      if (script == 'hant' ||
          country == 'TW' ||
          country == 'HK' ||
          country == 'MO') {
        return 'zh_Hant';
      }
      return 'zh';
    }
    if (supportedCodes.contains(locale.languageCode)) {
      return locale.languageCode;
    }
    return 'en';
  }
}
