import 'package:flutter/material.dart';
import 'package:luxora_ai/models/map_basemap_skin.dart';
import 'package:luxora_ai/services/map_tile_config.dart';
import 'package:luxora_ai/settings/luxora_language_catalog.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

const _localeKey = 'luxora_locale';
const _themePresetKey = 'luxora_theme_preset';
const _mapBasemapSkinKey = 'luxora_map_basemap_skin';
/// One-time: move installs off CARTO Voyager default (failed on some iPads).
const _mapBasemapVoyagerMigrateKey = 'luxora_map_basemap_voyager_to_osm_v1';
/// One-time: when Mapbox token is present, prefer Mapbox Streets over OSM/CARTO.
const _mapBasemapMapboxMigrateKey = 'luxora_map_basemap_to_mapbox_v1';
/// Token-aware remigrate: v1 could stamp "done" on a no-token IPA, leaving later
/// token builds stuck on OSM/CARTO. v2 runs once when the binary actually has a token.
const _mapBasemapMapboxTokenAwareMigrateKey =
    'luxora_map_basemap_to_mapbox_token_v2';

class LuxoraAppState extends ChangeNotifier {
  LuxoraAppState() {
    _locale = _initialLocaleFromDevice();
  }

  String _locale = 'en';
  LuxThemePreset _themePreset = LuxThemePreset.goldenEmber;
  MapBasemapSkin _mapBasemapSkin = MapBasemapSkinCatalog.defaultSkin;
  bool _loaded = false;

  String get locale => _locale;
  LuxThemePreset get themePreset => _themePreset;
  MapBasemapSkin get mapBasemapSkin => _mapBasemapSkin;
  LuxThemePalette get themePalette => paletteFor(_themePreset);
  bool get isLoaded => _loaded;

  ThemeData get theme => buildLuxTheme(_themePreset);

  static String _initialLocaleFromDevice() {
    return LuxoraLanguageCatalog.codeFromDeviceLocale(
      WidgetsBinding.instance.platformDispatcher.locale,
    );
  }

  static LuxoraAppState of(BuildContext context, {bool listen = true}) {
    return Provider.of<LuxoraAppState>(context, listen: listen);
  }

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    final storedLocale = prefs.getString(_localeKey);
    if (storedLocale != null &&
        LuxoraLanguageCatalog.supportedCodes.contains(storedLocale)) {
      _locale = storedLocale;
    }
    final rawPreset = prefs.getString(_themePresetKey);
    if (rawPreset != null) {
      _themePreset = luxThemePresetFromStorage(rawPreset);
    }
    _mapBasemapSkin = MapBasemapSkinCatalog.fromStored(
      prefs.getString(_mapBasemapSkinKey),
      hasMapboxToken: MapTileConfig.hasMapboxToken,
    );
    // Founder field report 2026-12-14: Voyager (CARTO) blank/"API key" tiles on
    // iPad while OSM worked. Migrate stored Voyager → OSM once; keep CARTO
    // selectable after subdomain URL fix for users who opt back in.
    final migratedVoyager = prefs.getBool(_mapBasemapVoyagerMigrateKey) == true;
    if (!migratedVoyager && _mapBasemapSkin == MapBasemapSkin.voyager) {
      _mapBasemapSkin = MapBasemapSkin.openStreetMap;
      await prefs.setString(_mapBasemapSkinKey, _mapBasemapSkin.name);
      await prefs.setBool(_mapBasemapVoyagerMigrateKey, true);
    } else if (!migratedVoyager) {
      await prefs.setBool(_mapBasemapVoyagerMigrateKey, true);
    }
    // When the IPA includes MAPBOX_ACCESS_TOKEN, move everyone onto Mapbox.
    // v1 stamped complete even on empty-token builds; v2 remigrates once the
    // binary actually carries a token so TestFlight upgrades leave OSM/CARTO.
    final migratedMapbox = prefs.getBool(_mapBasemapMapboxMigrateKey) == true;
    final tokenAwareMigrated =
        prefs.getBool(_mapBasemapMapboxTokenAwareMigrateKey) == true;
    if (MapTileConfig.hasMapboxToken && !tokenAwareMigrated) {
      _mapBasemapSkin = MapBasemapSkin.mapboxStreets;
      await prefs.setString(_mapBasemapSkinKey, _mapBasemapSkin.name);
      await prefs.setBool(_mapBasemapMapboxMigrateKey, true);
      await prefs.setBool(_mapBasemapMapboxTokenAwareMigrateKey, true);
    } else if (!migratedMapbox) {
      await prefs.setBool(_mapBasemapMapboxMigrateKey, true);
    }
    _loaded = true;
    notifyListeners();
  }

  Future<void> setLocale(String code) async {
    if (!LuxoraLanguageCatalog.supportedCodes.contains(code)) {
      return;
    }
    _locale = code;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_localeKey, code);
  }

  Future<void> setThemePreset(LuxThemePreset preset) async {
    if (_themePreset == preset) return;
    _themePreset = preset;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_themePresetKey, preset.name);
  }

  Future<void> setMapBasemapSkin(MapBasemapSkin skin) async {
    if (skin.requiresMapboxToken && !MapTileConfig.hasMapboxToken) return;
    if (_mapBasemapSkin == skin) return;
    _mapBasemapSkin = skin;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_mapBasemapSkinKey, skin.name);
  }

  /// Clears Luxora-owned local preferences on this device (App Store / Play
  /// account-deletion affordance). Does not revoke store purchases.
  Future<void> clearLocalCustomerData() async {
    final prefs = await SharedPreferences.getInstance();
    final keys = prefs.getKeys().where((k) {
      final lower = k.toLowerCase();
      return lower.startsWith('luxora') ||
          lower.startsWith('my_savings') ||
          lower.startsWith('saved_offers') ||
          lower.startsWith('ticket_') ||
          lower.startsWith('concierge_') ||
          lower.startsWith('itinerary_') ||
          lower.contains('trip') ||
          lower.contains('entitlement') ||
          lower.contains('paywall');
    }).toList();
    for (final k in keys) {
      await prefs.remove(k);
    }
    _locale = 'en';
    _themePreset = LuxThemePreset.goldenEmber;
    notifyListeners();
  }
}
