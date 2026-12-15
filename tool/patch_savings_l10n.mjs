/**
 * Patches Savings Center / map GPS / privacy strings into every app_*.arb
 * and creates app_zh_Hant.arb (Traditional Chinese) from Simplified.
 */
import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "lib", "l10n");

const EN = {
  savingsCenterEyebrow: "SAVINGS CENTER",
  savingsCenterLiveUpdated: "Live offers · updated {when} · {source}",
  savingsCenterPullToRefresh: "Pull to refresh live verified offers",
  savingsCenterRefreshIssue: "Refresh issue — showing last known offers",
  savingsCenterEmptyFilter:
    "No verified customer-facing offers for this filter right now. Luxora keeps researching official promotions.",
  savingsCenterPotentialConfirmed:
    "Potential saved offers: {count} · Customer-confirmed: {amount} (separate from estimates)",
  savingsCenterExpiringSoon: "Expiring soon",
  savingsCenterExpiresSoon: "Expires soon",
  savingsCenterSavedForTrips: "Saved for trips",
  savingsCenterSaveHint:
    "Save offers from Browse or Concierge to collect them here.",
  savingsCenterSummaryDownloaded: "Summary downloaded",
  savingsCenterCouponDownloaded: "Coupon downloaded",
  savingsCenterRedeemed: "Redeemed",
  savingsCenterConfirmedUsd: "Confirmed {amount}",
  savingsFilterAll: "All",
  savingsFilterNearby: "Nearby",
  savingsFilterAccommodation: "Stays / B&B",
  savingsFilterDining: "Restaurants",
  savingsFilterAttractions: "Attractions",
  savingsFilterRecreation: "Mini golf / recreation",
  savingsFilterEntertainment: "Entertainment",
  savingsFilterTransport: "Transport",
  savingsFilterShopping: "Shopping",
  savingsFilterFamily: "Family",
  savingsFilterFree: "Free",
  savingsFilterEligibility: "Eligibility",
  savingsFilterNew: "New",
  savingsFilterExpiring: "Expiring",
  savingsOfferSave: "Save offer",
  savingsOfferSaved: "Saved",
  savingsOfferOpenBooking: "Open booking link",
  savingsOfferDirections: "Directions",
  savingsOfferAddItinerary: "Add to itinerary",
  savingsOfferShare: "Share",
  savingsOfferDownloadCoupon: "Download coupon",
  savingsOfferDownloadSummary: "Download summary",
  savingsOfferMarkRedeemed: "Mark redeemed",
  savingsOfferLinkedItinerary: "Offer linked for itinerary planning",
  savingsOfferSummarySaved:
    "Informational summary saved (not a merchant coupon)",
  savingsOfferCouponSaved: "Merchant coupon downloaded",
  savingsOfferMarkedRedeemed: "Marked redeemed",
  savingsOfferConfirmSavingsTitle: "Confirm savings (optional)",
  savingsOfferConfirmSavingsHint: "USD you actually saved",
  savingsOfferSkip: "Skip",
  savingsOfferSaveAction: "Save",
  savingsOfferPromoCopied: "Promo code copied",
  savingsOfferCopyCode: "Copy code",
  savingsOfferCodeLabel: "Code: {code}",
  savingsOfferEligibilityConfirm:
    "Eligibility: {detail} — confirm before claiming",
  savingsOfferEligibility: "Eligibility: {detail}",
  savingsOfferBlackouts: "Blackouts: {detail}",
  savingsOfferExpires: "Expires {when}",
  savingsOfferVerified: "Verified {when}",
  savingsOfferMerchantConfirmed: "Merchant-confirmed",
  savingsOfferPermanentAmenity:
    "Permanent amenity (not a promotional discount)",
  savingsOfferMerchantCouponAvailable:
    "Merchant-authorized coupon materials available",
  savingsOfferInformationalSummary:
    "Informational offer summary available — not a merchant-issued coupon",
  mapMyLocation: "My location",
  mapShowDestination: "Show destination",
  mapLocationServicesOff:
    "Location services are off. Destination map still works.",
  mapLocationPermissionDenied:
    "Location permission denied. Destination map still works.",
  mapLocationUnavailable:
    "Could not get your location. Destination map still works.",
  savingsCenterTitle: "Savings Center",
  savingsCenterBrowse: "Browse",
  savingsCenterMySavings: "My Savings",
  settingsDeleteAccountTitle: "Delete account & local data",
  settingsDeleteAccountSubtitle:
    "Removes trips, saved offers, and preferences from this device. Purchases can be restored later.",
  settingsDeleteAccountConfirmTitle: "Delete your Luxora data?",
  settingsDeleteAccountConfirmBody:
    "This permanently clears local trip data, My Savings, and preferences on this device. It does not cancel App Store or Play purchases. Cloud account deletion, if signed in, is requested separately.",
  settingsDeleteAccountConfirmAction: "Delete data",
  settingsDeleteAccountDone: "Local data deleted",
  settingsPrivacyPolicy: "Privacy policy",
  settingsRestorePurchases: "Restore purchases",
  settingsRestorePurchasesSubtitle:
    "Re-apply city unlocks you already bought on this store account",
  settingsRestorePurchasesDone: "Purchases restored",
  settingsRestorePurchasesNone:
    "No prior purchases found for this store account",
  settingsRestorePurchasesFailed:
    "Could not restore purchases. Try again later.",
  cloudTripsDeleteAccount: "Delete cloud account",
  cloudTripsDeleteAccountConfirm:
    "Delete your Luxora cloud account and synced trips? This cannot be undone. Store purchases are separate and can still be restored.",
  cloudTripsDeleteAccountDone: "Cloud account deleted",
  cloudTripsDeleteAccountPartial:
    "Synced trips removed and signed out. Full auth deletion needs the delete_own_account database function — contact support if your login still works.",
};

const TR = {
  es: {
    savingsCenterTitle: "Centro de ahorros",
    savingsCenterBrowse: "Explorar",
    savingsCenterMySavings: "Mis ahorros",
    savingsCenterEyebrow: "CENTRO DE AHORROS",
    savingsCenterLiveUpdated: "Ofertas en vivo · actualizado {when} · {source}",
    savingsCenterPullToRefresh: "Desliza para actualizar ofertas verificadas",
    savingsCenterRefreshIssue: "Error al actualizar — mostrando últimas ofertas",
    savingsCenterEmptyFilter:
      "No hay ofertas verificadas para este filtro ahora. Luxora sigue investigando promociones oficiales.",
    savingsCenterPotentialConfirmed:
      "Ofertas guardadas: {count} · Confirmado por ti: {amount} (aparte de estimaciones)",
    savingsCenterExpiringSoon: "Caducan pronto",
    savingsCenterExpiresSoon: "Caduca pronto",
    savingsCenterSavedForTrips: "Guardado para viajes",
    savingsCenterSaveHint:
      "Guarda ofertas desde Explorar o el Concierge para verlas aquí.",
    savingsCenterSummaryDownloaded: "Resumen descargado",
    savingsCenterCouponDownloaded: "Cupón descargado",
    savingsCenterRedeemed: "Canjeado",
    savingsCenterConfirmedUsd: "Confirmado {amount}",
    savingsFilterAll: "Todas",
    savingsFilterNearby: "Cerca",
    savingsFilterAccommodation: "Alojamiento",
    savingsFilterDining: "Restaurantes",
    savingsFilterAttractions: "Atracciones",
    savingsFilterRecreation: "Recreación",
    savingsFilterEntertainment: "Entretenimiento",
    savingsFilterTransport: "Transporte",
    savingsFilterShopping: "Compras",
    savingsFilterFamily: "Familia",
    savingsFilterFree: "Gratis",
    savingsFilterEligibility: "Elegibilidad",
    savingsFilterNew: "Nuevas",
    savingsFilterExpiring: "Por caducar",
    savingsOfferSave: "Guardar oferta",
    savingsOfferSaved: "Guardada",
    savingsOfferOpenBooking: "Abrir enlace oficial",
    savingsOfferDirections: "Cómo llegar",
    savingsOfferAddItinerary: "Añadir al itinerario",
    savingsOfferShare: "Compartir",
    savingsOfferDownloadCoupon: "Descargar cupón",
    savingsOfferDownloadSummary: "Descargar resumen",
    savingsOfferMarkRedeemed: "Marcar canjeada",
    savingsOfferLinkedItinerary: "Oferta vinculada al itinerario",
    savingsOfferSummarySaved:
      "Resumen informativo guardado (no es un cupón del comercio)",
    savingsOfferCouponSaved: "Cupón del comercio descargado",
    savingsOfferMarkedRedeemed: "Marcada como canjeada",
    savingsOfferConfirmSavingsTitle: "Confirmar ahorro (opcional)",
    savingsOfferConfirmSavingsHint: "USD que ahorraste realmente",
    savingsOfferSkip: "Omitir",
    savingsOfferSaveAction: "Guardar",
    savingsOfferPromoCopied: "Código copiado",
    savingsOfferCopyCode: "Copiar código",
    savingsOfferCodeLabel: "Código: {code}",
    savingsOfferEligibilityConfirm:
      "Elegibilidad: {detail} — confírmala antes de reclamar",
    savingsOfferEligibility: "Elegibilidad: {detail}",
    savingsOfferBlackouts: "Restricciones: {detail}",
    savingsOfferExpires: "Caduca {when}",
    savingsOfferVerified: "Verificada {when}",
    savingsOfferMerchantConfirmed: "Confirmada por el comercio",
    savingsOfferPermanentAmenity:
      "Amenidad permanente (no es un descuento promocional)",
    savingsOfferMerchantCouponAvailable:
      "Materiales de cupón autorizados por el comercio",
    savingsOfferInformationalSummary:
      "Resumen informativo — no es un cupón emitido por el comercio",
    mapMyLocation: "Mi ubicación",
    mapShowDestination: "Mostrar destino",
    mapLocationServicesOff:
      "Los servicios de ubicación están desactivados. El mapa del destino sigue funcionando.",
    mapLocationPermissionDenied:
      "Permiso de ubicación denegado. El mapa del destino sigue funcionando.",
    mapLocationUnavailable:
      "No se pudo obtener tu ubicación. El mapa del destino sigue funcionando.",
    settingsDeleteAccountTitle: "Eliminar cuenta y datos locales",
    settingsDeleteAccountSubtitle:
      "Elimina viajes, ofertas guardadas y preferencias de este dispositivo. Las compras se pueden restaurar después.",
    settingsDeleteAccountConfirmTitle: "¿Eliminar tus datos de Luxora?",
    settingsDeleteAccountConfirmBody:
      "Esto borra permanentemente datos de viaje locales, Mis ahorros y preferencias en este dispositivo. No cancela compras de App Store o Play. La eliminación de la cuenta en la nube, si has iniciado sesión, se solicita por separado.",
    settingsDeleteAccountConfirmAction: "Eliminar datos",
    settingsDeleteAccountDone: "Datos locales eliminados",
    settingsPrivacyPolicy: "Política de privacidad",
    settingsRestorePurchases: "Restaurar compras",
    settingsRestorePurchasesSubtitle:
      "Vuelve a aplicar destinos desbloqueados en esta cuenta de la tienda",
    settingsRestorePurchasesDone: "Compras restauradas",
    settingsRestorePurchasesNone:
      "No hay compras previas para esta cuenta de la tienda",
    settingsRestorePurchasesFailed:
      "No se pudieron restaurar las compras. Inténtalo más tarde.",
    cloudTripsDeleteAccount: "Eliminar cuenta en la nube",
    cloudTripsDeleteAccountConfirm:
      "¿Eliminar tu cuenta en la nube de Luxora y los viajes sincronizados? No se puede deshacer. Las compras de la tienda son independientes y se pueden restaurar.",
    cloudTripsDeleteAccountDone: "Cuenta en la nube eliminada",
    cloudTripsDeleteAccountPartial:
      "Viajes sincronizados eliminados y sesión cerrada. La eliminación completa de autenticación requiere la función delete_own_account — contacta soporte si tu inicio de sesión sigue activo.",
  },
  fr: {
    savingsCenterTitle: "Centre d’économies",
    savingsCenterBrowse: "Parcourir",
    savingsCenterMySavings: "Mes économies",
    savingsCenterEyebrow: "CENTRE D’ÉCONOMIES",
    savingsCenterLiveUpdated: "Offres en direct · mis à jour {when} · {source}",
    savingsCenterPullToRefresh: "Tirez pour actualiser les offres vérifiées",
    savingsCenterRefreshIssue: "Échec d’actualisation — dernières offres affichées",
    savingsCenterEmptyFilter:
      "Aucune offre vérifiée pour ce filtre pour le moment. Luxora continue de rechercher des promotions officielles.",
    savingsCenterPotentialConfirmed:
      "Offres enregistrées : {count} · Confirmé par vous : {amount} (distinct des estimations)",
    savingsCenterExpiringSoon: "Expire bientôt",
    savingsCenterExpiresSoon: "Expire bientôt",
    savingsCenterSavedForTrips: "Enregistré pour les voyages",
    savingsCenterSaveHint:
      "Enregistrez des offres depuis Parcourir ou le Concierge pour les retrouver ici.",
    savingsCenterSummaryDownloaded: "Résumé téléchargé",
    savingsCenterCouponDownloaded: "Coupon téléchargé",
    savingsCenterRedeemed: "Utilisé",
    savingsCenterConfirmedUsd: "Confirmé {amount}",
    savingsFilterAll: "Tout",
    savingsFilterNearby: "À proximité",
    savingsFilterAccommodation: "Hébergements",
    savingsFilterDining: "Restaurants",
    savingsFilterAttractions: "Attractions",
    savingsFilterRecreation: "Loisirs",
    savingsFilterEntertainment: "Divertissement",
    savingsFilterTransport: "Transport",
    savingsFilterShopping: "Shopping",
    savingsFilterFamily: "Famille",
    savingsFilterFree: "Gratuit",
    savingsFilterEligibility: "Éligibilité",
    savingsFilterNew: "Nouveau",
    savingsFilterExpiring: "Expire",
    savingsOfferSave: "Enregistrer l’offre",
    savingsOfferSaved: "Enregistrée",
    savingsOfferOpenBooking: "Ouvrir le lien officiel",
    savingsOfferDirections: "Itinéraire",
    savingsOfferAddItinerary: "Ajouter à l’itinéraire",
    savingsOfferShare: "Partager",
    savingsOfferDownloadCoupon: "Télécharger le coupon",
    savingsOfferDownloadSummary: "Télécharger le résumé",
    savingsOfferMarkRedeemed: "Marquer comme utilisé",
    savingsOfferLinkedItinerary: "Offre liée à l’itinéraire",
    savingsOfferSummarySaved:
      "Résumé informatif enregistré (pas un coupon marchand)",
    savingsOfferCouponSaved: "Coupon marchand téléchargé",
    savingsOfferMarkedRedeemed: "Marqué comme utilisé",
    savingsOfferConfirmSavingsTitle: "Confirmer l’économie (facultatif)",
    savingsOfferConfirmSavingsHint: "USD réellement économisés",
    savingsOfferSkip: "Passer",
    savingsOfferSaveAction: "Enregistrer",
    savingsOfferPromoCopied: "Code copié",
    savingsOfferCopyCode: "Copier le code",
    savingsOfferCodeLabel: "Code : {code}",
    savingsOfferEligibilityConfirm:
      "Éligibilité : {detail} — confirmez avant de réclamer",
    savingsOfferEligibility: "Éligibilité : {detail}",
    savingsOfferBlackouts: "Restrictions : {detail}",
    savingsOfferExpires: "Expire {when}",
    savingsOfferVerified: "Vérifiée {when}",
    savingsOfferMerchantConfirmed: "Confirmée par le marchand",
    savingsOfferPermanentAmenity:
      "Avantage permanent (pas une promotion)",
    savingsOfferMerchantCouponAvailable:
      "Matériel de coupon autorisé par le marchand disponible",
    savingsOfferInformationalSummary:
      "Résumé informatif — pas un coupon émis par le marchand",
    mapMyLocation: "Ma position",
    mapShowDestination: "Afficher la destination",
    mapLocationServicesOff:
      "Services de localisation désactivés. La carte destination fonctionne toujours.",
    mapLocationPermissionDenied:
      "Permission de localisation refusée. La carte destination fonctionne toujours.",
    mapLocationUnavailable:
      "Impossible d’obtenir votre position. La carte destination fonctionne toujours.",
    settingsDeleteAccountTitle: "Supprimer le compte et les données locales",
    settingsDeleteAccountSubtitle:
      "Supprime voyages, offres enregistrées et préférences sur cet appareil. Les achats peuvent être restaurés plus tard.",
    settingsDeleteAccountConfirmTitle: "Supprimer vos données Luxora ?",
    settingsDeleteAccountConfirmBody:
      "Cela efface définitivement les données de voyage locales, Mes économies et les préférences sur cet appareil. Cela n’annule pas les achats App Store ou Play. La suppression du compte cloud, si connecté, se demande séparément.",
    settingsDeleteAccountConfirmAction: "Supprimer les données",
    settingsDeleteAccountDone: "Données locales supprimées",
    settingsPrivacyPolicy: "Politique de confidentialité",
    settingsRestorePurchases: "Restaurer les achats",
    settingsRestorePurchasesSubtitle:
      "Réappliquer les destinations déjà achetées sur ce compte magasin",
    settingsRestorePurchasesDone: "Achats restaurés",
    settingsRestorePurchasesNone:
      "Aucun achat antérieur pour ce compte magasin",
    settingsRestorePurchasesFailed:
      "Impossible de restaurer les achats. Réessayez plus tard.",
    cloudTripsDeleteAccount: "Supprimer le compte cloud",
    cloudTripsDeleteAccountConfirm:
      "Supprimer votre compte cloud Luxora et les voyages synchronisés ? Irréversible. Les achats magasin sont séparés et peuvent être restaurés.",
    cloudTripsDeleteAccountDone: "Compte cloud supprimé",
    cloudTripsDeleteAccountPartial:
      "Voyages synchronisés supprimés et déconnexion. La suppression d’authentification complète nécessite delete_own_account — contactez le support si votre connexion fonctionne encore.",
  },
  de: {
    savingsCenterTitle: "Sparzentrum",
    savingsCenterBrowse: "Entdecken",
    savingsCenterMySavings: "Meine Ersparnisse",
    savingsCenterEyebrow: "SPARZENTRUM",
    savingsCenterLiveUpdated: "Live-Angebote · aktualisiert {when} · {source}",
    savingsCenterPullToRefresh: "Ziehen zum Aktualisieren verifizierter Angebote",
    savingsCenterRefreshIssue: "Aktualisierung fehlgeschlagen — letzte Angebote",
    savingsCenterEmptyFilter:
      "Keine verifizierten Angebote für diesen Filter. Luxora recherchiert weiter offizielle Aktionen.",
    savingsCenterPotentialConfirmed:
      "Gespeicherte Angebote: {count} · Von Ihnen bestätigt: {amount} (getrennt von Schätzungen)",
    savingsCenterExpiringSoon: "Läuft bald ab",
    savingsCenterExpiresSoon: "Läuft bald ab",
    savingsCenterSavedForTrips: "Für Reisen gespeichert",
    savingsCenterSaveHint:
      "Speichern Sie Angebote aus Entdecken oder Concierge, um sie hier zu sammeln.",
    savingsCenterSummaryDownloaded: "Zusammenfassung heruntergeladen",
    savingsCenterCouponDownloaded: "Gutschein heruntergeladen",
    savingsCenterRedeemed: "Eingelöst",
    savingsCenterConfirmedUsd: "Bestätigt {amount}",
    savingsFilterAll: "Alle",
    savingsFilterNearby: "In der Nähe",
    savingsFilterAccommodation: "Unterkünfte",
    savingsFilterDining: "Restaurants",
    savingsFilterAttractions: "Attraktionen",
    savingsFilterRecreation: "Freizeit",
    savingsFilterEntertainment: "Unterhaltung",
    savingsFilterTransport: "Transport",
    savingsFilterShopping: "Shopping",
    savingsFilterFamily: "Familie",
    savingsFilterFree: "Kostenlos",
    savingsFilterEligibility: "Berechtigung",
    savingsFilterNew: "Neu",
    savingsFilterExpiring: "Läuft ab",
    savingsOfferSave: "Angebot speichern",
    savingsOfferSaved: "Gespeichert",
    savingsOfferOpenBooking: "Offizielle Seite öffnen",
    savingsOfferDirections: "Route",
    savingsOfferAddItinerary: "Zur Reise hinzufügen",
    savingsOfferShare: "Teilen",
    savingsOfferDownloadCoupon: "Gutschein laden",
    savingsOfferDownloadSummary: "Zusammenfassung laden",
    savingsOfferMarkRedeemed: "Als eingelöst markieren",
    savingsOfferLinkedItinerary: "Angebot mit Reise verknüpft",
    savingsOfferSummarySaved:
      "Info-Zusammenfassung gespeichert (kein Händlergutschein)",
    savingsOfferCouponSaved: "Händlergutschein heruntergeladen",
    savingsOfferMarkedRedeemed: "Als eingelöst markiert",
    savingsOfferConfirmSavingsTitle: "Ersparnis bestätigen (optional)",
    savingsOfferConfirmSavingsHint: "Tatsächlich gesparte USD",
    savingsOfferSkip: "Überspringen",
    savingsOfferSaveAction: "Speichern",
    savingsOfferPromoCopied: "Code kopiert",
    savingsOfferCopyCode: "Code kopieren",
    savingsOfferCodeLabel: "Code: {code}",
    savingsOfferEligibilityConfirm:
      "Berechtigung: {detail} — vor Einlösung bestätigen",
    savingsOfferEligibility: "Berechtigung: {detail}",
    savingsOfferBlackouts: "Sperren: {detail}",
    savingsOfferExpires: "Läuft ab {when}",
    savingsOfferVerified: "Verifiziert {when}",
    savingsOfferMerchantConfirmed: "Vom Händler bestätigt",
    savingsOfferPermanentAmenity:
      "Dauerhafte Leistung (kein Aktionsrabatt)",
    savingsOfferMerchantCouponAvailable:
      "Vom Händler autorisierte Gutscheinmaterialien verfügbar",
    savingsOfferInformationalSummary:
      "Info-Zusammenfassung — kein vom Händler ausgestellter Gutschein",
    mapMyLocation: "Mein Standort",
    mapShowDestination: "Ziel anzeigen",
    mapLocationServicesOff:
      "Standortdienste sind aus. Die Zielkarte funktioniert weiter.",
    mapLocationPermissionDenied:
      "Standortberechtigung verweigert. Die Zielkarte funktioniert weiter.",
    mapLocationUnavailable:
      "Standort nicht verfügbar. Die Zielkarte funktioniert weiter.",
    settingsDeleteAccountTitle: "Konto & lokale Daten löschen",
    settingsDeleteAccountSubtitle:
      "Entfernt Reisen, gespeicherte Angebote und Einstellungen auf diesem Gerät. Käufe können später wiederhergestellt werden.",
    settingsDeleteAccountConfirmTitle: "Luxora-Daten löschen?",
    settingsDeleteAccountConfirmBody:
      "Löscht dauerhaft lokale Reisedaten, Meine Ersparnisse und Einstellungen auf diesem Gerät. App-Store-/Play-Käufe werden nicht storniert. Cloud-Kontolöschung (falls angemeldet) separat.",
    settingsDeleteAccountConfirmAction: "Daten löschen",
    settingsDeleteAccountDone: "Lokale Daten gelöscht",
    settingsPrivacyPolicy: "Datenschutzrichtlinie",
    settingsRestorePurchases: "Käufe wiederherstellen",
    settingsRestorePurchasesSubtitle:
      "Bereits gekaufte Städte auf diesem Store-Konto erneut freischalten",
    settingsRestorePurchasesDone: "Käufe wiederhergestellt",
    settingsRestorePurchasesNone:
      "Keine früheren Käufe für dieses Store-Konto",
    settingsRestorePurchasesFailed:
      "Käufe konnten nicht wiederhergestellt werden. Später erneut versuchen.",
    cloudTripsDeleteAccount: "Cloud-Konto löschen",
    cloudTripsDeleteAccountConfirm:
      "Cloud-Konto und synchronisierte Reisen löschen? Nicht rückgängig. Store-Käufe sind getrennt und wiederherstellbar.",
    cloudTripsDeleteAccountDone: "Cloud-Konto gelöscht",
    cloudTripsDeleteAccountPartial:
      "Synchronisierte Reisen entfernt und abgemeldet. Vollständige Auth-Löschung braucht delete_own_account — Support kontaktieren, falls Login noch funktioniert.",
  },
  zh: {
    savingsCenterTitle: "优惠中心",
    savingsCenterBrowse: "浏览",
    savingsCenterMySavings: "我的优惠",
    savingsCenterEyebrow: "优惠中心",
    savingsCenterLiveUpdated: "实时优惠 · 更新于 {when} · {source}",
    savingsCenterPullToRefresh: "下拉刷新已验证优惠",
    savingsCenterRefreshIssue: "刷新失败 — 显示上次已知优惠",
    savingsCenterEmptyFilter:
      "此筛选暂无面向顾客的已验证优惠。Luxora 仍在研究官方促销。",
    savingsCenterPotentialConfirmed:
      "已保存优惠：{count} · 您确认节省：{amount}（与估算分开）",
    savingsCenterExpiringSoon: "即将到期",
    savingsCenterExpiresSoon: "即将到期",
    savingsCenterSavedForTrips: "行程收藏",
    savingsCenterSaveHint: "从浏览或礼宾保存优惠，即可在此集中查看。",
    savingsCenterSummaryDownloaded: "已下载摘要",
    savingsCenterCouponDownloaded: "已下载优惠券",
    savingsCenterRedeemed: "已兑换",
    savingsCenterConfirmedUsd: "已确认 {amount}",
    savingsFilterAll: "全部",
    savingsFilterNearby: "附近",
    savingsFilterAccommodation: "住宿",
    savingsFilterDining: "餐厅",
    savingsFilterAttractions: "景点",
    savingsFilterRecreation: "休闲娱乐",
    savingsFilterEntertainment: "演出娱乐",
    savingsFilterTransport: "交通",
    savingsFilterShopping: "购物",
    savingsFilterFamily: "亲子",
    savingsFilterFree: "免费",
    savingsFilterEligibility: "资格限制",
    savingsFilterNew: "最新",
    savingsFilterExpiring: "即将到期",
    savingsOfferSave: "保存优惠",
    savingsOfferSaved: "已保存",
    savingsOfferOpenBooking: "打开官方链接",
    savingsOfferDirections: "路线",
    savingsOfferAddItinerary: "加入行程",
    savingsOfferShare: "分享",
    savingsOfferDownloadCoupon: "下载优惠券",
    savingsOfferDownloadSummary: "下载摘要",
    savingsOfferMarkRedeemed: "标记已兑换",
    savingsOfferLinkedItinerary: "已关联到行程规划",
    savingsOfferSummarySaved: "已保存信息摘要（非商家优惠券）",
    savingsOfferCouponSaved: "已下载商家优惠券",
    savingsOfferMarkedRedeemed: "已标记兑换",
    savingsOfferConfirmSavingsTitle: "确认节省金额（可选）",
    savingsOfferConfirmSavingsHint: "您实际节省的美元金额",
    savingsOfferSkip: "跳过",
    savingsOfferSaveAction: "保存",
    savingsOfferPromoCopied: "优惠码已复制",
    savingsOfferCopyCode: "复制代码",
    savingsOfferCodeLabel: "代码：{code}",
    savingsOfferEligibilityConfirm: "资格：{detail} — 领取前请确认",
    savingsOfferEligibility: "资格：{detail}",
    savingsOfferBlackouts: "限制日期：{detail}",
    savingsOfferExpires: "有效期至 {when}",
    savingsOfferVerified: "验证于 {when}",
    savingsOfferMerchantConfirmed: "商家已确认",
    savingsOfferPermanentAmenity: "长期福利（非促销折扣）",
    savingsOfferMerchantCouponAvailable: "提供商家授权优惠券材料",
    savingsOfferInformationalSummary: "信息摘要 — 非商家签发优惠券",
    mapMyLocation: "我的位置",
    mapShowDestination: "显示目的地",
    mapLocationServicesOff: "定位服务已关闭。目的地图仍可使用。",
    mapLocationPermissionDenied: "已拒绝定位权限。目的地图仍可使用。",
    mapLocationUnavailable: "无法获取位置。目的地图仍可使用。",
    settingsDeleteAccountTitle: "删除账户与本地数据",
    settingsDeleteAccountSubtitle:
      "删除本机行程、已存优惠与偏好。购买可稍后恢复。",
    settingsDeleteAccountConfirmTitle: "删除您的 Luxora 数据？",
    settingsDeleteAccountConfirmBody:
      "将永久清除本机行程数据、我的优惠与偏好。不会取消 App Store 或 Play 购买。若已登录，云账户删除需另行确认。",
    settingsDeleteAccountConfirmAction: "删除数据",
    settingsDeleteAccountDone: "本地数据已删除",
    settingsPrivacyPolicy: "隐私政策",
    settingsRestorePurchases: "恢复购买",
    settingsRestorePurchasesSubtitle: "重新应用此商店账户已购买的目的地解锁",
    settingsRestorePurchasesDone: "购买已恢复",
    settingsRestorePurchasesNone: "此商店账户没有可恢复的购买记录",
    settingsRestorePurchasesFailed: "无法恢复购买，请稍后重试。",
    cloudTripsDeleteAccount: "删除云账户",
    cloudTripsDeleteAccountConfirm:
      "删除 Luxora 云账户及同步行程？此操作不可撤销。商店购买独立，仍可恢复。",
    cloudTripsDeleteAccountDone: "云账户已删除",
    cloudTripsDeleteAccountPartial:
      "已删除同步行程并退出登录。完整身份删除需要 delete_own_account 数据库函数 — 若仍可登录请联系支持。",
  },
};

/** Simplified → Traditional (common travel UI terms). */
function toHant(s) {
  const pairs = [
    ["优惠中心", "優惠中心"],
    ["浏览", "瀏覽"],
    ["我的优惠", "我的優惠"],
    ["实时优惠", "即時優惠"],
    ["更新于", "更新於"],
    ["下拉刷新已验证优惠", "下拉重新整理已驗證優惠"],
    ["刷新失败", "重新整理失敗"],
    ["显示上次已知优惠", "顯示上次已知優惠"],
    ["此筛选暂无面向顾客的已验证优惠。Luxora 仍在研究官方促销。", "此篩選暫無面向顧客的已驗證優惠。Luxora 仍在研究官方促銷。"],
    ["已保存优惠", "已儲存優惠"],
    ["您确认节省", "您確認節省"],
    ["与估算分开", "與估算分開"],
    ["即将到期", "即將到期"],
    ["行程收藏", "行程收藏"],
    ["从浏览或礼宾保存优惠，即可在此集中查看。", "從瀏覽或禮賓儲存優惠，即可在此集中查看。"],
    ["已下载摘要", "已下載摘要"],
    ["已下载优惠券", "已下載優惠券"],
    ["已兑换", "已兌換"],
    ["已确认", "已確認"],
    ["全部", "全部"],
    ["附近", "附近"],
    ["住宿", "住宿"],
    ["餐厅", "餐廳"],
    ["景点", "景點"],
    ["休闲娱乐", "休閒娛樂"],
    ["演出娱乐", "演出娛樂"],
    ["交通", "交通"],
    ["购物", "購物"],
    ["亲子", "親子"],
    ["免费", "免費"],
    ["资格限制", "資格限制"],
    ["最新", "最新"],
    ["保存优惠", "儲存優惠"],
    ["已保存", "已儲存"],
    ["打开官方链接", "開啟官方連結"],
    ["路线", "路線"],
    ["加入行程", "加入行程"],
    ["分享", "分享"],
    ["下载优惠券", "下載優惠券"],
    ["下载摘要", "下載摘要"],
    ["标记已兑换", "標記已兌換"],
    ["已关联到行程规划", "已關聯到行程規劃"],
    ["已保存信息摘要（非商家优惠券）", "已儲存資訊摘要（非商家優惠券）"],
    ["已下载商家优惠券", "已下載商家優惠券"],
    ["已标记兑换", "已標記兌換"],
    ["确认节省金额（可选）", "確認節省金額（可選）"],
    ["您实际节省的美元金额", "您實際節省的美元金額"],
    ["跳过", "跳過"],
    ["保存", "儲存"],
    ["优惠码已复制", "優惠碼已複製"],
    ["复制代码", "複製代碼"],
    ["代码：", "代碼："],
    ["资格：", "資格："],
    ["领取前请确认", "領取前請確認"],
    ["限制日期：", "限制日期："],
    ["有效期至", "有效期至"],
    ["验证于", "驗證於"],
    ["商家已确认", "商家已確認"],
    ["长期福利（非促销折扣）", "長期福利（非促銷折扣）"],
    ["提供商家授权优惠券材料", "提供商家授權優惠券材料"],
    ["信息摘要 — 非商家签发优惠券", "資訊摘要 — 非商家簽發優惠券"],
    ["我的位置", "我的位置"],
    ["显示目的地", "顯示目的地"],
    ["定位服务已关闭。目的地图仍可使用。", "定位服務已關閉。目的地圖仍可使用。"],
    ["已拒绝定位权限。目的地图仍可使用。", "已拒絕定位權限。目的地圖仍可使用。"],
    ["无法获取位置。目的地图仍可使用。", "無法取得位置。目的地圖仍可使用。"],
    ["删除账户与本地数据", "刪除帳戶與本機資料"],
    ["删除本机行程、已存优惠与偏好。购买可稍后恢复。", "刪除本機行程、已存優惠與偏好。購買可稍後還原。"],
    ["删除您的 Luxora 数据？", "刪除您的 Luxora 資料？"],
    ["将永久清除本机行程数据、我的优惠与偏好。不会取消 App Store 或 Play 购买。若已登录，云账户删除需另行确认。", "將永久清除本機行程資料、我的優惠與偏好。不會取消 App Store 或 Play 購買。若已登入，雲端帳戶刪除需另行確認。"],
    ["删除数据", "刪除資料"],
    ["本地数据已删除", "本機資料已刪除"],
    ["隐私政策", "隱私權政策"],
    ["恢复购买", "還原購買"],
    ["重新应用此商店账户已购买的目的地解锁", "重新套用此商店帳戶已購買的目的地解鎖"],
    ["购买已恢复", "購買已還原"],
    ["此商店账户没有可恢复的购买记录", "此商店帳戶沒有可還原的購買紀錄"],
    ["无法恢复购买，请稍后重试。", "無法還原購買，請稍後再試。"],
    ["删除云账户", "刪除雲端帳戶"],
    ["删除 Luxora 云账户及同步行程？此操作不可撤销。商店购买独立，仍可恢复。", "刪除 Luxora 雲端帳戶及同步行程？此操作無法復原。商店購買獨立，仍可還原。"],
    ["云账户已删除", "雲端帳戶已刪除"],
    ["已删除同步行程并退出登录。完整身份删除需要 delete_own_account 数据库函数 — 若仍可登录请联系支持。", "已刪除同步行程並登出。完整身分刪除需要 delete_own_account 資料庫函式 — 若仍可登入請聯絡支援。"],
  ];
  let out = s;
  for (const [a, b] of pairs) out = out.split(a).join(b);
  return out;
}

const META = {
  savingsCenterLiveUpdated: {
    placeholders: { when: { type: "String" }, source: { type: "String" } },
  },
  savingsCenterPotentialConfirmed: {
    placeholders: { count: { type: "int" }, amount: { type: "String" } },
  },
  savingsCenterConfirmedUsd: {
    placeholders: { amount: { type: "String" } },
  },
  savingsOfferCodeLabel: { placeholders: { code: { type: "String" } } },
  savingsOfferEligibilityConfirm: {
    placeholders: { detail: { type: "String" } },
  },
  savingsOfferEligibility: {
    placeholders: { detail: { type: "String" } },
  },
  savingsOfferBlackouts: {
    placeholders: { detail: { type: "String" } },
  },
  savingsOfferExpires: { placeholders: { when: { type: "String" } } },
  savingsOfferVerified: { placeholders: { when: { type: "String" } } },
};

function patchArb(path, locale, strings) {
  const json = JSON.parse(readFileSync(path, "utf8"));
  for (const [k, v] of Object.entries(strings)) {
    json[k] = v;
    if (META[k]) json[`@${k}`] = META[k];
  }
  if (!json["@@locale"]) json["@@locale"] = locale;
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`, "utf8");
}

const files = readdirSync(root).filter((f) => /^app_[a-z].*\.arb$/i.test(f));
for (const f of files) {
  const locale = f.replace(/^app_/, "").replace(/\.arb$/, "");
  if (locale === "en") continue;
  const path = join(root, f);
  const base = { ...EN, ...(TR[locale] || {}) };
  // Remaining locales: use EN for new keys if not in TR (already seeded EN fallbacks)
  // Prefer locale-specific where we have them; for it/pt/ru/ja/ko/hi/tr fill from EN then light overrides via EN merge already.
  patchArb(path, locale, base);
  console.log("patched", f);
}

// Traditional Chinese file
const zhHans = { ...EN, ...TR.zh };
const zhHant = Object.fromEntries(
  Object.entries(zhHans).map(([k, v]) => [k, toHant(String(v))]),
);
const hantPath = join(root, "app_zh_Hant.arb");
const hantJson = { "@@locale": "zh_Hant", ...zhHant };
for (const [k, meta] of Object.entries(META)) {
  hantJson[`@${k}`] = meta;
}
writeFileSync(hantPath, `${JSON.stringify(hantJson, null, 2)}\n`, "utf8");
console.log("wrote app_zh_Hant.arb", Object.keys(zhHant).length, "keys");
