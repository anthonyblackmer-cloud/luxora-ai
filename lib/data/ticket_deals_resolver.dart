import 'package:luxora_ai/data/florida_keys/florida_keys_ticket_deals.dart';
import 'package:luxora_ai/data/miami/miami_ticket_deals.dart';
import 'package:luxora_ai/data/tampa_bay/tampa_bay_ticket_deals.dart';
import 'package:luxora_ai/data/st_augustine/st_augustine_ticket_deals.dart';
import 'package:luxora_ai/data/naples/naples_ticket_deals.dart';
import 'package:luxora_ai/data/destin_30a/destin_30a_ticket_deals.dart';
import 'package:luxora_ai/data/vegas/vegas_ticket_deals.dart';
import 'package:luxora_ai/data/nyc/nyc_ticket_deals.dart';
import 'package:luxora_ai/data/ticket_deals_catalog.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/customer_facing_offer.dart';
import 'package:luxora_ai/services/orlando_addon_service.dart';
import 'package:luxora_ai/services/ticket_deals_repository.dart';

/// Unified ticket deal lookup — customer browse never falls back to estimated
/// Dart catalogs when the house/bundled feed is empty.
abstract final class TicketDealsResolver {
  /// Raw city feed from repository only (no estimated Dart fallback).
  static List<TicketDeal> catalogForCity(String cityId) {
    return TicketDealsRepository.instance.dealsForCity(cityId);
  }

  static List<TicketDeal> catalogForActive() =>
      catalogForCity(CityPackRegistry.instance.active.cityId);

  /// Customer-facing verified offers for the active destination.
  /// Does not intersect with legacy featured `deal-*` IDs (those wipe live
  /// `promo-ver-*` intelligence).
  static List<TicketDeal> allDealsForActive() {
    return CustomerFacingOffer.filterCustomerFacing(catalogForActive())
        .where(OrlandoAddonService.isDealAccessible)
        .toList();
  }

  static TicketDeal? byId(String id) {
    for (final d in catalogForActive()) {
      if (d.id == id) return d;
    }
    return null;
  }

  /// Deep-link / restore lookup — may consult legacy Dart catalogs for old IDs
  /// but still refuses estimated rows for customer presentation.
  static TicketDeal? byIdAnyCity(String id) {
    for (final cityId in [
      'orlando',
      'miami',
      'florida-keys',
      'tampa-bay',
      'st-augustine',
      'naples',
      'destin-30a',
      'nyc',
      'vegas',
    ]) {
      for (final d in TicketDealsRepository.instance.dealsForCity(cityId)) {
        if (d.id == id) {
          return CustomerFacingOffer.isCustomerFacing(d) ? d : null;
        }
      }
    }
    TicketDeal? fromLegacy(List<TicketDeal> list) {
      for (final d in list) {
        if (d.id == id) {
          return CustomerFacingOffer.isCustomerFacing(d) ? d : null;
        }
      }
      return null;
    }

    return fromLegacy(ticketDealsCatalog) ??
        fromLegacy(miamiTicketDealsCatalog) ??
        fromLegacy(floridaKeysTicketDealsCatalog) ??
        fromLegacy(tampaBayTicketDealsCatalog) ??
        fromLegacy(stAugustineTicketDealsCatalog) ??
        fromLegacy(naplesTicketDealsCatalog) ??
        fromLegacy(destin30aTicketDealsCatalog) ??
        fromLegacy(nycTicketDealsCatalog) ??
        fromLegacy(vegasTicketDealsCatalog);
  }
}
