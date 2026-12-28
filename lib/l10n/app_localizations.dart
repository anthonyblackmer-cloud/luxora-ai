import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_de.dart';
import 'app_localizations_en.dart';
import 'app_localizations_es.dart';
import 'app_localizations_fr.dart';
import 'app_localizations_hi.dart';
import 'app_localizations_it.dart';
import 'app_localizations_ja.dart';
import 'app_localizations_ko.dart';
import 'app_localizations_pt.dart';
import 'app_localizations_ru.dart';
import 'app_localizations_tr.dart';
import 'app_localizations_zh.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('de'),
    Locale('en'),
    Locale('es'),
    Locale('fr'),
    Locale('hi'),
    Locale('it'),
    Locale('ja'),
    Locale('ko'),
    Locale('pt'),
    Locale('ru'),
    Locale('tr'),
    Locale('zh'),
    Locale.fromSubtags(languageCode: 'zh', scriptCode: 'Hant'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora AI'**
  String get appTitle;

  /// No description provided for @settings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settings;

  /// No description provided for @appearance.
  ///
  /// In en, this message translates to:
  /// **'Appearance'**
  String get appearance;

  /// No description provided for @settingsThemeIntro.
  ///
  /// In en, this message translates to:
  /// **'Cinematic dark or resort light — pick the mood for your trip.'**
  String get settingsThemeIntro;

  /// No description provided for @settingsThemeLabel.
  ///
  /// In en, this message translates to:
  /// **'Theme'**
  String get settingsThemeLabel;

  /// No description provided for @themeGoldenEmber.
  ///
  /// In en, this message translates to:
  /// **'Golden Ember'**
  String get themeGoldenEmber;

  /// No description provided for @themeGoldenEmberMood.
  ///
  /// In en, this message translates to:
  /// **'Warm ultra-luxury'**
  String get themeGoldenEmberMood;

  /// No description provided for @themeMidnightAmethyst.
  ///
  /// In en, this message translates to:
  /// **'Midnight Amethyst'**
  String get themeMidnightAmethyst;

  /// No description provided for @themeMidnightAmethystMood.
  ///
  /// In en, this message translates to:
  /// **'Mysterious and exclusive'**
  String get themeMidnightAmethystMood;

  /// No description provided for @themeEmeraldHaven.
  ///
  /// In en, this message translates to:
  /// **'Emerald Haven'**
  String get themeEmeraldHaven;

  /// No description provided for @themeEmeraldHavenMood.
  ///
  /// In en, this message translates to:
  /// **'Serene tropical luxury'**
  String get themeEmeraldHavenMood;

  /// No description provided for @themeRivieraWhite.
  ///
  /// In en, this message translates to:
  /// **'Riviera White'**
  String get themeRivieraWhite;

  /// No description provided for @themeRivieraWhiteMood.
  ///
  /// In en, this message translates to:
  /// **'Elegant luxury travel magazine'**
  String get themeRivieraWhiteMood;

  /// No description provided for @themeCoastalGlass.
  ///
  /// In en, this message translates to:
  /// **'Coastal Glass'**
  String get themeCoastalGlass;

  /// No description provided for @themeCoastalGlassMood.
  ///
  /// In en, this message translates to:
  /// **'Clean premium vacation energy'**
  String get themeCoastalGlassMood;

  /// No description provided for @themeChampagneLuxe.
  ///
  /// In en, this message translates to:
  /// **'Champagne Luxe'**
  String get themeChampagneLuxe;

  /// No description provided for @themeChampagneLuxeMood.
  ///
  /// In en, this message translates to:
  /// **'Private concierge elegance'**
  String get themeChampagneLuxeMood;

  /// No description provided for @themeBlackCard.
  ///
  /// In en, this message translates to:
  /// **'Black Card'**
  String get themeBlackCard;

  /// No description provided for @themeBlackCardMood.
  ///
  /// In en, this message translates to:
  /// **'Private aviation prestige'**
  String get themeBlackCardMood;

  /// No description provided for @settingsThemeSectionLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury cinematic'**
  String get settingsThemeSectionLuxury;

  /// No description provided for @settingsThemeSectionReadable.
  ///
  /// In en, this message translates to:
  /// **'Clean & readable'**
  String get settingsThemeSectionReadable;

  /// No description provided for @settingsMapSkinSection.
  ///
  /// In en, this message translates to:
  /// **'Map basemap'**
  String get settingsMapSkinSection;

  /// No description provided for @settingsMapSkinIntro.
  ///
  /// In en, this message translates to:
  /// **'Choose the look of map tiles on the Map tab.'**
  String get settingsMapSkinIntro;

  /// No description provided for @mapSkinVoyager.
  ///
  /// In en, this message translates to:
  /// **'Voyager'**
  String get mapSkinVoyager;

  /// No description provided for @mapSkinVoyagerMood.
  ///
  /// In en, this message translates to:
  /// **'Soft color — parks, water, roads'**
  String get mapSkinVoyagerMood;

  /// No description provided for @mapSkinOsm.
  ///
  /// In en, this message translates to:
  /// **'OpenStreetMap'**
  String get mapSkinOsm;

  /// No description provided for @mapSkinOsmMood.
  ///
  /// In en, this message translates to:
  /// **'Classic, natural tones'**
  String get mapSkinOsmMood;

  /// No description provided for @mapSkinCartoLight.
  ///
  /// In en, this message translates to:
  /// **'Carto Light'**
  String get mapSkinCartoLight;

  /// No description provided for @mapSkinCartoLightMood.
  ///
  /// In en, this message translates to:
  /// **'Minimal and bright'**
  String get mapSkinCartoLightMood;

  /// No description provided for @mapSkinCartoDark.
  ///
  /// In en, this message translates to:
  /// **'Carto Dark'**
  String get mapSkinCartoDark;

  /// No description provided for @mapSkinCartoDarkMood.
  ///
  /// In en, this message translates to:
  /// **'Night-friendly basemap'**
  String get mapSkinCartoDarkMood;

  /// No description provided for @mapSkinMapboxStreets.
  ///
  /// In en, this message translates to:
  /// **'Mapbox Streets'**
  String get mapSkinMapboxStreets;

  /// No description provided for @mapSkinMapboxStreetsMood.
  ///
  /// In en, this message translates to:
  /// **'Rich detail, travel-app polish'**
  String get mapSkinMapboxStreetsMood;

  /// No description provided for @mapSkinMapboxOutdoors.
  ///
  /// In en, this message translates to:
  /// **'Mapbox Outdoors'**
  String get mapSkinMapboxOutdoors;

  /// No description provided for @mapSkinMapboxOutdoorsMood.
  ///
  /// In en, this message translates to:
  /// **'Greens and terrain emphasis'**
  String get mapSkinMapboxOutdoorsMood;

  /// No description provided for @dark_mode.
  ///
  /// In en, this message translates to:
  /// **'Dark mode'**
  String get dark_mode;

  /// No description provided for @light_mode.
  ///
  /// In en, this message translates to:
  /// **'Light mode'**
  String get light_mode;

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get language;

  /// No description provided for @settings_language_picker_note.
  ///
  /// In en, this message translates to:
  /// **'Changes apply immediately.'**
  String get settings_language_picker_note;

  /// No description provided for @settings_regions_coming_title.
  ///
  /// In en, this message translates to:
  /// **'Countries & cities'**
  String get settings_regions_coming_title;

  /// No description provided for @settings_regions_coming_subtitle.
  ///
  /// In en, this message translates to:
  /// **'Home hub and city packs — coming soon.'**
  String get settings_regions_coming_subtitle;

  /// No description provided for @commonSoon.
  ///
  /// In en, this message translates to:
  /// **'Soon'**
  String get commonSoon;

  /// No description provided for @commonContinue.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get commonContinue;

  /// No description provided for @commonNew.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get commonNew;

  /// No description provided for @commonRoadmap.
  ///
  /// In en, this message translates to:
  /// **'Roadmap'**
  String get commonRoadmap;

  /// No description provided for @commonLive.
  ///
  /// In en, this message translates to:
  /// **'Live'**
  String get commonLive;

  /// No description provided for @commonClose.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get commonClose;

  /// No description provided for @commonCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get commonCancel;

  /// No description provided for @commonDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get commonDelete;

  /// No description provided for @settingsStartOverSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Start a fresh trip from scratch'**
  String get settingsStartOverSubtitle;

  /// No description provided for @navConcierge.
  ///
  /// In en, this message translates to:
  /// **'Concierge'**
  String get navConcierge;

  /// No description provided for @navAgenda.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get navAgenda;

  /// No description provided for @navDiscover.
  ///
  /// In en, this message translates to:
  /// **'Discover'**
  String get navDiscover;

  /// No description provided for @navMap.
  ///
  /// In en, this message translates to:
  /// **'Map'**
  String get navMap;

  /// No description provided for @navTrips.
  ///
  /// In en, this message translates to:
  /// **'Trips'**
  String get navTrips;

  /// No description provided for @navMore.
  ///
  /// In en, this message translates to:
  /// **'More'**
  String get navMore;

  /// No description provided for @navRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get navRestaurants;

  /// No description provided for @navTimeline.
  ///
  /// In en, this message translates to:
  /// **'Timeline'**
  String get navTimeline;

  /// No description provided for @agendaTabItinerary.
  ///
  /// In en, this message translates to:
  /// **'Days'**
  String get agendaTabItinerary;

  /// No description provided for @agendaTabRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get agendaTabRestaurants;

  /// No description provided for @restaurantsPageTitle.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get restaurantsPageTitle;

  /// No description provided for @restaurantsPageSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Browse dining Luxora knows — save favorites or let Concierge pick tonight\'s meal.'**
  String get restaurantsPageSubtitle;

  /// No description provided for @restaurantsConciergePick.
  ///
  /// In en, this message translates to:
  /// **'Pick a restaurant for me'**
  String get restaurantsConciergePick;

  /// No description provided for @restaurantsConciergePickDone.
  ///
  /// In en, this message translates to:
  /// **'Saved {name} — ask Concierge to add it to your trip.'**
  String restaurantsConciergePickDone(String name);

  /// No description provided for @restaurantsSavedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} saved for your trip'**
  String restaurantsSavedCount(int count);

  /// No description provided for @restaurantsEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'No restaurants in your discover radius — widen radius on the map.'**
  String get restaurantsEmptyHint;

  /// No description provided for @moreCardRestaurantsSub.
  ///
  /// In en, this message translates to:
  /// **'Browse dining and let Concierge pick for you'**
  String get moreCardRestaurantsSub;

  /// No description provided for @agendaHotelSuggestionsTitle.
  ///
  /// In en, this message translates to:
  /// **'Where to stay'**
  String get agendaHotelSuggestionsTitle;

  /// No description provided for @agendaHotelSuggestionsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'AI-matched to your ~{budget} USD trip budget — tap to see all options.'**
  String agendaHotelSuggestionsSubtitle(int budget);

  /// No description provided for @agendaHotelTopPick.
  ///
  /// In en, this message translates to:
  /// **'Top pick: {name}'**
  String agendaHotelTopPick(String name);

  /// No description provided for @agendaStayDropdownHint.
  ///
  /// In en, this message translates to:
  /// **'Select a hotel'**
  String get agendaStayDropdownHint;

  /// No description provided for @agendaDiningDropdownHint.
  ///
  /// In en, this message translates to:
  /// **'Select a restaurant'**
  String get agendaDiningDropdownHint;

  /// No description provided for @agendaDaySelectLabel.
  ///
  /// In en, this message translates to:
  /// **'Which day'**
  String get agendaDaySelectLabel;

  /// No description provided for @agendaDayDiningTitle.
  ///
  /// In en, this message translates to:
  /// **'Where to eat tonight'**
  String get agendaDayDiningTitle;

  /// No description provided for @agendaDayDiningSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Suggestions for your ~{budget} USD budget ({tier} dining) based on today\'s plan.'**
  String agendaDayDiningSubtitle(int budget, String tier);

  /// No description provided for @agendaDiningNearStops.
  ///
  /// In en, this message translates to:
  /// **'Near today\'s stops'**
  String get agendaDiningNearStops;

  /// No description provided for @agendaDiningFitsBudget.
  ///
  /// In en, this message translates to:
  /// **'Fits your trip budget'**
  String get agendaDiningFitsBudget;

  /// No description provided for @agendaDiningMatchesDay.
  ///
  /// In en, this message translates to:
  /// **'Matches today\'s vibe'**
  String get agendaDiningMatchesDay;

  /// No description provided for @agendaDiningFoodiePick.
  ///
  /// In en, this message translates to:
  /// **'Foodie favorite'**
  String get agendaDiningFoodiePick;

  /// No description provided for @browseCatRecommended.
  ///
  /// In en, this message translates to:
  /// **'Recommended'**
  String get browseCatRecommended;

  /// No description provided for @browseCatDisneyHotels.
  ///
  /// In en, this message translates to:
  /// **'Disney area'**
  String get browseCatDisneyHotels;

  /// No description provided for @browseCatBudgetFriendly.
  ///
  /// In en, this message translates to:
  /// **'Budget friendly'**
  String get browseCatBudgetFriendly;

  /// No description provided for @browseCatUpscaleLuxury.
  ///
  /// In en, this message translates to:
  /// **'Upscale & luxury'**
  String get browseCatUpscaleLuxury;

  /// No description provided for @browseCatUniversalHotels.
  ///
  /// In en, this message translates to:
  /// **'Universal area'**
  String get browseCatUniversalHotels;

  /// No description provided for @browseCatThemeParkDining.
  ///
  /// In en, this message translates to:
  /// **'Theme park dining'**
  String get browseCatThemeParkDining;

  /// No description provided for @browseCatUpscaleDining.
  ///
  /// In en, this message translates to:
  /// **'Upscale & fine dining'**
  String get browseCatUpscaleDining;

  /// No description provided for @browseSearchAllHotels.
  ///
  /// In en, this message translates to:
  /// **'Search the full hotel catalog…'**
  String get browseSearchAllHotels;

  /// No description provided for @browseSearchAllRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Search the full restaurant catalog…'**
  String get browseSearchAllRestaurants;

  /// No description provided for @browseCategoryEmpty.
  ///
  /// In en, this message translates to:
  /// **'No matches in this category for your radius — try search or widen discover.'**
  String get browseCategoryEmpty;

  /// No description provided for @browseFullCatalogHint.
  ///
  /// In en, this message translates to:
  /// **'Use search above for the complete catalog — every hotel and restaurant Luxora knows.'**
  String get browseFullCatalogHint;

  /// No description provided for @agendaPageSubtitle.
  ///
  /// In en, this message translates to:
  /// **'What am I doing right now?'**
  String get agendaPageSubtitle;

  /// No description provided for @navGems.
  ///
  /// In en, this message translates to:
  /// **'Gems'**
  String get navGems;

  /// No description provided for @navFeed.
  ///
  /// In en, this message translates to:
  /// **'Feed'**
  String get navFeed;

  /// No description provided for @navTicketSavings.
  ///
  /// In en, this message translates to:
  /// **'Savings'**
  String get navTicketSavings;

  /// No description provided for @navStays.
  ///
  /// In en, this message translates to:
  /// **'Stays'**
  String get navStays;

  /// No description provided for @morePageTitle.
  ///
  /// In en, this message translates to:
  /// **'More'**
  String get morePageTitle;

  /// No description provided for @morePageSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Travel tools, account, and preferences — curated for calm access.'**
  String get morePageSubtitle;

  /// No description provided for @moreSectionTravelTools.
  ///
  /// In en, this message translates to:
  /// **'TRAVEL TOOLS'**
  String get moreSectionTravelTools;

  /// No description provided for @moreSectionAccount.
  ///
  /// In en, this message translates to:
  /// **'ACCOUNT'**
  String get moreSectionAccount;

  /// No description provided for @moreSectionApp.
  ///
  /// In en, this message translates to:
  /// **'APP'**
  String get moreSectionApp;

  /// No description provided for @moreCardHotelsSub.
  ///
  /// In en, this message translates to:
  /// **'Intelligent stays matched to your mood'**
  String get moreCardHotelsSub;

  /// No description provided for @moreCardGemsSub.
  ///
  /// In en, this message translates to:
  /// **'Insider discoveries locals guard'**
  String get moreCardGemsSub;

  /// No description provided for @moreCardTicketsSub.
  ///
  /// In en, this message translates to:
  /// **'Verified offers, coupons, and My Savings'**
  String get moreCardTicketsSub;

  /// No description provided for @moreCardWeatherSub.
  ///
  /// In en, this message translates to:
  /// **'Forecast-aware day guidance'**
  String get moreCardWeatherSub;

  /// No description provided for @savingsCenterTitle.
  ///
  /// In en, this message translates to:
  /// **'Savings Center'**
  String get savingsCenterTitle;

  /// No description provided for @savingsCenterBrowse.
  ///
  /// In en, this message translates to:
  /// **'Browse'**
  String get savingsCenterBrowse;

  /// No description provided for @savingsCenterMySavings.
  ///
  /// In en, this message translates to:
  /// **'My Savings'**
  String get savingsCenterMySavings;

  /// No description provided for @savingsCenterEyebrow.
  ///
  /// In en, this message translates to:
  /// **'SAVINGS CENTER'**
  String get savingsCenterEyebrow;

  /// No description provided for @savingsCenterLiveUpdated.
  ///
  /// In en, this message translates to:
  /// **'Live offers · updated {when} · {source}'**
  String savingsCenterLiveUpdated(String when, String source);

  /// No description provided for @savingsCenterPullToRefresh.
  ///
  /// In en, this message translates to:
  /// **'Pull to refresh live verified offers'**
  String get savingsCenterPullToRefresh;

  /// No description provided for @savingsCenterRefreshIssue.
  ///
  /// In en, this message translates to:
  /// **'Refresh issue — showing last known offers'**
  String get savingsCenterRefreshIssue;

  /// No description provided for @savingsCenterEmptyFilter.
  ///
  /// In en, this message translates to:
  /// **'Saved offers stay in My Savings. Explore the destination while verified discounts are still being checked.'**
  String get savingsCenterEmptyFilter;

  /// No description provided for @savingsCenterEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No verified offers yet'**
  String get savingsCenterEmptyTitle;

  /// No description provided for @savingsCenterQuietEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'No verified offers for this destination yet. Saved offers stay in My Savings.'**
  String get savingsCenterQuietEmptyBody;

  /// No description provided for @savingsCenterLimitedBody.
  ///
  /// In en, this message translates to:
  /// **'A few verified offers are available here. Categories without matches stay hidden so you only see what’s real.'**
  String get savingsCenterLimitedBody;

  /// No description provided for @placeVerifiedOffersTitle.
  ///
  /// In en, this message translates to:
  /// **'Verified savings here'**
  String get placeVerifiedOffersTitle;

  /// No description provided for @placeVerifiedOfferLabel.
  ///
  /// In en, this message translates to:
  /// **'Verified offer'**
  String get placeVerifiedOfferLabel;

  /// No description provided for @placeVerifiedOfferFreeLabel.
  ///
  /// In en, this message translates to:
  /// **'Free / complimentary'**
  String get placeVerifiedOfferFreeLabel;

  /// No description provided for @moreCardTicketsSubQuiet.
  ///
  /// In en, this message translates to:
  /// **'Saved offers & verified finds'**
  String get moreCardTicketsSubQuiet;

  /// No description provided for @moreCardTicketsSubLimited.
  ///
  /// In en, this message translates to:
  /// **'A few verified offers for this destination'**
  String get moreCardTicketsSubLimited;

  /// No description provided for @savingsCenterPotentialConfirmed.
  ///
  /// In en, this message translates to:
  /// **'Potential saved offers: {count} · Customer-confirmed: {amount} (separate from estimates)'**
  String savingsCenterPotentialConfirmed(int count, String amount);

  /// No description provided for @savingsCenterExpiringSoon.
  ///
  /// In en, this message translates to:
  /// **'Expiring soon'**
  String get savingsCenterExpiringSoon;

  /// No description provided for @savingsCenterExpiresSoon.
  ///
  /// In en, this message translates to:
  /// **'Expires soon'**
  String get savingsCenterExpiresSoon;

  /// No description provided for @savingsCenterSavedForTrips.
  ///
  /// In en, this message translates to:
  /// **'Saved for trips'**
  String get savingsCenterSavedForTrips;

  /// No description provided for @savingsCenterSaveHint.
  ///
  /// In en, this message translates to:
  /// **'Save offers from Browse or Concierge to collect them here.'**
  String get savingsCenterSaveHint;

  /// No description provided for @savingsCenterSummaryDownloaded.
  ///
  /// In en, this message translates to:
  /// **'Summary downloaded'**
  String get savingsCenterSummaryDownloaded;

  /// No description provided for @savingsCenterCouponDownloaded.
  ///
  /// In en, this message translates to:
  /// **'Coupon downloaded'**
  String get savingsCenterCouponDownloaded;

  /// No description provided for @savingsCenterRedeemed.
  ///
  /// In en, this message translates to:
  /// **'Redeemed'**
  String get savingsCenterRedeemed;

  /// No description provided for @savingsCenterConfirmedUsd.
  ///
  /// In en, this message translates to:
  /// **'Confirmed {amount}'**
  String savingsCenterConfirmedUsd(String amount);

  /// No description provided for @savingsFilterAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get savingsFilterAll;

  /// No description provided for @savingsFilterNearby.
  ///
  /// In en, this message translates to:
  /// **'Nearby'**
  String get savingsFilterNearby;

  /// No description provided for @savingsFilterAccommodation.
  ///
  /// In en, this message translates to:
  /// **'Stays / B&B'**
  String get savingsFilterAccommodation;

  /// No description provided for @savingsFilterDining.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get savingsFilterDining;

  /// No description provided for @savingsFilterAttractions.
  ///
  /// In en, this message translates to:
  /// **'Attractions'**
  String get savingsFilterAttractions;

  /// No description provided for @savingsFilterRecreation.
  ///
  /// In en, this message translates to:
  /// **'Mini golf / recreation'**
  String get savingsFilterRecreation;

  /// No description provided for @savingsFilterEntertainment.
  ///
  /// In en, this message translates to:
  /// **'Entertainment'**
  String get savingsFilterEntertainment;

  /// No description provided for @savingsFilterTransport.
  ///
  /// In en, this message translates to:
  /// **'Transport'**
  String get savingsFilterTransport;

  /// No description provided for @savingsFilterShopping.
  ///
  /// In en, this message translates to:
  /// **'Shopping'**
  String get savingsFilterShopping;

  /// No description provided for @savingsFilterFamily.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get savingsFilterFamily;

  /// No description provided for @savingsFilterFree.
  ///
  /// In en, this message translates to:
  /// **'Free'**
  String get savingsFilterFree;

  /// No description provided for @savingsFilterEligibility.
  ///
  /// In en, this message translates to:
  /// **'Eligibility'**
  String get savingsFilterEligibility;

  /// No description provided for @savingsFilterNew.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get savingsFilterNew;

  /// No description provided for @savingsFilterExpiring.
  ///
  /// In en, this message translates to:
  /// **'Expiring'**
  String get savingsFilterExpiring;

  /// No description provided for @savingsOfferSave.
  ///
  /// In en, this message translates to:
  /// **'Save offer'**
  String get savingsOfferSave;

  /// No description provided for @savingsOfferSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved'**
  String get savingsOfferSaved;

  /// No description provided for @savingsOfferOpenBooking.
  ///
  /// In en, this message translates to:
  /// **'Open booking link'**
  String get savingsOfferOpenBooking;

  /// No description provided for @savingsOfferDirections.
  ///
  /// In en, this message translates to:
  /// **'Directions'**
  String get savingsOfferDirections;

  /// No description provided for @savingsOfferAddItinerary.
  ///
  /// In en, this message translates to:
  /// **'Add to itinerary'**
  String get savingsOfferAddItinerary;

  /// No description provided for @savingsOfferShare.
  ///
  /// In en, this message translates to:
  /// **'Share'**
  String get savingsOfferShare;

  /// No description provided for @savingsOfferDownloadCoupon.
  ///
  /// In en, this message translates to:
  /// **'Download coupon'**
  String get savingsOfferDownloadCoupon;

  /// No description provided for @savingsOfferDownloadSummary.
  ///
  /// In en, this message translates to:
  /// **'Download summary'**
  String get savingsOfferDownloadSummary;

  /// No description provided for @savingsOfferMarkRedeemed.
  ///
  /// In en, this message translates to:
  /// **'Mark redeemed'**
  String get savingsOfferMarkRedeemed;

  /// No description provided for @savingsOfferLinkedItinerary.
  ///
  /// In en, this message translates to:
  /// **'Offer linked for itinerary planning'**
  String get savingsOfferLinkedItinerary;

  /// No description provided for @savingsOfferSummarySaved.
  ///
  /// In en, this message translates to:
  /// **'Informational summary saved (not a merchant coupon)'**
  String get savingsOfferSummarySaved;

  /// No description provided for @savingsOfferCouponSaved.
  ///
  /// In en, this message translates to:
  /// **'Merchant coupon downloaded'**
  String get savingsOfferCouponSaved;

  /// No description provided for @savingsOfferMarkedRedeemed.
  ///
  /// In en, this message translates to:
  /// **'Marked redeemed'**
  String get savingsOfferMarkedRedeemed;

  /// No description provided for @savingsOfferConfirmSavingsTitle.
  ///
  /// In en, this message translates to:
  /// **'Confirm savings (optional)'**
  String get savingsOfferConfirmSavingsTitle;

  /// No description provided for @savingsOfferConfirmSavingsHint.
  ///
  /// In en, this message translates to:
  /// **'USD you actually saved'**
  String get savingsOfferConfirmSavingsHint;

  /// No description provided for @savingsOfferSkip.
  ///
  /// In en, this message translates to:
  /// **'Skip'**
  String get savingsOfferSkip;

  /// No description provided for @savingsOfferSaveAction.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get savingsOfferSaveAction;

  /// No description provided for @savingsOfferPromoCopied.
  ///
  /// In en, this message translates to:
  /// **'Promo code copied'**
  String get savingsOfferPromoCopied;

  /// No description provided for @savingsOfferCopyCode.
  ///
  /// In en, this message translates to:
  /// **'Copy code'**
  String get savingsOfferCopyCode;

  /// No description provided for @savingsOfferCodeLabel.
  ///
  /// In en, this message translates to:
  /// **'Code: {code}'**
  String savingsOfferCodeLabel(String code);

  /// No description provided for @savingsOfferEligibilityConfirm.
  ///
  /// In en, this message translates to:
  /// **'Eligibility: {detail} — confirm before claiming'**
  String savingsOfferEligibilityConfirm(String detail);

  /// No description provided for @savingsOfferEligibility.
  ///
  /// In en, this message translates to:
  /// **'Eligibility: {detail}'**
  String savingsOfferEligibility(String detail);

  /// No description provided for @savingsOfferBlackouts.
  ///
  /// In en, this message translates to:
  /// **'Blackouts: {detail}'**
  String savingsOfferBlackouts(String detail);

  /// No description provided for @savingsOfferExpires.
  ///
  /// In en, this message translates to:
  /// **'Expires {when}'**
  String savingsOfferExpires(String when);

  /// No description provided for @savingsOfferVerified.
  ///
  /// In en, this message translates to:
  /// **'Verified {when}'**
  String savingsOfferVerified(String when);

  /// No description provided for @savingsOfferMerchantConfirmed.
  ///
  /// In en, this message translates to:
  /// **'Merchant-confirmed'**
  String get savingsOfferMerchantConfirmed;

  /// No description provided for @savingsOfferPermanentAmenity.
  ///
  /// In en, this message translates to:
  /// **'Permanent amenity (not a promotional discount)'**
  String get savingsOfferPermanentAmenity;

  /// No description provided for @savingsOfferMerchantCouponAvailable.
  ///
  /// In en, this message translates to:
  /// **'Merchant-authorized coupon materials available'**
  String get savingsOfferMerchantCouponAvailable;

  /// No description provided for @savingsOfferInformationalSummary.
  ///
  /// In en, this message translates to:
  /// **'Informational offer summary available — not a merchant-issued coupon'**
  String get savingsOfferInformationalSummary;

  /// No description provided for @mapMyLocation.
  ///
  /// In en, this message translates to:
  /// **'My location'**
  String get mapMyLocation;

  /// No description provided for @mapShowDestination.
  ///
  /// In en, this message translates to:
  /// **'Show destination'**
  String get mapShowDestination;

  /// No description provided for @mapLocationServicesOff.
  ///
  /// In en, this message translates to:
  /// **'Location services are off. Destination map still works.'**
  String get mapLocationServicesOff;

  /// No description provided for @mapLocationPermissionDenied.
  ///
  /// In en, this message translates to:
  /// **'Location permission denied. Destination map still works.'**
  String get mapLocationPermissionDenied;

  /// No description provided for @mapLocationUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Could not get your location. Destination map still works.'**
  String get mapLocationUnavailable;

  /// No description provided for @settingsDeleteAccountTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete account & local data'**
  String get settingsDeleteAccountTitle;

  /// No description provided for @settingsDeleteAccountSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Removes trips, saved offers, and preferences from this device. Purchases can be restored later.'**
  String get settingsDeleteAccountSubtitle;

  /// No description provided for @settingsDeleteAccountConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete your Luxora data?'**
  String get settingsDeleteAccountConfirmTitle;

  /// No description provided for @settingsDeleteAccountConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'This permanently clears local trip data, My Savings, and preferences on this device. It does not cancel App Store or Play purchases. Cloud account deletion, if signed in, is requested separately.'**
  String get settingsDeleteAccountConfirmBody;

  /// No description provided for @settingsDeleteAccountConfirmAction.
  ///
  /// In en, this message translates to:
  /// **'Delete data'**
  String get settingsDeleteAccountConfirmAction;

  /// No description provided for @settingsDeleteAccountDone.
  ///
  /// In en, this message translates to:
  /// **'Local data deleted'**
  String get settingsDeleteAccountDone;

  /// No description provided for @settingsPrivacyPolicy.
  ///
  /// In en, this message translates to:
  /// **'Privacy policy'**
  String get settingsPrivacyPolicy;

  /// No description provided for @settingsRestorePurchases.
  ///
  /// In en, this message translates to:
  /// **'Restore purchases'**
  String get settingsRestorePurchases;

  /// No description provided for @settingsRestorePurchasesSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Re-apply city unlocks you already bought on this store account'**
  String get settingsRestorePurchasesSubtitle;

  /// No description provided for @settingsRestorePurchasesDone.
  ///
  /// In en, this message translates to:
  /// **'Purchases restored'**
  String get settingsRestorePurchasesDone;

  /// No description provided for @settingsRestorePurchasesNone.
  ///
  /// In en, this message translates to:
  /// **'No prior purchases found for this store account'**
  String get settingsRestorePurchasesNone;

  /// No description provided for @settingsRestorePurchasesFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not restore purchases. Try again later.'**
  String get settingsRestorePurchasesFailed;

  /// No description provided for @cloudTripsDeleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete cloud account'**
  String get cloudTripsDeleteAccount;

  /// No description provided for @cloudTripsDeleteAccountConfirm.
  ///
  /// In en, this message translates to:
  /// **'Delete your Luxora cloud account and synced trips? This cannot be undone. Store purchases are separate and can still be restored.'**
  String get cloudTripsDeleteAccountConfirm;

  /// No description provided for @cloudTripsDeleteAccountDone.
  ///
  /// In en, this message translates to:
  /// **'Cloud account deleted'**
  String get cloudTripsDeleteAccountDone;

  /// No description provided for @cloudTripsDeleteAccountPartial.
  ///
  /// In en, this message translates to:
  /// **'Synced trips removed and signed out. Full auth deletion needs the delete_own_account database function — contact support if your login still works.'**
  String get cloudTripsDeleteAccountPartial;

  /// No description provided for @moreCardProfileTitle.
  ///
  /// In en, this message translates to:
  /// **'Trip profile'**
  String get moreCardProfileTitle;

  /// No description provided for @moreCardProfileSub.
  ///
  /// In en, this message translates to:
  /// **'Who travels, how it should feel'**
  String get moreCardProfileSub;

  /// No description provided for @moreCardFavoritesSub.
  ///
  /// In en, this message translates to:
  /// **'Destinations you\'ve bookmarked'**
  String get moreCardFavoritesSub;

  /// No description provided for @moreCardNotificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get moreCardNotificationsTitle;

  /// No description provided for @moreCardNotificationsSub.
  ///
  /// In en, this message translates to:
  /// **'Trip alerts and concierge updates'**
  String get moreCardNotificationsSub;

  /// No description provided for @moreCardSettingsSub.
  ///
  /// In en, this message translates to:
  /// **'Theme, city packs, and preferences'**
  String get moreCardSettingsSub;

  /// No description provided for @moreCardAboutSub.
  ///
  /// In en, this message translates to:
  /// **'Why we\'re building Luxora'**
  String get moreCardAboutSub;

  /// No description provided for @moreCardHelpSub.
  ///
  /// In en, this message translates to:
  /// **'Guides and concierge support'**
  String get moreCardHelpSub;

  /// No description provided for @moreCardCityPacksSub.
  ///
  /// In en, this message translates to:
  /// **'Unlock destination concierges'**
  String get moreCardCityPacksSub;

  /// No description provided for @moreCardPartnersSub.
  ///
  /// In en, this message translates to:
  /// **'Featured partner experiences'**
  String get moreCardPartnersSub;

  /// No description provided for @moreCardItinerarySub.
  ///
  /// In en, this message translates to:
  /// **'Your day-by-day golden escape'**
  String get moreCardItinerarySub;

  /// No description provided for @moreCardDiscoverSub.
  ///
  /// In en, this message translates to:
  /// **'Trending dining, experiences, and live discovery'**
  String get moreCardDiscoverSub;

  /// No description provided for @savedFavoritesTitle.
  ///
  /// In en, this message translates to:
  /// **'Saved favorites'**
  String get savedFavoritesTitle;

  /// No description provided for @savedFavoritesEmpty.
  ///
  /// In en, this message translates to:
  /// **'Bookmark destinations on the map or feed — they\'ll appear here.'**
  String get savedFavoritesEmpty;

  /// No description provided for @helpCenterTitle.
  ///
  /// In en, this message translates to:
  /// **'Help Center'**
  String get helpCenterTitle;

  /// No description provided for @helpCenterBody.
  ///
  /// In en, this message translates to:
  /// **'Email support@luxora.ai for concierge help. In-app guides are coming soon.'**
  String get helpCenterBody;

  /// No description provided for @notificationsComingSoon.
  ///
  /// In en, this message translates to:
  /// **'Trip notifications are coming in a future update.'**
  String get notificationsComingSoon;

  /// No description provided for @partnerOffersTitle.
  ///
  /// In en, this message translates to:
  /// **'Partner offers'**
  String get partnerOffersTitle;

  /// No description provided for @ticketSavingsTitle.
  ///
  /// In en, this message translates to:
  /// **'Smart Ticket Savings'**
  String get ticketSavingsTitle;

  /// No description provided for @ticketSavingsBadgeLabel.
  ///
  /// In en, this message translates to:
  /// **'ESTIMATED SAVINGS'**
  String get ticketSavingsBadgeLabel;

  /// No description provided for @ticketSavingsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Approximate savings from known promotions — prices can change. Always verify on the seller site before you buy.'**
  String get ticketSavingsSubtitle;

  /// No description provided for @ticketSavingsBadge.
  ///
  /// In en, this message translates to:
  /// **'SAVE {percent}%'**
  String ticketSavingsBadge(int percent);

  /// No description provided for @ticketOfficialPrice.
  ///
  /// In en, this message translates to:
  /// **'Official'**
  String get ticketOfficialPrice;

  /// No description provided for @ticketDiscountPrice.
  ///
  /// In en, this message translates to:
  /// **'Luxora price'**
  String get ticketDiscountPrice;

  /// No description provided for @ticketSaveAmount.
  ///
  /// In en, this message translates to:
  /// **'Save {amount}'**
  String ticketSaveAmount(String amount);

  /// No description provided for @ticketSaveAmountLabel.
  ///
  /// In en, this message translates to:
  /// **'Savings'**
  String get ticketSaveAmountLabel;

  /// No description provided for @ticketSavePerTicket.
  ///
  /// In en, this message translates to:
  /// **'You could save {amount} per ticket.'**
  String ticketSavePerTicket(String amount);

  /// No description provided for @ticketFamilySave.
  ///
  /// In en, this message translates to:
  /// **'Estimated family savings: {amount}.'**
  String ticketFamilySave(String amount);

  /// No description provided for @ticketEstimatedFamilySave.
  ///
  /// In en, this message translates to:
  /// **'Estimated family savings: {amount}.'**
  String ticketEstimatedFamilySave(String amount);

  /// No description provided for @ticketSource.
  ///
  /// In en, this message translates to:
  /// **'Source: {source}'**
  String ticketSource(String source);

  /// No description provided for @ticketExpires.
  ///
  /// In en, this message translates to:
  /// **'Offer through {date}'**
  String ticketExpires(String date);

  /// No description provided for @ticketBetterOption.
  ///
  /// In en, this message translates to:
  /// **'Luxora found a better option.'**
  String get ticketBetterOption;

  /// No description provided for @ticketOverpaying.
  ///
  /// In en, this message translates to:
  /// **'You may be overpaying at gate price.'**
  String get ticketOverpaying;

  /// No description provided for @ticketRecommendedSavings.
  ///
  /// In en, this message translates to:
  /// **'Recommended savings available'**
  String get ticketRecommendedSavings;

  /// No description provided for @ticketCalculatorTitle.
  ///
  /// In en, this message translates to:
  /// **'Potential savings'**
  String get ticketCalculatorTitle;

  /// No description provided for @ticketFilterLabel.
  ///
  /// In en, this message translates to:
  /// **'Filter'**
  String get ticketFilterLabel;

  /// No description provided for @ticketFilterAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get ticketFilterAll;

  /// No description provided for @ticketFilterThemeParks.
  ///
  /// In en, this message translates to:
  /// **'Theme parks'**
  String get ticketFilterThemeParks;

  /// No description provided for @ticketFilterAttractions.
  ///
  /// In en, this message translates to:
  /// **'Attractions'**
  String get ticketFilterAttractions;

  /// No description provided for @ticketFilterTours.
  ///
  /// In en, this message translates to:
  /// **'Tours'**
  String get ticketFilterTours;

  /// No description provided for @ticketFilterDining.
  ///
  /// In en, this message translates to:
  /// **'Dining experiences'**
  String get ticketFilterDining;

  /// No description provided for @ticketFilterWaterParks.
  ///
  /// In en, this message translates to:
  /// **'Water parks'**
  String get ticketFilterWaterParks;

  /// No description provided for @ticketFilterFamily.
  ///
  /// In en, this message translates to:
  /// **'Family activities'**
  String get ticketFilterFamily;

  /// No description provided for @ticketFilterEntertainment.
  ///
  /// In en, this message translates to:
  /// **'Entertainment'**
  String get ticketFilterEntertainment;

  /// No description provided for @ticketSortLabel.
  ///
  /// In en, this message translates to:
  /// **'Sort by'**
  String get ticketSortLabel;

  /// No description provided for @ticketSortHighestSavings.
  ///
  /// In en, this message translates to:
  /// **'Highest savings'**
  String get ticketSortHighestSavings;

  /// No description provided for @ticketSortMostPopular.
  ///
  /// In en, this message translates to:
  /// **'Most popular'**
  String get ticketSortMostPopular;

  /// No description provided for @ticketSortFamilyFriendly.
  ///
  /// In en, this message translates to:
  /// **'Family friendly'**
  String get ticketSortFamilyFriendly;

  /// No description provided for @ticketSortLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury experiences'**
  String get ticketSortLuxury;

  /// No description provided for @ticketSortClosest.
  ///
  /// In en, this message translates to:
  /// **'Closest to me'**
  String get ticketSortClosest;

  /// No description provided for @ticketDealsSectionTitle.
  ///
  /// In en, this message translates to:
  /// **'Authorized deals'**
  String get ticketDealsSectionTitle;

  /// No description provided for @ticketDealsPricesAsOf.
  ///
  /// In en, this message translates to:
  /// **'Prices as of {date}'**
  String ticketDealsPricesAsOf(String date);

  /// No description provided for @ticketDealsRefreshFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t refresh prices — showing cached deals.'**
  String get ticketDealsRefreshFailed;

  /// No description provided for @ticketDealsUpdating.
  ///
  /// In en, this message translates to:
  /// **'Updating prices…'**
  String get ticketDealsUpdating;

  /// No description provided for @ticketNoDeals.
  ///
  /// In en, this message translates to:
  /// **'No deals in this filter — try another category.'**
  String get ticketNoDeals;

  /// No description provided for @ticketConfidenceHigh.
  ///
  /// In en, this message translates to:
  /// **'High confidence'**
  String get ticketConfidenceHigh;

  /// No description provided for @ticketConfidenceVerified.
  ///
  /// In en, this message translates to:
  /// **'Verified reseller'**
  String get ticketConfidenceVerified;

  /// No description provided for @ticketConfidenceLimited.
  ///
  /// In en, this message translates to:
  /// **'Limited time'**
  String get ticketConfidenceLimited;

  /// No description provided for @ticketConfidenceEstimated.
  ///
  /// In en, this message translates to:
  /// **'Estimated — verify on seller'**
  String get ticketConfidenceEstimated;

  /// No description provided for @ticketConfidenceHistorical.
  ///
  /// In en, this message translates to:
  /// **'Historical — not current'**
  String get ticketConfidenceHistorical;

  /// No description provided for @ticketAiInsightTitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora recommendation'**
  String get ticketAiInsightTitle;

  /// No description provided for @ticketInsightDisneyPass.
  ///
  /// In en, this message translates to:
  /// **'Based on your itinerary, a 3-day Walt Disney World pass instead of single-day tickets could save your family approximately {amount}.'**
  String ticketInsightDisneyPass(String amount);

  /// No description provided for @ticketInsightUniversalCombo.
  ///
  /// In en, this message translates to:
  /// **'Your plan includes Universal — a 2-park ticket beats buying days separately for most families.'**
  String get ticketInsightUniversalCombo;

  /// No description provided for @ticketInsightSeaworldCombo.
  ///
  /// In en, this message translates to:
  /// **'SeaWorld on your route — the Aquatica combo often beats two separate admissions.'**
  String get ticketInsightSeaworldCombo;

  /// No description provided for @ticketInsightGeneric.
  ///
  /// In en, this message translates to:
  /// **'Luxora matched savings to stops on your itinerary — compare before you buy at the gate.'**
  String get ticketInsightGeneric;

  /// No description provided for @ticketInsightMiamiCulture.
  ///
  /// In en, this message translates to:
  /// **'Culture stops on your plan — Vizcaya and PAMM tickets may beat gate pricing; verify current offers.'**
  String get ticketInsightMiamiCulture;

  /// No description provided for @ticketInsightMiamiEverglades.
  ///
  /// In en, this message translates to:
  /// **'Everglades day on your itinerary — morning airboat slots often run cheaper mid-week.'**
  String get ticketInsightMiamiEverglades;

  /// No description provided for @ticketInsightMiamiWynwood.
  ///
  /// In en, this message translates to:
  /// **'Wynwood on your route — a guided art walk can beat walk-up booth pricing.'**
  String get ticketInsightMiamiWynwood;

  /// No description provided for @ticketItineraryMatchTitle.
  ///
  /// In en, this message translates to:
  /// **'Itinerary savings check'**
  String get ticketItineraryMatchTitle;

  /// No description provided for @conciergeBrand.
  ///
  /// In en, this message translates to:
  /// **'LUXORA'**
  String get conciergeBrand;

  /// No description provided for @conciergeTitle.
  ///
  /// In en, this message translates to:
  /// **'Concierge'**
  String get conciergeTitle;

  /// No description provided for @conciergeTripFeel.
  ///
  /// In en, this message translates to:
  /// **'Trip feel: “{feel}”'**
  String conciergeTripFeel(String feel);

  /// No description provided for @conciergeWelcome.
  ///
  /// In en, this message translates to:
  /// **'Welcome to Luxora.\n\nChoose a prompt, or describe the feeling you want this trip to create.'**
  String get conciergeWelcome;

  /// No description provided for @conciergeQuickPrompts.
  ///
  /// In en, this message translates to:
  /// **'Quick prompts'**
  String get conciergeQuickPrompts;

  /// No description provided for @conciergeRemembering.
  ///
  /// In en, this message translates to:
  /// **'Remembering for this trip'**
  String get conciergeRemembering;

  /// No description provided for @conciergeStyleMemory.
  ///
  /// In en, this message translates to:
  /// **'Style memory'**
  String get conciergeStyleMemory;

  /// No description provided for @conciergeInputHint.
  ///
  /// In en, this message translates to:
  /// **'Describe the feeling you want your trip to create…'**
  String get conciergeInputHint;

  /// No description provided for @conciergeGreetingMorning.
  ///
  /// In en, this message translates to:
  /// **'Good morning.'**
  String get conciergeGreetingMorning;

  /// No description provided for @conciergeGreetingAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Good afternoon.'**
  String get conciergeGreetingAfternoon;

  /// No description provided for @conciergeGreetingEvening.
  ///
  /// In en, this message translates to:
  /// **'Good evening.'**
  String get conciergeGreetingEvening;

  /// No description provided for @conciergeWelcomeWarm.
  ///
  /// In en, this message translates to:
  /// **'Tell me how you want this trip to feel. I will shape the day around that.'**
  String get conciergeWelcomeWarm;

  /// No description provided for @conciergeRefineStyle.
  ///
  /// In en, this message translates to:
  /// **'Refine My Style'**
  String get conciergeRefineStyle;

  /// No description provided for @conciergeRecallReturning.
  ///
  /// In en, this message translates to:
  /// **'Welcome back.'**
  String get conciergeRecallReturning;

  /// No description provided for @conciergeRecallStyle.
  ///
  /// In en, this message translates to:
  /// **'I remember you like {prefs}.'**
  String conciergeRecallStyle(String prefs);

  /// No description provided for @conciergeRecallFeelLine.
  ///
  /// In en, this message translates to:
  /// **'And you wanted this trip to feel: “{feel}”.'**
  String conciergeRecallFeelLine(String feel);

  /// No description provided for @conciergePromptRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic getaway'**
  String get conciergePromptRomantic;

  /// No description provided for @conciergePromptWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness reset'**
  String get conciergePromptWellness;

  /// No description provided for @conciergePromptFamily.
  ///
  /// In en, this message translates to:
  /// **'Family magic'**
  String get conciergePromptFamily;

  /// No description provided for @conciergePromptHiddenLuxury.
  ///
  /// In en, this message translates to:
  /// **'Hidden luxury'**
  String get conciergePromptHiddenLuxury;

  /// No description provided for @conciergePromptFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie adventure'**
  String get conciergePromptFoodie;

  /// No description provided for @conciergePromptSoftLuxury.
  ///
  /// In en, this message translates to:
  /// **'Soft luxury escape'**
  String get conciergePromptSoftLuxury;

  /// No description provided for @conciergePromptAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventure mode'**
  String get conciergePromptAdventure;

  /// No description provided for @conciergePromptDisney.
  ///
  /// In en, this message translates to:
  /// **'Disney after-dark'**
  String get conciergePromptDisney;

  /// No description provided for @discoverSearchHint.
  ///
  /// In en, this message translates to:
  /// **'Search destinations…'**
  String get discoverSearchHint;

  /// No description provided for @discoverSearchTitle.
  ///
  /// In en, this message translates to:
  /// **'Find a destination'**
  String get discoverSearchTitle;

  /// No description provided for @discoverFromOrlando.
  ///
  /// In en, this message translates to:
  /// **'From Orlando'**
  String get discoverFromOrlando;

  /// No description provided for @discoverFromHub.
  ///
  /// In en, this message translates to:
  /// **'From {hub}'**
  String discoverFromHub(String hub);

  /// No description provided for @discoverSearchScopeAll.
  ///
  /// In en, this message translates to:
  /// **'Searching all Florida in catalog'**
  String get discoverSearchScopeAll;

  /// No description provided for @discoverSearchScopeRadius.
  ///
  /// In en, this message translates to:
  /// **'Within {radius} of Orlando'**
  String discoverSearchScopeRadius(String radius);

  /// No description provided for @discoverSearchScopeRadiusHub.
  ///
  /// In en, this message translates to:
  /// **'Within {radius} of {hub}'**
  String discoverSearchScopeRadiusHub(String radius, String hub);

  /// No description provided for @discoverSearchEmpty.
  ///
  /// In en, this message translates to:
  /// **'No matches in this radius — try a shorter name, widen your distance chip on Map or Feed, or search “beach”, “Disney”, or “springs”.'**
  String get discoverSearchEmpty;

  /// No description provided for @discoverFilterAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get discoverFilterAll;

  /// No description provided for @discoverFilterHotels.
  ///
  /// In en, this message translates to:
  /// **'Hotels'**
  String get discoverFilterHotels;

  /// No description provided for @discoverFilterRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get discoverFilterRestaurants;

  /// No description provided for @discoverFilterDestinations.
  ///
  /// In en, this message translates to:
  /// **'Destinations'**
  String get discoverFilterDestinations;

  /// No description provided for @discoverPopularInRadius.
  ///
  /// In en, this message translates to:
  /// **'Popular in your radius'**
  String get discoverPopularInRadius;

  /// No description provided for @discoverTrySearching.
  ///
  /// In en, this message translates to:
  /// **'Try searching'**
  String get discoverTrySearching;

  /// No description provided for @scopeDestinationsRadius.
  ///
  /// In en, this message translates to:
  /// **'{count} curated destinations · within {radius} of Orlando'**
  String scopeDestinationsRadius(int count, String radius);

  /// No description provided for @scopeDestinationsRadiusHub.
  ///
  /// In en, this message translates to:
  /// **'{count} curated destinations · within {radius} of {hub}'**
  String scopeDestinationsRadiusHub(int count, String radius, String hub);

  /// No description provided for @scopeDestinationsAll.
  ///
  /// In en, this message translates to:
  /// **'{count} curated destinations · all Florida'**
  String scopeDestinationsAll(int count);

  /// No description provided for @radius25.
  ///
  /// In en, this message translates to:
  /// **'25 mi'**
  String get radius25;

  /// No description provided for @radius50.
  ///
  /// In en, this message translates to:
  /// **'50 mi'**
  String get radius50;

  /// No description provided for @radius100.
  ///
  /// In en, this message translates to:
  /// **'100 mi'**
  String get radius100;

  /// No description provided for @radiusAllFlorida.
  ///
  /// In en, this message translates to:
  /// **'All Florida'**
  String get radiusAllFlorida;

  /// No description provided for @radiusDesc25.
  ///
  /// In en, this message translates to:
  /// **'Day trips around Orlando core'**
  String get radiusDesc25;

  /// No description provided for @radiusDesc50.
  ///
  /// In en, this message translates to:
  /// **'Springs, coast day trips, Space Coast'**
  String get radiusDesc50;

  /// No description provided for @radiusDesc100.
  ///
  /// In en, this message translates to:
  /// **'Tampa Bay, Daytona, deeper Gulf'**
  String get radiusDesc100;

  /// No description provided for @radiusDescAll.
  ///
  /// In en, this message translates to:
  /// **'Keys, Miami, statewide highlights'**
  String get radiusDescAll;

  /// No description provided for @radiusDesc25Miami.
  ///
  /// In en, this message translates to:
  /// **'South Beach, Brickell, and core neighborhoods'**
  String get radiusDesc25Miami;

  /// No description provided for @radiusDesc50Miami.
  ///
  /// In en, this message translates to:
  /// **'Wynwood, Coconut Grove, Key Biscayne'**
  String get radiusDesc50Miami;

  /// No description provided for @radiusDesc100Miami.
  ///
  /// In en, this message translates to:
  /// **'Everglades, Fort Lauderdale, deeper South Florida'**
  String get radiusDesc100Miami;

  /// No description provided for @radiusDescAllMiami.
  ///
  /// In en, this message translates to:
  /// **'Florida Keys trail and statewide highlights'**
  String get radiusDescAllMiami;

  /// No description provided for @radiusDesc25Keys.
  ///
  /// In en, this message translates to:
  /// **'Key Largo, Islamorada, and upper reef corridor'**
  String get radiusDesc25Keys;

  /// No description provided for @radiusDesc50Keys.
  ///
  /// In en, this message translates to:
  /// **'Marathon, Big Pine, and middle Keys beaches'**
  String get radiusDesc50Keys;

  /// No description provided for @radiusDesc100Keys.
  ///
  /// In en, this message translates to:
  /// **'Full Overseas Highway through Key West'**
  String get radiusDesc100Keys;

  /// No description provided for @radiusDescAllKeys.
  ///
  /// In en, this message translates to:
  /// **'Entire island chain and day-trip waters'**
  String get radiusDescAllKeys;

  /// No description provided for @feedBadge.
  ///
  /// In en, this message translates to:
  /// **'LIVE DISCOVERY'**
  String get feedBadge;

  /// No description provided for @feedTitle.
  ///
  /// In en, this message translates to:
  /// **'Experience Feed'**
  String get feedTitle;

  /// No description provided for @feedSubtitle.
  ///
  /// In en, this message translates to:
  /// **'What’s moving right now — trending spots, new openings, creator picks, seasonal routes, and live updates.'**
  String get feedSubtitle;

  /// No description provided for @feedSubtitleFamily.
  ///
  /// In en, this message translates to:
  /// **'Family-friendly picks for your crew — parks, easy wins, and moments that land with kids (and parents).'**
  String get feedSubtitleFamily;

  /// No description provided for @feedPillTrending.
  ///
  /// In en, this message translates to:
  /// **'Trending'**
  String get feedPillTrending;

  /// No description provided for @feedPillNewOpenings.
  ///
  /// In en, this message translates to:
  /// **'New openings'**
  String get feedPillNewOpenings;

  /// No description provided for @feedPillCreator.
  ///
  /// In en, this message translates to:
  /// **'Creator picks'**
  String get feedPillCreator;

  /// No description provided for @feedPillLive.
  ///
  /// In en, this message translates to:
  /// **'Live updates'**
  String get feedPillLive;

  /// No description provided for @feedMoodPrompt.
  ///
  /// In en, this message translates to:
  /// **'HOW DO YOU WANT TO FEEL?'**
  String get feedMoodPrompt;

  /// No description provided for @feedMoodPromptFamily.
  ///
  /// In en, this message translates to:
  /// **'HOW SHOULD TODAY FEEL FOR YOUR CREW?'**
  String get feedMoodPromptFamily;

  /// No description provided for @feedMoodAll.
  ///
  /// In en, this message translates to:
  /// **'Everything'**
  String get feedMoodAll;

  /// No description provided for @feedMoodFamily.
  ///
  /// In en, this message translates to:
  /// **'Family magic'**
  String get feedMoodFamily;

  /// No description provided for @feedMoodRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic'**
  String get feedMoodRomantic;

  /// No description provided for @feedMoodCalm.
  ///
  /// In en, this message translates to:
  /// **'Calm'**
  String get feedMoodCalm;

  /// No description provided for @feedMoodAdventurous.
  ///
  /// In en, this message translates to:
  /// **'Adventurous'**
  String get feedMoodAdventurous;

  /// No description provided for @feedMoodPampered.
  ///
  /// In en, this message translates to:
  /// **'Pampered'**
  String get feedMoodPampered;

  /// No description provided for @feedMoodSocial.
  ///
  /// In en, this message translates to:
  /// **'Buzzing'**
  String get feedMoodSocial;

  /// No description provided for @feedMoodFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie'**
  String get feedMoodFoodie;

  /// No description provided for @vibeSunsetReady.
  ///
  /// In en, this message translates to:
  /// **'Sunset-ready'**
  String get vibeSunsetReady;

  /// No description provided for @vibeViral.
  ///
  /// In en, this message translates to:
  /// **'Viral'**
  String get vibeViral;

  /// No description provided for @vibeFamilyApproved.
  ///
  /// In en, this message translates to:
  /// **'Family-approved'**
  String get vibeFamilyApproved;

  /// No description provided for @vibeHiddenGem.
  ///
  /// In en, this message translates to:
  /// **'Hidden gem'**
  String get vibeHiddenGem;

  /// No description provided for @vibeRainSafe.
  ///
  /// In en, this message translates to:
  /// **'Rain-safe'**
  String get vibeRainSafe;

  /// No description provided for @vibeDateNight.
  ///
  /// In en, this message translates to:
  /// **'Date night'**
  String get vibeDateNight;

  /// No description provided for @vibeNightVibe.
  ///
  /// In en, this message translates to:
  /// **'Night vibe'**
  String get vibeNightVibe;

  /// No description provided for @vibeFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie'**
  String get vibeFoodie;

  /// No description provided for @vibeLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury'**
  String get vibeLuxury;

  /// No description provided for @vibeTrending.
  ///
  /// In en, this message translates to:
  /// **'Trending'**
  String get vibeTrending;

  /// No description provided for @vibeLive.
  ///
  /// In en, this message translates to:
  /// **'Live now'**
  String get vibeLive;

  /// No description provided for @vibeSeasonal.
  ///
  /// In en, this message translates to:
  /// **'Seasonal'**
  String get vibeSeasonal;

  /// No description provided for @vibeLocalPick.
  ///
  /// In en, this message translates to:
  /// **'Local pick'**
  String get vibeLocalPick;

  /// No description provided for @vibeAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventure'**
  String get vibeAdventure;

  /// No description provided for @vibeWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness'**
  String get vibeWellness;

  /// No description provided for @vibeBeachDay.
  ///
  /// In en, this message translates to:
  /// **'Beach day'**
  String get vibeBeachDay;

  /// No description provided for @vibeLuxoraPick.
  ///
  /// In en, this message translates to:
  /// **'Luxora pick'**
  String get vibeLuxoraPick;

  /// No description provided for @mapLayersTitle.
  ///
  /// In en, this message translates to:
  /// **'MAP MOOD LAYERS'**
  String get mapLayersTitle;

  /// No description provided for @mapLayerAll.
  ///
  /// In en, this message translates to:
  /// **'All pins'**
  String get mapLayerAll;

  /// No description provided for @mapLayerGems.
  ///
  /// In en, this message translates to:
  /// **'Gems'**
  String get mapLayerGems;

  /// No description provided for @mapLayerNight.
  ///
  /// In en, this message translates to:
  /// **'Night vibe'**
  String get mapLayerNight;

  /// No description provided for @mapLayerDateNight.
  ///
  /// In en, this message translates to:
  /// **'Date night'**
  String get mapLayerDateNight;

  /// No description provided for @mapLayerWeather.
  ///
  /// In en, this message translates to:
  /// **'Best weather'**
  String get mapLayerWeather;

  /// No description provided for @mapLayerItinerary.
  ///
  /// In en, this message translates to:
  /// **'Itinerary'**
  String get mapLayerItinerary;

  /// No description provided for @mapExpandMap.
  ///
  /// In en, this message translates to:
  /// **'Expand map'**
  String get mapExpandMap;

  /// No description provided for @mapFullscreenTitle.
  ///
  /// In en, this message translates to:
  /// **'Map'**
  String get mapFullscreenTitle;

  /// No description provided for @mapCloseFullscreen.
  ///
  /// In en, this message translates to:
  /// **'Close map'**
  String get mapCloseFullscreen;

  /// No description provided for @mapItineraryDayLabel.
  ///
  /// In en, this message translates to:
  /// **'Show itinerary for'**
  String get mapItineraryDayLabel;

  /// No description provided for @mapItineraryCurrentDay.
  ///
  /// In en, this message translates to:
  /// **'Current day'**
  String get mapItineraryCurrentDay;

  /// No description provided for @feedFamilyMoodHint.
  ///
  /// In en, this message translates to:
  /// **'Theme parks, character meals, and easy parent wins — filtered for family tags.'**
  String get feedFamilyMoodHint;

  /// No description provided for @feedEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'No feed cards in this radius — try 50 mi or All Florida for Gulf coast and Keys highlights.'**
  String get feedEmptyHint;

  /// No description provided for @feedEmptyHintFamily.
  ///
  /// In en, this message translates to:
  /// **'No family-tagged cards in this radius — try Adventurous or Everything, or widen the radius.'**
  String get feedEmptyHintFamily;

  /// No description provided for @gemsBadge.
  ///
  /// In en, this message translates to:
  /// **'INSIDER CURATION'**
  String get gemsBadge;

  /// No description provided for @gemsTitle.
  ///
  /// In en, this message translates to:
  /// **'Hidden Gems'**
  String get gemsTitle;

  /// No description provided for @gemsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Secret discoveries locals guard — why it\'s special, when to go, and practical tips you won\'t find on a postcard.'**
  String get gemsSubtitle;

  /// No description provided for @gemsPillHidden.
  ///
  /// In en, this message translates to:
  /// **'Hidden places'**
  String get gemsPillHidden;

  /// No description provided for @gemsPillLocal.
  ///
  /// In en, this message translates to:
  /// **'Local-only'**
  String get gemsPillLocal;

  /// No description provided for @gemsPillInsider.
  ///
  /// In en, this message translates to:
  /// **'Insider tips'**
  String get gemsPillInsider;

  /// No description provided for @gemsPillCrowd.
  ///
  /// In en, this message translates to:
  /// **'Timing tips'**
  String get gemsPillCrowd;

  /// No description provided for @gemsEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'No gems in this radius yet — widen to 50 mi or beyond for springs and Space Coast secrets.'**
  String get gemsEmptyHint;

  /// No description provided for @gemsSearchHint.
  ///
  /// In en, this message translates to:
  /// **'Search hidden gems & destinations…'**
  String get gemsSearchHint;

  /// No description provided for @gemLocalSecret.
  ///
  /// In en, this message translates to:
  /// **'LOCAL SECRET'**
  String get gemLocalSecret;

  /// No description provided for @gemsMatchedBadge.
  ///
  /// In en, this message translates to:
  /// **'Your style'**
  String get gemsMatchedBadge;

  /// No description provided for @gemsMatchedNote.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 gem matched to your style} other{{count} gems matched to your style}}'**
  String gemsMatchedNote(int count);

  /// No description provided for @gemWhySpecial.
  ///
  /// In en, this message translates to:
  /// **'Why it’s special'**
  String get gemWhySpecial;

  /// No description provided for @gemBestTime.
  ///
  /// In en, this message translates to:
  /// **'Best time to go'**
  String get gemBestTime;

  /// No description provided for @gemCrowdLevel.
  ///
  /// In en, this message translates to:
  /// **'Crowd level'**
  String get gemCrowdLevel;

  /// No description provided for @gemInsiderTip.
  ///
  /// In en, this message translates to:
  /// **'Insider tip'**
  String get gemInsiderTip;

  /// No description provided for @gemLocalNote.
  ///
  /// In en, this message translates to:
  /// **'Local-only note'**
  String get gemLocalNote;

  /// No description provided for @mapBadge.
  ///
  /// In en, this message translates to:
  /// **'AI MAP'**
  String get mapBadge;

  /// No description provided for @mapTitle.
  ///
  /// In en, this message translates to:
  /// **'Your intelligent route'**
  String get mapTitle;

  /// No description provided for @mapSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Pins for your curated day — gold diamonds are Gems, cyan markers are today’s timeline, gold line is the mood route.'**
  String get mapSubtitle;

  /// No description provided for @mapPlanDayTitle.
  ///
  /// In en, this message translates to:
  /// **'Today\'s agenda'**
  String get mapPlanDayTitle;

  /// No description provided for @mapPlanDaySuggested.
  ///
  /// In en, this message translates to:
  /// **'Suggested from your trip mood — bookmark places to make it yours.'**
  String get mapPlanDaySuggested;

  /// No description provided for @mapPlanDayEmpty.
  ///
  /// In en, this message translates to:
  /// **'Bookmark destinations (♥) and Luxora builds an optimized route from your Orlando hub — least driving, most feeling.'**
  String get mapPlanDayEmpty;

  /// No description provided for @mapPlanDaySummary.
  ///
  /// In en, this message translates to:
  /// **'{count} stops · {miles} · {time} drive'**
  String mapPlanDaySummary(int count, String miles, String time);

  /// No description provided for @mapPlanDayHomeBase.
  ///
  /// In en, this message translates to:
  /// **'Starting from {hotel}'**
  String mapPlanDayHomeBase(String hotel);

  /// No description provided for @shareDayLegDrive.
  ///
  /// In en, this message translates to:
  /// **'{time} drive · {miles} from previous stop'**
  String shareDayLegDrive(String time, String miles);

  /// No description provided for @mapCrowdLevelQuiet.
  ///
  /// In en, this message translates to:
  /// **'Quiet'**
  String get mapCrowdLevelQuiet;

  /// No description provided for @mapCrowdLevelModerate.
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get mapCrowdLevelModerate;

  /// No description provided for @mapCrowdLevelBusy.
  ///
  /// In en, this message translates to:
  /// **'Busy'**
  String get mapCrowdLevelBusy;

  /// No description provided for @mapCrowdLevelPacked.
  ///
  /// In en, this message translates to:
  /// **'Packed'**
  String get mapCrowdLevelPacked;

  /// No description provided for @mapCrowdAtStop.
  ///
  /// In en, this message translates to:
  /// **'Crowd: {level}'**
  String mapCrowdAtStop(String level);

  /// No description provided for @mapParkingLevelEasy.
  ///
  /// In en, this message translates to:
  /// **'Easy'**
  String get mapParkingLevelEasy;

  /// No description provided for @mapParkingLevelModerate.
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get mapParkingLevelModerate;

  /// No description provided for @mapParkingLevelDifficult.
  ///
  /// In en, this message translates to:
  /// **'Difficult'**
  String get mapParkingLevelDifficult;

  /// No description provided for @mapParkingLevelLimited.
  ///
  /// In en, this message translates to:
  /// **'Limited · arrive early'**
  String get mapParkingLevelLimited;

  /// No description provided for @mapParkingAtStop.
  ///
  /// In en, this message translates to:
  /// **'Parking: {level}'**
  String mapParkingAtStop(String level);

  /// No description provided for @mapDriveFrictionAtStop.
  ///
  /// In en, this message translates to:
  /// **'Drive friction: {score}/90'**
  String mapDriveFrictionAtStop(int score);

  /// No description provided for @mapRerouteButton.
  ///
  /// In en, this message translates to:
  /// **'Reroute for calmer stops'**
  String get mapRerouteButton;

  /// No description provided for @mapRerouteApplied.
  ///
  /// In en, this message translates to:
  /// **'Day adjusted — {count} stops swapped for lighter crowds.'**
  String mapRerouteApplied(int count);

  /// No description provided for @mapRerouteNone.
  ///
  /// In en, this message translates to:
  /// **'Your route already looks calm.'**
  String get mapRerouteNone;

  /// No description provided for @mapRerouteRainHint.
  ///
  /// In en, this message translates to:
  /// **'Don\'t worry — I\'ve already found a few alternatives nearby so your day stays enjoyable and stress-free.'**
  String get mapRerouteRainHint;

  /// No description provided for @dayFlowSwapTitle.
  ///
  /// In en, this message translates to:
  /// **'Change this stop'**
  String get dayFlowSwapTitle;

  /// No description provided for @dayFlowSwapSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Tell Luxora what you\'d rather do instead of {current}.'**
  String dayFlowSwapSubtitle(String current);

  /// No description provided for @dayFlowSwapTemplate.
  ///
  /// In en, this message translates to:
  /// **'I was thinking something more like…'**
  String get dayFlowSwapTemplate;

  /// No description provided for @dayFlowSwapHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. a quiet park this morning, or seafood for dinner'**
  String get dayFlowSwapHint;

  /// No description provided for @dayFlowSwapApply.
  ///
  /// In en, this message translates to:
  /// **'Update my day'**
  String get dayFlowSwapApply;

  /// No description provided for @dayFlowSwapViewPlace.
  ///
  /// In en, this message translates to:
  /// **'View current stop'**
  String get dayFlowSwapViewPlace;

  /// No description provided for @dayFlowSwapSuccess.
  ///
  /// In en, this message translates to:
  /// **'Updated — {newStop} is now your {phase} stop.'**
  String dayFlowSwapSuccess(String newStop, String phase);

  /// No description provided for @dayFlowSwapNoMatch.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t find a match nearby — try being more specific.'**
  String get dayFlowSwapNoMatch;

  /// No description provided for @dayFlowSwapTapToChange.
  ///
  /// In en, this message translates to:
  /// **'Change this stop'**
  String get dayFlowSwapTapToChange;

  /// No description provided for @dayFlowSwapHoldSpeak.
  ///
  /// In en, this message translates to:
  /// **'Hold to speak'**
  String get dayFlowSwapHoldSpeak;

  /// No description provided for @dayFlowSwapListening.
  ///
  /// In en, this message translates to:
  /// **'Listening…'**
  String get dayFlowSwapListening;

  /// No description provided for @rightNowButton.
  ///
  /// In en, this message translates to:
  /// **'What should we do right now?'**
  String get rightNowButton;

  /// No description provided for @rightNowEmpty.
  ///
  /// In en, this message translates to:
  /// **'No strong moment in your radius yet — widen discover or bookmark a few favorites.'**
  String get rightNowEmpty;

  /// No description provided for @rightNowResultTitle.
  ///
  /// In en, this message translates to:
  /// **'RIGHT NOW'**
  String get rightNowResultTitle;

  /// No description provided for @rightNowTapForDetails.
  ///
  /// In en, this message translates to:
  /// **'Tap for details'**
  String get rightNowTapForDetails;

  /// No description provided for @rightNowScenicCoffee.
  ///
  /// In en, this message translates to:
  /// **'You\'re {minutes} minutes from {district}. The weather is perfect — grab coffee at {place}, then stroll {walkArea} before crowds arrive ({crowd} crowds).'**
  String rightNowScenicCoffee(
    int minutes,
    String district,
    String place,
    String walkArea,
    String crowd,
  );

  /// No description provided for @rightNowPerfectWeather.
  ///
  /// In en, this message translates to:
  /// **'You\'re {minutes} minutes from {district}. Skies look great — head to {place} while crowds are still {crowd}.'**
  String rightNowPerfectWeather(
    int minutes,
    String district,
    String place,
    String crowd,
  );

  /// No description provided for @rightNowGoldenHour.
  ///
  /// In en, this message translates to:
  /// **'Golden hour is coming — leave in about {minutes} minutes for {place} ({crowd} by sunset).'**
  String rightNowGoldenHour(int minutes, String place, String crowd);

  /// No description provided for @rightNowRainyIndoor.
  ///
  /// In en, this message translates to:
  /// **'Rain on the radar — {minutes} minutes to a cozy indoor pick: {place}.'**
  String rightNowRainyIndoor(int minutes, String place);

  /// No description provided for @rightNowFamilyCalm.
  ///
  /// In en, this message translates to:
  /// **'Nap-window calm — {minutes} minutes to an easy family reset at {place}.'**
  String rightNowFamilyCalm(int minutes, String place);

  /// No description provided for @rightNowRomantic.
  ///
  /// In en, this message translates to:
  /// **'Date-night energy — {minutes} minutes to {place} before the rush.'**
  String rightNowRomantic(int minutes, String place);

  /// No description provided for @rightNowQuietGem.
  ///
  /// In en, this message translates to:
  /// **'Quiet window — {minutes} minutes to {place} ({crowd} right now).'**
  String rightNowQuietGem(int minutes, String place, String crowd);

  /// No description provided for @goldenHourTitle.
  ///
  /// In en, this message translates to:
  /// **'Golden hour'**
  String get goldenHourTitle;

  /// No description provided for @goldenHourLeaveBy.
  ///
  /// In en, this message translates to:
  /// **'Leave by {time} ({minutes} min drive) for {place} — arrive ~15 minutes before sunset.'**
  String goldenHourLeaveBy(String time, int minutes, String place);

  /// No description provided for @goldenHourKindBeach.
  ///
  /// In en, this message translates to:
  /// **'Beach sunset window'**
  String get goldenHourKindBeach;

  /// No description provided for @goldenHourKindRooftop.
  ///
  /// In en, this message translates to:
  /// **'Rooftop golden hour'**
  String get goldenHourKindRooftop;

  /// No description provided for @goldenHourKindScenic.
  ///
  /// In en, this message translates to:
  /// **'Scenic photography timing'**
  String get goldenHourKindScenic;

  /// No description provided for @vacationScoreTitle.
  ///
  /// In en, this message translates to:
  /// **'Vacation score'**
  String get vacationScoreTitle;

  /// No description provided for @vacationScoreSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Today feels like a {score}/100 kind of day.'**
  String vacationScoreSubtitle(int score);

  /// No description provided for @onboardOccasionLabel.
  ///
  /// In en, this message translates to:
  /// **'What\'s the occasion?'**
  String get onboardOccasionLabel;

  /// No description provided for @onboardThemeParksOccasionHint.
  ///
  /// In en, this message translates to:
  /// **'Unlock Orlando to reveal Disney & Universal theme-park occasions (included with the Orlando city pack).'**
  String get onboardThemeParksOccasionHint;

  /// No description provided for @occasionGeneral.
  ///
  /// In en, this message translates to:
  /// **'Just exploring'**
  String get occasionGeneral;

  /// No description provided for @occasionAnniversary.
  ///
  /// In en, this message translates to:
  /// **'Anniversary'**
  String get occasionAnniversary;

  /// No description provided for @occasionHoneymoon.
  ///
  /// In en, this message translates to:
  /// **'Honeymoon'**
  String get occasionHoneymoon;

  /// No description provided for @occasionDateNight.
  ///
  /// In en, this message translates to:
  /// **'Date night'**
  String get occasionDateNight;

  /// No description provided for @occasionProposal.
  ///
  /// In en, this message translates to:
  /// **'Proposal trip'**
  String get occasionProposal;

  /// No description provided for @occasionFamily.
  ///
  /// In en, this message translates to:
  /// **'Family with kids'**
  String get occasionFamily;

  /// No description provided for @occasionDisneyAdventure.
  ///
  /// In en, this message translates to:
  /// **'Disney adventure'**
  String get occasionDisneyAdventure;

  /// No description provided for @occasionUniversalAdventure.
  ///
  /// In en, this message translates to:
  /// **'Universal adventure'**
  String get occasionUniversalAdventure;

  /// No description provided for @localSecretTitle.
  ///
  /// In en, this message translates to:
  /// **'Local secret'**
  String get localSecretTitle;

  /// No description provided for @localSecretWinterParkParkAvenue.
  ///
  /// In en, this message translates to:
  /// **'Locals duck into the alley courtyard behind the bookstore — no street sign.'**
  String get localSecretWinterParkParkAvenue;

  /// No description provided for @localSecretWorldFoodTrucks.
  ///
  /// In en, this message translates to:
  /// **'Order the daily catch, not the burger — the line moves faster at the far window.'**
  String get localSecretWorldFoodTrucks;

  /// No description provided for @localSecretWekiwaSprings.
  ///
  /// In en, this message translates to:
  /// **'Skip the main boardwalk after 2 PM — north trailhead stays quiet.'**
  String get localSecretWekiwaSprings;

  /// No description provided for @localSecretDisneySpringsParking.
  ///
  /// In en, this message translates to:
  /// **'Best parking is the orange garage — walk the marina side, not the main entrance rush.'**
  String get localSecretDisneySpringsParking;

  /// No description provided for @localSecretLakeEolaSunset.
  ///
  /// In en, this message translates to:
  /// **'Face the amphitheater side for swan photos as the sky turns gold.'**
  String get localSecretLakeEolaSunset;

  /// No description provided for @localSecretMiamiWynwoodAlley.
  ///
  /// In en, this message translates to:
  /// **'Duck through the loading alley behind Panther Coffee — locals shoot murals without the main-line crowd.'**
  String get localSecretMiamiWynwoodAlley;

  /// No description provided for @localSecretMiamiLittleHavanaDomino.
  ///
  /// In en, this message translates to:
  /// **'Buy cafecito at the window cart first — sideline bench regulars open up when you\'re holding a cortadito.'**
  String get localSecretMiamiLittleHavanaDomino;

  /// No description provided for @localSecretMiamiVizcayaMangrove.
  ///
  /// In en, this message translates to:
  /// **'Skip the main terrace rush — enter from the east garden and walk the mangrove boardwalk counter-clockwise.'**
  String get localSecretMiamiVizcayaMangrove;

  /// No description provided for @localSecretMiamiOceanDriveSunrise.
  ///
  /// In en, this message translates to:
  /// **'Face east at 7 AM on Lummus — art deco pastels glow before the brunch crowd arrives.'**
  String get localSecretMiamiOceanDriveSunrise;

  /// No description provided for @localSecretMiamiPantherAlley.
  ///
  /// In en, this message translates to:
  /// **'Order at the window, walk the alley clockwise — best mural light hits the turquoise wall at 8:45 AM.'**
  String get localSecretMiamiPantherAlley;

  /// No description provided for @localSecretTampaBayRiverwalkParking.
  ///
  /// In en, this message translates to:
  /// **'Use the Whiting Street garage — walk south along the river to skip event closures near the wharf.'**
  String get localSecretTampaBayRiverwalkParking;

  /// No description provided for @localSecretTampaBayClearwaterSunset.
  ///
  /// In en, this message translates to:
  /// **'Skip Pier 60 rail crowds — walk north Sand Key approach 40 minutes before sunset for Gulf color.'**
  String get localSecretTampaBayClearwaterSunset;

  /// No description provided for @localSecretTampaBayDaliGarden.
  ///
  /// In en, this message translates to:
  /// **'Book the last afternoon entry — east garden overlook catches bridge light without terrace gridlock.'**
  String get localSecretTampaBayDaliGarden;

  /// No description provided for @localSecretTampaBayPierTiming.
  ///
  /// In en, this message translates to:
  /// **'Weekday 4 PM pier entry — sunset without weekend stroller traffic on the new deck.'**
  String get localSecretTampaBayPierTiming;

  /// No description provided for @localSecretTampaBayYborCourtyard.
  ///
  /// In en, this message translates to:
  /// **'Order Cuban sandwiches to go — eat in the brick courtyard side street locals use after 8 PM.'**
  String get localSecretTampaBayYborCourtyard;

  /// No description provided for @localSecretTampaBaySpongeDocks.
  ///
  /// In en, this message translates to:
  /// **'Lunch at the dock first, sponge boats second — tour clusters thin after 1 PM on weekdays.'**
  String get localSecretTampaBaySpongeDocks;

  /// No description provided for @localSecretVegasBellagioFountains.
  ///
  /// In en, this message translates to:
  /// **'Stand center-lawn 15 minutes before the show — front-rail crowds block the wide choreography view.'**
  String get localSecretVegasBellagioFountains;

  /// No description provided for @localSecretVegasFremontTiming.
  ///
  /// In en, this message translates to:
  /// **'Weeknight 9 PM under the canopy — full Viva Vision loop without Saturday shoulder crush.'**
  String get localSecretVegasFremontTiming;

  /// No description provided for @localSecretVegasCaesarsEntrance.
  ///
  /// In en, this message translates to:
  /// **'Use the parking-garage connector — skip Strip sidewalk bottle-neck at peak dinner hours.'**
  String get localSecretVegasCaesarsEntrance;

  /// No description provided for @localSecretVegasVenetianWalk.
  ///
  /// In en, this message translates to:
  /// **'Indoor canal walk at noon — air-conditioned Strip crossing without heat advisory exposure.'**
  String get localSecretVegasVenetianWalk;

  /// No description provided for @nycMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'New York City Mood Routes'**
  String get nycMoodRoutesTitle;

  /// No description provided for @localSecretNycTimesSquareStrategy.
  ///
  /// In en, this message translates to:
  /// **'Enter from 7th Ave side streets — avoid crossroads crush and keep Broadway sightlines open.'**
  String get localSecretNycTimesSquareStrategy;

  /// No description provided for @localSecretNycObservationDeck.
  ///
  /// In en, this message translates to:
  /// **'Book the last slot before sunset — golden light without midday queue heat.'**
  String get localSecretNycObservationDeck;

  /// No description provided for @localSecretNycCentralParkEntrance.
  ///
  /// In en, this message translates to:
  /// **'Use the 72nd Street transverse — faster path to Bethesda without Columbus Circle crowds.'**
  String get localSecretNycCentralParkEntrance;

  /// No description provided for @localSecretNycBroadwayTickets.
  ///
  /// In en, this message translates to:
  /// **'TKTS same-day matinee line opens early — rush seats beat tourist markups.'**
  String get localSecretNycBroadwayTickets;

  /// No description provided for @localSecretNycBrooklynBridgePhoto.
  ///
  /// In en, this message translates to:
  /// **'Washington Street DUMBO at 8 AM — empty cobblestone frame before tour groups arrive.'**
  String get localSecretNycBrooklynBridgePhoto;

  /// No description provided for @localSecretNycFerryGoldenHour.
  ///
  /// In en, this message translates to:
  /// **'Staten Island Ferry outbound at sunset — free harbor loop without tour boat fees.'**
  String get localSecretNycFerryGoldenHour;

  /// No description provided for @momentsTitle.
  ///
  /// In en, this message translates to:
  /// **'LUXORA MOMENTS'**
  String get momentsTitle;

  /// No description provided for @momentsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Search for a feeling — not a place.'**
  String get momentsSubtitle;

  /// No description provided for @momentFeelRelaxed.
  ///
  /// In en, this message translates to:
  /// **'Feel relaxed'**
  String get momentFeelRelaxed;

  /// No description provided for @momentImpressSpouse.
  ///
  /// In en, this message translates to:
  /// **'Impress my spouse'**
  String get momentImpressSpouse;

  /// No description provided for @momentPerfectSunset.
  ///
  /// In en, this message translates to:
  /// **'Perfect sunset'**
  String get momentPerfectSunset;

  /// No description provided for @momentFamilyMemory.
  ///
  /// In en, this message translates to:
  /// **'Family memory'**
  String get momentFamilyMemory;

  /// No description provided for @momentLuxuryValue.
  ///
  /// In en, this message translates to:
  /// **'Luxury without overspending'**
  String get momentLuxuryValue;

  /// No description provided for @momentPromptRelaxed.
  ///
  /// In en, this message translates to:
  /// **'I want to feel completely relaxed for the next few hours — slow, beautiful, no crowds.'**
  String get momentPromptRelaxed;

  /// No description provided for @momentPromptImpressSpouse.
  ///
  /// In en, this message translates to:
  /// **'I want to impress my spouse with something romantic and unexpected tonight.'**
  String get momentPromptImpressSpouse;

  /// No description provided for @momentPromptPerfectSunset.
  ///
  /// In en, this message translates to:
  /// **'I want the perfect Florida sunset moment — where should we be and when should we leave?'**
  String get momentPromptPerfectSunset;

  /// No description provided for @momentPromptFamilyMemory.
  ///
  /// In en, this message translates to:
  /// **'I want a memorable family moment that\'s easy on parents and magical for kids.'**
  String get momentPromptFamilyMemory;

  /// No description provided for @momentPromptLuxuryValue.
  ///
  /// In en, this message translates to:
  /// **'I want luxury that feels special without spending a fortune.'**
  String get momentPromptLuxuryValue;

  /// No description provided for @visualShareImageButton.
  ///
  /// In en, this message translates to:
  /// **'Share image card'**
  String get visualShareImageButton;

  /// No description provided for @tripStoryTitle.
  ///
  /// In en, this message translates to:
  /// **'Your trip story'**
  String get tripStoryTitle;

  /// No description provided for @tripStoryHeading.
  ///
  /// In en, this message translates to:
  /// **'{title} — your Florida story'**
  String tripStoryHeading(String title);

  /// No description provided for @tripStoryBeatMoods.
  ///
  /// In en, this message translates to:
  /// **'You came for {moods}.'**
  String tripStoryBeatMoods(String moods);

  /// No description provided for @tripStoryBeatTitle.
  ///
  /// In en, this message translates to:
  /// **'This chapter: {title}.'**
  String tripStoryBeatTitle(String title);

  /// No description provided for @tripStoryBeatClosing.
  ///
  /// In en, this message translates to:
  /// **'Luxora shaped the moments — you lived them.'**
  String get tripStoryBeatClosing;

  /// No description provided for @tripsOpenStory.
  ///
  /// In en, this message translates to:
  /// **'Your story'**
  String get tripsOpenStory;

  /// No description provided for @conciergeVoiceHold.
  ///
  /// In en, this message translates to:
  /// **'Hold to speak'**
  String get conciergeVoiceHold;

  /// No description provided for @conciergeVoiceSoon.
  ///
  /// In en, this message translates to:
  /// **'Allow microphone access so Luxora can hear you.'**
  String get conciergeVoiceSoon;

  /// No description provided for @conciergeVoiceListening.
  ///
  /// In en, this message translates to:
  /// **'Luxora is listening…'**
  String get conciergeVoiceListening;

  /// No description provided for @conciergeVoiceSpeaking.
  ///
  /// In en, this message translates to:
  /// **'Luxora is speaking…'**
  String get conciergeVoiceSpeaking;

  /// No description provided for @conciergeVoiceRelease.
  ///
  /// In en, this message translates to:
  /// **'Release to send'**
  String get conciergeVoiceRelease;

  /// No description provided for @conciergeVoiceSend.
  ///
  /// In en, this message translates to:
  /// **'Send to Luxora'**
  String get conciergeVoiceSend;

  /// No description provided for @conciergeVoiceProcessing.
  ///
  /// In en, this message translates to:
  /// **'Sending to Luxora…'**
  String get conciergeVoiceProcessing;

  /// No description provided for @conciergeVoiceNoSpeech.
  ///
  /// In en, this message translates to:
  /// **'I didn\'t catch that — hold the button, speak, then release.'**
  String get conciergeVoiceNoSpeech;

  /// No description provided for @conciergeVoicePreviewFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t play a preview. Check your volume and try again.'**
  String get conciergeVoicePreviewFailed;

  /// No description provided for @conciergeVoiceUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Voice isn\'t available on this device.'**
  String get conciergeVoiceUnavailable;

  /// No description provided for @conciergeVoiceSettingsTitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora voice'**
  String get conciergeVoiceSettingsTitle;

  /// No description provided for @conciergeVoiceSettingsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose how Luxora sounds when she speaks — accent, tone, and pace. Natural OpenAI voice is the default when available; you can still use on-device voices.'**
  String get conciergeVoiceSettingsSubtitle;

  /// No description provided for @conciergeVoiceEngineSection.
  ///
  /// In en, this message translates to:
  /// **'Voice quality'**
  String get conciergeVoiceEngineSection;

  /// No description provided for @conciergeVoiceEngineOpenAi.
  ///
  /// In en, this message translates to:
  /// **'Natural · OpenAI'**
  String get conciergeVoiceEngineOpenAi;

  /// No description provided for @conciergeVoiceEngineDevice.
  ///
  /// In en, this message translates to:
  /// **'On this device'**
  String get conciergeVoiceEngineDevice;

  /// No description provided for @conciergeVoiceEngineHint.
  ///
  /// In en, this message translates to:
  /// **'OpenAI is the Concierge voice. The phone voice stays off until you turn it on. Only one voice speaks.'**
  String get conciergeVoiceEngineHint;

  /// No description provided for @conciergeVoiceRateLabel.
  ///
  /// In en, this message translates to:
  /// **'Speaking pace'**
  String get conciergeVoiceRateLabel;

  /// No description provided for @conciergeVoiceRateSlow.
  ///
  /// In en, this message translates to:
  /// **'Slow'**
  String get conciergeVoiceRateSlow;

  /// No description provided for @conciergeVoiceRateNatural.
  ///
  /// In en, this message translates to:
  /// **'Natural'**
  String get conciergeVoiceRateNatural;

  /// No description provided for @conciergeVoiceRateFast.
  ///
  /// In en, this message translates to:
  /// **'Fast'**
  String get conciergeVoiceRateFast;

  /// No description provided for @conciergeVoicePreview.
  ///
  /// In en, this message translates to:
  /// **'Preview voice'**
  String get conciergeVoicePreview;

  /// No description provided for @conciergeVoicePreviewCurrent.
  ///
  /// In en, this message translates to:
  /// **'Preview current voice'**
  String get conciergeVoicePreviewCurrent;

  /// No description provided for @conciergeVoicePreviewSample.
  ///
  /// In en, this message translates to:
  /// **'Hello — I\'m Luxora. Tell me how you want this trip to feel.'**
  String get conciergeVoicePreviewSample;

  /// No description provided for @conciergeVoiceDeviceNote.
  ///
  /// In en, this message translates to:
  /// **'Download more voices in iPhone Settings → Accessibility → Spoken Content → Voices. Return here and tap Refresh.'**
  String get conciergeVoiceDeviceNote;

  /// No description provided for @conciergeVoiceDeviceSection.
  ///
  /// In en, this message translates to:
  /// **'Voices on this iPhone'**
  String get conciergeVoiceDeviceSection;

  /// No description provided for @conciergeVoiceDeviceSectionHint.
  ///
  /// In en, this message translates to:
  /// **'Includes voices you downloaded — tap one to use it for Luxora.'**
  String get conciergeVoiceDeviceSectionHint;

  /// No description provided for @conciergeVoiceRefreshList.
  ///
  /// In en, this message translates to:
  /// **'Refresh voice list'**
  String get conciergeVoiceRefreshList;

  /// No description provided for @conciergeVoiceShowAllLanguages.
  ///
  /// In en, this message translates to:
  /// **'Show all languages'**
  String get conciergeVoiceShowAllLanguages;

  /// No description provided for @conciergeVoiceOpenSettings.
  ///
  /// In en, this message translates to:
  /// **'Open iPhone voice settings'**
  String get conciergeVoiceOpenSettings;

  /// No description provided for @conciergeVoiceNoDeviceVoices.
  ///
  /// In en, this message translates to:
  /// **'No voices found — download packs in Settings, then refresh.'**
  String get conciergeVoiceNoDeviceVoices;

  /// No description provided for @conciergeVoiceNaturalSection.
  ///
  /// In en, this message translates to:
  /// **'Natural AI voices'**
  String get conciergeVoiceNaturalSection;

  /// No description provided for @conciergeVoiceNaturalHint.
  ///
  /// In en, this message translates to:
  /// **'These voices are AI-generated by Luxora’s servers. Previews play a short saved sample and do not use the speech API.'**
  String get conciergeVoiceNaturalHint;

  /// No description provided for @conciergeVoiceAiDisclosure.
  ///
  /// In en, this message translates to:
  /// **'Concierge speech is AI-generated — not a human agent.'**
  String get conciergeVoiceAiDisclosure;

  /// No description provided for @conciergeVoiceGenderFeminine.
  ///
  /// In en, this message translates to:
  /// **'Feminine'**
  String get conciergeVoiceGenderFeminine;

  /// No description provided for @conciergeVoiceGenderMasculine.
  ///
  /// In en, this message translates to:
  /// **'Masculine'**
  String get conciergeVoiceGenderMasculine;

  /// No description provided for @conciergeVoiceNova.
  ///
  /// In en, this message translates to:
  /// **'Nova · default'**
  String get conciergeVoiceNova;

  /// No description provided for @conciergeVoiceMarin.
  ///
  /// In en, this message translates to:
  /// **'Marin'**
  String get conciergeVoiceMarin;

  /// No description provided for @conciergeVoiceCoral.
  ///
  /// In en, this message translates to:
  /// **'Coral'**
  String get conciergeVoiceCoral;

  /// No description provided for @conciergeVoiceCedar.
  ///
  /// In en, this message translates to:
  /// **'Cedar'**
  String get conciergeVoiceCedar;

  /// No description provided for @conciergeVoiceAsh.
  ///
  /// In en, this message translates to:
  /// **'Ash'**
  String get conciergeVoiceAsh;

  /// No description provided for @conciergeVoiceRequiresUpgrade.
  ///
  /// In en, this message translates to:
  /// **'Needs house TTS upgrade (not enabled)'**
  String get conciergeVoiceRequiresUpgrade;

  /// No description provided for @conciergeVoicePresetSection.
  ///
  /// In en, this message translates to:
  /// **'Quick personas'**
  String get conciergeVoicePresetSection;

  /// No description provided for @conciergeVoiceRegionRecommended.
  ///
  /// In en, this message translates to:
  /// **'Recommended'**
  String get conciergeVoiceRegionRecommended;

  /// No description provided for @conciergeVoiceRegionEnglish.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get conciergeVoiceRegionEnglish;

  /// No description provided for @conciergeVoiceRegionRussian.
  ///
  /// In en, this message translates to:
  /// **'Russian'**
  String get conciergeVoiceRegionRussian;

  /// No description provided for @conciergeVoiceRegionSpanish.
  ///
  /// In en, this message translates to:
  /// **'Spanish'**
  String get conciergeVoiceRegionSpanish;

  /// No description provided for @conciergeVoiceRegionFrench.
  ///
  /// In en, this message translates to:
  /// **'French'**
  String get conciergeVoiceRegionFrench;

  /// No description provided for @conciergeVoiceRegionGerman.
  ///
  /// In en, this message translates to:
  /// **'German'**
  String get conciergeVoiceRegionGerman;

  /// No description provided for @conciergeVoiceRegionOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get conciergeVoiceRegionOther;

  /// No description provided for @conciergeVoicePresetMatchApp.
  ///
  /// In en, this message translates to:
  /// **'Luxora default · Kate (Premium)'**
  String get conciergeVoicePresetMatchApp;

  /// No description provided for @conciergeVoicePresetEnUsF.
  ///
  /// In en, this message translates to:
  /// **'American · Female'**
  String get conciergeVoicePresetEnUsF;

  /// No description provided for @conciergeVoicePresetEnUsM.
  ///
  /// In en, this message translates to:
  /// **'American · Male'**
  String get conciergeVoicePresetEnUsM;

  /// No description provided for @conciergeVoicePresetEnGbF.
  ///
  /// In en, this message translates to:
  /// **'British · Female'**
  String get conciergeVoicePresetEnGbF;

  /// No description provided for @conciergeVoicePresetEnGbM.
  ///
  /// In en, this message translates to:
  /// **'British · Male'**
  String get conciergeVoicePresetEnGbM;

  /// No description provided for @conciergeVoicePresetRuF.
  ///
  /// In en, this message translates to:
  /// **'Russian · Female'**
  String get conciergeVoicePresetRuF;

  /// No description provided for @conciergeVoicePresetRuM.
  ///
  /// In en, this message translates to:
  /// **'Russian · Male'**
  String get conciergeVoicePresetRuM;

  /// No description provided for @conciergeVoicePresetEsF.
  ///
  /// In en, this message translates to:
  /// **'Spanish · Female'**
  String get conciergeVoicePresetEsF;

  /// No description provided for @conciergeVoicePresetEsM.
  ///
  /// In en, this message translates to:
  /// **'Spanish · Male'**
  String get conciergeVoicePresetEsM;

  /// No description provided for @conciergeVoicePresetFrF.
  ///
  /// In en, this message translates to:
  /// **'French · Female'**
  String get conciergeVoicePresetFrF;

  /// No description provided for @conciergeVoicePresetFrM.
  ///
  /// In en, this message translates to:
  /// **'French · Male'**
  String get conciergeVoicePresetFrM;

  /// No description provided for @conciergeVoicePresetDeF.
  ///
  /// In en, this message translates to:
  /// **'German · Female'**
  String get conciergeVoicePresetDeF;

  /// No description provided for @conciergeVoicePresetDeM.
  ///
  /// In en, this message translates to:
  /// **'German · Male'**
  String get conciergeVoicePresetDeM;

  /// No description provided for @conciergeThinking.
  ///
  /// In en, this message translates to:
  /// **'Luxora is thinking…'**
  String get conciergeThinking;

  /// No description provided for @conciergeItinerarySynced.
  ///
  /// In en, this message translates to:
  /// **'I\'ve added that to your Agenda — same stops on Map, ready to share.'**
  String get conciergeItinerarySynced;

  /// No description provided for @conciergeAgendaUpdatedSnack.
  ///
  /// In en, this message translates to:
  /// **'Your agenda is ready on Map and Agenda'**
  String get conciergeAgendaUpdatedSnack;

  /// No description provided for @conciergeAgendaSyncFailed.
  ///
  /// In en, this message translates to:
  /// **'Map and Agenda did not update. Try one clear request, for example: Plan a 4-day Disney and Universal trip.'**
  String get conciergeAgendaSyncFailed;

  /// No description provided for @conciergeViewAgendaOnMap.
  ///
  /// In en, this message translates to:
  /// **'View Agenda'**
  String get conciergeViewAgendaOnMap;

  /// No description provided for @conciergeAgendaDealsIntro.
  ///
  /// In en, this message translates to:
  /// **'I matched authorized ticket deals to stops on your agenda — compare before you buy at the gate:'**
  String get conciergeAgendaDealsIntro;

  /// No description provided for @conciergeAgendaDealsSnack.
  ///
  /// In en, this message translates to:
  /// **'Ticket deals matched to your agenda'**
  String get conciergeAgendaDealsSnack;

  /// No description provided for @conciergeViewTicketDeals.
  ///
  /// In en, this message translates to:
  /// **'View deals'**
  String get conciergeViewTicketDeals;

  /// No description provided for @ticketAgendaMatchLine.
  ///
  /// In en, this message translates to:
  /// **'{stop} · est. save {amount} via {source}'**
  String ticketAgendaMatchLine(String stop, String amount, String source);

  /// No description provided for @ticketAgendaStopsSummary.
  ///
  /// In en, this message translates to:
  /// **'{count} stops on your agenda have partner deals — compare authorized offers before you buy at the gate.'**
  String ticketAgendaStopsSummary(int count);

  /// No description provided for @ticketAgendaStopsSavings.
  ///
  /// In en, this message translates to:
  /// **'Est. family savings · {amount}'**
  String ticketAgendaStopsSavings(String amount);

  /// No description provided for @ticketBrowseAgendaDeals.
  ///
  /// In en, this message translates to:
  /// **'Browse deals for your agenda →'**
  String get ticketBrowseAgendaDeals;

  /// No description provided for @conciergeFreshThread.
  ///
  /// In en, this message translates to:
  /// **'Your agenda is on Map and Agenda. I\'ve archived this chat and started fresh — tweak the day, find deals, or ask something new.'**
  String get conciergeFreshThread;

  /// No description provided for @conciergeThreadArchivedSnack.
  ///
  /// In en, this message translates to:
  /// **'Chat archived — fresh thread started'**
  String get conciergeThreadArchivedSnack;

  /// No description provided for @conciergeNewConversationTooltip.
  ///
  /// In en, this message translates to:
  /// **'New conversation'**
  String get conciergeNewConversationTooltip;

  /// No description provided for @itinerarySameAsMapAgenda.
  ///
  /// In en, this message translates to:
  /// **'Today\'s Concierge plan — also pinned on Map. Share the day card below.'**
  String get itinerarySameAsMapAgenda;

  /// No description provided for @conciergeTicketsFoundIntro.
  ///
  /// In en, this message translates to:
  /// **'I found authorized ticket deals for your trip — tap Book tickets on Agenda for direct links:'**
  String get conciergeTicketsFoundIntro;

  /// No description provided for @conciergeTicketDealLine.
  ///
  /// In en, this message translates to:
  /// **'• {title}: {price} via {source} (save {savings})'**
  String conciergeTicketDealLine(
    String title,
    String price,
    String source,
    String savings,
  );

  /// No description provided for @conciergeTicketsTimelineHint.
  ///
  /// In en, this message translates to:
  /// **'Each matching stop on Agenda now has a Book tickets button with the reseller link.'**
  String get conciergeTicketsTimelineHint;

  /// No description provided for @itineraryBookTickets.
  ///
  /// In en, this message translates to:
  /// **'Book tickets · Save {amount}'**
  String itineraryBookTickets(String amount);

  /// No description provided for @itineraryOpenTicketDeal.
  ///
  /// In en, this message translates to:
  /// **'Book tickets'**
  String get itineraryOpenTicketDeal;

  /// No description provided for @conciergeTripSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved “{title}” to your Trips — open the Trips tab anytime to revisit it.'**
  String conciergeTripSaved(String title);

  /// No description provided for @conciergeTripSavedWithStops.
  ///
  /// In en, this message translates to:
  /// **'Saved “{title}” with {count} experiences on your timeline.'**
  String conciergeTripSavedWithStops(String title, int count);

  /// No description provided for @conciergeSavedTripsIntro.
  ///
  /// In en, this message translates to:
  /// **'You have {count} saved trip(s):'**
  String conciergeSavedTripsIntro(int count);

  /// No description provided for @conciergeSavedTripLine.
  ///
  /// In en, this message translates to:
  /// **'• {title} ({dates}) — {status}'**
  String conciergeSavedTripLine(String title, String dates, String status);

  /// No description provided for @conciergeSavedTripsEmpty.
  ///
  /// In en, this message translates to:
  /// **'You don\'t have any saved trips yet — ask me to plan something, then say “save my trip.”'**
  String get conciergeSavedTripsEmpty;

  /// No description provided for @conciergeSavedTripsHint.
  ///
  /// In en, this message translates to:
  /// **'Open the Trips tab to view cards, share, or edit dates.'**
  String get conciergeSavedTripsHint;

  /// No description provided for @conciergeAiError.
  ///
  /// In en, this message translates to:
  /// **'I couldn\'t reach Luxora right now. Check your connection and try again.'**
  String get conciergeAiError;

  /// No description provided for @conciergeTryAgain.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get conciergeTryAgain;

  /// No description provided for @conciergeAiErrorVoice.
  ///
  /// In en, this message translates to:
  /// **'Sorry — I couldn\'t connect to Luxora\'s concierge just now.'**
  String get conciergeAiErrorVoice;

  /// No description provided for @conciergeAiNotConfigured.
  ///
  /// In en, this message translates to:
  /// **'Luxora Concierge isn\'t available on this device right now. Map, itinerary, and saved trips still work — try again in a moment.'**
  String get conciergeAiNotConfigured;

  /// No description provided for @conciergeAiOpenAiNotReady.
  ///
  /// In en, this message translates to:
  /// **'Luxora heard you, but Concierge is briefly unavailable. Please try again shortly.'**
  String get conciergeAiOpenAiNotReady;

  /// No description provided for @conciergeAiFunctionNotFound.
  ///
  /// In en, this message translates to:
  /// **'Luxora Concierge is temporarily unavailable. Please try again in a little while.'**
  String get conciergeAiFunctionNotFound;

  /// No description provided for @conciergeAiAuthFailed.
  ///
  /// In en, this message translates to:
  /// **'Luxora couldn\'t connect securely right now. Check your connection and try again.'**
  String get conciergeAiAuthFailed;

  /// No description provided for @mapAiPowers.
  ///
  /// In en, this message translates to:
  /// **'AI map powers'**
  String get mapAiPowers;

  /// No description provided for @mapNavLayerTitle.
  ///
  /// In en, this message translates to:
  /// **'Stop friction intelligence'**
  String get mapNavLayerTitle;

  /// No description provided for @mapNavLayerSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Parking and drive-stress tips on each Plan my day stop — plus one-tap reroute.'**
  String get mapNavLayerSubtitle;

  /// No description provided for @mapBookingTitle.
  ///
  /// In en, this message translates to:
  /// **'Reservations'**
  String get mapBookingTitle;

  /// No description provided for @mapCapMoodTitle.
  ///
  /// In en, this message translates to:
  /// **'Mood-based routes'**
  String get mapCapMoodTitle;

  /// No description provided for @mapCapMoodDesc.
  ///
  /// In en, this message translates to:
  /// **'Paths that match romantic, wellness, family, or adventure — not just shortest drive time.'**
  String get mapCapMoodDesc;

  /// No description provided for @mapCapDriveTitle.
  ///
  /// In en, this message translates to:
  /// **'Drive-time optimization'**
  String get mapCapDriveTitle;

  /// No description provided for @mapCapDriveDesc.
  ///
  /// In en, this message translates to:
  /// **'Smart sequencing so you spend time feeling, not sitting in traffic between highlights.'**
  String get mapCapDriveDesc;

  /// No description provided for @mapCapWeatherTitle.
  ///
  /// In en, this message translates to:
  /// **'Weather-aware suggestions'**
  String get mapCapWeatherTitle;

  /// No description provided for @mapCapWeatherDesc.
  ///
  /// In en, this message translates to:
  /// **'Rain backup routes and live windows for beaches, rooftops, and springs.'**
  String get mapCapWeatherDesc;

  /// No description provided for @mapCapSunsetTitle.
  ///
  /// In en, this message translates to:
  /// **'Best sunset right now'**
  String get mapCapSunsetTitle;

  /// No description provided for @mapCapSunsetDesc.
  ///
  /// In en, this message translates to:
  /// **'Where golden hour looks best in the next 90 minutes based on sky conditions.'**
  String get mapCapSunsetDesc;

  /// No description provided for @mapCapCrowdTitle.
  ///
  /// In en, this message translates to:
  /// **'Timing tips'**
  String get mapCapCrowdTitle;

  /// No description provided for @mapCapCrowdDesc.
  ///
  /// In en, this message translates to:
  /// **'Editorial timing tips for quieter windows at popular spots — not live crowd sensors.'**
  String get mapCapCrowdDesc;

  /// No description provided for @mapCapGemsTitle.
  ///
  /// In en, this message translates to:
  /// **'Nearby hidden gems'**
  String get mapCapGemsTitle;

  /// No description provided for @mapCapGemsDesc.
  ///
  /// In en, this message translates to:
  /// **'Insider pins surfaced along your route — not just top-10 tourist stops.'**
  String get mapCapGemsDesc;

  /// No description provided for @mapCapPersonalTitle.
  ///
  /// In en, this message translates to:
  /// **'Route personalization'**
  String get mapCapPersonalTitle;

  /// No description provided for @mapCapPersonalDesc.
  ///
  /// In en, this message translates to:
  /// **'Your trip feel, pace, and budget reshape the map in real time.'**
  String get mapCapPersonalDesc;

  /// No description provided for @mapFutureCrowdTitle.
  ///
  /// In en, this message translates to:
  /// **'Timing outlook'**
  String get mapFutureCrowdTitle;

  /// No description provided for @mapFutureCrowdDesc.
  ///
  /// In en, this message translates to:
  /// **'Editorial quiet-to-busy timing tips for stops in Plan my day.'**
  String get mapFutureCrowdDesc;

  /// No description provided for @mapFutureParkingTitle.
  ///
  /// In en, this message translates to:
  /// **'Parking outlook'**
  String get mapFutureParkingTitle;

  /// No description provided for @mapFutureParkingDesc.
  ///
  /// In en, this message translates to:
  /// **'Estimated valet, garage, and arrival friction before you go.'**
  String get mapFutureParkingDesc;

  /// No description provided for @mapFutureTrafficTitle.
  ///
  /// In en, this message translates to:
  /// **'Drive friction score'**
  String get mapFutureTrafficTitle;

  /// No description provided for @mapFutureTrafficDesc.
  ///
  /// In en, this message translates to:
  /// **'Stress-weighted leg scores on your day plan — not just drive minutes.'**
  String get mapFutureTrafficDesc;

  /// No description provided for @mapFutureRerouteTitle.
  ///
  /// In en, this message translates to:
  /// **'Spontaneous reroute'**
  String get mapFutureRerouteTitle;

  /// No description provided for @mapFutureRerouteDesc.
  ///
  /// In en, this message translates to:
  /// **'Weather shift? One tap to reshape the rest of your day.'**
  String get mapFutureRerouteDesc;

  /// No description provided for @affiliateReserve.
  ///
  /// In en, this message translates to:
  /// **'Explore · {category} · in-app booking coming later'**
  String affiliateReserve(String category);

  /// No description provided for @affiliateHotels.
  ///
  /// In en, this message translates to:
  /// **'Hotels & staycations'**
  String get affiliateHotels;

  /// No description provided for @affiliateExperiences.
  ///
  /// In en, this message translates to:
  /// **'Experiences & tours'**
  String get affiliateExperiences;

  /// No description provided for @affiliateRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Restaurant reservations'**
  String get affiliateRestaurants;

  /// No description provided for @affiliateThemeParks.
  ///
  /// In en, this message translates to:
  /// **'Theme park tickets'**
  String get affiliateThemeParks;

  /// No description provided for @affiliateDayPasses.
  ///
  /// In en, this message translates to:
  /// **'ResortPass / day passes'**
  String get affiliateDayPasses;

  /// No description provided for @affiliateCarRentals.
  ///
  /// In en, this message translates to:
  /// **'Car rentals'**
  String get affiliateCarRentals;

  /// No description provided for @affiliateWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness bookings'**
  String get affiliateWellness;

  /// No description provided for @tripsBadge.
  ///
  /// In en, this message translates to:
  /// **'COLLECTIONS'**
  String get tripsBadge;

  /// No description provided for @tripsTitle.
  ///
  /// In en, this message translates to:
  /// **'Saved trips'**
  String get tripsTitle;

  /// No description provided for @tripsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Tap a trip for a snapshot — next moment, timeline, and tips. Live weather applies to today, not months ahead.'**
  String get tripsSubtitle;

  /// No description provided for @tripsFooter.
  ///
  /// In en, this message translates to:
  /// **'Trip covers from mood catalog · Cloud backup when signed in'**
  String get tripsFooter;

  /// No description provided for @tripsPlanNew.
  ///
  /// In en, this message translates to:
  /// **'Plan a new trip'**
  String get tripsPlanNew;

  /// No description provided for @tripsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No saved trips yet'**
  String get tripsEmptyTitle;

  /// No description provided for @tripsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'Plan your first trip and it will appear here, ready to revisit anytime.'**
  String get tripsEmptyBody;

  /// No description provided for @tripsDeleteTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete trip?'**
  String get tripsDeleteTitle;

  /// No description provided for @tripsDeleteBody.
  ///
  /// In en, this message translates to:
  /// **'This removes “{title}” from your saved trips. This can’t be undone.'**
  String tripsDeleteBody(String title);

  /// No description provided for @tripsDeleted.
  ///
  /// In en, this message translates to:
  /// **'Trip deleted'**
  String get tripsDeleted;

  /// No description provided for @tripsEditDates.
  ///
  /// In en, this message translates to:
  /// **'Trip dates'**
  String get tripsEditDates;

  /// No description provided for @tripsSaveDates.
  ///
  /// In en, this message translates to:
  /// **'Save dates'**
  String get tripsSaveDates;

  /// No description provided for @tripsDatesUpdated.
  ///
  /// In en, this message translates to:
  /// **'Trip dates updated'**
  String get tripsDatesUpdated;

  /// No description provided for @tripsDatesFlexible.
  ///
  /// In en, this message translates to:
  /// **'Dates flexible'**
  String get tripsDatesFlexible;

  /// No description provided for @tripsLiveWeather.
  ///
  /// In en, this message translates to:
  /// **'Live weather'**
  String get tripsLiveWeather;

  /// No description provided for @tripsNextUp.
  ///
  /// In en, this message translates to:
  /// **'Next up'**
  String get tripsNextUp;

  /// No description provided for @tripsSunsetWindow.
  ///
  /// In en, this message translates to:
  /// **'Sunset window'**
  String get tripsSunsetWindow;

  /// No description provided for @tripsTimelineSnapshot.
  ///
  /// In en, this message translates to:
  /// **'Timeline snapshot'**
  String get tripsTimelineSnapshot;

  /// No description provided for @tripsOpenAgenda.
  ///
  /// In en, this message translates to:
  /// **'Open full agenda'**
  String get tripsOpenAgenda;

  /// No description provided for @tripsOpenTimeline.
  ///
  /// In en, this message translates to:
  /// **'Open full timeline'**
  String get tripsOpenTimeline;

  /// No description provided for @tripsShare.
  ///
  /// In en, this message translates to:
  /// **'Share'**
  String get tripsShare;

  /// No description provided for @shareItineraryFooter.
  ///
  /// In en, this message translates to:
  /// **'Planned with Luxora — your emotionally intelligent Florida companion.'**
  String get shareItineraryFooter;

  /// No description provided for @shareCardCta.
  ///
  /// In en, this message translates to:
  /// **'Plan yours in Luxora'**
  String get shareCardCta;

  /// No description provided for @shareCardDownloadHint.
  ///
  /// In en, this message translates to:
  /// **'Free on iOS & Android · luxora.ai/download'**
  String get shareCardDownloadHint;

  /// No description provided for @shareCardShareMessage.
  ///
  /// In en, this message translates to:
  /// **'{title}\n\nPlanned with Luxora AI — emotionally intelligent Florida travel.\nGet the app: {url}'**
  String shareCardShareMessage(String title, String url);

  /// No description provided for @conciergeLocalTryPlanning.
  ///
  /// In en, this message translates to:
  /// **'Tell me how you want the trip to feel — e.g. \"Plan a relaxed 2-day Orlando trip with springs and food.\" I\'ll build a real agenda on your device (no cloud required).'**
  String get conciergeLocalTryPlanning;

  /// No description provided for @conciergeLocalPlanBuilt.
  ///
  /// In en, this message translates to:
  /// **'I built your {city} day — {count} stops sequenced by mood and drive time. Open Agenda or Map to see your route.'**
  String conciergeLocalPlanBuilt(String city, int count);

  /// No description provided for @conciergeLocalNoIntent.
  ///
  /// In en, this message translates to:
  /// **'Describe the feeling you want — or say \"Plan my Orlando day\" — and I\'ll build a real route on-device.'**
  String get conciergeLocalNoIntent;

  /// No description provided for @ticketConciergeIntelBadge.
  ///
  /// In en, this message translates to:
  /// **'Concierge intel'**
  String get ticketConciergeIntelBadge;

  /// No description provided for @ticketConciergeIntelAgenda.
  ///
  /// In en, this message translates to:
  /// **'Matched to your agenda stops — not a generic coupon list.'**
  String get ticketConciergeIntelAgenda;

  /// No description provided for @agendaFixAfternoonRain.
  ///
  /// In en, this message translates to:
  /// **'Rain incoming — fix my afternoon'**
  String get agendaFixAfternoonRain;

  /// No description provided for @agendaRainRerouteDone.
  ///
  /// In en, this message translates to:
  /// **'Afternoon updated — {count} stops moved indoors. Vacation score {score}/100.'**
  String agendaRainRerouteDone(int count, int score);

  /// No description provided for @agendaRainRerouteNone.
  ///
  /// In en, this message translates to:
  /// **'Your plan already works for this weather.'**
  String get agendaRainRerouteNone;

  /// No description provided for @cloudTripsTitle.
  ///
  /// In en, this message translates to:
  /// **'Cloud backup'**
  String get cloudTripsTitle;

  /// No description provided for @cloudTripsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your saved trips sync across devices when you sign in — included with any city unlock.'**
  String get cloudTripsSubtitle;

  /// No description provided for @cloudTripsMoreSubSignedOut.
  ///
  /// In en, this message translates to:
  /// **'Sign in to back up saved trips'**
  String get cloudTripsMoreSubSignedOut;

  /// No description provided for @cloudTripsMoreSubSignedIn.
  ///
  /// In en, this message translates to:
  /// **'Signed in as {email}'**
  String cloudTripsMoreSubSignedIn(String email);

  /// No description provided for @cloudTripsMoreSubSyncing.
  ///
  /// In en, this message translates to:
  /// **'Syncing…'**
  String get cloudTripsMoreSubSyncing;

  /// No description provided for @cloudTripsUnlockRequired.
  ///
  /// In en, this message translates to:
  /// **'Unlock a city pack to enable cloud backup'**
  String get cloudTripsUnlockRequired;

  /// No description provided for @cloudTripsUnlockCta.
  ///
  /// In en, this message translates to:
  /// **'Unlock concierge'**
  String get cloudTripsUnlockCta;

  /// No description provided for @cloudTripsEmailHint.
  ///
  /// In en, this message translates to:
  /// **'Email address'**
  String get cloudTripsEmailHint;

  /// No description provided for @cloudTripsSendCode.
  ///
  /// In en, this message translates to:
  /// **'Send sign-in code'**
  String get cloudTripsSendCode;

  /// No description provided for @cloudTripsCodeHint.
  ///
  /// In en, this message translates to:
  /// **'6-digit code from email'**
  String get cloudTripsCodeHint;

  /// No description provided for @cloudTripsVerify.
  ///
  /// In en, this message translates to:
  /// **'Verify & sign in'**
  String get cloudTripsVerify;

  /// No description provided for @cloudTripsCodeSent.
  ///
  /// In en, this message translates to:
  /// **'Check your email for a sign-in code'**
  String get cloudTripsCodeSent;

  /// No description provided for @cloudTripsSignOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get cloudTripsSignOut;

  /// No description provided for @cloudTripsSyncNow.
  ///
  /// In en, this message translates to:
  /// **'Sync now'**
  String get cloudTripsSyncNow;

  /// No description provided for @cloudTripsSyncSuccess.
  ///
  /// In en, this message translates to:
  /// **'Trips synced'**
  String get cloudTripsSyncSuccess;

  /// No description provided for @cloudTripsSyncError.
  ///
  /// In en, this message translates to:
  /// **'Sync failed — try again'**
  String get cloudTripsSyncError;

  /// No description provided for @cloudTripsBannerTitle.
  ///
  /// In en, this message translates to:
  /// **'Back up your trips'**
  String get cloudTripsBannerTitle;

  /// No description provided for @cloudTripsBannerBody.
  ///
  /// In en, this message translates to:
  /// **'Sign in to restore trips on a new phone or tablet.'**
  String get cloudTripsBannerBody;

  /// No description provided for @cloudTripsBannerCta.
  ///
  /// In en, this message translates to:
  /// **'Set up cloud backup'**
  String get cloudTripsBannerCta;

  /// No description provided for @cloudTripsNotConfigured.
  ///
  /// In en, this message translates to:
  /// **'Cloud trip backup isn\'t available on this build yet. Your trips still save on this device.'**
  String get cloudTripsNotConfigured;

  /// No description provided for @paywallFeatureCloudBackup.
  ///
  /// In en, this message translates to:
  /// **'Cloud Trip Backup'**
  String get paywallFeatureCloudBackup;

  /// No description provided for @shareSubject.
  ///
  /// In en, this message translates to:
  /// **'My {title}'**
  String shareSubject(String title);

  /// No description provided for @itineraryBadge.
  ///
  /// In en, this message translates to:
  /// **'YOUR AGENDA'**
  String get itineraryBadge;

  /// No description provided for @itineraryTagline.
  ///
  /// In en, this message translates to:
  /// **'Every moment connected — anticipation built in, stress left out.'**
  String get itineraryTagline;

  /// No description provided for @itineraryDayTab.
  ///
  /// In en, this message translates to:
  /// **'Day {day} · {label}'**
  String itineraryDayTab(int day, String label);

  /// No description provided for @detailWhySpecial.
  ///
  /// In en, this message translates to:
  /// **'Why It’s Special'**
  String get detailWhySpecial;

  /// No description provided for @detailBestTime.
  ///
  /// In en, this message translates to:
  /// **'Best Time to Go'**
  String get detailBestTime;

  /// No description provided for @detailInsiderTips.
  ///
  /// In en, this message translates to:
  /// **'Insider Tips'**
  String get detailInsiderTips;

  /// No description provided for @detailFallbackEmotionalHook.
  ///
  /// In en, this message translates to:
  /// **'Arrive, exhale, and let {location} recalibrate your pace before the next moment unfolds.'**
  String detailFallbackEmotionalHook(String location);

  /// No description provided for @detailFallbackWhySpecial.
  ///
  /// In en, this message translates to:
  /// **'{title} is where Luxora turns planning into atmosphere. It blends {category} energy with an intentionally curated rhythm so your day feels composed, not crowded. You get the sense of discovery without the stress of guesswork. The result is a chapter that feels personal, cinematic, and quietly exclusive.'**
  String detailFallbackWhySpecial(String title, String category);

  /// No description provided for @detailFallbackBestTime.
  ///
  /// In en, this message translates to:
  /// **'Best enjoyed in shoulder windows (early morning or golden hour) when lines are lighter and the mood is calmer. Midday can be busier; if crowds spike, Luxora can pivot this stop to a nearby alternative.'**
  String get detailFallbackBestTime;

  /// No description provided for @detailFallbackInsiderTips.
  ///
  /// In en, this message translates to:
  /// **'Book your key slot before noon when possible, keep transfers short by clustering nearby stops, and leave 20–30 minutes of buffer so the experience feels unhurried. Ask staff for off-menu timing recommendations — locals often know the quietest window.'**
  String get detailFallbackInsiderTips;

  /// No description provided for @detailVibeRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic'**
  String get detailVibeRomantic;

  /// No description provided for @detailVibeWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness reset'**
  String get detailVibeWellness;

  /// No description provided for @detailVibeHiddenLuxury.
  ///
  /// In en, this message translates to:
  /// **'Hidden luxury'**
  String get detailVibeHiddenLuxury;

  /// No description provided for @detailVibeAestheticDining.
  ///
  /// In en, this message translates to:
  /// **'Aesthetic dining'**
  String get detailVibeAestheticDining;

  /// No description provided for @detailVibeNature.
  ///
  /// In en, this message translates to:
  /// **'Nature-heavy'**
  String get detailVibeNature;

  /// No description provided for @detailVibeCurated.
  ///
  /// In en, this message translates to:
  /// **'Curated'**
  String get detailVibeCurated;

  /// No description provided for @detailVibeInsider.
  ///
  /// In en, this message translates to:
  /// **'Insider feel'**
  String get detailVibeInsider;

  /// No description provided for @detailVibeEmotionFirst.
  ///
  /// In en, this message translates to:
  /// **'Emotion-first'**
  String get detailVibeEmotionFirst;

  /// No description provided for @detailDurationTypical.
  ///
  /// In en, this message translates to:
  /// **'75–120 min'**
  String get detailDurationTypical;

  /// No description provided for @detailReserve.
  ///
  /// In en, this message translates to:
  /// **'Reserve Experience'**
  String get detailReserve;

  /// No description provided for @detailReserveSoon.
  ///
  /// In en, this message translates to:
  /// **'Reservation partners coming soon.'**
  String get detailReserveSoon;

  /// No description provided for @detailNearbyGems.
  ///
  /// In en, this message translates to:
  /// **'Nearby Gems'**
  String get detailNearbyGems;

  /// No description provided for @detailDuration.
  ///
  /// In en, this message translates to:
  /// **'Duration'**
  String get detailDuration;

  /// No description provided for @detailPractical.
  ///
  /// In en, this message translates to:
  /// **'Practical Details'**
  String get detailPractical;

  /// No description provided for @detailCostRange.
  ///
  /// In en, this message translates to:
  /// **'Cost range'**
  String get detailCostRange;

  /// No description provided for @detailBestFor.
  ///
  /// In en, this message translates to:
  /// **'Best for'**
  String get detailBestFor;

  /// No description provided for @detailVibeMatch.
  ///
  /// In en, this message translates to:
  /// **'Vibe Match'**
  String get detailVibeMatch;

  /// No description provided for @detailCrowd.
  ///
  /// In en, this message translates to:
  /// **'Crowd'**
  String get detailCrowd;

  /// No description provided for @detailTravelIntelTitle.
  ///
  /// In en, this message translates to:
  /// **'Trip friction outlook'**
  String get detailTravelIntelTitle;

  /// No description provided for @detailTravelIntelSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Predicted from category, time, and distance — not live sensors.'**
  String get detailTravelIntelSubtitle;

  /// No description provided for @detailCrowdOutlook.
  ///
  /// In en, this message translates to:
  /// **'Crowd: {level}'**
  String detailCrowdOutlook(String level);

  /// No description provided for @detailParkingOutlook.
  ///
  /// In en, this message translates to:
  /// **'Parking: {level}'**
  String detailParkingOutlook(String level);

  /// No description provided for @detailDriveFrictionOutlook.
  ///
  /// In en, this message translates to:
  /// **'Drive friction: {score}/90'**
  String detailDriveFrictionOutlook(int score);

  /// No description provided for @detailPrice.
  ///
  /// In en, this message translates to:
  /// **'Price'**
  String get detailPrice;

  /// No description provided for @detailLocation.
  ///
  /// In en, this message translates to:
  /// **'Location'**
  String get detailLocation;

  /// No description provided for @detailGetDirections.
  ///
  /// In en, this message translates to:
  /// **'Get Directions'**
  String get detailGetDirections;

  /// No description provided for @detailParkMap.
  ///
  /// In en, this message translates to:
  /// **'Park map'**
  String get detailParkMap;

  /// No description provided for @detailViewOnMap.
  ///
  /// In en, this message translates to:
  /// **'View on map'**
  String get detailViewOnMap;

  /// No description provided for @detailMapsError.
  ///
  /// In en, this message translates to:
  /// **'Couldn’t open maps on this device.'**
  String get detailMapsError;

  /// No description provided for @detailGoogleMaps.
  ///
  /// In en, this message translates to:
  /// **'Google Maps'**
  String get detailGoogleMaps;

  /// No description provided for @detailAppleMaps.
  ///
  /// In en, this message translates to:
  /// **'Apple Maps'**
  String get detailAppleMaps;

  /// No description provided for @detailOpenInMaps.
  ///
  /// In en, this message translates to:
  /// **'Open in maps'**
  String get detailOpenInMaps;

  /// No description provided for @detailDriveFromOrlando.
  ///
  /// In en, this message translates to:
  /// **'{time} drive from Orlando'**
  String detailDriveFromOrlando(String time);

  /// No description provided for @detailDriveFromHub.
  ///
  /// In en, this message translates to:
  /// **'{time} drive from {hub}'**
  String detailDriveFromHub(String time, String hub);

  /// No description provided for @detailSaveToItinerary.
  ///
  /// In en, this message translates to:
  /// **'Save to itinerary'**
  String get detailSaveToItinerary;

  /// No description provided for @detailSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved'**
  String get detailSaved;

  /// No description provided for @detailSavedSnack.
  ///
  /// In en, this message translates to:
  /// **'Saved to your itinerary'**
  String get detailSavedSnack;

  /// No description provided for @detailRemovedSnack.
  ///
  /// In en, this message translates to:
  /// **'Removed from your itinerary'**
  String get detailRemovedSnack;

  /// No description provided for @detailSetHomeBase.
  ///
  /// In en, this message translates to:
  /// **'Set as home base'**
  String get detailSetHomeBase;

  /// No description provided for @detailHomeBaseActive.
  ///
  /// In en, this message translates to:
  /// **'Your trip home base'**
  String get detailHomeBaseActive;

  /// No description provided for @detailHomeBaseHint.
  ///
  /// In en, this message translates to:
  /// **'Your day’s route starts and ends here.'**
  String get detailHomeBaseHint;

  /// No description provided for @detailHomeBaseSetSnack.
  ///
  /// In en, this message translates to:
  /// **'Set as your trip home base'**
  String get detailHomeBaseSetSnack;

  /// No description provided for @detailHomeBaseClearedSnack.
  ///
  /// In en, this message translates to:
  /// **'Home base cleared'**
  String get detailHomeBaseClearedSnack;

  /// No description provided for @detailMenuTitle.
  ///
  /// In en, this message translates to:
  /// **'Menu highlights'**
  String get detailMenuTitle;

  /// No description provided for @detailMenuDisclaimer.
  ///
  /// In en, this message translates to:
  /// **'Selected highlights — full menu and prices may vary at the venue.'**
  String get detailMenuDisclaimer;

  /// No description provided for @detailMenuComingSoon.
  ///
  /// In en, this message translates to:
  /// **'We’re still curating this menu. View the latest menu and prices online in the meantime.'**
  String get detailMenuComingSoon;

  /// No description provided for @detailViewMenuOnline.
  ///
  /// In en, this message translates to:
  /// **'View menu online'**
  String get detailViewMenuOnline;

  /// No description provided for @photoClose.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get photoClose;

  /// No description provided for @photoViewDestination.
  ///
  /// In en, this message translates to:
  /// **'View destination'**
  String get photoViewDestination;

  /// No description provided for @photoBy.
  ///
  /// In en, this message translates to:
  /// **'Photo by'**
  String get photoBy;

  /// No description provided for @photoOn.
  ///
  /// In en, this message translates to:
  /// **'on'**
  String get photoOn;

  /// No description provided for @milesFromOrlando.
  ///
  /// In en, this message translates to:
  /// **'{distance} from Orlando'**
  String milesFromOrlando(String distance);

  /// No description provided for @milesFromHub.
  ///
  /// In en, this message translates to:
  /// **'{distance} from {hub}'**
  String milesFromHub(String distance, String hub);

  /// No description provided for @landingBadge.
  ///
  /// In en, this message translates to:
  /// **'LUXORA · YOUR CONCIERGE'**
  String get landingBadge;

  /// No description provided for @landingTitle1.
  ///
  /// In en, this message translates to:
  /// **'The vacation'**
  String get landingTitle1;

  /// No description provided for @landingTitle2.
  ///
  /// In en, this message translates to:
  /// **'already started.'**
  String get landingTitle2;

  /// No description provided for @landingSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora AI is your emotionally intelligent concierge — hidden gems, rooftop sunsets, and moments designed to feel unforgettable before you even pack.'**
  String get landingSubtitle;

  /// No description provided for @landingBegin.
  ///
  /// In en, this message translates to:
  /// **'Begin My Journey'**
  String get landingBegin;

  /// No description provided for @landingTalk.
  ///
  /// In en, this message translates to:
  /// **'Talk to Luxora'**
  String get landingTalk;

  /// No description provided for @landingWhy.
  ///
  /// In en, this message translates to:
  /// **'Why we’re building this'**
  String get landingWhy;

  /// No description provided for @storyTitle.
  ///
  /// In en, this message translates to:
  /// **'Our story'**
  String get storyTitle;

  /// No description provided for @storyHeroBadge.
  ///
  /// In en, this message translates to:
  /// **'BUILT WITH INTENTION'**
  String get storyHeroBadge;

  /// No description provided for @storyHeroCreator.
  ///
  /// In en, this message translates to:
  /// **'Creator, Luxora AI'**
  String get storyHeroCreator;

  /// No description provided for @storyHeroSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Florida · emotion-first travel'**
  String get storyHeroSubtitle;

  /// No description provided for @storyHeading.
  ///
  /// In en, this message translates to:
  /// **'Why we’re building Luxora'**
  String get storyHeading;

  /// No description provided for @storyProblemLead.
  ///
  /// In en, this message translates to:
  /// **'We realized that planning a Florida / Orlando trip is surprisingly fragmented and overwhelming.'**
  String get storyProblemLead;

  /// No description provided for @storyJumpingBetween.
  ///
  /// In en, this message translates to:
  /// **'People usually jump between'**
  String get storyJumpingBetween;

  /// No description provided for @storyProblemTail.
  ///
  /// In en, this message translates to:
  /// **'…and still end up with generic tourist plans.'**
  String get storyProblemTail;

  /// No description provided for @storyDifferentLead.
  ///
  /// In en, this message translates to:
  /// **'We want to build something different.'**
  String get storyDifferentLead;

  /// No description provided for @storyNotPlannerTitle.
  ///
  /// In en, this message translates to:
  /// **'Not just a travel planner'**
  String get storyNotPlannerTitle;

  /// No description provided for @storyNotPlannerBody.
  ///
  /// In en, this message translates to:
  /// **'An emotion-first AI travel companion.'**
  String get storyNotPlannerBody;

  /// No description provided for @storyInsteadOfAsking.
  ///
  /// In en, this message translates to:
  /// **'Instead of asking'**
  String get storyInsteadOfAsking;

  /// No description provided for @storyAppAsks.
  ///
  /// In en, this message translates to:
  /// **'The app asks'**
  String get storyAppAsks;

  /// No description provided for @storyInsteadQuestion.
  ///
  /// In en, this message translates to:
  /// **'“Where should I go?”'**
  String get storyInsteadQuestion;

  /// No description provided for @storyFeelQuestion.
  ///
  /// In en, this message translates to:
  /// **'“How do you want this trip to feel?”'**
  String get storyFeelQuestion;

  /// No description provided for @storyMoodBuildLine.
  ///
  /// In en, this message translates to:
  /// **'Then AI builds a personalized experience around that mood.'**
  String get storyMoodBuildLine;

  /// No description provided for @storyFloridaFirstTitle.
  ///
  /// In en, this message translates to:
  /// **'Why Florida / Orlando first?'**
  String get storyFloridaFirstTitle;

  /// No description provided for @storyFloridaFirstLead.
  ///
  /// In en, this message translates to:
  /// **'Orlando is a perfect test market:'**
  String get storyFloridaFirstLead;

  /// No description provided for @storyVisionTitle.
  ///
  /// In en, this message translates to:
  /// **'Our vision'**
  String get storyVisionTitle;

  /// No description provided for @storyVisionLead.
  ///
  /// In en, this message translates to:
  /// **'Combine:'**
  String get storyVisionLead;

  /// No description provided for @storyVisionCard.
  ///
  /// In en, this message translates to:
  /// **'So the app feels closer to a luxury AI concierge — not another boring itinerary tool.'**
  String get storyVisionCard;

  /// No description provided for @storyLongTermTitle.
  ///
  /// In en, this message translates to:
  /// **'Long-term opportunity'**
  String get storyLongTermTitle;

  /// No description provided for @storySourceGoogleMaps.
  ///
  /// In en, this message translates to:
  /// **'Google Maps'**
  String get storySourceGoogleMaps;

  /// No description provided for @storySourceTikTok.
  ///
  /// In en, this message translates to:
  /// **'TikTok'**
  String get storySourceTikTok;

  /// No description provided for @storySourceInstagram.
  ///
  /// In en, this message translates to:
  /// **'Instagram Reels'**
  String get storySourceInstagram;

  /// No description provided for @storySourceTravelBlogs.
  ///
  /// In en, this message translates to:
  /// **'travel blogs'**
  String get storySourceTravelBlogs;

  /// No description provided for @storySourceRestaurantApps.
  ///
  /// In en, this message translates to:
  /// **'restaurant apps'**
  String get storySourceRestaurantApps;

  /// No description provided for @storySourceWeatherApps.
  ///
  /// In en, this message translates to:
  /// **'weather apps'**
  String get storySourceWeatherApps;

  /// No description provided for @storySourceTicketSites.
  ///
  /// In en, this message translates to:
  /// **'ticket websites'**
  String get storySourceTicketSites;

  /// No description provided for @storySourceTop10.
  ///
  /// In en, this message translates to:
  /// **'random “top 10 Orlando” articles'**
  String get storySourceTop10;

  /// No description provided for @storyBulletMarket.
  ///
  /// In en, this message translates to:
  /// **'Huge tourism market'**
  String get storyBulletMarket;

  /// No description provided for @storyBulletAudience.
  ///
  /// In en, this message translates to:
  /// **'Families, couples, luxury travelers, and wellness travelers'**
  String get storyBulletAudience;

  /// No description provided for @storyBulletOptions.
  ///
  /// In en, this message translates to:
  /// **'Endless restaurants, resorts, hidden gems, theme parks, springs, and nightlife'**
  String get storyBulletOptions;

  /// No description provided for @storyBulletRepeat.
  ///
  /// In en, this message translates to:
  /// **'High repeat-visit behavior'**
  String get storyBulletRepeat;

  /// No description provided for @storyBulletLogisticsGap.
  ///
  /// In en, this message translates to:
  /// **'Most travel apps focus on logistics — not experience design'**
  String get storyBulletLogisticsGap;

  /// No description provided for @storyPillarAiItinerary.
  ///
  /// In en, this message translates to:
  /// **'AI itinerary generation'**
  String get storyPillarAiItinerary;

  /// No description provided for @storyPillarMoodPlanning.
  ///
  /// In en, this message translates to:
  /// **'Mood-based travel planning'**
  String get storyPillarMoodPlanning;

  /// No description provided for @storyPillarLiveDiscovery.
  ///
  /// In en, this message translates to:
  /// **'Live discovery & trending experiences'**
  String get storyPillarLiveDiscovery;

  /// No description provided for @storyPillarHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden local gems'**
  String get storyPillarHiddenGems;

  /// No description provided for @storyPillarRouting.
  ///
  /// In en, this message translates to:
  /// **'Smart routing'**
  String get storyPillarRouting;

  /// No description provided for @storyPillarWeatherSunset.
  ///
  /// In en, this message translates to:
  /// **'Weather & sunset intelligence'**
  String get storyPillarWeatherSunset;

  /// No description provided for @storyPillarPremiumUx.
  ///
  /// In en, this message translates to:
  /// **'Premium aesthetic UX'**
  String get storyPillarPremiumUx;

  /// No description provided for @storyOpportunityMultilingual.
  ///
  /// In en, this message translates to:
  /// **'Multilingual expansion'**
  String get storyOpportunityMultilingual;

  /// No description provided for @storyOpportunityAffiliate.
  ///
  /// In en, this message translates to:
  /// **'Affiliate & booking partnerships'**
  String get storyOpportunityAffiliate;

  /// No description provided for @storyOpportunityInventory.
  ///
  /// In en, this message translates to:
  /// **'Restaurants, experiences, and tickets'**
  String get storyOpportunityInventory;

  /// No description provided for @storyOpportunitySubscriptions.
  ///
  /// In en, this message translates to:
  /// **'Premium subscriptions'**
  String get storyOpportunitySubscriptions;

  /// No description provided for @storyOpportunityScale.
  ///
  /// In en, this message translates to:
  /// **'Scalable beyond Florida → other destinations later'**
  String get storyOpportunityScale;

  /// No description provided for @landingValues.
  ///
  /// In en, this message translates to:
  /// **'Memories · Emotion · Escape · Connection'**
  String get landingValues;

  /// No description provided for @landingRegionBadge.
  ///
  /// In en, this message translates to:
  /// **'Where Luxora shines'**
  String get landingRegionBadge;

  /// No description provided for @landingRegionTitle.
  ///
  /// In en, this message translates to:
  /// **'Curated destinations — planned for how you want to feel'**
  String get landingRegionTitle;

  /// No description provided for @onboardFinish.
  ///
  /// In en, this message translates to:
  /// **'Build my trip'**
  String get onboardFinish;

  /// No description provided for @onboardBuilding.
  ///
  /// In en, this message translates to:
  /// **'Building your adventure…'**
  String get onboardBuilding;

  /// No description provided for @onboardStep1Title.
  ///
  /// In en, this message translates to:
  /// **'Where dreams land first'**
  String get onboardStep1Title;

  /// No description provided for @onboardStep1Subtitle.
  ///
  /// In en, this message translates to:
  /// **'Where are you headed?'**
  String get onboardStep1Subtitle;

  /// No description provided for @onboardDestination.
  ///
  /// In en, this message translates to:
  /// **'Destination'**
  String get onboardDestination;

  /// No description provided for @onboardRegion.
  ///
  /// In en, this message translates to:
  /// **'Region'**
  String get onboardRegion;

  /// No description provided for @onboardCityLabel.
  ///
  /// In en, this message translates to:
  /// **'Choose your city'**
  String get onboardCityLabel;

  /// No description provided for @onboardCityUnlockNote.
  ///
  /// In en, this message translates to:
  /// **'Each destination has its own concierge unlock — one-time purchase per city. Unlocking Orlando includes Disney World and Universal Orlando theme-park guidance.'**
  String get onboardCityUnlockNote;

  /// No description provided for @landingCityLabel.
  ///
  /// In en, this message translates to:
  /// **'Where are you going?'**
  String get landingCityLabel;

  /// No description provided for @paywallSwitchCity.
  ///
  /// In en, this message translates to:
  /// **'Destination'**
  String get paywallSwitchCity;

  /// No description provided for @paywallUnlockingDestination.
  ///
  /// In en, this message translates to:
  /// **'Unlocking for this trip'**
  String get paywallUnlockingDestination;

  /// No description provided for @paywallUnifiedPriceHeadline.
  ///
  /// In en, this message translates to:
  /// **'Every City Pack unlocks for {price} each'**
  String paywallUnifiedPriceHeadline(String price);

  /// No description provided for @paywallUnifiedPriceBody.
  ///
  /// In en, this message translates to:
  /// **'Orlando, Miami, Florida Keys, Tampa Bay, St. Augustine, Naples, Destin & 30A, Las Vegas, and New York City. One-time purchase per destination at the same price. Orlando includes Disney & Universal guidance. No subscription.'**
  String get paywallUnifiedPriceBody;

  /// No description provided for @paywallSelectedPackToday.
  ///
  /// In en, this message translates to:
  /// **'Unlocking today: {packName}'**
  String paywallSelectedPackToday(String packName);

  /// No description provided for @paywallAddonUnifiedHeadline.
  ///
  /// In en, this message translates to:
  /// **'Disney & Universal — {price} one time'**
  String paywallAddonUnifiedHeadline(String price);

  /// No description provided for @paywallAddonUnifiedBody.
  ///
  /// In en, this message translates to:
  /// **'Same simple pricing as every Florida city pack — one unlock, lifetime access.'**
  String get paywallAddonUnifiedBody;

  /// No description provided for @cityPickerUnlocked.
  ///
  /// In en, this message translates to:
  /// **'Unlocked'**
  String get cityPickerUnlocked;

  /// No description provided for @cityPickerUnlockPrice.
  ///
  /// In en, this message translates to:
  /// **'Unlock {price}'**
  String cityPickerUnlockPrice(String price);

  /// No description provided for @cityPickerThemeParksSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Included with Orlando · Disney & Universal'**
  String get cityPickerThemeParksSubtitle;

  /// No description provided for @onboardStep2Title.
  ///
  /// In en, this message translates to:
  /// **'Time to feel free'**
  String get onboardStep2Title;

  /// No description provided for @onboardStep2Subtitle.
  ///
  /// In en, this message translates to:
  /// **'When does your escape begin?'**
  String get onboardStep2Subtitle;

  /// No description provided for @onboardStartDateLabel.
  ///
  /// In en, this message translates to:
  /// **'Start date'**
  String get onboardStartDateLabel;

  /// No description provided for @onboardEndDateLabel.
  ///
  /// In en, this message translates to:
  /// **'End date'**
  String get onboardEndDateLabel;

  /// No description provided for @onboardPickDate.
  ///
  /// In en, this message translates to:
  /// **'Tap to choose'**
  String get onboardPickDate;

  /// No description provided for @onboardSelectStartDate.
  ///
  /// In en, this message translates to:
  /// **'Choose start date'**
  String get onboardSelectStartDate;

  /// No description provided for @onboardSelectEndDate.
  ///
  /// In en, this message translates to:
  /// **'Choose end date'**
  String get onboardSelectEndDate;

  /// No description provided for @onboardDatesHint.
  ///
  /// In en, this message translates to:
  /// **'You can change these anytime from your Trips tab.'**
  String get onboardDatesHint;

  /// No description provided for @onboardStepBudgetTitle.
  ///
  /// In en, this message translates to:
  /// **'Plan with ease'**
  String get onboardStepBudgetTitle;

  /// No description provided for @onboardStepBudgetSubtitle.
  ///
  /// In en, this message translates to:
  /// **'What feels right for this escape?'**
  String get onboardStepBudgetSubtitle;

  /// No description provided for @onboardBudget.
  ///
  /// In en, this message translates to:
  /// **'Trip budget (USD)'**
  String get onboardBudget;

  /// No description provided for @onboardStep3Title.
  ///
  /// In en, this message translates to:
  /// **'Who shares the story'**
  String get onboardStep3Title;

  /// No description provided for @onboardStep3Subtitle.
  ///
  /// In en, this message translates to:
  /// **'Who\'s traveling with you?'**
  String get onboardStep3Subtitle;

  /// No description provided for @onboardTravelers.
  ///
  /// In en, this message translates to:
  /// **'Travelers'**
  String get onboardTravelers;

  /// No description provided for @onboardStep4Title.
  ///
  /// In en, this message translates to:
  /// **'Your rhythm'**
  String get onboardStep4Title;

  /// No description provided for @onboardStep4Subtitle.
  ///
  /// In en, this message translates to:
  /// **'How should your days flow?'**
  String get onboardStep4Subtitle;

  /// No description provided for @onboardNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife interest'**
  String get onboardNightlife;

  /// No description provided for @onboardFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie passion'**
  String get onboardFoodie;

  /// No description provided for @onboardPoolside.
  ///
  /// In en, this message translates to:
  /// **'Poolside & downtime'**
  String get onboardPoolside;

  /// No description provided for @onboardAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventure & outdoors'**
  String get onboardAdventure;

  /// No description provided for @onboardCulture.
  ///
  /// In en, this message translates to:
  /// **'Culture & sightseeing'**
  String get onboardCulture;

  /// No description provided for @dayFlowSubtitle.
  ///
  /// In en, this message translates to:
  /// **'A day shaped around how you want to feel — not a checklist.'**
  String get dayFlowSubtitle;

  /// No description provided for @dayFlowMorning.
  ///
  /// In en, this message translates to:
  /// **'MORNING'**
  String get dayFlowMorning;

  /// No description provided for @dayFlowMidday.
  ///
  /// In en, this message translates to:
  /// **'MIDDAY'**
  String get dayFlowMidday;

  /// No description provided for @dayFlowAfternoon.
  ///
  /// In en, this message translates to:
  /// **'AFTERNOON'**
  String get dayFlowAfternoon;

  /// No description provided for @dayFlowEvening.
  ///
  /// In en, this message translates to:
  /// **'EVENING'**
  String get dayFlowEvening;

  /// No description provided for @dayFlowNight.
  ///
  /// In en, this message translates to:
  /// **'NIGHT'**
  String get dayFlowNight;

  /// No description provided for @dayFlowReasonMorningPool.
  ///
  /// In en, this message translates to:
  /// **'Ease in slowly — poolside or spa before the day begins.'**
  String get dayFlowReasonMorningPool;

  /// No description provided for @dayFlowReasonMorningCalm.
  ///
  /// In en, this message translates to:
  /// **'A gentle start to set the tone.'**
  String get dayFlowReasonMorningCalm;

  /// No description provided for @dayFlowReasonMiddayAdventure.
  ///
  /// In en, this message translates to:
  /// **'Peak energy hours — the big adventure while you\'re fresh.'**
  String get dayFlowReasonMiddayAdventure;

  /// No description provided for @dayFlowReasonMiddayCulture.
  ///
  /// In en, this message translates to:
  /// **'Sightseeing while the light is bright.'**
  String get dayFlowReasonMiddayCulture;

  /// No description provided for @dayFlowReasonMiddayIcon.
  ///
  /// In en, this message translates to:
  /// **'The signature moment of the day.'**
  String get dayFlowReasonMiddayIcon;

  /// No description provided for @dayFlowReasonMiddayLunch.
  ///
  /// In en, this message translates to:
  /// **'A midday meal break between experiences.'**
  String get dayFlowReasonMiddayLunch;

  /// No description provided for @dayFlowReasonAfternoonDowntime.
  ///
  /// In en, this message translates to:
  /// **'Afternoon downtime to recharge.'**
  String get dayFlowReasonAfternoonDowntime;

  /// No description provided for @dayFlowReasonAfternoonGem.
  ///
  /// In en, this message translates to:
  /// **'A hidden gem away from the crowds.'**
  String get dayFlowReasonAfternoonGem;

  /// No description provided for @dayFlowReasonEveningDining.
  ///
  /// In en, this message translates to:
  /// **'The meal of the day — your foodie pick.'**
  String get dayFlowReasonEveningDining;

  /// No description provided for @dayFlowReasonNightOut.
  ///
  /// In en, this message translates to:
  /// **'One last glow — a night out.'**
  String get dayFlowReasonNightOut;

  /// No description provided for @weatherToday.
  ///
  /// In en, this message translates to:
  /// **'Right now in {place}'**
  String weatherToday(String place);

  /// No description provided for @weatherSunset.
  ///
  /// In en, this message translates to:
  /// **'Sunset {time}'**
  String weatherSunset(String time);

  /// No description provided for @weatherRainNote.
  ///
  /// In en, this message translates to:
  /// **'{percent}% chance of rain — pack a light layer.'**
  String weatherRainNote(int percent);

  /// No description provided for @weatherConditionClear.
  ///
  /// In en, this message translates to:
  /// **'Clear'**
  String get weatherConditionClear;

  /// No description provided for @weatherConditionPartlyCloudy.
  ///
  /// In en, this message translates to:
  /// **'Partly cloudy'**
  String get weatherConditionPartlyCloudy;

  /// No description provided for @weatherConditionCloudy.
  ///
  /// In en, this message translates to:
  /// **'Cloudy'**
  String get weatherConditionCloudy;

  /// No description provided for @weatherConditionFog.
  ///
  /// In en, this message translates to:
  /// **'Fog'**
  String get weatherConditionFog;

  /// No description provided for @weatherConditionDrizzle.
  ///
  /// In en, this message translates to:
  /// **'Drizzle'**
  String get weatherConditionDrizzle;

  /// No description provided for @weatherConditionRain.
  ///
  /// In en, this message translates to:
  /// **'Rain'**
  String get weatherConditionRain;

  /// No description provided for @weatherConditionSnow.
  ///
  /// In en, this message translates to:
  /// **'Snow'**
  String get weatherConditionSnow;

  /// No description provided for @weatherConditionThunder.
  ///
  /// In en, this message translates to:
  /// **'Thunderstorms'**
  String get weatherConditionThunder;

  /// No description provided for @weatherConciergeTitle.
  ///
  /// In en, this message translates to:
  /// **'Weather Concierge'**
  String get weatherConciergeTitle;

  /// No description provided for @weatherConciergeTapHint.
  ///
  /// In en, this message translates to:
  /// **'Tap for travel-aware forecast'**
  String get weatherConciergeTapHint;

  /// No description provided for @weatherConciergeAdviceTitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora Weather Advice'**
  String get weatherConciergeAdviceTitle;

  /// No description provided for @weatherFeelsLike.
  ///
  /// In en, this message translates to:
  /// **'Feels like {temp}'**
  String weatherFeelsLike(String temp);

  /// No description provided for @weatherHumidity.
  ///
  /// In en, this message translates to:
  /// **'Humidity'**
  String get weatherHumidity;

  /// No description provided for @weatherWind.
  ///
  /// In en, this message translates to:
  /// **'Wind'**
  String get weatherWind;

  /// No description provided for @weatherWindValue.
  ///
  /// In en, this message translates to:
  /// **'{dir} at {speed} mph'**
  String weatherWindValue(String dir, int speed);

  /// No description provided for @weatherUv.
  ///
  /// In en, this message translates to:
  /// **'UV index'**
  String get weatherUv;

  /// No description provided for @weatherCloudCover.
  ///
  /// In en, this message translates to:
  /// **'Cloud cover'**
  String get weatherCloudCover;

  /// No description provided for @weatherVisibility.
  ///
  /// In en, this message translates to:
  /// **'Visibility'**
  String get weatherVisibility;

  /// No description provided for @weatherVisibilityMiles.
  ///
  /// In en, this message translates to:
  /// **'{miles} mi'**
  String weatherVisibilityMiles(String miles);

  /// No description provided for @weatherSunrise.
  ///
  /// In en, this message translates to:
  /// **'Sunrise {time}'**
  String weatherSunrise(String time);

  /// No description provided for @weatherStatRain.
  ///
  /// In en, this message translates to:
  /// **'Rain'**
  String get weatherStatRain;

  /// No description provided for @weatherWhatToBring.
  ///
  /// In en, this message translates to:
  /// **'What to Bring Today'**
  String get weatherWhatToBring;

  /// No description provided for @weatherPlanImpact.
  ///
  /// In en, this message translates to:
  /// **'Impact on Your Plan'**
  String get weatherPlanImpact;

  /// No description provided for @weatherHourlyTitle.
  ///
  /// In en, this message translates to:
  /// **'Hourly outlook'**
  String get weatherHourlyTitle;

  /// No description provided for @weatherHourlyUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Hourly forecast will appear when data loads.'**
  String get weatherHourlyUnavailable;

  /// No description provided for @weatherLiveRadar.
  ///
  /// In en, this message translates to:
  /// **'Live Radar'**
  String get weatherLiveRadar;

  /// No description provided for @weatherRadarComingSoon.
  ///
  /// In en, this message translates to:
  /// **'Live radar coming soon.'**
  String get weatherRadarComingSoon;

  /// No description provided for @weatherRadarPlay.
  ///
  /// In en, this message translates to:
  /// **'Play loop'**
  String get weatherRadarPlay;

  /// No description provided for @weatherRadarPause.
  ///
  /// In en, this message translates to:
  /// **'Pause loop'**
  String get weatherRadarPause;

  /// No description provided for @weatherRadarTapToExpand.
  ///
  /// In en, this message translates to:
  /// **'Tap for full screen'**
  String get weatherRadarTapToExpand;

  /// No description provided for @weatherRadarNow.
  ///
  /// In en, this message translates to:
  /// **'Now'**
  String get weatherRadarNow;

  /// No description provided for @weatherRadarMinutesAgo.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min ago'**
  String weatherRadarMinutesAgo(int minutes);

  /// No description provided for @weatherRadarMinutesAhead.
  ///
  /// In en, this message translates to:
  /// **'+{minutes} min'**
  String weatherRadarMinutesAhead(int minutes);

  /// No description provided for @weatherRadarStepBack.
  ///
  /// In en, this message translates to:
  /// **'Earlier frame'**
  String get weatherRadarStepBack;

  /// No description provided for @weatherRadarStepForward.
  ///
  /// In en, this message translates to:
  /// **'Later frame'**
  String get weatherRadarStepForward;

  /// No description provided for @weatherRadarJumpNow.
  ///
  /// In en, this message translates to:
  /// **'Now'**
  String get weatherRadarJumpNow;

  /// No description provided for @weatherRadarJump1h.
  ///
  /// In en, this message translates to:
  /// **'−1 hr'**
  String get weatherRadarJump1h;

  /// No description provided for @weatherRadarJump2h.
  ///
  /// In en, this message translates to:
  /// **'−2 hr'**
  String get weatherRadarJump2h;

  /// No description provided for @weatherRadarJump30m.
  ///
  /// In en, this message translates to:
  /// **'+30 min'**
  String get weatherRadarJump30m;

  /// No description provided for @weatherRadarSpeedSlow.
  ///
  /// In en, this message translates to:
  /// **'Slow'**
  String get weatherRadarSpeedSlow;

  /// No description provided for @weatherRadarSpeedNormal.
  ///
  /// In en, this message translates to:
  /// **'Normal'**
  String get weatherRadarSpeedNormal;

  /// No description provided for @weatherRadarSpeedFast.
  ///
  /// In en, this message translates to:
  /// **'Fast'**
  String get weatherRadarSpeedFast;

  /// No description provided for @weatherRadarLoopNote.
  ///
  /// In en, this message translates to:
  /// **'Radar loop: past ~2 hours in 10‑minute steps, plus short-range nowcast when available — not a 4‑hour forecast.'**
  String get weatherRadarLoopNote;

  /// No description provided for @shareMapPreviewCaption.
  ///
  /// In en, this message translates to:
  /// **'Map preview · open in Luxora for live directions'**
  String get shareMapPreviewCaption;

  /// No description provided for @shareRadarPreviewCaption.
  ///
  /// In en, this message translates to:
  /// **'Live Doppler radar · open in Luxora for the full loop'**
  String get shareRadarPreviewCaption;

  /// No description provided for @weatherMapOverlays.
  ///
  /// In en, this message translates to:
  /// **'Map overlays'**
  String get weatherMapOverlays;

  /// No description provided for @weatherOverlayPrecip.
  ///
  /// In en, this message translates to:
  /// **'Precipitation'**
  String get weatherOverlayPrecip;

  /// No description provided for @weatherOverlayTemp.
  ///
  /// In en, this message translates to:
  /// **'Temperature'**
  String get weatherOverlayTemp;

  /// No description provided for @weatherOverlayWind.
  ///
  /// In en, this message translates to:
  /// **'Wind'**
  String get weatherOverlayWind;

  /// No description provided for @weatherOverlayCloud.
  ///
  /// In en, this message translates to:
  /// **'Cloud cover'**
  String get weatherOverlayCloud;

  /// No description provided for @weatherComingSoon.
  ///
  /// In en, this message translates to:
  /// **'Coming soon'**
  String get weatherComingSoon;

  /// No description provided for @weatherAdjustDay.
  ///
  /// In en, this message translates to:
  /// **'Adjust My Day for Weather'**
  String get weatherAdjustDay;

  /// No description provided for @weatherBestOutdoorWindow.
  ///
  /// In en, this message translates to:
  /// **'Best outdoor window'**
  String get weatherBestOutdoorWindow;

  /// No description provided for @weatherRainWindow.
  ///
  /// In en, this message translates to:
  /// **'Rain likely'**
  String get weatherRainWindow;

  /// No description provided for @weatherSunsetRec.
  ///
  /// In en, this message translates to:
  /// **'Sunset recommendation'**
  String get weatherSunsetRec;

  /// No description provided for @weatherOutdoorAtRisk.
  ///
  /// In en, this message translates to:
  /// **'{count} outdoor stops may be affected'**
  String weatherOutdoorAtRisk(int count);

  /// No description provided for @weatherIndoorBackup.
  ///
  /// In en, this message translates to:
  /// **'Indoor backup ideas'**
  String get weatherIndoorBackup;

  /// No description provided for @weatherAdviceLightJacket.
  ///
  /// In en, this message translates to:
  /// **'Bring a light jacket this evening.'**
  String get weatherAdviceLightJacket;

  /// No description provided for @weatherAdviceOutdoorBefore.
  ///
  /// In en, this message translates to:
  /// **'Plan outdoor activities before {time}.'**
  String weatherAdviceOutdoorBefore(String time);

  /// No description provided for @weatherAdviceHighUv.
  ///
  /// In en, this message translates to:
  /// **'High UV today — bring sunscreen and avoid long direct sun exposure midday.'**
  String get weatherAdviceHighUv;

  /// No description provided for @weatherAdviceRainLater.
  ///
  /// In en, this message translates to:
  /// **'Rain risk increases later today, so move indoor experiences to the afternoon.'**
  String get weatherAdviceRainLater;

  /// No description provided for @weatherAdviceWindBeach.
  ///
  /// In en, this message translates to:
  /// **'Wind may make beach or boat activities less comfortable today.'**
  String get weatherAdviceWindBeach;

  /// No description provided for @weatherAdviceGreatSunset.
  ///
  /// In en, this message translates to:
  /// **'Great sunset conditions tonight — consider a rooftop dinner or lake walk.'**
  String get weatherAdviceGreatSunset;

  /// No description provided for @weatherAdviceDefault.
  ///
  /// In en, this message translates to:
  /// **'Skies look manageable — follow your plan and keep a light layer handy.'**
  String get weatherAdviceDefault;

  /// No description provided for @weatherSunsetRecRooftop.
  ///
  /// In en, this message translates to:
  /// **'Clear skies near {time} — rooftop dinner or a lake walk could shine.'**
  String weatherSunsetRecRooftop(String time);

  /// No description provided for @weatherPackSunscreen.
  ///
  /// In en, this message translates to:
  /// **'Sunscreen'**
  String get weatherPackSunscreen;

  /// No description provided for @weatherPackSunglasses.
  ///
  /// In en, this message translates to:
  /// **'Sunglasses'**
  String get weatherPackSunglasses;

  /// No description provided for @weatherPackUmbrella.
  ///
  /// In en, this message translates to:
  /// **'Umbrella'**
  String get weatherPackUmbrella;

  /// No description provided for @weatherPackLightJacket.
  ///
  /// In en, this message translates to:
  /// **'Light jacket'**
  String get weatherPackLightJacket;

  /// No description provided for @weatherPackShoes.
  ///
  /// In en, this message translates to:
  /// **'Comfortable shoes'**
  String get weatherPackShoes;

  /// No description provided for @weatherPackWater.
  ///
  /// In en, this message translates to:
  /// **'Water bottle'**
  String get weatherPackWater;

  /// No description provided for @weatherPackHat.
  ///
  /// In en, this message translates to:
  /// **'Hat'**
  String get weatherPackHat;

  /// No description provided for @weatherPackPoncho.
  ///
  /// In en, this message translates to:
  /// **'Poncho'**
  String get weatherPackPoncho;

  /// No description provided for @weatherPackSwimwear.
  ///
  /// In en, this message translates to:
  /// **'Swimwear'**
  String get weatherPackSwimwear;

  /// No description provided for @weatherImpactRainLater.
  ///
  /// In en, this message translates to:
  /// **'Rain risk rises after {time}. Consider moving {outdoorStop} earlier and saving {indoorStop} for later.'**
  String weatherImpactRainLater(
    String time,
    String outdoorStop,
    String indoorStop,
  );

  /// No description provided for @weatherImpactHeat.
  ///
  /// In en, this message translates to:
  /// **'High heat midday — plan outdoor walks before {time}.'**
  String weatherImpactHeat(String time);

  /// No description provided for @weatherImpactClear.
  ///
  /// In en, this message translates to:
  /// **'Skies look friendly for your outdoor plans this morning.'**
  String get weatherImpactClear;

  /// No description provided for @weatherImpactMixed.
  ///
  /// In en, this message translates to:
  /// **'{count} outdoor stops may need timing tweaks today.'**
  String weatherImpactMixed(int count);

  /// No description provided for @weatherImpactNoPlanRain.
  ///
  /// In en, this message translates to:
  /// **'Rain is in the mix — build your day with indoor anchors first.'**
  String get weatherImpactNoPlanRain;

  /// No description provided for @weatherImpactNoPlanClear.
  ///
  /// In en, this message translates to:
  /// **'Best outdoor window looks like {start}–{end} before heat or showers build.'**
  String weatherImpactNoPlanClear(String start, String end);

  /// No description provided for @weatherImpactNoPlanDefault.
  ///
  /// In en, this message translates to:
  /// **'Weather looks steady — tap Plan My Day when you\'re ready to sequence stops.'**
  String get weatherImpactNoPlanDefault;

  /// No description provided for @weatherImpactIndoorFallback.
  ///
  /// In en, this message translates to:
  /// **'a spa or museum'**
  String get weatherImpactIndoorFallback;

  /// No description provided for @hotelIntelBadge.
  ///
  /// In en, this message translates to:
  /// **'HOTEL INTELLIGENCE'**
  String get hotelIntelBadge;

  /// No description provided for @hotelIntelTitle.
  ///
  /// In en, this message translates to:
  /// **'Find Your Home Base'**
  String get hotelIntelTitle;

  /// No description provided for @hotelIntelSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Based on the trip you want to have, Luxora selects stays that shape your days — not a booking grid.'**
  String get hotelIntelSubtitle;

  /// No description provided for @hotelDiscoveryTitle.
  ///
  /// In en, this message translates to:
  /// **'Curated for Orlando'**
  String get hotelDiscoveryTitle;

  /// No description provided for @hotelMatchmakerTeaser.
  ///
  /// In en, this message translates to:
  /// **'Tell Luxora your trip style and get three concierge-picked stays with honest tradeoffs.'**
  String get hotelMatchmakerTeaser;

  /// No description provided for @hotelMatchmakerCta.
  ///
  /// In en, this message translates to:
  /// **'AI Hotel Matchmaker'**
  String get hotelMatchmakerCta;

  /// No description provided for @hotelMatchmakerTitle.
  ///
  /// In en, this message translates to:
  /// **'Hotel Matchmaker'**
  String get hotelMatchmakerTitle;

  /// No description provided for @hotelMatchmakerSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Share how you travel — Luxora recommends where to anchor your days.'**
  String get hotelMatchmakerSubtitle;

  /// No description provided for @hotelMatchmakerRun.
  ///
  /// In en, this message translates to:
  /// **'Find My Top 3 Stays'**
  String get hotelMatchmakerRun;

  /// No description provided for @hotelMatchBudget.
  ///
  /// In en, this message translates to:
  /// **'Budget comfort zone'**
  String get hotelMatchBudget;

  /// No description provided for @hotelMatchTravelers.
  ///
  /// In en, this message translates to:
  /// **'Travelers'**
  String get hotelMatchTravelers;

  /// No description provided for @hotelMatchAdults.
  ///
  /// In en, this message translates to:
  /// **'Adults'**
  String get hotelMatchAdults;

  /// No description provided for @hotelMatchKids.
  ///
  /// In en, this message translates to:
  /// **'Kids'**
  String get hotelMatchKids;

  /// No description provided for @hotelMatchAttractions.
  ///
  /// In en, this message translates to:
  /// **'Attractions on your list'**
  String get hotelMatchAttractions;

  /// No description provided for @hotelMatchLuxuryLevel.
  ///
  /// In en, this message translates to:
  /// **'Desired luxury level'**
  String get hotelMatchLuxuryLevel;

  /// No description provided for @hotelMatchTransport.
  ///
  /// In en, this message translates to:
  /// **'Getting around'**
  String get hotelMatchTransport;

  /// No description provided for @hotelTransportCar.
  ///
  /// In en, this message translates to:
  /// **'Rental car'**
  String get hotelTransportCar;

  /// No description provided for @hotelTransportRideshare.
  ///
  /// In en, this message translates to:
  /// **'Rideshare'**
  String get hotelTransportRideshare;

  /// No description provided for @hotelTransportShuttle.
  ///
  /// In en, this message translates to:
  /// **'Resort shuttle'**
  String get hotelTransportShuttle;

  /// No description provided for @hotelTransportWalkable.
  ///
  /// In en, this message translates to:
  /// **'Walkable neighborhood'**
  String get hotelTransportWalkable;

  /// No description provided for @hotelMatchResultsTitle.
  ///
  /// In en, this message translates to:
  /// **'Your top 3 matches'**
  String get hotelMatchResultsTitle;

  /// No description provided for @hotelMatchWhyTitle.
  ///
  /// In en, this message translates to:
  /// **'Match score {score}'**
  String hotelMatchWhyTitle(int score);

  /// No description provided for @hotelMatchBestForLabel.
  ///
  /// In en, this message translates to:
  /// **'Best for:'**
  String get hotelMatchBestForLabel;

  /// No description provided for @hotelMatchItineraryLabel.
  ///
  /// In en, this message translates to:
  /// **'Itinerary:'**
  String get hotelMatchItineraryLabel;

  /// No description provided for @hotelMatchTradeoffsLabel.
  ///
  /// In en, this message translates to:
  /// **'Tradeoffs:'**
  String get hotelMatchTradeoffsLabel;

  /// No description provided for @hotelMatchNearbyLabel.
  ///
  /// In en, this message translates to:
  /// **'Nearby:'**
  String get hotelMatchNearbyLabel;

  /// No description provided for @hotelLuxoraScore.
  ///
  /// In en, this message translates to:
  /// **'Luxora'**
  String get hotelLuxoraScore;

  /// No description provided for @hotelHomeBaseBadge.
  ///
  /// In en, this message translates to:
  /// **'HOME BASE'**
  String get hotelHomeBaseBadge;

  /// No description provided for @hotelScoreLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury'**
  String get hotelScoreLuxury;

  /// No description provided for @hotelScoreFamily.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get hotelScoreFamily;

  /// No description provided for @hotelScoreRomance.
  ///
  /// In en, this message translates to:
  /// **'Romance'**
  String get hotelScoreRomance;

  /// No description provided for @hotelScoreWalkability.
  ///
  /// In en, this message translates to:
  /// **'Walk'**
  String get hotelScoreWalkability;

  /// No description provided for @hotelWhyRecommendTitle.
  ///
  /// In en, this message translates to:
  /// **'Why Luxora Recommends This'**
  String get hotelWhyRecommendTitle;

  /// No description provided for @hotelItineraryImpactTitle.
  ///
  /// In en, this message translates to:
  /// **'How this shapes your days'**
  String get hotelItineraryImpactTitle;

  /// No description provided for @hotelItineraryImpactBody.
  ///
  /// In en, this message translates to:
  /// **'Rough drive from hub: {driveTime}. Travel friction score: {friction}/90 (lower is calmer).'**
  String hotelItineraryImpactBody(String driveTime, int friction);

  /// No description provided for @hotelAddHomeBase.
  ///
  /// In en, this message translates to:
  /// **'Add as Home Base'**
  String get hotelAddHomeBase;

  /// No description provided for @hotelHomeBaseActive.
  ///
  /// In en, this message translates to:
  /// **'Home Base Active'**
  String get hotelHomeBaseActive;

  /// No description provided for @hotelViewOnMap.
  ///
  /// In en, this message translates to:
  /// **'View on Map'**
  String get hotelViewOnMap;

  /// No description provided for @hotelGetDirections.
  ///
  /// In en, this message translates to:
  /// **'Get Directions'**
  String get hotelGetDirections;

  /// No description provided for @hotelCheckRates.
  ///
  /// In en, this message translates to:
  /// **'Check Rates'**
  String get hotelCheckRates;

  /// No description provided for @hotelVisitWebsite.
  ///
  /// In en, this message translates to:
  /// **'Visit Website'**
  String get hotelVisitWebsite;

  /// No description provided for @hotelLinkUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Booking link not available for this stay yet.'**
  String get hotelLinkUnavailable;

  /// No description provided for @hotelLinkOpenFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t open link — check your browser or try again.'**
  String get hotelLinkOpenFailed;

  /// No description provided for @hotelSave.
  ///
  /// In en, this message translates to:
  /// **'Save Hotel'**
  String get hotelSave;

  /// No description provided for @hotelSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved'**
  String get hotelSaved;

  /// No description provided for @hotelDistanceTitle.
  ///
  /// In en, this message translates to:
  /// **'Distance to key spots'**
  String get hotelDistanceTitle;

  /// No description provided for @hotelCompareTitle.
  ///
  /// In en, this message translates to:
  /// **'Compare Stays'**
  String get hotelCompareTitle;

  /// No description provided for @hotelCompareSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Side-by-side concierge view — up to three hotels.'**
  String get hotelCompareSubtitle;

  /// No description provided for @hotelCompareSelected.
  ///
  /// In en, this message translates to:
  /// **'{count} selected'**
  String hotelCompareSelected(int count);

  /// No description provided for @hotelComparePrice.
  ///
  /// In en, this message translates to:
  /// **'Price range'**
  String get hotelComparePrice;

  /// No description provided for @hotelCompareDriveImpact.
  ///
  /// In en, this message translates to:
  /// **'Drive impact'**
  String get hotelCompareDriveImpact;

  /// No description provided for @hotelCompareNearby.
  ///
  /// In en, this message translates to:
  /// **'Nearby highlights'**
  String get hotelCompareNearby;

  /// No description provided for @hotelPriceBudget.
  ///
  /// In en, this message translates to:
  /// **'Budget'**
  String get hotelPriceBudget;

  /// No description provided for @hotelPriceModerate.
  ///
  /// In en, this message translates to:
  /// **'Moderate'**
  String get hotelPriceModerate;

  /// No description provided for @hotelPriceUpscale.
  ///
  /// In en, this message translates to:
  /// **'Upscale'**
  String get hotelPriceUpscale;

  /// No description provided for @hotelPriceLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury'**
  String get hotelPriceLuxury;

  /// No description provided for @hotelTagCouples.
  ///
  /// In en, this message translates to:
  /// **'Best for couples'**
  String get hotelTagCouples;

  /// No description provided for @hotelTagDisney.
  ///
  /// In en, this message translates to:
  /// **'Best for Disney'**
  String get hotelTagDisney;

  /// No description provided for @hotelTagUniversal.
  ///
  /// In en, this message translates to:
  /// **'Best for Universal'**
  String get hotelTagUniversal;

  /// No description provided for @hotelTagLuxuryStaycation.
  ///
  /// In en, this message translates to:
  /// **'Luxury staycation'**
  String get hotelTagLuxuryStaycation;

  /// No description provided for @hotelTagFamily.
  ///
  /// In en, this message translates to:
  /// **'Family friendly'**
  String get hotelTagFamily;

  /// No description provided for @hotelTagQuiet.
  ///
  /// In en, this message translates to:
  /// **'Quiet escape'**
  String get hotelTagQuiet;

  /// No description provided for @hotelTagWalkableDining.
  ///
  /// In en, this message translates to:
  /// **'Walkable dining'**
  String get hotelTagWalkableDining;

  /// No description provided for @hotelTagResort.
  ///
  /// In en, this message translates to:
  /// **'Resort feel'**
  String get hotelTagResort;

  /// No description provided for @hotelTagBudget.
  ///
  /// In en, this message translates to:
  /// **'Budget friendly'**
  String get hotelTagBudget;

  /// No description provided for @hotelReasonMatchesMood.
  ///
  /// In en, this message translates to:
  /// **'Matches your trip mood and pace.'**
  String get hotelReasonMatchesMood;

  /// No description provided for @hotelReasonCloseStops.
  ///
  /// In en, this message translates to:
  /// **'Close to planned stops on your timeline.'**
  String get hotelReasonCloseStops;

  /// No description provided for @hotelReasonSavesDrive.
  ///
  /// In en, this message translates to:
  /// **'Saves drive time vs. a generic hub — about {time} from center.'**
  String hotelReasonSavesDrive(String time);

  /// No description provided for @hotelReasonFitsBudget.
  ///
  /// In en, this message translates to:
  /// **'Fits a {range} comfort zone without overspending on the wrong resort.'**
  String hotelReasonFitsBudget(String range);

  /// No description provided for @hotelReasonBetterGroup.
  ///
  /// In en, this message translates to:
  /// **'Better suited to your group type and energy level.'**
  String get hotelReasonBetterGroup;

  /// No description provided for @hotelReasonNearbyDining.
  ///
  /// In en, this message translates to:
  /// **'Strong nearby dining for effortless evenings.'**
  String get hotelReasonNearbyDining;

  /// No description provided for @hotelReasonLowStress.
  ///
  /// In en, this message translates to:
  /// **'Resort-style calm — less logistics, more vacation.'**
  String get hotelReasonLowStress;

  /// No description provided for @hotelMatchAttractionsGeneral.
  ///
  /// In en, this message translates to:
  /// **'your planned attractions'**
  String get hotelMatchAttractionsGeneral;

  /// No description provided for @hotelMatchWhyMulti.
  ///
  /// In en, this message translates to:
  /// **'Based on your {attractions} itinerary, {hotel} reduces drive time and keeps evenings easy.'**
  String hotelMatchWhyMulti(String attractions, String hotel);

  /// No description provided for @hotelMatchWhySingle.
  ///
  /// In en, this message translates to:
  /// **'{hotel} in {neighborhood} fits how you want this trip to feel.'**
  String hotelMatchWhySingle(String hotel, String neighborhood);

  /// No description provided for @hotelMatchBestForFamily.
  ///
  /// In en, this message translates to:
  /// **'Families who want pool days without sacrificing park access.'**
  String get hotelMatchBestForFamily;

  /// No description provided for @hotelMatchBestForCouple.
  ///
  /// In en, this message translates to:
  /// **'Couples who want romance without theme-park chaos.'**
  String get hotelMatchBestForCouple;

  /// No description provided for @hotelMatchBestForGroup.
  ///
  /// In en, this message translates to:
  /// **'Groups balancing comfort, access, and calm logistics.'**
  String get hotelMatchBestForGroup;

  /// No description provided for @hotelMatchImpactDisney.
  ///
  /// In en, this message translates to:
  /// **'Shorter Disney runs — about {time} to the parks from your door.'**
  String hotelMatchImpactDisney(String time);

  /// No description provided for @hotelMatchImpactUniversal.
  ///
  /// In en, this message translates to:
  /// **'Universal Express perks or water-taxi access can reclaim hours from your day.'**
  String get hotelMatchImpactUniversal;

  /// No description provided for @hotelMatchImpactWalkable.
  ///
  /// In en, this message translates to:
  /// **'Walk to dinner — less parking stress after long park days.'**
  String get hotelMatchImpactWalkable;

  /// No description provided for @hotelMatchImpactDefault.
  ///
  /// In en, this message translates to:
  /// **'Keeps average drives around {time} so your day flow stays relaxed.'**
  String hotelMatchImpactDefault(String time);

  /// No description provided for @hotelMatchTradeoffLuxuryBudget.
  ///
  /// In en, this message translates to:
  /// **'Premium resort pricing — budget more for the room, less elsewhere.'**
  String get hotelMatchTradeoffLuxuryBudget;

  /// No description provided for @hotelMatchTradeoffCarNeeded.
  ///
  /// In en, this message translates to:
  /// **'You\'ll rely on a car or rideshare — not a walk-everywhere base.'**
  String get hotelMatchTradeoffCarNeeded;

  /// No description provided for @hotelMatchTradeoffLessFamily.
  ///
  /// In en, this message translates to:
  /// **'Less focused on kid-centric amenities than dedicated family resorts.'**
  String get hotelMatchTradeoffLessFamily;

  /// No description provided for @hotelMatchTradeoffLessRomantic.
  ///
  /// In en, this message translates to:
  /// **'More theme-park energy than a quiet couples retreat.'**
  String get hotelMatchTradeoffLessRomantic;

  /// No description provided for @hotelMatchTradeoffDefault.
  ///
  /// In en, this message translates to:
  /// **'Every stay has tradeoffs — Luxora picked this for your priorities first.'**
  String get hotelMatchTradeoffDefault;

  /// No description provided for @hotelNearbyDefault.
  ///
  /// In en, this message translates to:
  /// **'Dining and experiences around {neighborhood}.'**
  String hotelNearbyDefault(String neighborhood);

  /// No description provided for @mapHotelIntelBannerTitle.
  ///
  /// In en, this message translates to:
  /// **'Choose the right home base'**
  String get mapHotelIntelBannerTitle;

  /// No description provided for @mapHotelIntelBannerBody.
  ///
  /// In en, this message translates to:
  /// **'Your hotel shapes drive times, day flow, and where you eat. Luxora helps you pick — without booking pressure.'**
  String get mapHotelIntelBannerBody;

  /// No description provided for @mapHotelIntelBannerCta.
  ///
  /// In en, this message translates to:
  /// **'Explore Hotel Intelligence'**
  String get mapHotelIntelBannerCta;

  /// No description provided for @sponsorLuxoraRecommended.
  ///
  /// In en, this message translates to:
  /// **'Luxora Recommended'**
  String get sponsorLuxoraRecommended;

  /// No description provided for @sponsorBadgeFeaturedPartner.
  ///
  /// In en, this message translates to:
  /// **'Featured Partner'**
  String get sponsorBadgeFeaturedPartner;

  /// No description provided for @sponsorBadgeSponsored.
  ///
  /// In en, this message translates to:
  /// **'Sponsored'**
  String get sponsorBadgeSponsored;

  /// No description provided for @sponsorBadgePromoted.
  ///
  /// In en, this message translates to:
  /// **'Promoted'**
  String get sponsorBadgePromoted;

  /// No description provided for @sponsorBadgePartnerOffer.
  ///
  /// In en, this message translates to:
  /// **'Partner Offer'**
  String get sponsorBadgePartnerOffer;

  /// No description provided for @sponsorCtaVisitWebsite.
  ///
  /// In en, this message translates to:
  /// **'Visit Website'**
  String get sponsorCtaVisitWebsite;

  /// No description provided for @sponsorCtaBookNow.
  ///
  /// In en, this message translates to:
  /// **'Book Now'**
  String get sponsorCtaBookNow;

  /// No description provided for @sponsorCtaCheckRates.
  ///
  /// In en, this message translates to:
  /// **'Check Rates'**
  String get sponsorCtaCheckRates;

  /// No description provided for @sponsorCtaGetTickets.
  ///
  /// In en, this message translates to:
  /// **'Get Tickets'**
  String get sponsorCtaGetTickets;

  /// No description provided for @sponsorCtaViewOffer.
  ///
  /// In en, this message translates to:
  /// **'View Offer'**
  String get sponsorCtaViewOffer;

  /// No description provided for @featuredStaysTitle.
  ///
  /// In en, this message translates to:
  /// **'Featured Stays'**
  String get featuredStaysTitle;

  /// No description provided for @featuredStaysSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Partner placements — separate from Luxora\'s organic hotel match scores.'**
  String get featuredStaysSubtitle;

  /// No description provided for @featuredExperiencesTitle.
  ///
  /// In en, this message translates to:
  /// **'Featured Experiences'**
  String get featuredExperiencesTitle;

  /// No description provided for @featuredExperiencesSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Promoted picks for your mood — always labeled, never disguised as AI rank.'**
  String get featuredExperiencesSubtitle;

  /// No description provided for @featuredDiningTitle.
  ///
  /// In en, this message translates to:
  /// **'Featured Dining'**
  String get featuredDiningTitle;

  /// No description provided for @featuredDiningSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Partner restaurants Luxora highlights — your organic gem list stays independent.'**
  String get featuredDiningSubtitle;

  /// No description provided for @featuredTicketPartnersTitle.
  ///
  /// In en, this message translates to:
  /// **'Featured Ticket Partners'**
  String get featuredTicketPartnersTitle;

  /// No description provided for @featuredTicketPartnersSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Authorized partner offers — compare with organic savings below.'**
  String get featuredTicketPartnersSubtitle;

  /// No description provided for @featuredCityHomeTitle.
  ///
  /// In en, this message translates to:
  /// **'Featured Partners'**
  String get featuredCityHomeTitle;

  /// No description provided for @featuredCityHomeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Helpful partner options for Orlando — clearly marked, never hidden as AI picks.'**
  String get featuredCityHomeSubtitle;

  /// No description provided for @dayFlowVibeFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie-forward'**
  String get dayFlowVibeFoodie;

  /// No description provided for @dayFlowVibeNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife'**
  String get dayFlowVibeNightlife;

  /// No description provided for @dayFlowVibePoolside.
  ///
  /// In en, this message translates to:
  /// **'Poolside'**
  String get dayFlowVibePoolside;

  /// No description provided for @dayFlowVibeAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventurous'**
  String get dayFlowVibeAdventure;

  /// No description provided for @dayFlowVibeCulture.
  ///
  /// In en, this message translates to:
  /// **'Culture'**
  String get dayFlowVibeCulture;

  /// No description provided for @onboardStep5Title.
  ///
  /// In en, this message translates to:
  /// **'The heart of Luxora'**
  String get onboardStep5Title;

  /// No description provided for @onboardStep5Subtitle.
  ///
  /// In en, this message translates to:
  /// **'What do you want this trip to FEEL like?'**
  String get onboardStep5Subtitle;

  /// No description provided for @onboardTripFeelHint.
  ///
  /// In en, this message translates to:
  /// **'Sunset dinners, slow mornings, laughter with my partner…'**
  String get onboardTripFeelHint;

  /// No description provided for @onboardStepNameEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Your story starts with a name'**
  String get onboardStepNameEyebrow;

  /// No description provided for @onboardStepNameTitle.
  ///
  /// In en, this message translates to:
  /// **'What should we call this trip?'**
  String get onboardStepNameTitle;

  /// No description provided for @onboardStepNameSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora can craft a title from your vibe — or type your own.'**
  String get onboardStepNameSubtitle;

  /// No description provided for @onboardTripNameLuxora.
  ///
  /// In en, this message translates to:
  /// **'Let Luxora name it'**
  String get onboardTripNameLuxora;

  /// No description provided for @onboardTripNameYours.
  ///
  /// In en, this message translates to:
  /// **'I\'ll name it'**
  String get onboardTripNameYours;

  /// No description provided for @onboardTripNameHint.
  ///
  /// In en, this message translates to:
  /// **'Our spring anniversary escape…'**
  String get onboardTripNameHint;

  /// No description provided for @onboardTripNameSuggested.
  ///
  /// In en, this message translates to:
  /// **'Luxora suggests: {name}'**
  String onboardTripNameSuggested(String name);

  /// No description provided for @conciergeTripNameLabel.
  ///
  /// In en, this message translates to:
  /// **'Trip name'**
  String get conciergeTripNameLabel;

  /// No description provided for @moodRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic'**
  String get moodRomantic;

  /// No description provided for @moodRelaxing.
  ///
  /// In en, this message translates to:
  /// **'Relaxing'**
  String get moodRelaxing;

  /// No description provided for @moodAdventurous.
  ///
  /// In en, this message translates to:
  /// **'Adventurous'**
  String get moodAdventurous;

  /// No description provided for @moodLuxurious.
  ///
  /// In en, this message translates to:
  /// **'Luxurious'**
  String get moodLuxurious;

  /// No description provided for @moodFamily.
  ///
  /// In en, this message translates to:
  /// **'Family bonding'**
  String get moodFamily;

  /// No description provided for @moodSocial.
  ///
  /// In en, this message translates to:
  /// **'Social'**
  String get moodSocial;

  /// No description provided for @moodNature.
  ///
  /// In en, this message translates to:
  /// **'Nature-focused'**
  String get moodNature;

  /// No description provided for @moodWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness retreat'**
  String get moodWellness;

  /// No description provided for @moodFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie experience'**
  String get moodFoodie;

  /// No description provided for @catHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden gems'**
  String get catHiddenGems;

  /// No description provided for @catLuxuryStay.
  ///
  /// In en, this message translates to:
  /// **'Luxury staycations'**
  String get catLuxuryStay;

  /// No description provided for @catBeaches.
  ///
  /// In en, this message translates to:
  /// **'Beaches'**
  String get catBeaches;

  /// No description provided for @catRooftop.
  ///
  /// In en, this message translates to:
  /// **'Rooftop dining'**
  String get catRooftop;

  /// No description provided for @catSpas.
  ///
  /// In en, this message translates to:
  /// **'Spas'**
  String get catSpas;

  /// No description provided for @catNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife'**
  String get catNightlife;

  /// No description provided for @catFamily.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get catFamily;

  /// No description provided for @catEco.
  ///
  /// In en, this message translates to:
  /// **'Eco tourism'**
  String get catEco;

  /// No description provided for @catThemeParks.
  ///
  /// In en, this message translates to:
  /// **'Theme parks'**
  String get catThemeParks;

  /// No description provided for @catRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic getaways'**
  String get catRomantic;

  /// No description provided for @catFood.
  ///
  /// In en, this message translates to:
  /// **'Food experiences'**
  String get catFood;

  /// No description provided for @catSprings.
  ///
  /// In en, this message translates to:
  /// **'Springs'**
  String get catSprings;

  /// No description provided for @catIslands.
  ///
  /// In en, this message translates to:
  /// **'Island hopping'**
  String get catIslands;

  /// No description provided for @catInfluencer.
  ///
  /// In en, this message translates to:
  /// **'Influencer-worthy'**
  String get catInfluencer;

  /// No description provided for @placeCatBeach.
  ///
  /// In en, this message translates to:
  /// **'Beach'**
  String get placeCatBeach;

  /// No description provided for @placeCatDining.
  ///
  /// In en, this message translates to:
  /// **'Dining'**
  String get placeCatDining;

  /// No description provided for @placeCatNature.
  ///
  /// In en, this message translates to:
  /// **'Nature'**
  String get placeCatNature;

  /// No description provided for @placeCatNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife'**
  String get placeCatNightlife;

  /// No description provided for @placeCatWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness'**
  String get placeCatWellness;

  /// No description provided for @placeCatFamily.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get placeCatFamily;

  /// No description provided for @placeCatSprings.
  ///
  /// In en, this message translates to:
  /// **'Springs'**
  String get placeCatSprings;

  /// No description provided for @placeCatRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic'**
  String get placeCatRomantic;

  /// No description provided for @placeCatAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventure'**
  String get placeCatAdventure;

  /// No description provided for @placeCatHotel.
  ///
  /// In en, this message translates to:
  /// **'Hotel'**
  String get placeCatHotel;

  /// No description provided for @styleLessCrowded.
  ///
  /// In en, this message translates to:
  /// **'Less crowded'**
  String get styleLessCrowded;

  /// No description provided for @styleLuxurySubtle.
  ///
  /// In en, this message translates to:
  /// **'Luxury but not flashy'**
  String get styleLuxurySubtle;

  /// No description provided for @styleHiddenLuxury.
  ///
  /// In en, this message translates to:
  /// **'Hidden luxury'**
  String get styleHiddenLuxury;

  /// No description provided for @styleWalkable.
  ///
  /// In en, this message translates to:
  /// **'Walkable when possible'**
  String get styleWalkable;

  /// No description provided for @styleSlowMornings.
  ///
  /// In en, this message translates to:
  /// **'Slow mornings'**
  String get styleSlowMornings;

  /// No description provided for @styleNoTraps.
  ///
  /// In en, this message translates to:
  /// **'No tourist traps'**
  String get styleNoTraps;

  /// No description provided for @styleNatureHeavy.
  ///
  /// In en, this message translates to:
  /// **'Nature heavy'**
  String get styleNatureHeavy;

  /// No description provided for @styleNatureWellness.
  ///
  /// In en, this message translates to:
  /// **'Nature + wellness only'**
  String get styleNatureWellness;

  /// No description provided for @styleAestheticDining.
  ///
  /// In en, this message translates to:
  /// **'Aesthetic dining'**
  String get styleAestheticDining;

  /// No description provided for @styleFamilyEasy.
  ///
  /// In en, this message translates to:
  /// **'Family-easy logistics'**
  String get styleFamilyEasy;

  /// No description provided for @paywallHeroEyebrow.
  ///
  /// In en, this message translates to:
  /// **'YOUR PERSONAL CONCIERGE'**
  String get paywallHeroEyebrow;

  /// No description provided for @paywallHeroHeadline.
  ///
  /// In en, this message translates to:
  /// **'DON\'T WASTE YOUR VACATION'**
  String get paywallHeroHeadline;

  /// No description provided for @paywallHeroSubheadline.
  ///
  /// In en, this message translates to:
  /// **'Your AI concierge plans every day, finds the gems, and keeps you out of tourist traps — so you actually enjoy the trip.'**
  String get paywallHeroSubheadline;

  /// No description provided for @paywallEmotionalLine.
  ///
  /// In en, this message translates to:
  /// **'You\'re already spending thousands on flights, hotels, and tickets. Don\'t waste the trip on bad restaurants, crowded traps, and last-minute guesswork.'**
  String get paywallEmotionalLine;

  /// No description provided for @paywallHeadlineCouples.
  ///
  /// In en, this message translates to:
  /// **'Your perfect {cityName} getaway starts here.'**
  String paywallHeadlineCouples(String cityName);

  /// No description provided for @paywallHeadlineFamily.
  ///
  /// In en, this message translates to:
  /// **'Spend less time planning and more time making memories in {cityName}.'**
  String paywallHeadlineFamily(String cityName);

  /// No description provided for @paywallHeadlineLuxury.
  ///
  /// In en, this message translates to:
  /// **'Experience {cityName} differently.'**
  String paywallHeadlineLuxury(String cityName);

  /// No description provided for @paywallHeadlineAdventure.
  ///
  /// In en, this message translates to:
  /// **'Discover the {cityName} most tourists never see.'**
  String paywallHeadlineAdventure(String cityName);

  /// No description provided for @paywallHeadlineFoodie.
  ///
  /// In en, this message translates to:
  /// **'Taste {cityName} like a local insider.'**
  String paywallHeadlineFoodie(String cityName);

  /// No description provided for @paywallWhatYouUnlock.
  ///
  /// In en, this message translates to:
  /// **'What You Unlock'**
  String get paywallWhatYouUnlock;

  /// No description provided for @paywallFeatureAiConcierge.
  ///
  /// In en, this message translates to:
  /// **'AI Concierge'**
  String get paywallFeatureAiConcierge;

  /// No description provided for @paywallFeatureItineraries.
  ///
  /// In en, this message translates to:
  /// **'Personalized Itineraries'**
  String get paywallFeatureItineraries;

  /// No description provided for @paywallFeatureHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden Gems'**
  String get paywallFeatureHiddenGems;

  /// No description provided for @paywallFeatureHotelIntel.
  ///
  /// In en, this message translates to:
  /// **'Hotel Intelligence'**
  String get paywallFeatureHotelIntel;

  /// No description provided for @paywallFeatureTicketSavings.
  ///
  /// In en, this message translates to:
  /// **'Smart Ticket Savings'**
  String get paywallFeatureTicketSavings;

  /// No description provided for @paywallFeatureWeatherConcierge.
  ///
  /// In en, this message translates to:
  /// **'Weather Concierge'**
  String get paywallFeatureWeatherConcierge;

  /// No description provided for @paywallFeatureCrowdIntel.
  ///
  /// In en, this message translates to:
  /// **'Timing tips'**
  String get paywallFeatureCrowdIntel;

  /// No description provided for @paywallFeatureGpsNav.
  ///
  /// In en, this message translates to:
  /// **'GPS Navigation'**
  String get paywallFeatureGpsNav;

  /// No description provided for @paywallFeatureLocalSecrets.
  ///
  /// In en, this message translates to:
  /// **'Local Secrets'**
  String get paywallFeatureLocalSecrets;

  /// No description provided for @paywallFeatureDining.
  ///
  /// In en, this message translates to:
  /// **'Dining Recommendations'**
  String get paywallFeatureDining;

  /// No description provided for @paywallFeatureUnlimitedPlanning.
  ///
  /// In en, this message translates to:
  /// **'Unlimited City Planning'**
  String get paywallFeatureUnlimitedPlanning;

  /// No description provided for @paywallWhyTravelersUnlock.
  ///
  /// In en, this message translates to:
  /// **'Why Travelers Unlock Luxora'**
  String get paywallWhyTravelersUnlock;

  /// No description provided for @paywallBenefitSaveTimeTitle.
  ///
  /// In en, this message translates to:
  /// **'Save Hours of Planning'**
  String get paywallBenefitSaveTimeTitle;

  /// No description provided for @paywallBenefitSaveTimeBody.
  ///
  /// In en, this message translates to:
  /// **'Skip the spreadsheets and endless tabs. Luxora builds day-by-day routes tailored to your style in minutes.'**
  String get paywallBenefitSaveTimeBody;

  /// No description provided for @paywallBenefitSaveMoneyTitle.
  ///
  /// In en, this message translates to:
  /// **'Save Real Money'**
  String get paywallBenefitSaveMoneyTitle;

  /// No description provided for @paywallBenefitSaveMoneyBody.
  ///
  /// In en, this message translates to:
  /// **'Ticket deals, smarter dining picks, and crowd-aware timing — small choices that add up on a Florida vacation.'**
  String get paywallBenefitSaveMoneyBody;

  /// No description provided for @paywallBenefitAvoidTrapsTitle.
  ///
  /// In en, this message translates to:
  /// **'Skip Tourist Traps'**
  String get paywallBenefitAvoidTrapsTitle;

  /// No description provided for @paywallBenefitAvoidTrapsBody.
  ///
  /// In en, this message translates to:
  /// **'Get the spots locals love — not the overpriced stops every guidebook pushes to first-time visitors.'**
  String get paywallBenefitAvoidTrapsBody;

  /// No description provided for @paywallBenefitTravelSmarterTitle.
  ///
  /// In en, this message translates to:
  /// **'Travel With Confidence'**
  String get paywallBenefitTravelSmarterTitle;

  /// No description provided for @paywallBenefitTravelSmarterBody.
  ///
  /// In en, this message translates to:
  /// **'Weather shifts, crowd spikes, and \"what should we do now?\" — your concierge adapts before and during the trip.'**
  String get paywallBenefitTravelSmarterBody;

  /// No description provided for @paywallValueStory.
  ///
  /// In en, this message translates to:
  /// **'Every city pack unlocks for {price}. For Orlando, Disney & Universal guidance is included. You\'re getting the full concierge for {cityName}: itineraries, hidden gems, hotel intel, and unlimited AI guidance.'**
  String paywallValueStory(String cityName, String price);

  /// No description provided for @paywallRoiHook.
  ///
  /// In en, this message translates to:
  /// **'One bad meal, overpriced ticket booth, or wasted afternoon costs more than this one-time unlock.'**
  String get paywallRoiHook;

  /// No description provided for @paywallPeaceOfMindTitle.
  ///
  /// In en, this message translates to:
  /// **'Peace of mind, built in'**
  String get paywallPeaceOfMindTitle;

  /// No description provided for @paywallPeaceOfMindBody.
  ///
  /// In en, this message translates to:
  /// **'You\'re not buying another subscription. You\'re buying a smarter vacation — planned before you land and supported while you\'re there.'**
  String get paywallPeaceOfMindBody;

  /// No description provided for @paywallLockedPreviewTitle.
  ///
  /// In en, this message translates to:
  /// **'Waiting Inside Your Concierge'**
  String get paywallLockedPreviewTitle;

  /// No description provided for @paywallLockedPreviewSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Unlock to reveal routes and secrets tailored to your trip.'**
  String get paywallLockedPreviewSubtitle;

  /// No description provided for @paywallLockedDateNight.
  ///
  /// In en, this message translates to:
  /// **'Romantic Date Night Routes'**
  String get paywallLockedDateNight;

  /// No description provided for @paywallLockedHiddenLuxury.
  ///
  /// In en, this message translates to:
  /// **'Hidden Luxury Experiences'**
  String get paywallLockedHiddenLuxury;

  /// No description provided for @paywallLockedVipSecrets.
  ///
  /// In en, this message translates to:
  /// **'VIP Local Secrets'**
  String get paywallLockedVipSecrets;

  /// No description provided for @paywallLockedConciergeRecs.
  ///
  /// In en, this message translates to:
  /// **'Concierge Recommendations'**
  String get paywallLockedConciergeRecs;

  /// No description provided for @paywallLockedFamilyPlans.
  ///
  /// In en, this message translates to:
  /// **'Family Stress-Free Plans'**
  String get paywallLockedFamilyPlans;

  /// No description provided for @paywallLockedWeatherReroute.
  ///
  /// In en, this message translates to:
  /// **'Weather-Aware Rerouting'**
  String get paywallLockedWeatherReroute;

  /// No description provided for @paywallLockedHotelMatchmaker.
  ///
  /// In en, this message translates to:
  /// **'Smart Hotel Matchmaker'**
  String get paywallLockedHotelMatchmaker;

  /// No description provided for @paywallUnlockCityConcierge.
  ///
  /// In en, this message translates to:
  /// **'Unlock {cityName} Concierge'**
  String paywallUnlockCityConcierge(String cityName);

  /// No description provided for @paywallOneTimePurchase.
  ///
  /// In en, this message translates to:
  /// **'One-Time Purchase'**
  String get paywallOneTimePurchase;

  /// No description provided for @paywallNoSubscription.
  ///
  /// In en, this message translates to:
  /// **'No Subscription'**
  String get paywallNoSubscription;

  /// No description provided for @paywallNoMonthlyFees.
  ///
  /// In en, this message translates to:
  /// **'No Monthly Fees'**
  String get paywallNoMonthlyFees;

  /// No description provided for @paywallLifetimeAccess.
  ///
  /// In en, this message translates to:
  /// **'Lifetime {cityName} access — yours forever, no monthly bill'**
  String paywallLifetimeAccess(String cityName);

  /// No description provided for @paywallFutureUpdatesIncluded.
  ///
  /// In en, this message translates to:
  /// **'Future {cityName} Updates Included'**
  String paywallFutureUpdatesIncluded(String cityName);

  /// No description provided for @paywallMostVacationsCost.
  ///
  /// In en, this message translates to:
  /// **'Most {cityName} vacations cost {minUsd}–{maxUsd}+'**
  String paywallMostVacationsCost(
    String cityName,
    String minUsd,
    String maxUsd,
  );

  /// No description provided for @paywallLuxoraPriceLine.
  ///
  /// In en, this message translates to:
  /// **'{price} One Time'**
  String paywallLuxoraPriceLine(String price);

  /// No description provided for @paywallLessThanDinner.
  ///
  /// In en, this message translates to:
  /// **'Less than one forgettable tourist-trap dinner — for planning that pays off all week.'**
  String get paywallLessThanDinner;

  /// No description provided for @paywallSocialProofTitle.
  ///
  /// In en, this message translates to:
  /// **'Travelers Who Unlocked Luxora'**
  String get paywallSocialProofTitle;

  /// No description provided for @paywallSocialProofHeading.
  ///
  /// In en, this message translates to:
  /// **'Worth it before they even landed'**
  String get paywallSocialProofHeading;

  /// No description provided for @paywallReview1.
  ///
  /// In en, this message translates to:
  /// **'\"Saved us hours of planning.\"'**
  String get paywallReview1;

  /// No description provided for @paywallReview2.
  ///
  /// In en, this message translates to:
  /// **'\"Found places we never would have discovered.\"'**
  String get paywallReview2;

  /// No description provided for @paywallReview3.
  ///
  /// In en, this message translates to:
  /// **'\"Worth it for the hidden gems alone.\"'**
  String get paywallReview3;

  /// No description provided for @paywallCtaUnlock.
  ///
  /// In en, this message translates to:
  /// **'Unlock {cityName} Concierge'**
  String paywallCtaUnlock(String cityName);

  /// No description provided for @paywallContinueExploring.
  ///
  /// In en, this message translates to:
  /// **'Continue Exploring'**
  String get paywallContinueExploring;

  /// No description provided for @paywallConciergePromise.
  ///
  /// In en, this message translates to:
  /// **'One payment · Lifetime city access · No subscription · Future updates included'**
  String get paywallConciergePromise;

  /// No description provided for @paywallRestorePurchases.
  ///
  /// In en, this message translates to:
  /// **'Restore purchases'**
  String get paywallRestorePurchases;

  /// No description provided for @paywallRestorePreviewDisabled.
  ///
  /// In en, this message translates to:
  /// **'Restore is disabled in preview mode — use a full build to test restore.'**
  String get paywallRestorePreviewDisabled;

  /// No description provided for @paywallPurchaseSuccess.
  ///
  /// In en, this message translates to:
  /// **'Purchase complete — your concierge is unlocked.'**
  String get paywallPurchaseSuccess;

  /// No description provided for @paywallPurchasePending.
  ///
  /// In en, this message translates to:
  /// **'Completing purchase…'**
  String get paywallPurchasePending;

  /// No description provided for @paywallPurchaseFailed.
  ///
  /// In en, this message translates to:
  /// **'Purchase couldn\'t be completed. Try again or restore purchases.'**
  String get paywallPurchaseFailed;

  /// No description provided for @paywallPurchaseCanceled.
  ///
  /// In en, this message translates to:
  /// **'Purchase canceled.'**
  String get paywallPurchaseCanceled;

  /// No description provided for @paywallRestoreComplete.
  ///
  /// In en, this message translates to:
  /// **'Purchases restored.'**
  String get paywallRestoreComplete;

  /// No description provided for @paywallRestoreNone.
  ///
  /// In en, this message translates to:
  /// **'No previous purchases found for this Apple ID or Google account.'**
  String get paywallRestoreNone;

  /// No description provided for @paywallStoreUnavailable.
  ///
  /// In en, this message translates to:
  /// **'App Store billing isn\'t available on this device.'**
  String get paywallStoreUnavailable;

  /// No description provided for @paywallProductUnavailable.
  ///
  /// In en, this message translates to:
  /// **'This pack isn\'t available in the store yet.'**
  String get paywallProductUnavailable;

  /// No description provided for @settingsUnlockConciergeTitle.
  ///
  /// In en, this message translates to:
  /// **'Unlock city concierge'**
  String get settingsUnlockConciergeTitle;

  /// No description provided for @settingsUnlockConciergeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'One-time city pack — not a subscription'**
  String get settingsUnlockConciergeSubtitle;

  /// No description provided for @settingsOpenConciergeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Open your AI concierge tab'**
  String get settingsOpenConciergeSubtitle;

  /// No description provided for @weatherMiamiHumidityIndoor.
  ///
  /// In en, this message translates to:
  /// **'High humidity today. Hit the beach or pool earlier, then Wynwood or Brickell for indoor dining and galleries during the hottest hours.'**
  String get weatherMiamiHumidityIndoor;

  /// No description provided for @weatherMiamiHeatAdvisory.
  ///
  /// In en, this message translates to:
  /// **'Heat advisory conditions — light fabrics, hydration, and shade breaks between outdoor stops.'**
  String get weatherMiamiHeatAdvisory;

  /// No description provided for @weatherMiamiBeachMorning.
  ///
  /// In en, this message translates to:
  /// **'Strong UV on the sand — sunscreen, hat, and beach time before midday.'**
  String get weatherMiamiBeachMorning;

  /// No description provided for @weatherMiamiBoatWind.
  ///
  /// In en, this message translates to:
  /// **'Wind is elevated — reconsider boat or yacht activities; rooftop dining may still work.'**
  String get weatherMiamiBoatWind;

  /// No description provided for @weatherMiamiRainReroute.
  ///
  /// In en, this message translates to:
  /// **'Rain window ahead — swap outdoor plans for {indoorSpot} or gallery time.'**
  String weatherMiamiRainReroute(String indoorSpot);

  /// No description provided for @weatherMiamiSunsetWaterfront.
  ///
  /// In en, this message translates to:
  /// **'Sunset looks strong — waterfront or rooftop with an east-to-west view.'**
  String get weatherMiamiSunsetWaterfront;

  /// No description provided for @miamiBeachIntelTitle.
  ///
  /// In en, this message translates to:
  /// **'Beach Intelligence'**
  String get miamiBeachIntelTitle;

  /// No description provided for @miamiBeachBestTime.
  ///
  /// In en, this message translates to:
  /// **'Best time: {time}'**
  String miamiBeachBestTime(String time);

  /// No description provided for @miamiBeachFamilyScore.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get miamiBeachFamilyScore;

  /// No description provided for @miamiBeachCrowdScore.
  ///
  /// In en, this message translates to:
  /// **'Crowd'**
  String get miamiBeachCrowdScore;

  /// No description provided for @miamiBeachPhotoScore.
  ///
  /// In en, this message translates to:
  /// **'Photo'**
  String get miamiBeachPhotoScore;

  /// No description provided for @miamiBeachRomanceScore.
  ///
  /// In en, this message translates to:
  /// **'Romance'**
  String get miamiBeachRomanceScore;

  /// No description provided for @miamiBeachSunsetScore.
  ///
  /// In en, this message translates to:
  /// **'Sunset'**
  String get miamiBeachSunsetScore;

  /// No description provided for @miamiBeachParking.
  ///
  /// In en, this message translates to:
  /// **'Parking: {level}'**
  String miamiBeachParking(String level);

  /// No description provided for @miamiNightlifeTitle.
  ///
  /// In en, this message translates to:
  /// **'Nightlife Concierge'**
  String get miamiNightlifeTitle;

  /// No description provided for @miamiNightlifeDressCode.
  ///
  /// In en, this message translates to:
  /// **'Dress code: {code}'**
  String miamiNightlifeDressCode(String code);

  /// No description provided for @miamiNightlifeArrival.
  ///
  /// In en, this message translates to:
  /// **'Best arrival: {time}'**
  String miamiNightlifeArrival(String time);

  /// No description provided for @miamiNightlifeReservation.
  ///
  /// In en, this message translates to:
  /// **'Reservation recommended'**
  String get miamiNightlifeReservation;

  /// No description provided for @miamiMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'Miami Mood Routes'**
  String get miamiMoodRoutesTitle;

  /// No description provided for @tampaBayMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'Tampa Bay Mood Routes'**
  String get tampaBayMoodRoutesTitle;

  /// No description provided for @stAugustineMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'St. Augustine Mood Routes'**
  String get stAugustineMoodRoutesTitle;

  /// No description provided for @naplesMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'Naples Mood Routes'**
  String get naplesMoodRoutesTitle;

  /// No description provided for @destin30aMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'Destin & 30A Mood Routes'**
  String get destin30aMoodRoutesTitle;

  /// No description provided for @vegasMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'Las Vegas Mood Routes'**
  String get vegasMoodRoutesTitle;

  /// No description provided for @miamiMoodRouteStart.
  ///
  /// In en, this message translates to:
  /// **'Start around {time}'**
  String miamiMoodRouteStart(String time);

  /// No description provided for @keysWaterIntelTitle.
  ///
  /// In en, this message translates to:
  /// **'Keys Water Intelligence'**
  String get keysWaterIntelTitle;

  /// No description provided for @keysWaterBestTime.
  ///
  /// In en, this message translates to:
  /// **'Best window: {time}'**
  String keysWaterBestTime(String time);

  /// No description provided for @keysWaterTemp.
  ///
  /// In en, this message translates to:
  /// **'Water: {note}'**
  String keysWaterTemp(String note);

  /// No description provided for @keysWaterSnorkelScore.
  ///
  /// In en, this message translates to:
  /// **'Snorkel'**
  String get keysWaterSnorkelScore;

  /// No description provided for @keysWaterDivingScore.
  ///
  /// In en, this message translates to:
  /// **'Dive'**
  String get keysWaterDivingScore;

  /// No description provided for @keysWaterBoatingScore.
  ///
  /// In en, this message translates to:
  /// **'Boat'**
  String get keysWaterBoatingScore;

  /// No description provided for @keysWaterFishingScore.
  ///
  /// In en, this message translates to:
  /// **'Fish'**
  String get keysWaterFishingScore;

  /// No description provided for @keysWaterWindScore.
  ///
  /// In en, this message translates to:
  /// **'Wind'**
  String get keysWaterWindScore;

  /// No description provided for @keysWaterSunsetScore.
  ///
  /// In en, this message translates to:
  /// **'Sunset'**
  String get keysWaterSunsetScore;

  /// No description provided for @keysWaterCrowdScore.
  ///
  /// In en, this message translates to:
  /// **'Crowd'**
  String get keysWaterCrowdScore;

  /// No description provided for @keysMoodRoutesTitle.
  ///
  /// In en, this message translates to:
  /// **'Keys Island Routes'**
  String get keysMoodRoutesTitle;

  /// No description provided for @keysMoodRouteStart.
  ///
  /// In en, this message translates to:
  /// **'Start {time}'**
  String keysMoodRouteStart(String time);

  /// No description provided for @paywallHeadlineMiamiDefault.
  ///
  /// In en, this message translates to:
  /// **'EXPERIENCE MIAMI DIFFERENTLY'**
  String get paywallHeadlineMiamiDefault;

  /// No description provided for @paywallHeadlineMiamiWeekend.
  ///
  /// In en, this message translates to:
  /// **'DON\'T WASTE YOUR MIAMI WEEKEND'**
  String get paywallHeadlineMiamiWeekend;

  /// No description provided for @paywallOrlandoAddonsHeading.
  ///
  /// In en, this message translates to:
  /// **'Theme park pack'**
  String get paywallOrlandoAddonsHeading;

  /// No description provided for @paywallOrlandoBaseIncludes.
  ///
  /// In en, this message translates to:
  /// **'Orlando unlock includes dining, hidden gems, hotels, and Disney & Universal theme-park guidance — no separate park pack required.'**
  String get paywallOrlandoBaseIncludes;

  /// No description provided for @paywallAddonThemeParksTitle.
  ///
  /// In en, this message translates to:
  /// **'Disney & Universal (included)'**
  String get paywallAddonThemeParksTitle;

  /// No description provided for @paywallAddonThemeParksSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Walt Disney World and Universal Orlando guidance is included when you unlock Orlando. Legacy add-on purchases still restore if you bought them before.'**
  String get paywallAddonThemeParksSubtitle;

  /// No description provided for @paywallUnlockAddon.
  ///
  /// In en, this message translates to:
  /// **'Unlock {packName} · {price}'**
  String paywallUnlockAddon(String packName, String price);

  /// No description provided for @paywallAddonUnlocked.
  ///
  /// In en, this message translates to:
  /// **'Unlocked'**
  String get paywallAddonUnlocked;

  /// No description provided for @paywallAddonRequiresOrlando.
  ///
  /// In en, this message translates to:
  /// **'Requires Orlando unlock first'**
  String get paywallAddonRequiresOrlando;

  /// No description provided for @paywallUnlockAddonPack.
  ///
  /// In en, this message translates to:
  /// **'Unlock {packName}'**
  String paywallUnlockAddonPack(String packName);

  /// No description provided for @paywallCtaUnlockAddon.
  ///
  /// In en, this message translates to:
  /// **'Unlock {packName}'**
  String paywallCtaUnlockAddon(String packName);

  /// No description provided for @orlandoThemeParksPromptTitle.
  ///
  /// In en, this message translates to:
  /// **'Unlock Orlando for Disney & Universal?'**
  String get orlandoThemeParksPromptTitle;

  /// No description provided for @orlandoThemeParksPromptBody.
  ///
  /// In en, this message translates to:
  /// **'Unlock the Orlando city pack to access Walt Disney World and Universal Orlando guidance — parks, ticket deals, routes, and crowd intel are included.'**
  String get orlandoThemeParksPromptBody;

  /// No description provided for @orlandoThemeParksPromptUnlock.
  ///
  /// In en, this message translates to:
  /// **'Unlock · {price}'**
  String orlandoThemeParksPromptUnlock(String price);

  /// No description provided for @orlandoThemeParksPromptNotNow.
  ///
  /// In en, this message translates to:
  /// **'Not now'**
  String get orlandoThemeParksPromptNotNow;

  /// No description provided for @onboardV2Eyebrow.
  ///
  /// In en, this message translates to:
  /// **'Let\'s design your perfect trip'**
  String get onboardV2Eyebrow;

  /// No description provided for @onboardV2StepTravelerEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 1'**
  String get onboardV2StepTravelerEyebrow;

  /// No description provided for @onboardV2StepTravelerTitle.
  ///
  /// In en, this message translates to:
  /// **'Who are you traveling with?'**
  String get onboardV2StepTravelerTitle;

  /// No description provided for @onboardV2StepTravelerSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora tailors stays, dining, and pacing to your crew.'**
  String get onboardV2StepTravelerSubtitle;

  /// No description provided for @onboardV2ChildrenLabel.
  ///
  /// In en, this message translates to:
  /// **'Children traveling?'**
  String get onboardV2ChildrenLabel;

  /// No description provided for @onboardV2StepStyleEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 2'**
  String get onboardV2StepStyleEyebrow;

  /// No description provided for @onboardV2StepStyleTitle.
  ///
  /// In en, this message translates to:
  /// **'What kind of trip are you looking for?'**
  String get onboardV2StepStyleTitle;

  /// No description provided for @onboardV2StepStyleSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose everything that excites you.'**
  String get onboardV2StepStyleSubtitle;

  /// No description provided for @onboardV2StepHotelEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 3'**
  String get onboardV2StepHotelEyebrow;

  /// No description provided for @onboardV2StepHotelTitle.
  ///
  /// In en, this message translates to:
  /// **'What type of place would you like to stay?'**
  String get onboardV2StepHotelTitle;

  /// No description provided for @onboardV2StepHotelSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We will match boutique gems and resort icons.'**
  String get onboardV2StepHotelSubtitle;

  /// No description provided for @onboardV2HotelBudgetLabel.
  ///
  /// In en, this message translates to:
  /// **'Hotel budget'**
  String get onboardV2HotelBudgetLabel;

  /// No description provided for @onboardV2HotelAmenitiesLabel.
  ///
  /// In en, this message translates to:
  /// **'Must-have amenities'**
  String get onboardV2HotelAmenitiesLabel;

  /// No description provided for @onboardV2StepFoodEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 4'**
  String get onboardV2StepFoodEyebrow;

  /// No description provided for @onboardV2StepFoodTitle.
  ///
  /// In en, this message translates to:
  /// **'What types of restaurants do you enjoy?'**
  String get onboardV2StepFoodTitle;

  /// No description provided for @onboardV2StepFoodSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Cuisine and dining style — pick all you love.'**
  String get onboardV2StepFoodSubtitle;

  /// No description provided for @onboardV2CuisineLabel.
  ///
  /// In en, this message translates to:
  /// **'Cuisine types'**
  String get onboardV2CuisineLabel;

  /// No description provided for @onboardV2DiningStyleLabel.
  ///
  /// In en, this message translates to:
  /// **'Dining style'**
  String get onboardV2DiningStyleLabel;

  /// No description provided for @onboardV2StepPaceEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 5'**
  String get onboardV2StepPaceEyebrow;

  /// No description provided for @onboardV2StepPaceTitle.
  ///
  /// In en, this message translates to:
  /// **'How would you like your days planned?'**
  String get onboardV2StepPaceTitle;

  /// No description provided for @onboardV2StepPaceSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Relaxed mornings or packed adventure — you choose.'**
  String get onboardV2StepPaceSubtitle;

  /// No description provided for @onboardV2PaceRelaxedTitle.
  ///
  /// In en, this message translates to:
  /// **'Relaxed'**
  String get onboardV2PaceRelaxedTitle;

  /// No description provided for @onboardV2PaceRelaxedBody.
  ///
  /// In en, this message translates to:
  /// **'2–3 activities per day'**
  String get onboardV2PaceRelaxedBody;

  /// No description provided for @onboardV2PaceBalancedTitle.
  ///
  /// In en, this message translates to:
  /// **'Balanced'**
  String get onboardV2PaceBalancedTitle;

  /// No description provided for @onboardV2PaceBalancedBody.
  ///
  /// In en, this message translates to:
  /// **'4–5 activities per day'**
  String get onboardV2PaceBalancedBody;

  /// No description provided for @onboardV2PacePackedTitle.
  ///
  /// In en, this message translates to:
  /// **'Packed'**
  String get onboardV2PacePackedTitle;

  /// No description provided for @onboardV2PacePackedBody.
  ///
  /// In en, this message translates to:
  /// **'Maximize every day'**
  String get onboardV2PacePackedBody;

  /// No description provided for @onboardV2StepGoalsEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 6'**
  String get onboardV2StepGoalsEyebrow;

  /// No description provided for @onboardV2StepGoalsTitle.
  ///
  /// In en, this message translates to:
  /// **'What matters most on this trip?'**
  String get onboardV2StepGoalsTitle;

  /// No description provided for @onboardV2StepGoalsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose up to five priorities.'**
  String get onboardV2StepGoalsSubtitle;

  /// No description provided for @onboardV2StepExperienceEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 7'**
  String get onboardV2StepExperienceEyebrow;

  /// No description provided for @onboardV2StepExperienceTitle.
  ///
  /// In en, this message translates to:
  /// **'What experiences would you enjoy?'**
  String get onboardV2StepExperienceTitle;

  /// No description provided for @onboardV2StepExperienceSubtitle.
  ///
  /// In en, this message translates to:
  /// **'We will weave these into your itinerary.'**
  String get onboardV2StepExperienceSubtitle;

  /// No description provided for @onboardV2StepAvoidEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 8'**
  String get onboardV2StepAvoidEyebrow;

  /// No description provided for @onboardV2StepAvoidTitle.
  ///
  /// In en, this message translates to:
  /// **'What would you prefer to avoid?'**
  String get onboardV2StepAvoidTitle;

  /// No description provided for @onboardV2StepAvoidSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Luxora steers clear of what drains your trip.'**
  String get onboardV2StepAvoidSubtitle;

  /// No description provided for @onboardV2StepEmotionEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Step 9'**
  String get onboardV2StepEmotionEyebrow;

  /// No description provided for @onboardV2StepEmotionTitle.
  ///
  /// In en, this message translates to:
  /// **'What would make this trip feel successful?'**
  String get onboardV2StepEmotionTitle;

  /// No description provided for @onboardV2StepEmotionSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Choose one primary feeling.'**
  String get onboardV2StepEmotionSubtitle;

  /// No description provided for @onboardV2StepSummaryEyebrow.
  ///
  /// In en, this message translates to:
  /// **'LUXORA'**
  String get onboardV2StepSummaryEyebrow;

  /// No description provided for @onboardV2StepSummaryTitle.
  ///
  /// In en, this message translates to:
  /// **'Perfect, {name}.'**
  String onboardV2StepSummaryTitle(String name);

  /// No description provided for @onboardV2StepSummarySubtitle.
  ///
  /// In en, this message translates to:
  /// **'I\'ve learned a little about the kind of traveler you are.\n\nNow I\'ll use your preferences to recommend places, experiences, restaurants, and hidden gems that fit your style.\n\nEvery recommendation I make will be tailored specifically to you.\n\nLet\'s see what we can discover.'**
  String get onboardV2StepSummarySubtitle;

  /// No description provided for @onboardSummaryHotels.
  ///
  /// In en, this message translates to:
  /// **'Hotels'**
  String get onboardSummaryHotels;

  /// No description provided for @onboardSummaryRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get onboardSummaryRestaurants;

  /// No description provided for @onboardSummaryHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden gems'**
  String get onboardSummaryHiddenGems;

  /// No description provided for @onboardSummaryExperiences.
  ///
  /// In en, this message translates to:
  /// **'Experiences'**
  String get onboardSummaryExperiences;

  /// No description provided for @onboardSummaryHotelDefault.
  ///
  /// In en, this message translates to:
  /// **'Curated stays matched to your budget'**
  String get onboardSummaryHotelDefault;

  /// No description provided for @onboardSummaryHotelType.
  ///
  /// In en, this message translates to:
  /// **'{type} stay'**
  String onboardSummaryHotelType(String type);

  /// No description provided for @onboardSummaryRooftopDining.
  ///
  /// In en, this message translates to:
  /// **'Rooftop dining experiences'**
  String get onboardSummaryRooftopDining;

  /// No description provided for @onboardSummaryCuisine.
  ///
  /// In en, this message translates to:
  /// **'{cuisine} favorites'**
  String onboardSummaryCuisine(String cuisine);

  /// No description provided for @onboardSummaryPace.
  ///
  /// In en, this message translates to:
  /// **'{pace} daily pace'**
  String onboardSummaryPace(String pace);

  /// No description provided for @onboardSummaryRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic sunset experiences'**
  String get onboardSummaryRomantic;

  /// No description provided for @onboardSummaryEmotion.
  ///
  /// In en, this message translates to:
  /// **'{emotion}-focused journey'**
  String onboardSummaryEmotion(String emotion);

  /// No description provided for @onboardSummaryPremiumGems.
  ///
  /// In en, this message translates to:
  /// **'Premium hidden gems'**
  String get onboardSummaryPremiumGems;

  /// No description provided for @agendaSuggestionsForYou.
  ///
  /// In en, this message translates to:
  /// **'Picked for you'**
  String get agendaSuggestionsForYou;

  /// No description provided for @agendaSuggestionsAlternates.
  ///
  /// In en, this message translates to:
  /// **'Also great'**
  String get agendaSuggestionsAlternates;

  /// No description provided for @agendaSuggestionsBrowseAll.
  ///
  /// In en, this message translates to:
  /// **'Browse all'**
  String get agendaSuggestionsBrowseAll;

  /// No description provided for @onboardPrefTravelerSolo.
  ///
  /// In en, this message translates to:
  /// **'Solo'**
  String get onboardPrefTravelerSolo;

  /// No description provided for @onboardPrefTravelerCouple.
  ///
  /// In en, this message translates to:
  /// **'Couple'**
  String get onboardPrefTravelerCouple;

  /// No description provided for @onboardPrefTravelerFamily.
  ///
  /// In en, this message translates to:
  /// **'Family'**
  String get onboardPrefTravelerFamily;

  /// No description provided for @onboardPrefTravelerFriends.
  ///
  /// In en, this message translates to:
  /// **'Friends'**
  String get onboardPrefTravelerFriends;

  /// No description provided for @onboardPrefTravelerBusiness.
  ///
  /// In en, this message translates to:
  /// **'Business'**
  String get onboardPrefTravelerBusiness;

  /// No description provided for @onboardPrefChildrenNone.
  ///
  /// In en, this message translates to:
  /// **'No children'**
  String get onboardPrefChildrenNone;

  /// No description provided for @onboardPrefChildrenToddlers.
  ///
  /// In en, this message translates to:
  /// **'Toddlers'**
  String get onboardPrefChildrenToddlers;

  /// No description provided for @onboardPrefChildrenElementary.
  ///
  /// In en, this message translates to:
  /// **'Elementary age'**
  String get onboardPrefChildrenElementary;

  /// No description provided for @onboardPrefChildrenTeenagers.
  ///
  /// In en, this message translates to:
  /// **'Teenagers'**
  String get onboardPrefChildrenTeenagers;

  /// No description provided for @onboardPrefStyleLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury'**
  String get onboardPrefStyleLuxury;

  /// No description provided for @onboardPrefStyleRelaxation.
  ///
  /// In en, this message translates to:
  /// **'Relaxation'**
  String get onboardPrefStyleRelaxation;

  /// No description provided for @onboardPrefStyleAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventure'**
  String get onboardPrefStyleAdventure;

  /// No description provided for @onboardPrefStyleThemeParks.
  ///
  /// In en, this message translates to:
  /// **'Theme Parks'**
  String get onboardPrefStyleThemeParks;

  /// No description provided for @onboardPrefStyleFoodie.
  ///
  /// In en, this message translates to:
  /// **'Foodie'**
  String get onboardPrefStyleFoodie;

  /// No description provided for @onboardPrefStyleNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife'**
  String get onboardPrefStyleNightlife;

  /// No description provided for @onboardPrefStyleRomance.
  ///
  /// In en, this message translates to:
  /// **'Romance'**
  String get onboardPrefStyleRomance;

  /// No description provided for @onboardPrefStyleShopping.
  ///
  /// In en, this message translates to:
  /// **'Shopping'**
  String get onboardPrefStyleShopping;

  /// No description provided for @onboardPrefStyleBeaches.
  ///
  /// In en, this message translates to:
  /// **'Beaches'**
  String get onboardPrefStyleBeaches;

  /// No description provided for @onboardPrefStyleWellness.
  ///
  /// In en, this message translates to:
  /// **'Wellness'**
  String get onboardPrefStyleWellness;

  /// No description provided for @onboardPrefStyleNature.
  ///
  /// In en, this message translates to:
  /// **'Nature'**
  String get onboardPrefStyleNature;

  /// No description provided for @onboardPrefStylePhotography.
  ///
  /// In en, this message translates to:
  /// **'Photography'**
  String get onboardPrefStylePhotography;

  /// No description provided for @onboardPrefStyleHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden Gems'**
  String get onboardPrefStyleHiddenGems;

  /// No description provided for @onboardPrefStyleFamilyActivities.
  ///
  /// In en, this message translates to:
  /// **'Family Activities'**
  String get onboardPrefStyleFamilyActivities;

  /// No description provided for @onboardPrefStyleLocalExperiences.
  ///
  /// In en, this message translates to:
  /// **'Local Experiences'**
  String get onboardPrefStyleLocalExperiences;

  /// No description provided for @onboardPrefStyleEntertainment.
  ///
  /// In en, this message translates to:
  /// **'Entertainment'**
  String get onboardPrefStyleEntertainment;

  /// No description provided for @onboardPrefHotelLuxuryResort.
  ///
  /// In en, this message translates to:
  /// **'Luxury Resort'**
  String get onboardPrefHotelLuxuryResort;

  /// No description provided for @onboardPrefHotelBoutique.
  ///
  /// In en, this message translates to:
  /// **'Boutique Hotel'**
  String get onboardPrefHotelBoutique;

  /// No description provided for @onboardPrefHotelFamilyResort.
  ///
  /// In en, this message translates to:
  /// **'Family Resort'**
  String get onboardPrefHotelFamilyResort;

  /// No description provided for @onboardPrefHotelBudgetFriendly.
  ///
  /// In en, this message translates to:
  /// **'Budget Friendly'**
  String get onboardPrefHotelBudgetFriendly;

  /// No description provided for @onboardPrefHotelAdultsOnly.
  ///
  /// In en, this message translates to:
  /// **'Adults Only'**
  String get onboardPrefHotelAdultsOnly;

  /// No description provided for @onboardPrefHotelSpaResort.
  ///
  /// In en, this message translates to:
  /// **'Spa Resort'**
  String get onboardPrefHotelSpaResort;

  /// No description provided for @onboardPrefHotelBeachfront.
  ///
  /// In en, this message translates to:
  /// **'Beachfront'**
  String get onboardPrefHotelBeachfront;

  /// No description provided for @onboardPrefHotelDowntown.
  ///
  /// In en, this message translates to:
  /// **'Downtown'**
  String get onboardPrefHotelDowntown;

  /// No description provided for @onboardPrefHotelWalkable.
  ///
  /// In en, this message translates to:
  /// **'Walkable Area'**
  String get onboardPrefHotelWalkable;

  /// No description provided for @onboardPrefHotelThemeParkArea.
  ///
  /// In en, this message translates to:
  /// **'Theme Park Area'**
  String get onboardPrefHotelThemeParkArea;

  /// No description provided for @onboardPrefHotelModern.
  ///
  /// In en, this message translates to:
  /// **'Modern Hotel'**
  String get onboardPrefHotelModern;

  /// No description provided for @onboardPrefHotelHistoric.
  ///
  /// In en, this message translates to:
  /// **'Historic Hotel'**
  String get onboardPrefHotelHistoric;

  /// No description provided for @onboardPrefBudgetOne.
  ///
  /// In en, this message translates to:
  /// **'\$'**
  String get onboardPrefBudgetOne;

  /// No description provided for @onboardPrefBudgetTwo.
  ///
  /// In en, this message translates to:
  /// **'\$\$'**
  String get onboardPrefBudgetTwo;

  /// No description provided for @onboardPrefBudgetThree.
  ///
  /// In en, this message translates to:
  /// **'\$\$\$'**
  String get onboardPrefBudgetThree;

  /// No description provided for @onboardPrefBudgetFour.
  ///
  /// In en, this message translates to:
  /// **'\$\$\$\$'**
  String get onboardPrefBudgetFour;

  /// No description provided for @onboardPrefAmenityPool.
  ///
  /// In en, this message translates to:
  /// **'Pool'**
  String get onboardPrefAmenityPool;

  /// No description provided for @onboardPrefAmenitySpa.
  ///
  /// In en, this message translates to:
  /// **'Spa'**
  String get onboardPrefAmenitySpa;

  /// No description provided for @onboardPrefAmenityGym.
  ///
  /// In en, this message translates to:
  /// **'Gym'**
  String get onboardPrefAmenityGym;

  /// No description provided for @onboardPrefAmenityBreakfast.
  ///
  /// In en, this message translates to:
  /// **'Free Breakfast'**
  String get onboardPrefAmenityBreakfast;

  /// No description provided for @onboardPrefAmenityOceanView.
  ///
  /// In en, this message translates to:
  /// **'Ocean View'**
  String get onboardPrefAmenityOceanView;

  /// No description provided for @onboardPrefAmenityBalcony.
  ///
  /// In en, this message translates to:
  /// **'Balcony'**
  String get onboardPrefAmenityBalcony;

  /// No description provided for @onboardPrefAmenityKitchen.
  ///
  /// In en, this message translates to:
  /// **'Kitchen'**
  String get onboardPrefAmenityKitchen;

  /// No description provided for @onboardPrefAmenityShuttle.
  ///
  /// In en, this message translates to:
  /// **'Shuttle Service'**
  String get onboardPrefAmenityShuttle;

  /// No description provided for @onboardPrefAmenityPetFriendly.
  ///
  /// In en, this message translates to:
  /// **'Pet Friendly'**
  String get onboardPrefAmenityPetFriendly;

  /// No description provided for @onboardPrefCuisineAmerican.
  ///
  /// In en, this message translates to:
  /// **'American'**
  String get onboardPrefCuisineAmerican;

  /// No description provided for @onboardPrefCuisineItalian.
  ///
  /// In en, this message translates to:
  /// **'Italian'**
  String get onboardPrefCuisineItalian;

  /// No description provided for @onboardPrefCuisineMexican.
  ///
  /// In en, this message translates to:
  /// **'Mexican'**
  String get onboardPrefCuisineMexican;

  /// No description provided for @onboardPrefCuisineSeafood.
  ///
  /// In en, this message translates to:
  /// **'Seafood'**
  String get onboardPrefCuisineSeafood;

  /// No description provided for @onboardPrefCuisineSteakhouse.
  ///
  /// In en, this message translates to:
  /// **'Steakhouse'**
  String get onboardPrefCuisineSteakhouse;

  /// No description provided for @onboardPrefCuisineSushi.
  ///
  /// In en, this message translates to:
  /// **'Sushi'**
  String get onboardPrefCuisineSushi;

  /// No description provided for @onboardPrefCuisineCuban.
  ///
  /// In en, this message translates to:
  /// **'Cuban'**
  String get onboardPrefCuisineCuban;

  /// No description provided for @onboardPrefCuisineMediterranean.
  ///
  /// In en, this message translates to:
  /// **'Mediterranean'**
  String get onboardPrefCuisineMediterranean;

  /// No description provided for @onboardPrefCuisineAsian.
  ///
  /// In en, this message translates to:
  /// **'Asian'**
  String get onboardPrefCuisineAsian;

  /// No description provided for @onboardPrefCuisineBbq.
  ///
  /// In en, this message translates to:
  /// **'BBQ'**
  String get onboardPrefCuisineBbq;

  /// No description provided for @onboardPrefCuisineFineDining.
  ///
  /// In en, this message translates to:
  /// **'Fine Dining'**
  String get onboardPrefCuisineFineDining;

  /// No description provided for @onboardPrefCuisineLocalFavorites.
  ///
  /// In en, this message translates to:
  /// **'Local Favorites'**
  String get onboardPrefCuisineLocalFavorites;

  /// No description provided for @onboardPrefCuisineFoodTrucks.
  ///
  /// In en, this message translates to:
  /// **'Food Trucks'**
  String get onboardPrefCuisineFoodTrucks;

  /// No description provided for @onboardPrefCuisineRooftop.
  ///
  /// In en, this message translates to:
  /// **'Rooftop Dining'**
  String get onboardPrefCuisineRooftop;

  /// No description provided for @onboardPrefCuisineBrunch.
  ///
  /// In en, this message translates to:
  /// **'Brunch'**
  String get onboardPrefCuisineBrunch;

  /// No description provided for @onboardPrefCuisineDessert.
  ///
  /// In en, this message translates to:
  /// **'Dessert'**
  String get onboardPrefCuisineDessert;

  /// No description provided for @onboardPrefDiningQuick.
  ///
  /// In en, this message translates to:
  /// **'Quick Service'**
  String get onboardPrefDiningQuick;

  /// No description provided for @onboardPrefDiningCasual.
  ///
  /// In en, this message translates to:
  /// **'Casual Dining'**
  String get onboardPrefDiningCasual;

  /// No description provided for @onboardPrefDiningFamily.
  ///
  /// In en, this message translates to:
  /// **'Family Friendly'**
  String get onboardPrefDiningFamily;

  /// No description provided for @onboardPrefDiningDateNight.
  ///
  /// In en, this message translates to:
  /// **'Date Night'**
  String get onboardPrefDiningDateNight;

  /// No description provided for @onboardPrefDiningFine.
  ///
  /// In en, this message translates to:
  /// **'Fine Dining'**
  String get onboardPrefDiningFine;

  /// No description provided for @onboardPrefDiningWaterfront.
  ///
  /// In en, this message translates to:
  /// **'Waterfront'**
  String get onboardPrefDiningWaterfront;

  /// No description provided for @onboardPrefDiningHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden Gems'**
  String get onboardPrefDiningHiddenGems;

  /// No description provided for @onboardPrefDiningLocal.
  ///
  /// In en, this message translates to:
  /// **'Local Favorites'**
  String get onboardPrefDiningLocal;

  /// No description provided for @onboardPrefGoalMakeMemories.
  ///
  /// In en, this message translates to:
  /// **'Make Memories'**
  String get onboardPrefGoalMakeMemories;

  /// No description provided for @onboardPrefGoalSaveMoney.
  ///
  /// In en, this message translates to:
  /// **'Save Money'**
  String get onboardPrefGoalSaveMoney;

  /// No description provided for @onboardPrefGoalAvoidCrowds.
  ///
  /// In en, this message translates to:
  /// **'Avoid Crowds'**
  String get onboardPrefGoalAvoidCrowds;

  /// No description provided for @onboardPrefGoalLuxury.
  ///
  /// In en, this message translates to:
  /// **'Luxury Experiences'**
  String get onboardPrefGoalLuxury;

  /// No description provided for @onboardPrefGoalBestFood.
  ///
  /// In en, this message translates to:
  /// **'Best Food'**
  String get onboardPrefGoalBestFood;

  /// No description provided for @onboardPrefGoalHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden Gems'**
  String get onboardPrefGoalHiddenGems;

  /// No description provided for @onboardPrefGoalRelaxation.
  ///
  /// In en, this message translates to:
  /// **'Relaxation'**
  String get onboardPrefGoalRelaxation;

  /// No description provided for @onboardPrefGoalAdventure.
  ///
  /// In en, this message translates to:
  /// **'Adventure'**
  String get onboardPrefGoalAdventure;

  /// No description provided for @onboardPrefGoalBestPhotos.
  ///
  /// In en, this message translates to:
  /// **'Best Photos'**
  String get onboardPrefGoalBestPhotos;

  /// No description provided for @onboardPrefGoalFamilyTime.
  ///
  /// In en, this message translates to:
  /// **'Family Time'**
  String get onboardPrefGoalFamilyTime;

  /// No description provided for @onboardPrefGoalRomance.
  ///
  /// In en, this message translates to:
  /// **'Romance'**
  String get onboardPrefGoalRomance;

  /// No description provided for @onboardPrefGoalNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife'**
  String get onboardPrefGoalNightlife;

  /// No description provided for @onboardPrefGoalLocal.
  ///
  /// In en, this message translates to:
  /// **'Local Experiences'**
  String get onboardPrefGoalLocal;

  /// No description provided for @onboardPrefGoalStressFree.
  ///
  /// In en, this message translates to:
  /// **'Stress-Free Planning'**
  String get onboardPrefGoalStressFree;

  /// No description provided for @onboardPrefExpBoatTours.
  ///
  /// In en, this message translates to:
  /// **'Boat Tours'**
  String get onboardPrefExpBoatTours;

  /// No description provided for @onboardPrefExpSunsetCruises.
  ///
  /// In en, this message translates to:
  /// **'Sunset Cruises'**
  String get onboardPrefExpSunsetCruises;

  /// No description provided for @onboardPrefExpAirboat.
  ///
  /// In en, this message translates to:
  /// **'Airboat Tours'**
  String get onboardPrefExpAirboat;

  /// No description provided for @onboardPrefExpThemeParks.
  ///
  /// In en, this message translates to:
  /// **'Theme Parks'**
  String get onboardPrefExpThemeParks;

  /// No description provided for @onboardPrefExpMuseums.
  ///
  /// In en, this message translates to:
  /// **'Museums'**
  String get onboardPrefExpMuseums;

  /// No description provided for @onboardPrefExpLiveShows.
  ///
  /// In en, this message translates to:
  /// **'Live Shows'**
  String get onboardPrefExpLiveShows;

  /// No description provided for @onboardPrefExpSpas.
  ///
  /// In en, this message translates to:
  /// **'Spas'**
  String get onboardPrefExpSpas;

  /// No description provided for @onboardPrefExpShopping.
  ///
  /// In en, this message translates to:
  /// **'Shopping'**
  String get onboardPrefExpShopping;

  /// No description provided for @onboardPrefExpWaterParks.
  ///
  /// In en, this message translates to:
  /// **'Water Parks'**
  String get onboardPrefExpWaterParks;

  /// No description provided for @onboardPrefExpGolf.
  ///
  /// In en, this message translates to:
  /// **'Golf'**
  String get onboardPrefExpGolf;

  /// No description provided for @onboardPrefExpFishing.
  ///
  /// In en, this message translates to:
  /// **'Fishing'**
  String get onboardPrefExpFishing;

  /// No description provided for @onboardPrefExpKayaking.
  ///
  /// In en, this message translates to:
  /// **'Kayaking'**
  String get onboardPrefExpKayaking;

  /// No description provided for @onboardPrefExpSnorkeling.
  ///
  /// In en, this message translates to:
  /// **'Snorkeling'**
  String get onboardPrefExpSnorkeling;

  /// No description provided for @onboardPrefExpRooftopBars.
  ///
  /// In en, this message translates to:
  /// **'Rooftop Bars'**
  String get onboardPrefExpRooftopBars;

  /// No description provided for @onboardPrefExpNightclubs.
  ///
  /// In en, this message translates to:
  /// **'Nightclubs'**
  String get onboardPrefExpNightclubs;

  /// No description provided for @onboardPrefExpWildlife.
  ///
  /// In en, this message translates to:
  /// **'Wildlife Experiences'**
  String get onboardPrefExpWildlife;

  /// No description provided for @onboardPrefExpFoodTours.
  ///
  /// In en, this message translates to:
  /// **'Food Tours'**
  String get onboardPrefExpFoodTours;

  /// No description provided for @onboardPrefExpScenicDrives.
  ///
  /// In en, this message translates to:
  /// **'Scenic Drives'**
  String get onboardPrefExpScenicDrives;

  /// No description provided for @onboardPrefAvoidCrowds.
  ///
  /// In en, this message translates to:
  /// **'Crowds'**
  String get onboardPrefAvoidCrowds;

  /// No description provided for @onboardPrefAvoidLongLines.
  ///
  /// In en, this message translates to:
  /// **'Long Lines'**
  String get onboardPrefAvoidLongLines;

  /// No description provided for @onboardPrefAvoidExpensiveRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Expensive Restaurants'**
  String get onboardPrefAvoidExpensiveRestaurants;

  /// No description provided for @onboardPrefAvoidWalking.
  ///
  /// In en, this message translates to:
  /// **'Walking Long Distances'**
  String get onboardPrefAvoidWalking;

  /// No description provided for @onboardPrefAvoidNightlife.
  ///
  /// In en, this message translates to:
  /// **'Nightlife'**
  String get onboardPrefAvoidNightlife;

  /// No description provided for @onboardPrefAvoidDriving.
  ///
  /// In en, this message translates to:
  /// **'Driving'**
  String get onboardPrefAvoidDriving;

  /// No description provided for @onboardPrefAvoidTouristTraps.
  ///
  /// In en, this message translates to:
  /// **'Tourist Traps'**
  String get onboardPrefAvoidTouristTraps;

  /// No description provided for @onboardPrefAvoidEarlyMornings.
  ///
  /// In en, this message translates to:
  /// **'Early Mornings'**
  String get onboardPrefAvoidEarlyMornings;

  /// No description provided for @onboardPrefAvoidLateNights.
  ///
  /// In en, this message translates to:
  /// **'Late Nights'**
  String get onboardPrefAvoidLateNights;

  /// No description provided for @onboardPrefAvoidFamilyAttractions.
  ///
  /// In en, this message translates to:
  /// **'Family Attractions'**
  String get onboardPrefAvoidFamilyAttractions;

  /// No description provided for @onboardPrefAvoidThemeParks.
  ///
  /// In en, this message translates to:
  /// **'Theme Parks'**
  String get onboardPrefAvoidThemeParks;

  /// No description provided for @onboardPrefEmotionRelaxed.
  ///
  /// In en, this message translates to:
  /// **'Relaxed'**
  String get onboardPrefEmotionRelaxed;

  /// No description provided for @onboardPrefEmotionExcited.
  ///
  /// In en, this message translates to:
  /// **'Excited'**
  String get onboardPrefEmotionExcited;

  /// No description provided for @onboardPrefEmotionAdventurous.
  ///
  /// In en, this message translates to:
  /// **'Adventurous'**
  String get onboardPrefEmotionAdventurous;

  /// No description provided for @onboardPrefEmotionRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic'**
  String get onboardPrefEmotionRomantic;

  /// No description provided for @onboardPrefEmotionLuxurious.
  ///
  /// In en, this message translates to:
  /// **'Luxurious'**
  String get onboardPrefEmotionLuxurious;

  /// No description provided for @onboardPrefEmotionFamilyFocused.
  ///
  /// In en, this message translates to:
  /// **'Family-Focused'**
  String get onboardPrefEmotionFamilyFocused;

  /// No description provided for @onboardPrefEmotionMemorable.
  ///
  /// In en, this message translates to:
  /// **'Memorable'**
  String get onboardPrefEmotionMemorable;

  /// No description provided for @onboardPrefEmotionStressFree.
  ///
  /// In en, this message translates to:
  /// **'Stress-Free'**
  String get onboardPrefEmotionStressFree;

  /// No description provided for @onboardPrefEmotionInspiring.
  ///
  /// In en, this message translates to:
  /// **'Inspiring'**
  String get onboardPrefEmotionInspiring;

  /// No description provided for @onboardPrefPaceSlow.
  ///
  /// In en, this message translates to:
  /// **'Relaxed'**
  String get onboardPrefPaceSlow;

  /// No description provided for @onboardPrefPaceBalanced.
  ///
  /// In en, this message translates to:
  /// **'Balanced'**
  String get onboardPrefPaceBalanced;

  /// No description provided for @onboardPrefPacePacked.
  ///
  /// In en, this message translates to:
  /// **'Packed'**
  String get onboardPrefPacePacked;

  /// No description provided for @onboardSummaryHiddenGemsInsight.
  ///
  /// In en, this message translates to:
  /// **'Hidden local restaurants & gems'**
  String get onboardSummaryHiddenGemsInsight;

  /// No description provided for @onboardBuildFailedHint.
  ///
  /// In en, this message translates to:
  /// **'We saved your preferences, but the itinerary needs another moment. Pull to refresh on Agenda or open Concierge.'**
  String get onboardBuildFailedHint;

  /// No description provided for @onboardV2ChildrenSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Select all age groups that apply.'**
  String get onboardV2ChildrenSubtitle;

  /// No description provided for @onboardTravelerNameEyebrow.
  ///
  /// In en, this message translates to:
  /// **'First things first'**
  String get onboardTravelerNameEyebrow;

  /// No description provided for @onboardTravelerNameTitle.
  ///
  /// In en, this message translates to:
  /// **'What should Luxora call you?'**
  String get onboardTravelerNameTitle;

  /// No description provided for @onboardTravelerNameSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your first name is enough — Luxora will use it when you chat.'**
  String get onboardTravelerNameSubtitle;

  /// No description provided for @onboardTravelerNameLabel.
  ///
  /// In en, this message translates to:
  /// **'Your first name'**
  String get onboardTravelerNameLabel;

  /// No description provided for @onboardTravelerNameHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. Maria'**
  String get onboardTravelerNameHint;

  /// No description provided for @conciergeWelcomeNamed.
  ///
  /// In en, this message translates to:
  /// **'Welcome, {name}.\n\nChoose a prompt, or describe the feeling you want this trip to create.'**
  String conciergeWelcomeNamed(String name);

  /// No description provided for @conciergeWelcomeWarmNamed.
  ///
  /// In en, this message translates to:
  /// **'{name}, tell me how you want this trip to feel. I will shape the day around that.'**
  String conciergeWelcomeWarmNamed(String name);

  /// No description provided for @onboardWelcomeEyebrow.
  ///
  /// In en, this message translates to:
  /// **'LUXORA'**
  String get onboardWelcomeEyebrow;

  /// No description provided for @onboardWelcomeTitle.
  ///
  /// In en, this message translates to:
  /// **'Hi, I\'m Luxora.'**
  String get onboardWelcomeTitle;

  /// No description provided for @onboardWelcomeTagline.
  ///
  /// In en, this message translates to:
  /// **'Your personal travel concierge.'**
  String get onboardWelcomeTagline;

  /// No description provided for @onboardWelcomeBody.
  ///
  /// In en, this message translates to:
  /// **'I\'m here to help you discover incredible places, avoid the tourist traps, and create a vacation you\'ll remember for years.\n\nLet\'s start planning something unforgettable.'**
  String get onboardWelcomeBody;

  /// No description provided for @onboardWelcomeCta.
  ///
  /// In en, this message translates to:
  /// **'Begin My Journey'**
  String get onboardWelcomeCta;

  /// No description provided for @onboardLuxoraGuideBody.
  ///
  /// In en, this message translates to:
  /// **'From this moment on, I\'ll help guide your trip every step of the way.\n\nWhether you\'re looking for hidden gems, incredible food, unforgettable experiences, or simply a stress-free vacation, I\'ve got you covered.'**
  String get onboardLuxoraGuideBody;

  /// No description provided for @onboardLuxoraReplyClosing.
  ///
  /// In en, this message translates to:
  /// **'Let\'s create your perfect adventure together.'**
  String get onboardLuxoraReplyClosing;

  /// No description provided for @onboardBuildingTitle.
  ///
  /// In en, this message translates to:
  /// **'Wonderful choice, {name}.'**
  String onboardBuildingTitle(String name);

  /// No description provided for @onboardBuildingBody.
  ///
  /// In en, this message translates to:
  /// **'I\'m building a personalized itinerary based on your travel style, interests, preferred pace, dining preferences, and vacation goals.\n\nThis may take a moment.'**
  String get onboardBuildingBody;

  /// No description provided for @onboardBuildingTagline.
  ///
  /// In en, this message translates to:
  /// **'Good vacations happen by chance.\n\nGreat vacations happen with a plan.'**
  String get onboardBuildingTagline;

  /// No description provided for @onboardItineraryReadyTitle.
  ///
  /// In en, this message translates to:
  /// **'Your adventure is ready.'**
  String get onboardItineraryReadyTitle;

  /// No description provided for @onboardItineraryReadyBody.
  ///
  /// In en, this message translates to:
  /// **'I\'ve carefully selected experiences, restaurants, attractions, and hidden gems that match the trip you described.\n\nOf course, we can adjust anything along the way.\n\nAfter all, the best vacations evolve as they unfold.'**
  String get onboardItineraryReadyBody;

  /// No description provided for @weatherRerouteLuxoraIntro.
  ///
  /// In en, this message translates to:
  /// **'{name}, it looks like weather conditions may impact part of today\'s plans.'**
  String weatherRerouteLuxoraIntro(String name);

  /// No description provided for @weatherRerouteLuxoraClosing.
  ///
  /// In en, this message translates to:
  /// **'Sometimes the unexpected creates the best memories.'**
  String get weatherRerouteLuxoraClosing;

  /// No description provided for @rightNowLuxoraIntro.
  ///
  /// In en, this message translates to:
  /// **'{name}, based on your location, the current weather, and your preferences, here\'s what I would do right now.'**
  String rightNowLuxoraIntro(String name);

  /// No description provided for @rightNowLuxoraClosing.
  ///
  /// In en, this message translates to:
  /// **'Trust me on this one.\n\nI think you\'re going to love it.'**
  String get rightNowLuxoraClosing;

  /// No description provided for @paywallPersonalPitch.
  ///
  /// In en, this message translates to:
  /// **'{name}, your personalized vacation plan is already taking shape.\n\nDay 1 is ready.\n\nThe rest of your journey is waiting.\n\nUnlock {cityName} Concierge to access your complete itinerary, hidden gems, local secrets, weather intelligence, and unlimited concierge guidance.\n\nLet\'s make this vacation unforgettable.'**
  String paywallPersonalPitch(String name, String cityName);

  /// No description provided for @onboardLuxoraReplyEyebrow.
  ///
  /// In en, this message translates to:
  /// **'LUXORA'**
  String get onboardLuxoraReplyEyebrow;

  /// No description provided for @onboardLuxoraReplyTitle.
  ///
  /// In en, this message translates to:
  /// **'Lovely to meet you, {name}.'**
  String onboardLuxoraReplyTitle(String name);

  /// No description provided for @onboardLuxoraGuideNamed.
  ///
  /// In en, this message translates to:
  /// **'From this moment on, I\'ll help guide your trip every step of the way.\n\nWhether you\'re looking for hidden gems, incredible food, unforgettable experiences, or simply a stress-free vacation, I\'ve got you covered.'**
  String onboardLuxoraGuideNamed(String name);

  /// No description provided for @onboardLuxoraItineraryPromise.
  ///
  /// In en, this message translates to:
  /// **'Let\'s create your perfect adventure together.'**
  String get onboardLuxoraItineraryPromise;

  /// No description provided for @onboardReturningEyebrow.
  ///
  /// In en, this message translates to:
  /// **'WELCOME BACK'**
  String get onboardReturningEyebrow;

  /// No description provided for @onboardReturningTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome back, {name}.'**
  String onboardReturningTitle(String name);

  /// No description provided for @onboardReturningTitleGeneric.
  ///
  /// In en, this message translates to:
  /// **'Welcome back.'**
  String get onboardReturningTitleGeneric;

  /// No description provided for @onboardReturningSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Ready to continue your adventure?\n\nI\'ve saved your preferences, favorite places, and trip plans so we can pick up right where we left off.\n\nLet\'s see what\'s waiting for you today.'**
  String get onboardReturningSubtitle;

  /// No description provided for @todayPlanSectionTitle.
  ///
  /// In en, this message translates to:
  /// **'Today\'s plan'**
  String get todayPlanSectionTitle;

  /// No description provided for @todayNextActivityLabel.
  ///
  /// In en, this message translates to:
  /// **'Up next'**
  String get todayNextActivityLabel;

  /// No description provided for @todayStaysDiningSection.
  ///
  /// In en, this message translates to:
  /// **'Stays & dining picks'**
  String get todayStaysDiningSection;

  /// No description provided for @todayStaysDiningCollapsedHint.
  ///
  /// In en, this message translates to:
  /// **'Hotel and restaurant ideas — tap to expand'**
  String get todayStaysDiningCollapsedHint;

  /// No description provided for @todayPlanDetailsTitle.
  ///
  /// In en, this message translates to:
  /// **'Full schedule'**
  String get todayPlanDetailsTitle;

  /// No description provided for @todayPlanStopCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 stop today} other{{count} stops today}}'**
  String todayPlanStopCount(int count);

  /// No description provided for @todayDayHeading.
  ///
  /// In en, this message translates to:
  /// **'Day {day}'**
  String todayDayHeading(int day);

  /// No description provided for @todayHappeningNowLabel.
  ///
  /// In en, this message translates to:
  /// **'Happening now'**
  String get todayHappeningNowLabel;

  /// No description provided for @todayPlanComplete.
  ///
  /// In en, this message translates to:
  /// **'Today\'s plan is complete'**
  String get todayPlanComplete;

  /// No description provided for @todayStartsIn.
  ///
  /// In en, this message translates to:
  /// **'Starts in {duration}'**
  String todayStartsIn(String duration);

  /// No description provided for @todayRainRerouteTitle.
  ///
  /// In en, this message translates to:
  /// **'Weather reroute'**
  String get todayRainRerouteTitle;

  /// No description provided for @todayExtrasSection.
  ///
  /// In en, this message translates to:
  /// **'Tickets & sharing'**
  String get todayExtrasSection;

  /// No description provided for @todayExtrasCollapsedHint.
  ///
  /// In en, this message translates to:
  /// **'Deals, share card, and more'**
  String get todayExtrasCollapsedHint;

  /// No description provided for @freemiumVacationTitle.
  ///
  /// In en, this message translates to:
  /// **'Your {cityName} vacation'**
  String freemiumVacationTitle(String cityName);

  /// No description provided for @freemiumDay1Ready.
  ///
  /// In en, this message translates to:
  /// **'✓ Day 1 ready'**
  String get freemiumDay1Ready;

  /// No description provided for @freemiumUnlockFullPlan.
  ///
  /// In en, this message translates to:
  /// **'Unlock your full vacation plan'**
  String get freemiumUnlockFullPlan;

  /// No description provided for @freemiumLockedDayConcierge.
  ///
  /// In en, this message translates to:
  /// **'Day {day} · Concierge optimized'**
  String freemiumLockedDayConcierge(int day);

  /// No description provided for @freemiumLockedDayGems.
  ///
  /// In en, this message translates to:
  /// **'Day 3 · Hidden gems route'**
  String get freemiumLockedDayGems;

  /// No description provided for @freemiumLockedDayWeather.
  ///
  /// In en, this message translates to:
  /// **'Day 4 · Weather-aware planning'**
  String get freemiumLockedDayWeather;

  /// No description provided for @freemiumLockedDayDeparture.
  ///
  /// In en, this message translates to:
  /// **'Day 5 · Departure strategy'**
  String get freemiumLockedDayDeparture;

  /// No description provided for @freemiumConciergeRemaining.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 free question remaining} other{{count} free questions remaining}}'**
  String freemiumConciergeRemaining(int count);

  /// No description provided for @freemiumConciergeLimitReached.
  ///
  /// In en, this message translates to:
  /// **'Free concierge limit reached — unlock for unlimited planning.'**
  String get freemiumConciergeLimitReached;

  /// No description provided for @freemiumLockedHotels.
  ///
  /// In en, this message translates to:
  /// **'🔒 {count}+ additional hotels available'**
  String freemiumLockedHotels(int count);

  /// No description provided for @freemiumLockedRestaurants.
  ///
  /// In en, this message translates to:
  /// **'🔒 {count}+ additional restaurants available'**
  String freemiumLockedRestaurants(int count);

  /// No description provided for @freemiumLockedGems.
  ///
  /// In en, this message translates to:
  /// **'🔒 {count}+ hidden gems available'**
  String freemiumLockedGems(int count);

  /// No description provided for @freemiumLockedSecrets.
  ///
  /// In en, this message translates to:
  /// **'🔒 {count}+ local secrets available'**
  String freemiumLockedSecrets(int count);

  /// No description provided for @freemiumLockedExperiences.
  ///
  /// In en, this message translates to:
  /// **'🔒 {count}+ experiences available'**
  String freemiumLockedExperiences(int count);

  /// No description provided for @freemiumLockedAttractions.
  ///
  /// In en, this message translates to:
  /// **'🔒 Additional attractions available'**
  String get freemiumLockedAttractions;

  /// No description provided for @freemiumUnlockExplore.
  ///
  /// In en, this message translates to:
  /// **'Unlock {cityName} Concierge to continue exploring.'**
  String freemiumUnlockExplore(String cityName);

  /// No description provided for @freemiumUnlockConcierge.
  ///
  /// In en, this message translates to:
  /// **'Unlock {cityName} Concierge'**
  String freemiumUnlockConcierge(String cityName);

  /// No description provided for @freemiumHeadlineDayTwoPlus.
  ///
  /// In en, this message translates to:
  /// **'Your next days are ready — unlock the full {cityName} plan.'**
  String freemiumHeadlineDayTwoPlus(String cityName);

  /// No description provided for @freemiumHeadlineConciergeLimit.
  ///
  /// In en, this message translates to:
  /// **'Continue planning with unlimited concierge access.'**
  String get freemiumHeadlineConciergeLimit;

  /// No description provided for @freemiumHeadlineHotels.
  ///
  /// In en, this message translates to:
  /// **'Unlock {cityName} Concierge for every stay recommendation.'**
  String freemiumHeadlineHotels(String cityName);

  /// No description provided for @freemiumHeadlineRestaurants.
  ///
  /// In en, this message translates to:
  /// **'Unlock the complete restaurant collection for {cityName}.'**
  String freemiumHeadlineRestaurants(String cityName);

  /// No description provided for @freemiumHeadlineGems.
  ///
  /// In en, this message translates to:
  /// **'Local favorites and insider gems are waiting.'**
  String get freemiumHeadlineGems;

  /// No description provided for @freemiumHeadlineSecrets.
  ///
  /// In en, this message translates to:
  /// **'Unlock resident-only timing and parking secrets.'**
  String get freemiumHeadlineSecrets;

  /// No description provided for @freemiumHeadlineExperiences.
  ///
  /// In en, this message translates to:
  /// **'Unlock curated experiences across {cityName}.'**
  String freemiumHeadlineExperiences(String cityName);

  /// No description provided for @freemiumHeadlineAttractions.
  ///
  /// In en, this message translates to:
  /// **'Unlock the complete attraction collection.'**
  String get freemiumHeadlineAttractions;

  /// No description provided for @freemiumHeadlineHotelMatchmaker.
  ///
  /// In en, this message translates to:
  /// **'Unlock Hotel Intelligence to compare every stay.'**
  String get freemiumHeadlineHotelMatchmaker;

  /// No description provided for @freemiumHeadlineFullItinerary.
  ///
  /// In en, this message translates to:
  /// **'Unlock your full vacation plan.'**
  String get freemiumHeadlineFullItinerary;

  /// No description provided for @freemiumLocalSecretsTitle.
  ///
  /// In en, this message translates to:
  /// **'Local secrets'**
  String get freemiumLocalSecretsTitle;

  /// No description provided for @freemiumLocalSecretsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Insider timing, parking, and viewing spots locals guard.'**
  String get freemiumLocalSecretsSubtitle;

  /// No description provided for @onboardNeedChoiceHint.
  ///
  /// In en, this message translates to:
  /// **'You need to make at least one choice to move forward.'**
  String get onboardNeedChoiceHint;

  /// No description provided for @navHome.
  ///
  /// In en, this message translates to:
  /// **'Home'**
  String get navHome;

  /// No description provided for @navExplore.
  ///
  /// In en, this message translates to:
  /// **'Explore'**
  String get navExplore;

  /// No description provided for @homeEyebrow.
  ///
  /// In en, this message translates to:
  /// **'YOUR NEXT EXPERIENCE AWAITS'**
  String get homeEyebrow;

  /// No description provided for @homeHeadline.
  ///
  /// In en, this message translates to:
  /// **'Discover extraordinary.'**
  String get homeHeadline;

  /// No description provided for @homeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Experience {cityName}, your way.'**
  String homeSubtitle(String cityName);

  /// No description provided for @homeAskLuxora.
  ///
  /// In en, this message translates to:
  /// **'Ask Luxora'**
  String get homeAskLuxora;

  /// No description provided for @homeAskHint.
  ///
  /// In en, this message translates to:
  /// **'Where would you like to go?'**
  String get homeAskHint;

  /// No description provided for @homeDining.
  ///
  /// In en, this message translates to:
  /// **'Dining'**
  String get homeDining;

  /// No description provided for @homeStays.
  ///
  /// In en, this message translates to:
  /// **'Stays'**
  String get homeStays;

  /// No description provided for @homeNearby.
  ///
  /// In en, this message translates to:
  /// **'Nearby'**
  String get homeNearby;

  /// No description provided for @homeToday.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get homeToday;

  /// No description provided for @homeHandpicked.
  ///
  /// In en, this message translates to:
  /// **'Handpicked for you'**
  String get homeHandpicked;

  /// No description provided for @homeExceptionalDining.
  ///
  /// In en, this message translates to:
  /// **'Exceptional dining'**
  String get homeExceptionalDining;

  /// No description provided for @homeHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'Hidden gems'**
  String get homeHiddenGems;

  /// No description provided for @homeUpNext.
  ///
  /// In en, this message translates to:
  /// **'Up next'**
  String get homeUpNext;

  /// No description provided for @homeOpenToday.
  ///
  /// In en, this message translates to:
  /// **'Open Today'**
  String get homeOpenToday;

  /// No description provided for @exploreKicker.
  ///
  /// In en, this message translates to:
  /// **'EXPLORE · {cityName}'**
  String exploreKicker(String cityName);

  /// No description provided for @exploreHeadline.
  ///
  /// In en, this message translates to:
  /// **'Find the feeling, then the place.'**
  String get exploreHeadline;

  /// No description provided for @exploreOpenMap.
  ///
  /// In en, this message translates to:
  /// **'Open map'**
  String get exploreOpenMap;

  /// No description provided for @exploreOpenMapCity.
  ///
  /// In en, this message translates to:
  /// **'Open {cityName} map'**
  String exploreOpenMapCity(String cityName);

  /// No description provided for @exploreShowLiveDiscovery.
  ///
  /// In en, this message translates to:
  /// **'Show live discovery'**
  String get exploreShowLiveDiscovery;

  /// No description provided for @exploreHideLiveDiscovery.
  ///
  /// In en, this message translates to:
  /// **'Back to handpicked places'**
  String get exploreHideLiveDiscovery;

  /// No description provided for @homeMorningEyebrow.
  ///
  /// In en, this message translates to:
  /// **'THIS MORNING'**
  String get homeMorningEyebrow;

  /// No description provided for @homeAfternoonEyebrow.
  ///
  /// In en, this message translates to:
  /// **'THIS AFTERNOON'**
  String get homeAfternoonEyebrow;

  /// No description provided for @homeEveningEyebrow.
  ///
  /// In en, this message translates to:
  /// **'TONIGHT'**
  String get homeEveningEyebrow;

  /// No description provided for @homeDaypartMorning.
  ///
  /// In en, this message translates to:
  /// **'morning'**
  String get homeDaypartMorning;

  /// No description provided for @homeDaypartAfternoon.
  ///
  /// In en, this message translates to:
  /// **'afternoon'**
  String get homeDaypartAfternoon;

  /// No description provided for @homeDaypartEvening.
  ///
  /// In en, this message translates to:
  /// **'evening'**
  String get homeDaypartEvening;

  /// No description provided for @homeRightNow.
  ///
  /// In en, this message translates to:
  /// **'RIGHT NOW'**
  String get homeRightNow;

  /// No description provided for @homeDaypartTitle.
  ///
  /// In en, this message translates to:
  /// **'Your {cityName} {daypart}'**
  String homeDaypartTitle(String cityName, String daypart);

  /// No description provided for @homeRightNowFallback.
  ///
  /// In en, this message translates to:
  /// **'Live weather and verified destination intelligence appear here.'**
  String get homeRightNowFallback;

  /// No description provided for @homeRightNowWeather.
  ///
  /// In en, this message translates to:
  /// **'{weatherLine} · verified content only'**
  String homeRightNowWeather(String weatherLine);

  /// No description provided for @homeStayIntel.
  ///
  /// In en, this message translates to:
  /// **'Stay · hotel intelligence'**
  String get homeStayIntel;

  /// No description provided for @homeNearbyIntel.
  ///
  /// In en, this message translates to:
  /// **'Nearby · map and directions'**
  String get homeNearbyIntel;

  /// No description provided for @homeOpenMap.
  ///
  /// In en, this message translates to:
  /// **'Open map'**
  String get homeOpenMap;

  /// No description provided for @homeResumeTrip.
  ///
  /// In en, this message translates to:
  /// **'Resume {tripTitle}'**
  String homeResumeTrip(String tripTitle);

  /// No description provided for @homeVerifiedSavings.
  ///
  /// In en, this message translates to:
  /// **'Verified savings'**
  String get homeVerifiedSavings;

  /// No description provided for @homeSavingsCount.
  ///
  /// In en, this message translates to:
  /// **'{count} verified offers for this destination'**
  String homeSavingsCount(int count);

  /// No description provided for @restaurantCollectionsTitle.
  ///
  /// In en, this message translates to:
  /// **'COLLECTIONS'**
  String get restaurantCollectionsTitle;

  /// No description provided for @restaurantCollectionRomantic.
  ///
  /// In en, this message translates to:
  /// **'Romantic dining'**
  String get restaurantCollectionRomantic;

  /// No description provided for @restaurantCollectionLocalFavorites.
  ///
  /// In en, this message translates to:
  /// **'Local favorites'**
  String get restaurantCollectionLocalFavorites;

  /// No description provided for @restaurantCollectionFamily.
  ///
  /// In en, this message translates to:
  /// **'Family dining'**
  String get restaurantCollectionFamily;

  /// No description provided for @restaurantCollectionFineDining.
  ///
  /// In en, this message translates to:
  /// **'Fine dining'**
  String get restaurantCollectionFineDining;

  /// No description provided for @restaurantCollectionBudget.
  ///
  /// In en, this message translates to:
  /// **'Budget dining'**
  String get restaurantCollectionBudget;

  /// No description provided for @restaurantCollectionDaypart.
  ///
  /// In en, this message translates to:
  /// **'For this time of day'**
  String get restaurantCollectionDaypart;

  /// No description provided for @restaurantVerifiedClosed.
  ///
  /// In en, this message translates to:
  /// **'Verified closed — not recommended'**
  String get restaurantVerifiedClosed;

  /// No description provided for @restaurantHoursUnverified.
  ///
  /// In en, this message translates to:
  /// **'Hours not independently verified'**
  String get restaurantHoursUnverified;

  /// No description provided for @exploreSectionAttractions.
  ///
  /// In en, this message translates to:
  /// **'ATTRACTIONS'**
  String get exploreSectionAttractions;

  /// No description provided for @exploreSectionHiddenGems.
  ///
  /// In en, this message translates to:
  /// **'HIDDEN GEMS'**
  String get exploreSectionHiddenGems;

  /// No description provided for @exploreSectionEntertainment.
  ///
  /// In en, this message translates to:
  /// **'ENTERTAINMENT'**
  String get exploreSectionEntertainment;

  /// No description provided for @exploreSectionOutdoor.
  ///
  /// In en, this message translates to:
  /// **'OUTDOOR'**
  String get exploreSectionOutdoor;

  /// No description provided for @exploreSectionNightlife.
  ///
  /// In en, this message translates to:
  /// **'NIGHTLIFE'**
  String get exploreSectionNightlife;

  /// No description provided for @exploreSectionDining.
  ///
  /// In en, this message translates to:
  /// **'DINING'**
  String get exploreSectionDining;

  /// No description provided for @exploreSectionDestination.
  ///
  /// In en, this message translates to:
  /// **'{cityName} DISCOVERIES'**
  String exploreSectionDestination(String cityName);

  /// No description provided for @exploreSectionLiveIntel.
  ///
  /// In en, this message translates to:
  /// **'LIVE DISCOVERY'**
  String get exploreSectionLiveIntel;

  /// No description provided for @savingsCenterExploreCta.
  ///
  /// In en, this message translates to:
  /// **'Explore this destination'**
  String get savingsCenterExploreCta;

  /// No description provided for @mapToolsTitle.
  ///
  /// In en, this message translates to:
  /// **'Map tools'**
  String get mapToolsTitle;

  /// No description provided for @mapIntelTitle.
  ///
  /// In en, this message translates to:
  /// **'Weather, layers, and day intel'**
  String get mapIntelTitle;

  /// No description provided for @tripClosedVenueFlag.
  ///
  /// In en, this message translates to:
  /// **'This saved stop is permanently closed.'**
  String get tripClosedVenueFlag;

  /// No description provided for @tripClosedVenueUnchanged.
  ///
  /// In en, this message translates to:
  /// **'Your plan was not changed. Review a verified alternative if you want to replace it.'**
  String get tripClosedVenueUnchanged;

  /// No description provided for @tripClosedVenueAlternative.
  ///
  /// In en, this message translates to:
  /// **'View alternative: {name}'**
  String tripClosedVenueAlternative(String name);

  /// No description provided for @weatherForecastHorizonNote.
  ///
  /// In en, this message translates to:
  /// **'Reliable forecast covers today and tomorrow only.'**
  String get weatherForecastHorizonNote;

  /// No description provided for @conciergeTripTools.
  ///
  /// In en, this message translates to:
  /// **'Trip tools'**
  String get conciergeTripTools;

  /// No description provided for @conciergeNewConversation.
  ///
  /// In en, this message translates to:
  /// **'New Conversation'**
  String get conciergeNewConversation;

  /// No description provided for @conciergeConversationHistory.
  ///
  /// In en, this message translates to:
  /// **'Conversation History'**
  String get conciergeConversationHistory;

  /// No description provided for @conciergeClearConversation.
  ///
  /// In en, this message translates to:
  /// **'Clear conversation'**
  String get conciergeClearConversation;

  /// No description provided for @conciergeClearConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Clear this conversation?'**
  String get conciergeClearConfirmTitle;

  /// No description provided for @conciergeClearConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'This starts a fresh Concierge chat. Saved trips, preferences, favorites, and remaining free questions stay as they are.'**
  String get conciergeClearConfirmBody;

  /// No description provided for @conciergeClearConfirmAction.
  ///
  /// In en, this message translates to:
  /// **'Clear'**
  String get conciergeClearConfirmAction;

  /// No description provided for @conciergeDeleteConversation.
  ///
  /// In en, this message translates to:
  /// **'Delete conversation'**
  String get conciergeDeleteConversation;

  /// No description provided for @conciergeStopSpeaking.
  ///
  /// In en, this message translates to:
  /// **'Stop speaking'**
  String get conciergeStopSpeaking;

  /// No description provided for @conciergeMutePlayback.
  ///
  /// In en, this message translates to:
  /// **'Mute playback'**
  String get conciergeMutePlayback;

  /// No description provided for @conciergeUnmutePlayback.
  ///
  /// In en, this message translates to:
  /// **'Unmute playback'**
  String get conciergeUnmutePlayback;

  /// No description provided for @conciergeReplayResponse.
  ///
  /// In en, this message translates to:
  /// **'Replay response'**
  String get conciergeReplayResponse;

  /// No description provided for @conciergeHistoryEmpty.
  ///
  /// In en, this message translates to:
  /// **'No saved conversations yet.'**
  String get conciergeHistoryEmpty;

  /// No description provided for @conciergeLandingMorning.
  ///
  /// In en, this message translates to:
  /// **'Good morning in {destination}.'**
  String conciergeLandingMorning(String destination);

  /// No description provided for @conciergeLandingAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Good afternoon in {destination}.'**
  String conciergeLandingAfternoon(String destination);

  /// No description provided for @conciergeLandingEvening.
  ///
  /// In en, this message translates to:
  /// **'Good evening in {destination}.'**
  String conciergeLandingEvening(String destination);

  /// No description provided for @conciergeLandingNamed.
  ///
  /// In en, this message translates to:
  /// **'{name}, {greeting}'**
  String conciergeLandingNamed(String name, String greeting);

  /// No description provided for @conciergeScreenTitle.
  ///
  /// In en, this message translates to:
  /// **'Your Concierge'**
  String get conciergeScreenTitle;

  /// No description provided for @conciergeAskDestination.
  ///
  /// In en, this message translates to:
  /// **'What would make your time in {destination} extraordinary?'**
  String conciergeAskDestination(String destination);

  /// No description provided for @conciergeTapToSpeak.
  ///
  /// In en, this message translates to:
  /// **'Tap to speak · I\'m here for you'**
  String get conciergeTapToSpeak;

  /// No description provided for @conciergeInspirationEyebrow.
  ///
  /// In en, this message translates to:
  /// **'A LITTLE INSPIRATION'**
  String get conciergeInspirationEyebrow;

  /// No description provided for @conciergeInspirationDinner.
  ///
  /// In en, this message translates to:
  /// **'Find somewhere wonderful for dinner'**
  String get conciergeInspirationDinner;

  /// No description provided for @conciergeInspirationRomantic.
  ///
  /// In en, this message translates to:
  /// **'Plan a romantic evening'**
  String get conciergeInspirationRomantic;

  /// No description provided for @conciergeInspirationUnexpected.
  ///
  /// In en, this message translates to:
  /// **'Discover something unexpected'**
  String get conciergeInspirationUnexpected;

  /// No description provided for @conciergeTripToolsPreferences.
  ///
  /// In en, this message translates to:
  /// **'Trip tools & preferences'**
  String get conciergeTripToolsPreferences;

  /// No description provided for @conciergeAskAnything.
  ///
  /// In en, this message translates to:
  /// **'Ask me anything…'**
  String get conciergeAskAnything;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) => <String>[
    'de',
    'en',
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
  ].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when language+script codes are specified.
  switch (locale.languageCode) {
    case 'zh':
      {
        switch (locale.scriptCode) {
          case 'Hant':
            return AppLocalizationsZhHant();
        }
        break;
      }
  }

  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'de':
      return AppLocalizationsDe();
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
    case 'fr':
      return AppLocalizationsFr();
    case 'hi':
      return AppLocalizationsHi();
    case 'it':
      return AppLocalizationsIt();
    case 'ja':
      return AppLocalizationsJa();
    case 'ko':
      return AppLocalizationsKo();
    case 'pt':
      return AppLocalizationsPt();
    case 'ru':
      return AppLocalizationsRu();
    case 'tr':
      return AppLocalizationsTr();
    case 'zh':
      return AppLocalizationsZh();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
