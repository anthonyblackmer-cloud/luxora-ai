import 'package:flutter/material.dart';
import 'package:luxora_ai/models/map_basemap_skin.dart';

/// Map basemap URLs and attribution per [MapBasemapSkin].
abstract final class MapTileConfig {
  static const mapboxAccessToken = String.fromEnvironment('MAPBOX_ACCESS_TOKEN');

  /// CARTO free basemaps — use `{s}` subdomains (a–d). Apex host without
  /// subdomain has failed on some iPadOS installs (blank / error tiles).
  static const cartoVoyagerUrl =
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png';

  static const cartoLightUrl =
      'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  static const cartoDarkUrl =
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png';

  static const openStreetMapUrl =
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  static const List<String> cartoSubdomains = ['a', 'b', 'c', 'd'];

  static bool get hasMapboxToken => mapboxAccessToken.isNotEmpty;

  static const int tileDimension = 256;

  static const double zoomOffset = 0;

  static const double minZoom = 3;

  static const double maxZoom = 18;

  static const int maxNativeZoom = 20;

  static String mapboxStreetsUrl() => hasMapboxToken
      ? 'https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}?access_token=$mapboxAccessToken'
      : openStreetMapUrl;

  static String mapboxOutdoorsUrl() => hasMapboxToken
      ? 'https://api.mapbox.com/styles/v1/mapbox/outdoors-v12/tiles/256/{z}/{x}/{y}?access_token=$mapboxAccessToken'
      : openStreetMapUrl;

  static String urlTemplateFor(MapBasemapSkin skin) => switch (skin) {
        MapBasemapSkin.voyager => cartoVoyagerUrl,
        MapBasemapSkin.openStreetMap => openStreetMapUrl,
        MapBasemapSkin.cartoLight => cartoLightUrl,
        MapBasemapSkin.cartoDark => cartoDarkUrl,
        MapBasemapSkin.mapboxStreets => mapboxStreetsUrl(),
        MapBasemapSkin.mapboxOutdoors => mapboxOutdoorsUrl(),
      };

  /// Subdomains for templates that include `{s}`; empty for single-host OSM.
  static List<String> subdomainsFor(MapBasemapSkin skin) {
    final url = urlTemplateFor(skin);
    if (!url.contains('{s}')) return const [];
    return cartoSubdomains;
  }

  static const String fallbackUrlTemplate = openStreetMapUrl;

  static Color tileBackgroundColorFor(MapBasemapSkin skin) => switch (skin) {
        MapBasemapSkin.voyager => const Color(0xFFE8ECE6),
        MapBasemapSkin.openStreetMap => const Color(0xFFF2EFE9),
        MapBasemapSkin.cartoLight => const Color(0xFFF5F5F5),
        MapBasemapSkin.cartoDark => const Color(0xFF1A1A1A),
        MapBasemapSkin.mapboxStreets => const Color(0xFFE8EDF4),
        MapBasemapSkin.mapboxOutdoors => const Color(0xFFE6EDE8),
      };

  static String attributionLabelFor(MapBasemapSkin skin) => switch (skin) {
        MapBasemapSkin.voyager ||
        MapBasemapSkin.cartoLight ||
        MapBasemapSkin.cartoDark =>
          '© CARTO © OpenStreetMap',
        MapBasemapSkin.openStreetMap => '© OpenStreetMap',
        MapBasemapSkin.mapboxStreets ||
        MapBasemapSkin.mapboxOutdoors =>
          '© Mapbox © OpenStreetMap',
      };

  static String attributionUrlFor(MapBasemapSkin skin) => switch (skin) {
        MapBasemapSkin.voyager ||
        MapBasemapSkin.cartoLight ||
        MapBasemapSkin.cartoDark =>
          'https://carto.com/attributions',
        MapBasemapSkin.openStreetMap => 'https://www.openstreetmap.org/copyright',
        MapBasemapSkin.mapboxStreets ||
        MapBasemapSkin.mapboxOutdoors =>
          'https://www.mapbox.com/about/maps/',
      };

  /// Default skin when no user preference is loaded.
  /// Prefer Mapbox when the build includes a token; otherwise OSM (no key).
  /// CARTO Voyager has failed on some devices with blank/"API key" tiles.
  static MapBasemapSkin get defaultSkin => hasMapboxToken
      ? MapBasemapSkin.mapboxStreets
      : MapBasemapSkin.openStreetMap;
}
