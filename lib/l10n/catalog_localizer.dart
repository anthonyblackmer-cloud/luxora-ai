import 'package:flutter/widgets.dart';
import 'package:luxora_ai/l10n/catalog_translations_de.dart';
import 'package:luxora_ai/l10n/catalog_translations_es.dart';
import 'package:luxora_ai/l10n/catalog_translations_fr.dart';
import 'package:luxora_ai/l10n/catalog_translations_hi.dart';
import 'package:luxora_ai/l10n/catalog_translations_it.dart';
import 'package:luxora_ai/l10n/catalog_translations_ja.dart';
import 'package:luxora_ai/l10n/catalog_translations_ko.dart';
import 'package:luxora_ai/l10n/catalog_translations_pt.dart';
import 'package:luxora_ai/l10n/catalog_translations_ru.dart';
import 'package:luxora_ai/l10n/catalog_translations_tr.dart';
import 'package:luxora_ai/l10n/catalog_translations_zh.dart';
import 'package:luxora_ai/l10n/catalog_translations_zh_Hant.dart';

/// Locale-aware lookup for curated English catalog copy (place narratives, etc.).
String catalogText(BuildContext context, String source) {
  final locale = Localizations.localeOf(context);
  final map = _mapFor(locale);
  if (map == null) return source;
  return map[source] ?? source;
}

Map<String, String>? _mapFor(Locale locale) {
  final tag = locale.toLanguageTag();
  if (tag == 'zh-Hant' || tag.startsWith('zh-Hant') || tag == 'zh-TW' || tag == 'zh-HK') {
    return zhHantCatalogTranslations;
  }
  return switch (locale.languageCode) {
    'de' => deCatalogTranslations,
    'es' => esCatalogTranslations,
    'fr' => frCatalogTranslations,
    'hi' => hiCatalogTranslations,
    'it' => itCatalogTranslations,
    'ja' => jaCatalogTranslations,
    'ko' => koCatalogTranslations,
    'pt' => ptCatalogTranslations,
    'ru' => ruCatalogTranslations,
    'tr' => trCatalogTranslations,
    'zh' => zhCatalogTranslations,
    _ => null,
  };
}
