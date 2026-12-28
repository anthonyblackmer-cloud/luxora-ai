// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Japanese (`ja`).
class AppLocalizationsJa extends AppLocalizations {
  AppLocalizationsJa([String locale = 'ja']) : super(locale);

  @override
  String get appTitle => 'Luxora AI';

  @override
  String get settings => '設定';

  @override
  String get appearance => '外観';

  @override
  String get settingsThemeIntro => 'シネマティックなダークかリゾートのライト — 旅のムードを選びます。';

  @override
  String get settingsThemeLabel => 'テーマ';

  @override
  String get themeGoldenEmber => 'Golden Ember';

  @override
  String get themeGoldenEmberMood => '温かみのある超ラグジュアリー';

  @override
  String get themeMidnightAmethyst => 'Midnight Amethyst';

  @override
  String get themeMidnightAmethystMood => '神秘的でエクスクルーシブ';

  @override
  String get themeEmeraldHaven => 'Emerald Haven';

  @override
  String get themeEmeraldHavenMood => '穏やかなトロピカルラグジュアリー';

  @override
  String get themeRivieraWhite => 'Riviera White';

  @override
  String get themeRivieraWhiteMood => 'エレガントなラグジュアリー旅行誌';

  @override
  String get themeCoastalGlass => 'Coastal Glass';

  @override
  String get themeCoastalGlassMood => 'クリーンでプレミアムなバケーション感';

  @override
  String get themeChampagneLuxe => 'Champagne Luxe';

  @override
  String get themeChampagneLuxeMood => 'プライベートコンシェルジュの優雅さ';

  @override
  String get themeBlackCard => 'Black Card';

  @override
  String get themeBlackCardMood => 'プライベート航空の威信';

  @override
  String get settingsThemeSectionLuxury => '贅沢な映画のような';

  @override
  String get settingsThemeSectionReadable => 'クリーンで読みやすい';

  @override
  String get settingsMapSkinSection => '地図ベース';

  @override
  String get settingsMapSkinIntro => 'マップタブの地図タイルの見た目を選びます。';

  @override
  String get mapSkinVoyager => 'Voyager';

  @override
  String get mapSkinVoyagerMood => 'やわらかな色 — 公園、水、道路';

  @override
  String get mapSkinOsm => 'OpenStreetMap';

  @override
  String get mapSkinOsmMood => 'クラシック、自然な色調';

  @override
  String get mapSkinCartoLight => 'Carto Light';

  @override
  String get mapSkinCartoLightMood => 'ミニマルで明るい';

  @override
  String get mapSkinCartoDark => 'Carto Dark';

  @override
  String get mapSkinCartoDarkMood => '夜向けベースマップ';

  @override
  String get mapSkinMapboxStreets => 'Mapbox Streets';

  @override
  String get mapSkinMapboxStreetsMood => '詳細で旅行アプリ風';

  @override
  String get mapSkinMapboxOutdoors => 'Mapbox Outdoors';

  @override
  String get mapSkinMapboxOutdoorsMood => '緑と地形を強調';

  @override
  String get dark_mode => 'ダークモード';

  @override
  String get light_mode => 'ライトモード';

  @override
  String get language => '言語';

  @override
  String get settings_language_picker_note => '変更はすぐに適用されます。';

  @override
  String get settings_regions_coming_title => '国と都市';

  @override
  String get settings_regions_coming_subtitle => 'ホームハブパックとシティパックは近日発売予定です。';

  @override
  String get commonSoon => 'すぐ';

  @override
  String get commonContinue => '続く';

  @override
  String get commonNew => '新しい';

  @override
  String get commonRoadmap => 'ロードマップ';

  @override
  String get commonLive => 'ライブ';

  @override
  String get commonClose => '近い';

  @override
  String get commonCancel => 'キャンセル';

  @override
  String get commonDelete => '消去';

  @override
  String get settingsStartOverSubtitle => '新たな旅を一から始める';

  @override
  String get navConcierge => 'コンシェルジュ';

  @override
  String get navAgenda => '今日';

  @override
  String get navDiscover => '発見する';

  @override
  String get navMap => '地図';

  @override
  String get navTrips => '旅行';

  @override
  String get navMore => 'もっと';

  @override
  String get navRestaurants => 'レストラン';

  @override
  String get navTimeline => 'タイムライン';

  @override
  String get agendaTabItinerary => '日数';

  @override
  String get agendaTabRestaurants => 'レストラン';

  @override
  String get restaurantsPageTitle => 'レストラン';

  @override
  String get restaurantsPageSubtitle =>
      'Luxora が知っているレストランを閲覧する — お気に入りを保存するか、コンシェルジュに今夜の食事を選んでもらいましょう。';

  @override
  String get restaurantsConciergePick => '私のためにレストランを選んでください';

  @override
  String restaurantsConciergePickDone(String name) {
    return '$name を保存しました — コンシェルジュに旅行に追加するよう依頼してください。';
  }

  @override
  String restaurantsSavedCount(int count) {
    return '旅行のために $count 個保存しました';
  }

  @override
  String get restaurantsEmptyHint => '探索範囲内にレストランはありません。地図上の範囲を広げてください。';

  @override
  String get moreCardRestaurantsSub => 'レストランを閲覧し、コンシェルジュに選んでもらいましょう';

  @override
  String get agendaHotelSuggestionsTitle => 'どこに泊まるか';

  @override
  String agendaHotelSuggestionsSubtitle(int budget) {
    return 'AI があなたの ~$budget 米ドルの旅行予算に合わせて調整します。タップするとすべてのオプションが表示されます。';
  }

  @override
  String agendaHotelTopPick(String name) {
    return '最有力候補: $name';
  }

  @override
  String get agendaStayDropdownHint => 'ホテルを選択してください';

  @override
  String get agendaDiningDropdownHint => 'レストランを選択してください';

  @override
  String get agendaDaySelectLabel => 'どの日';

  @override
  String get agendaDayDiningTitle => '今夜どこで食べるか';

  @override
  String agendaDayDiningSubtitle(int budget, String tier) {
    return '今日のプランに基づいた ~$budget 米ドルの予算 ($tier の食事) の提案。';
  }

  @override
  String get agendaDiningNearStops => '今日の停留所付近';

  @override
  String get agendaDiningFitsBudget => '旅行の予算に合わせて';

  @override
  String get agendaDiningMatchesDay => '今日の雰囲気にマッチ';

  @override
  String get agendaDiningFoodiePick => 'グルメなお気に入り';

  @override
  String get browseCatRecommended => '推奨';

  @override
  String get browseCatDisneyHotels => 'ディズニーエリア';

  @override
  String get browseCatBudgetFriendly => '予算に優しい';

  @override
  String get browseCatUpscaleLuxury => '高級感と高級感';

  @override
  String get browseCatUniversalHotels => 'ユニバーサルエリア';

  @override
  String get browseCatThemeParkDining => 'テーマパークでの食事';

  @override
  String get browseCatUpscaleDining => '高級＆高級レストラン';

  @override
  String get browseSearchAllHotels => 'ホテルの完全なカタログを検索…';

  @override
  String get browseSearchAllRestaurants => 'レストランの完全なカタログを検索…';

  @override
  String get browseCategoryEmpty => 'このカテゴリに一致する半径はありません。検索するか、範囲を広げて検索してください。';

  @override
  String get browseFullCatalogHint =>
      'Luxora が知っているすべてのホテルとレストランの完全なカタログについては、上の検索を使用してください。';

  @override
  String get agendaPageSubtitle => '私は今何をしているのでしょうか？';

  @override
  String get navGems => '宝石';

  @override
  String get navFeed => '餌';

  @override
  String get navTicketSavings => 'お得';

  @override
  String get navStays => '宿泊';

  @override
  String get morePageTitle => 'もっと';

  @override
  String get morePageSubtitle => '旅行ツール、アカウント、設定 - 落ち着いてアクセスできるように厳選されています。';

  @override
  String get moreSectionTravelTools => 'トラベルツール';

  @override
  String get moreSectionAccount => 'アカウント';

  @override
  String get moreSectionApp => 'アプリ';

  @override
  String get moreCardHotelsSub => '気分に合わせてインテリジェントに滞在';

  @override
  String get moreCardGemsSub => '地元住民の警備員が内部関係者を発見';

  @override
  String get moreCardTicketsSub => '認定パートナーの節約額を比較する';

  @override
  String get moreCardWeatherSub => '予報を考慮した日のガイダンス';

  @override
  String get savingsCenterTitle => '節約センター';

  @override
  String get savingsCenterBrowse => 'ブラウズ';

  @override
  String get savingsCenterMySavings => '私の節約';

  @override
  String get savingsCenterEyebrow => '節約センター';

  @override
  String savingsCenterLiveUpdated(String when, String source) {
    return 'ライブオファー · 更新日 $when · $source';
  }

  @override
  String get savingsCenterPullToRefresh => 'プルしてライブ確認済みオファーを更新';

  @override
  String get savingsCenterRefreshIssue => '更新の問題 — 最後に確認されたオファーを表示中';

  @override
  String get savingsCenterEmptyFilter =>
      '保存した特典は「マイ節約」に残ります。実際の割引を確認している間に目的地を探索できます。';

  @override
  String get savingsCenterEmptyTitle => '確認済みの特典はまだありません';

  @override
  String get savingsCenterQuietEmptyBody =>
      'この目的地の確認済み特典はまだありません。保存した特典は「マイ節約」に残ります。';

  @override
  String get savingsCenterLimitedBody => '確認済みのお得情報がいくつかあります。該当なしのカテゴリは表示しません。';

  @override
  String get placeVerifiedOffersTitle => 'ここでの確認済みお得情報';

  @override
  String get placeVerifiedOfferLabel => '確認済みオファー';

  @override
  String get placeVerifiedOfferFreeLabel => '無料 / 特典';

  @override
  String get moreCardTicketsSubQuiet => '保存済み＆確認済みのお得情報';

  @override
  String get moreCardTicketsSubLimited => 'この目的地の確認済みお得情報（少数）';

  @override
  String savingsCenterPotentialConfirmed(int count, String amount) {
    return '潜在的な節約オファー: $count · 顧客確認済み: $amount (見積もりとは別)';
  }

  @override
  String get savingsCenterExpiringSoon => 'まもなく期限切れ';

  @override
  String get savingsCenterExpiresSoon => 'まもなく期限切れ';

  @override
  String get savingsCenterSavedForTrips => '旅行のために保存';

  @override
  String get savingsCenterSaveHint => 'ブラウズまたはコンシェルジュからオファーを保存して、ここに集めてください。';

  @override
  String get savingsCenterSummaryDownloaded => 'サマリーがダウンロードされました';

  @override
  String get savingsCenterCouponDownloaded => 'クーポンがダウンロードされました';

  @override
  String get savingsCenterRedeemed => '引き換え済み';

  @override
  String savingsCenterConfirmedUsd(String amount) {
    return '確認済み $amount';
  }

  @override
  String get savingsFilterAll => 'All';

  @override
  String get savingsFilterNearby => '近く';

  @override
  String get savingsFilterAccommodation => '宿泊 / B&B';

  @override
  String get savingsFilterDining => 'レストラン';

  @override
  String get savingsFilterAttractions => 'アトラクション';

  @override
  String get savingsFilterRecreation => 'ミニゴルフ / レクリエーション';

  @override
  String get savingsFilterEntertainment => 'エンターテインメント';

  @override
  String get savingsFilterTransport => '交通';

  @override
  String get savingsFilterShopping => 'ショッピング';

  @override
  String get savingsFilterFamily => '家族';

  @override
  String get savingsFilterFree => '無料';

  @override
  String get savingsFilterEligibility => '資格';

  @override
  String get savingsFilterNew => 'New';

  @override
  String get savingsFilterExpiring => '期限切れ';

  @override
  String get savingsOfferSave => 'オファーを保存';

  @override
  String get savingsOfferSaved => '保存されました';

  @override
  String get savingsOfferOpenBooking => '予約リンクを開く';

  @override
  String get savingsOfferDirections => '道順';

  @override
  String get savingsOfferAddItinerary => '旅程に追加';

  @override
  String get savingsOfferShare => '共有';

  @override
  String get savingsOfferDownloadCoupon => 'クーポンをダウンロード';

  @override
  String get savingsOfferDownloadSummary => 'サマリーをダウンロード';

  @override
  String get savingsOfferMarkRedeemed => '引き換え済みとしてマーク';

  @override
  String get savingsOfferLinkedItinerary => '旅程計画のためにリンクされたオファー';

  @override
  String get savingsOfferSummarySaved => '情報サマリーが保存されました（商業クーポンではありません）';

  @override
  String get savingsOfferCouponSaved => 'マーチャントクーポンがダウンロードされました';

  @override
  String get savingsOfferMarkedRedeemed => '使用済みとしてマークしました';

  @override
  String get savingsOfferConfirmSavingsTitle => '節約を確認する（オプション）';

  @override
  String get savingsOfferConfirmSavingsHint => '実際に節約したUSD';

  @override
  String get savingsOfferSkip => 'スキップ';

  @override
  String get savingsOfferSaveAction => '保存';

  @override
  String get savingsOfferPromoCopied => 'プロモコードがコピーされました';

  @override
  String get savingsOfferCopyCode => 'コードをコピー';

  @override
  String savingsOfferCodeLabel(String code) {
    return 'コード: $code';
  }

  @override
  String savingsOfferEligibilityConfirm(String detail) {
    return '適格性: $detail — 請求前に確認';
  }

  @override
  String savingsOfferEligibility(String detail) {
    return '適格性: $detail';
  }

  @override
  String savingsOfferBlackouts(String detail) {
    return 'ブラックアウト: $detail';
  }

  @override
  String savingsOfferExpires(String when) {
    return '$whenに期限切れ';
  }

  @override
  String savingsOfferVerified(String when) {
    return '$whenに確認済み';
  }

  @override
  String get savingsOfferMerchantConfirmed => 'マーチャント確認済み';

  @override
  String get savingsOfferPermanentAmenity => '恒久的なアメニティ（プロモーション割引ではありません）';

  @override
  String get savingsOfferMerchantCouponAvailable => 'マーチャント承認のクーポン資料が利用可能';

  @override
  String get savingsOfferInformationalSummary =>
      '情報提供のオファー概要が利用可能 — マーチャント発行のクーポンではありません';

  @override
  String get mapMyLocation => '私の位置';

  @override
  String get mapShowDestination => '目的地を表示';

  @override
  String get mapLocationServicesOff => '位置情報サービスがオフです。目的地マップは引き続き機能します。';

  @override
  String get mapLocationPermissionDenied => '位置情報の許可が拒否されました。目的地マップは引き続き機能します。';

  @override
  String get mapLocationUnavailable => '位置情報を取得できませんでした。目的地マップは引き続き機能します。';

  @override
  String get settingsDeleteAccountTitle => 'アカウントとローカルデータを削除';

  @override
  String get settingsDeleteAccountSubtitle =>
      'このデバイスから旅行、保存されたオファー、および設定を削除します。購入は後で復元できます。';

  @override
  String get settingsDeleteAccountConfirmTitle => 'Luxoraのデータを削除しますか？';

  @override
  String get settingsDeleteAccountConfirmBody =>
      'これにより、このデバイス上のローカルトリップデータ、マイセービングス、および設定が永久にクリアされます。App StoreまたはPlayの購入はキャンセルされません。サインインしている場合、クラウドアカウントの削除は別途リクエストされます。';

  @override
  String get settingsDeleteAccountConfirmAction => 'データを削除';

  @override
  String get settingsDeleteAccountDone => 'ローカルデータが削除されました';

  @override
  String get settingsPrivacyPolicy => 'プライバシーポリシー';

  @override
  String get settingsRestorePurchases => '購入を復元';

  @override
  String get settingsRestorePurchasesSubtitle =>
      'このストアアカウントで既に購入した都市のロックを再適用します';

  @override
  String get settingsRestorePurchasesDone => '購入が復元されました';

  @override
  String get settingsRestorePurchasesNone => 'このストアアカウントに対する以前の購入は見つかりませんでした';

  @override
  String get settingsRestorePurchasesFailed => '購入を復元できませんでした。後でもう一度お試しください。';

  @override
  String get cloudTripsDeleteAccount => 'クラウドアカウントを削除';

  @override
  String get cloudTripsDeleteAccountConfirm =>
      'Luxoraのクラウドアカウントと同期された旅行を削除しますか？これは元に戻せません。ストアの購入は別で、まだ復元できます。';

  @override
  String get cloudTripsDeleteAccountDone => 'クラウドアカウントが削除されました';

  @override
  String get cloudTripsDeleteAccountPartial =>
      '同期された旅行が削除され、サインアウトされました。完全な認証削除にはdelete_own_accountデータベース機能が必要です — ログインがまだ機能する場合はサポートに連絡してください。';

  @override
  String get moreCardProfileTitle => '旅行プロフィール';

  @override
  String get moreCardProfileSub => '誰が旅行するのか、どのように感じるべきなのか';

  @override
  String get moreCardFavoritesSub => 'ブックマークした目的地';

  @override
  String get moreCardNotificationsTitle => '通知';

  @override
  String get moreCardNotificationsSub => '旅行アラートとコンシェルジュの最新情報';

  @override
  String get moreCardSettingsSub => 'テーマ、都市パック、環境設定';

  @override
  String get moreCardAboutSub => '私たちが Luxora を構築する理由';

  @override
  String get moreCardHelpSub => 'ガイドとコンシェルジュによるサポート';

  @override
  String get moreCardCityPacksSub => '目的地コンシェルジュのロックを解除する';

  @override
  String get moreCardPartnersSub => '注目のパートナー エクスペリエンス';

  @override
  String get moreCardItinerarySub => '日々の黄金の逃避行';

  @override
  String get moreCardDiscoverSub => 'トレンドの食事、体験、ライブ発見';

  @override
  String get savedFavoritesTitle => '保存されたお気に入り';

  @override
  String get savedFavoritesEmpty => '地図またはフィード上の目的地をブックマークします。それらはここに表示されます。';

  @override
  String get helpCenterTitle => 'ヘルプセンター';

  @override
  String get helpCenterBody =>
      'コンシェルジュのサポートについては、support@luxora.ai に電子メールを送信してください。アプリ内ガイドは近日公開予定です。';

  @override
  String get notificationsComingSoon => '旅行通知は将来のアップデートで提供される予定です。';

  @override
  String get partnerOffersTitle => 'パートナーのオファー';

  @override
  String get ticketSavingsTitle => '賢くチケットを節約';

  @override
  String get ticketSavingsBadgeLabel => '推定節約額';

  @override
  String get ticketSavingsSubtitle =>
      '既知のプロモーションからの概算節約額 — 価格は変更される可能性があります。購入前に必ず販売者サイトで確認してください。';

  @override
  String ticketSavingsBadge(int percent) {
    return '$percent% を節約';
  }

  @override
  String get ticketOfficialPrice => '正式';

  @override
  String get ticketDiscountPrice => 'ルクソラ 価格';

  @override
  String ticketSaveAmount(String amount) {
    return '$amount を節約';
  }

  @override
  String get ticketSaveAmountLabel => '割引';

  @override
  String ticketSavePerTicket(String amount) {
    return 'チケットごとに $amount を節約できます。';
  }

  @override
  String ticketFamilySave(String amount) {
    return '推定家族割引: $amount。';
  }

  @override
  String ticketEstimatedFamilySave(String amount) {
    return '推定家族割引: $amount。';
  }

  @override
  String ticketSource(String source) {
    return '出典: $source';
  }

  @override
  String ticketExpires(String date) {
    return '$date までのオファー';
  }

  @override
  String get ticketBetterOption => 'Luxora はより良い選択肢を見つけました。';

  @override
  String get ticketOverpaying => 'ゲートプライスで払い過ぎている可能性があります。';

  @override
  String get ticketRecommendedSavings => '推奨される割引が利用可能';

  @override
  String get ticketCalculatorTitle => '潜在的な節約効果';

  @override
  String get ticketFilterLabel => 'フィルター';

  @override
  String get ticketFilterAll => '全て';

  @override
  String get ticketFilterThemeParks => 'テーマパーク';

  @override
  String get ticketFilterAttractions => 'アトラクション';

  @override
  String get ticketFilterTours => 'ツアー';

  @override
  String get ticketFilterDining => '食事体験';

  @override
  String get ticketFilterWaterParks => 'ウォーターパーク';

  @override
  String get ticketFilterFamily => '家族のアクティビティ';

  @override
  String get ticketFilterEntertainment => 'エンターテインメント';

  @override
  String get ticketSortLabel => '並べ替え';

  @override
  String get ticketSortHighestSavings => '最高の節約効果';

  @override
  String get ticketSortMostPopular => '最も人気のある';

  @override
  String get ticketSortFamilyFriendly => 'ファミリー向け';

  @override
  String get ticketSortLuxury => '贅沢な体験';

  @override
  String get ticketSortClosest => '私に一番近い';

  @override
  String get ticketDealsSectionTitle => '正規取引';

  @override
  String ticketDealsPricesAsOf(String date) {
    return '$date 時点の価格';
  }

  @override
  String get ticketDealsRefreshFailed => '価格を更新できませんでした - キャッシュされた取引を表示しています。';

  @override
  String get ticketDealsUpdating => '価格を更新中…';

  @override
  String get ticketNoDeals => 'このフィルターには取引がありません。別のカテゴリをお試しください。';

  @override
  String get ticketConfidenceHigh => '高い信頼性';

  @override
  String get ticketConfidenceVerified => '認証済み再販業者';

  @override
  String get ticketConfidenceLimited => '期間限定';

  @override
  String get ticketConfidenceEstimated => '推定 — 売り手で確認してください';

  @override
  String get ticketConfidenceHistorical => '履歴 — 現在ではありません';

  @override
  String get ticketAiInsightTitle => 'ルクソラのおすすめ';

  @override
  String ticketInsightDisneyPass(String amount) {
    return '旅程に基づいて、1 日チケットの代わりに 3 日間のウォルト ディズニー ワールド パスを購入すると、家族は約 $amountを節約できる可能性があります。';
  }

  @override
  String get ticketInsightUniversalCombo =>
      'プランにはユニバーサルが含まれています。ほとんどの家族にとって、2 つのパークのチケットは別々に購入するよりも優れています。';

  @override
  String get ticketInsightSeaworldCombo =>
      'ルート上のシーワールド — アクアティカのコンボは、2 回の入場よりも優れていることがよくあります。';

  @override
  String get ticketInsightGeneric =>
      'Luxora は、旅程の目的地に応じて割引額を節約します。ゲートで購入する前に比較してください。';

  @override
  String get ticketInsightMiamiCulture =>
      'あなたのプランでは文化が止まります - 今週、ビスカヤと PAMM パートナーのオファーがゲート価格を上回る可能性があります。';

  @override
  String get ticketInsightMiamiEverglades =>
      '旅程にエバーグレーズの日が含まれている場合、午前中のエアボートのスロットは週半ばに安くなることがよくあります。';

  @override
  String get ticketInsightMiamiWynwood =>
      'ルート上のウィンウッド — ガイド付きアート ウォークはウォークアップ ブースの価格よりも優れています。';

  @override
  String get ticketItineraryMatchTitle => '旅程のお得チェック';

  @override
  String get conciergeBrand => 'LUXORA';

  @override
  String get conciergeTitle => 'コンシェルジュ';

  @override
  String conciergeTripFeel(String feel) {
    return '旅の気分: 「$feel」';
  }

  @override
  String get conciergeWelcome => 'Luxoraへようこそ。\n\n提案を選ぶか、この旅で味わいたい気持ちを書いてください。';

  @override
  String get conciergeQuickPrompts => 'クイックプロンプト';

  @override
  String get conciergeRemembering => 'この旅の思い出に';

  @override
  String get conciergeStyleMemory => 'スタイルメモリー';

  @override
  String get conciergeInputHint => '旅行で感じてほしいことを説明してください…';

  @override
  String get conciergeGreetingMorning => 'おはよう。';

  @override
  String get conciergeGreetingAfternoon => 'こんにちは。';

  @override
  String get conciergeGreetingEvening => 'こんばんは。';

  @override
  String get conciergeWelcomeWarm => 'この旅をどんな気持ちにしたいか教えてください。その感覚に合わせて一日を整えます。';

  @override
  String get conciergeRefineStyle => '自分のスタイルを洗練する';

  @override
  String get conciergeRecallReturning => 'おかえり。';

  @override
  String conciergeRecallStyle(String prefs) {
    return 'あなたが $prefs を好きだったことを覚えています。';
  }

  @override
  String conciergeRecallFeelLine(String feel) {
    return 'そして、この旅行を「$feel」と感じてもらいたいと考えました。';
  }

  @override
  String get conciergePromptRomantic => 'ロマンチックな休暇';

  @override
  String get conciergePromptWellness => 'ウェルネスリセット';

  @override
  String get conciergePromptFamily => 'ファミリーマジック';

  @override
  String get conciergePromptHiddenLuxury => '隠れた贅沢';

  @override
  String get conciergePromptFoodie => 'グルメの冒険';

  @override
  String get conciergePromptSoftLuxury => 'ソフトで贅沢なエスケープ';

  @override
  String get conciergePromptAdventure => 'アドベンチャーモード';

  @override
  String get conciergePromptDisney => 'ディズニーアフターダーク';

  @override
  String get discoverSearchHint => '目的地を検索…';

  @override
  String get discoverSearchTitle => '目的地を探す';

  @override
  String get discoverFromOrlando => 'オーランドから';

  @override
  String discoverFromHub(String hub) {
    return '$hub から';
  }

  @override
  String get discoverSearchScopeAll => 'フロリダ州全体をカタログで検索';

  @override
  String discoverSearchScopeRadius(String radius) {
    return 'オーランドの$radius以内';
  }

  @override
  String discoverSearchScopeRadiusHub(String radius, String hub) {
    return '$radiusの$hub以内';
  }

  @override
  String get discoverSearchEmpty =>
      'この範囲内に一致するものはありません。名前を短くするか、マップまたはフィードで距離チップを広げるか、「ビーチ」、「ディズニー」、または「泉」を検索してください。';

  @override
  String get discoverFilterAll => '全て';

  @override
  String get discoverFilterHotels => 'ホテル';

  @override
  String get discoverFilterRestaurants => 'レストラン';

  @override
  String get discoverFilterDestinations => '目的地';

  @override
  String get discoverPopularInRadius => 'あなたの半径内で人気のある';

  @override
  String get discoverTrySearching => '検索してみてください';

  @override
  String scopeDestinationsRadius(int count, String radius) {
    return '$countのキュレーションされた目的地 · オーランドから$radius以内';
  }

  @override
  String scopeDestinationsRadiusHub(int count, String radius, String hub) {
    return '$count のキュレーションされた目的地 · $hub の $radius 内';
  }

  @override
  String scopeDestinationsAll(int count) {
    return '$count のキュレーションされた目的地 · フロリダ全域';
  }

  @override
  String get radius25 => '40マイル';

  @override
  String get radius50 => '50マイル';

  @override
  String get radius100 => '100マイル';

  @override
  String get radiusAllFlorida => 'すべてのフロリダ';

  @override
  String get radiusDesc25 => 'オーランドコア周辺の日帰り旅行';

  @override
  String get radiusDesc50 => '泉、海岸日帰り旅行、スペース コースト';

  @override
  String get radiusDesc100 => 'タンパベイ、デイトナ、湾奥深く';

  @override
  String get radiusDescAll => 'マイアミ州キーズ、州全体のハイライト';

  @override
  String get radiusDesc25Miami => 'サウスビーチ、ブリッケル、および中心地区';

  @override
  String get radiusDesc50Miami => 'ウィンウッド、ココナッツ グローブ、キー ビスケーン';

  @override
  String get radiusDesc100Miami => 'エバーグレーズ、フォートローダーデール、南フロリダ奥地';

  @override
  String get radiusDescAllMiami => 'フロリダキーズのトレイルと州全体のハイライト';

  @override
  String get radiusDesc25Keys => 'キー ラーゴ、イスラモラダ、アッパー リーフ コリドー';

  @override
  String get radiusDesc50Keys => 'マラソン、ビッグ パイン、ミドル キーズのビーチ';

  @override
  String get radiusDesc100Keys => 'キーウェストを通る海外高速道路全線';

  @override
  String get radiusDescAllKeys => '列島全体と日帰り海域';

  @override
  String get feedBadge => 'ライブディスカバリー';

  @override
  String get feedTitle => 'エクスペリエンスフィード';

  @override
  String get feedSubtitle =>
      '今何が動いているのか - トレンドのスポット、新規オープン、クリエイターのおすすめ、季節限定のルート、最新情報。';

  @override
  String get feedSubtitleFamily =>
      '乗組員のための家族向けの選択肢 - 公園、簡単な勝利、子供たち (および両親) と一緒に着陸する瞬間。';

  @override
  String get feedPillTrending => 'トレンド';

  @override
  String get feedPillNewOpenings => '新規出店';

  @override
  String get feedPillCreator => 'クリエイターのおすすめ';

  @override
  String get feedPillLive => 'ライブアップデート';

  @override
  String get feedMoodPrompt => 'どのように感じたいですか?';

  @override
  String get feedMoodPromptFamily => '乗組員にとって今日はどう感じるべきでしょうか?';

  @override
  String get feedMoodAll => 'すべて';

  @override
  String get feedMoodFamily => 'ファミリーマジック';

  @override
  String get feedMoodRomantic => 'ロマンチック';

  @override
  String get feedMoodCalm => '落ち着いた';

  @override
  String get feedMoodAdventurous => '冒険好き';

  @override
  String get feedMoodPampered => '甘やかされた';

  @override
  String get feedMoodSocial => 'ブザー音';

  @override
  String get feedMoodFoodie => '食通';

  @override
  String get vibeSunsetReady => 'サンセット';

  @override
  String get vibeViral => 'バイラル';

  @override
  String get vibeFamilyApproved => 'ファミリー';

  @override
  String get vibeHiddenGem => '隠れた名所';

  @override
  String get vibeRainSafe => '雨でもOK';

  @override
  String get vibeDateNight => 'デート';

  @override
  String get vibeNightVibe => 'ナイト';

  @override
  String get vibeFoodie => 'グルメ';

  @override
  String get vibeLuxury => 'ラグジュアリー';

  @override
  String get vibeTrending => 'トレンド';

  @override
  String get vibeLive => 'ライブ';

  @override
  String get vibeSeasonal => '季節限定';

  @override
  String get vibeLocalPick => 'ローカル';

  @override
  String get vibeAdventure => 'アドベンチャー';

  @override
  String get vibeWellness => 'ウェルネス';

  @override
  String get vibeBeachDay => 'ビーチ';

  @override
  String get vibeLuxoraPick => 'Luxora厳選';

  @override
  String get mapLayersTitle => 'マップレイヤー';

  @override
  String get mapLayerAll => 'すべて';

  @override
  String get mapLayerGems => '宝石';

  @override
  String get mapLayerNight => 'ナイト';

  @override
  String get mapLayerDateNight => 'デート';

  @override
  String get mapLayerWeather => '好天';

  @override
  String get mapLayerItinerary => '旅程';

  @override
  String get mapExpandMap => '地図を拡大';

  @override
  String get mapFullscreenTitle => '地図';

  @override
  String get mapCloseFullscreen => '地図を閉じる';

  @override
  String get mapItineraryDayLabel => '旅程を表示';

  @override
  String get mapItineraryCurrentDay => '今日';

  @override
  String get feedFamilyMoodHint =>
      'テーマ パーク、キャラクターの食事、簡単な保護者向けの特典 — ファミリー タグでフィルタリングされています。';

  @override
  String get feedEmptyHint =>
      'この半径内にはフィード カードはありません。メキシコ湾岸とキーズのハイライトについては、50 マイルまたはオール フロリダをお試しください。';

  @override
  String get feedEmptyHintFamily =>
      'この範囲内にはファミリータグ付きのカードはありません。Adventurous または Everything を試すか、範囲を広げてください。';

  @override
  String get gemsBadge => 'インサイダーキュレーション';

  @override
  String get gemsTitle => '隠された宝石';

  @override
  String get gemsSubtitle =>
      '地元の人々が守る秘密の発見 — 特別な理由、訪れるべき時期、そしてポストカードでは見つからない実用的なヒント。';

  @override
  String get gemsPillHidden => '隠れた場所';

  @override
  String get gemsPillLocal => 'ローカルのみ';

  @override
  String get gemsPillInsider => '内部情報';

  @override
  String get gemsPillCrowd => 'タイミングのヒント';

  @override
  String get gemsEmptyHint =>
      'この半径内にはまだ宝石はありません。泉やスペース コーストの秘密については、50 マイル以上に広げてください。';

  @override
  String get gemsSearchHint => '隠された宝石や目的地を検索…';

  @override
  String get gemLocalSecret => 'ローカルシークレット';

  @override
  String get gemsMatchedBadge => 'あなたのスタイル';

  @override
  String gemsMatchedNote(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 個の宝石があなたのスタイルに一致しました',
      one: '1 gem matched to your style',
    );
    return '$_temp0';
  }

  @override
  String get gemWhySpecial => 'なぜ特別なのか';

  @override
  String get gemBestTime => '行くのに最適な時期';

  @override
  String get gemCrowdLevel => '群衆レベル';

  @override
  String get gemInsiderTip => '内部情報';

  @override
  String get gemLocalNote => '現地限定メモ';

  @override
  String get mapBadge => 'AIマップ';

  @override
  String get mapTitle => 'あなたのインテリジェントなルート';

  @override
  String get mapSubtitle =>
      '厳選した 1 日のピン — ゴールドのダイヤモンドは宝石、シアンのマーカーは今日のタイムライン、ゴールドのラインはムードルートです。';

  @override
  String get mapPlanDayTitle => '一日の計画を立てる';

  @override
  String get mapPlanDaySuggested => '旅の気分に合わせておすすめの場所をブックマークして自分だけの場所にしましょう。';

  @override
  String get mapPlanDayEmpty =>
      '目的地をブックマーク (♥) すると、Luxora がオーランドのハブから最適化されたルートを構築します。運転は最小限で、気分は最高です。';

  @override
  String mapPlanDaySummary(int count, String miles, String time) {
    return '$count 回停車 · $miles · $time ドライブ';
  }

  @override
  String mapPlanDayHomeBase(String hotel) {
    return '$hotelから出発';
  }

  @override
  String shareDayLegDrive(String time, String miles) {
    return '前回の目的地から $time ドライブ · $miles';
  }

  @override
  String get mapCrowdLevelQuiet => '静かな';

  @override
  String get mapCrowdLevelModerate => '適度';

  @override
  String get mapCrowdLevelBusy => '忙しい';

  @override
  String get mapCrowdLevelPacked => '詰め込まれた';

  @override
  String mapCrowdAtStop(String level) {
    return '群衆: $level';
  }

  @override
  String get mapParkingLevelEasy => '簡単';

  @override
  String get mapParkingLevelModerate => '適度';

  @override
  String get mapParkingLevelDifficult => '難しい';

  @override
  String get mapParkingLevelLimited => '限定・早めに到着';

  @override
  String mapParkingAtStop(String level) {
    return '駐車場: $level';
  }

  @override
  String mapDriveFrictionAtStop(int score) {
    return 'ドライブの摩擦: $score/90';
  }

  @override
  String get mapRerouteButton => 'より穏やかに停車できるようルートを変更する';

  @override
  String mapRerouteApplied(int count) {
    return '日を調整 — $count か所の停留所を混雑が少ないものに交換しました。';
  }

  @override
  String get mapRerouteNone => 'あなたのルートはすでに穏やかに見えます。';

  @override
  String get mapRerouteRainHint => 'ご安心を — 近くの代替プランを見つけました。今日も快適でストレスのない一日に。';

  @override
  String get dayFlowSwapTitle => 'この停留所を変更します';

  @override
  String dayFlowSwapSubtitle(String current) {
    return '$current の代わりに何をしたいかを Luxora に伝えてください。';
  }

  @override
  String get dayFlowSwapTemplate => 'もっと次のようなことを考えていました…';

  @override
  String get dayFlowSwapHint => '例えば今朝は静かな公園、または夕食はシーフード';

  @override
  String get dayFlowSwapApply => '私の一日を更新してください';

  @override
  String get dayFlowSwapViewPlace => '現在の停留所を表示する';

  @override
  String dayFlowSwapSuccess(String newStop, String phase) {
    return '更新 — $newStop が $phase の停留所になりました。';
  }

  @override
  String get dayFlowSwapNoMatch => '近くに一致するものが見つかりませんでした。より具体的にしてみてください。';

  @override
  String get dayFlowSwapTapToChange => 'この停留所を変更します';

  @override
  String get dayFlowSwapHoldSpeak => '押し続けて話す';

  @override
  String get dayFlowSwapListening => 'リスニング…';

  @override
  String get rightNowButton => '私たちは今何をすべきでしょうか？';

  @override
  String get rightNowEmpty =>
      'まだあなたの周囲に強烈な瞬間はありません。お気に入りをいくつか見つけたり、ブックマークしたりしてください。';

  @override
  String get rightNowResultTitle => '今すぐ';

  @override
  String get rightNowTapForDetails => 'タップすると詳細が表示されます';

  @override
  String rightNowScenicCoffee(
    int minutes,
    String district,
    String place,
    String walkArea,
    String crowd,
  ) {
    return '$minutesまでは$district 分です。天気は完璧です。$place でコーヒーを飲み、群衆が到着する前に ($crowd 人の群衆)、$walkArea を散策してください。';
  }

  @override
  String rightNowPerfectWeather(
    int minutes,
    String district,
    String place,
    String crowd,
  ) {
    return '$minutesまでは$district 分です。空はとてもいい感じです — 人がまだ $crowd であるうちに $place に向かいましょう。';
  }

  @override
  String rightNowGoldenHour(int minutes, String place, String crowd) {
    return 'ゴールデンタイムが近づいています。約 $minutes 分後に $place に向けて出発します (日没までに $crowd )。';
  }

  @override
  String rightNowRainyIndoor(int minutes, String place) {
    return 'レーダーでは雨が降っています — 居心地の良い屋内の場所: $minutes まで $place 分です。';
  }

  @override
  String rightNowFamilyCalm(int minutes, String place) {
    return '昼寝のような静けさ — $minutes で家族が簡単にリセットできるまで、あと $place 分です。';
  }

  @override
  String rightNowRomantic(int minutes, String place) {
    return 'デートの夜のエネルギー — ラッシュの $minutes までは $place 分です。';
  }

  @override
  String rightNowQuietGem(int minutes, String place, String crowd) {
    return '静かな窓 — $minutes まで $place 分です (現在 $crowd 人)。';
  }

  @override
  String get goldenHourTitle => 'ゴールデンアワー';

  @override
  String goldenHourLeaveBy(String time, int minutes, String place) {
    return '$time までに出発（車で $minutes 分）、$place に向けて出発します。日没の約 15 分前に到着します。';
  }

  @override
  String get goldenHourKindBeach => 'ビーチの夕日の窓';

  @override
  String get goldenHourKindRooftop => '屋上のゴールデンアワー';

  @override
  String get goldenHourKindScenic => '風景撮影のタイミング';

  @override
  String get vacationScoreTitle => '休暇スコア';

  @override
  String vacationScoreSubtitle(int score) {
    return '今日は $score/100 のような一日のようです。';
  }

  @override
  String get onboardOccasionLabel => 'どういう機会ですか？';

  @override
  String get onboardThemeParksOccasionHint =>
      'オーランドのロックを解除すると、以下にディズニーとユニバーサルのテーマパークの機会が表示されます。';

  @override
  String get occasionGeneral => 'ただ探索するだけ';

  @override
  String get occasionAnniversary => '周年';

  @override
  String get occasionHoneymoon => 'ハネムーン';

  @override
  String get occasionDateNight => 'デートの夜';

  @override
  String get occasionProposal => 'プロポーズ旅行';

  @override
  String get occasionFamily => 'お子様連れのご家族';

  @override
  String get occasionDisneyAdventure => 'ディズニーアドベンチャー';

  @override
  String get occasionUniversalAdventure => 'ユニバーサルアドベンチャー';

  @override
  String get localSecretTitle => 'ローカルシークレット';

  @override
  String get localSecretWinterParkParkAvenue =>
      '地元の人々は本屋の裏手にある路地の中庭に逃げ込んでいますが、道路標識はありません。';

  @override
  String get localSecretWorldFoodTrucks =>
      'ハンバーガーではなく、その日獲れたものを注文してください。列は、遠い窓口ほど早く進みます。';

  @override
  String get localSecretWekiwaSprings => '午後 2 時以降はメインの遊歩道を避けてください。北の登山口は静かです。';

  @override
  String get localSecretDisneySpringsParking =>
      '最適な駐車場はオレンジ色のガレージです。正面玄関を急いで歩くのではなく、マリーナ側を歩いてください。';

  @override
  String get localSecretLakeEolaSunset => '空が金色に染まる中、円形劇場側を向いて白鳥の写真を撮りましょう。';

  @override
  String get localSecretMiamiWynwoodAlley =>
      'パンサー コーヒーの裏にある積み込み路地を通り抜けます。地元の人々は、メインの観客を避けて壁画を撮影しています。';

  @override
  String get localSecretMiamiLittleHavanaDomino =>
      'まずウィンドウ カートでカフェシートを購入します。コルタディートを持っていると、サイドライン ベンチの常連客が席を開きます。';

  @override
  String get localSecretMiamiVizcayaMangrove =>
      'メインテラスのラッシュを避けて、東の庭園から入り、マングローブの遊歩道を反時計回りに歩きましょう。';

  @override
  String get localSecretMiamiOceanDriveSunrise =>
      '午前 7 時にルムス通りで東に向かいましょう。ブランチを楽しむ人々が到着する前に、アールデコ調のパステルカラーが輝きます。';

  @override
  String get localSecretMiamiPantherAlley =>
      '窓際で注文し、路地を時計回りに歩きます。午前 8 時 45 分に壁画の光がターコイズ色の壁に当たるのが最高です。';

  @override
  String get localSecretTampaBayRiverwalkParking =>
      'Whiting Street 駐車場を利用 — 川沿いに南へ歩き、埠頭付近の通行止めを避ける。';

  @override
  String get localSecretTampaBayClearwaterSunset =>
      'Pier 60 の混雑を避け — 日没40分前に Sand Key 側へ。';

  @override
  String get localSecretTampaBayDaliGarden =>
      '午後最終入場を予約 — 東庭園はテラス混雑なしで橋の光を捉える。';

  @override
  String get localSecretTampaBayPierTiming => '平日16時ピア入場 — 週末のベビーカー混雑なしのサンセット。';

  @override
  String get localSecretTampaBayYborCourtyard =>
      'キューバサンドイッチ持ち帰り — 20時以降地元が使うレンガの中庭で。';

  @override
  String get localSecretTampaBaySpongeDocks =>
      'まず埠頭でランチ、次にスポンジボート — 平日13時以降はツアーが少ない。';

  @override
  String get localSecretVegasBellagioFountains =>
      'ショー15分前に芝生中央へ — 前の手すりは演出全体を遮ります。';

  @override
  String get localSecretVegasFremontTiming =>
      '平日21時キャノピー下 — 土曜の混雑なしでViva Vision全編。';

  @override
  String get localSecretVegasCaesarsEntrance =>
      '駐車場連絡通路を利用 — ディナータイムのStrip混雑を回避。';

  @override
  String get localSecretVegasVenetianWalk => '正午の屋内運河散策 — 冷房のStrip横断で猛暑回避。';

  @override
  String get nycMoodRoutesTitle => 'ニューヨーク・ムードルート';

  @override
  String get localSecretNycTimesSquareStrategy =>
      '7th Aveの横丁から入る — 交差点の混雑を避けBroadwayの視界を確保。';

  @override
  String get localSecretNycObservationDeck => '日没前の最終枠を予約 — 正午の行列なしでゴールデンアワー。';

  @override
  String get localSecretNycCentralParkEntrance =>
      '72nd Street横断路 — Columbus Circleの混雑を避けBethesdaへ最短。';

  @override
  String get localSecretNycBroadwayTickets => 'TKTS午前の列は早めに — ラッシュ席は観光客料金よりお得。';

  @override
  String get localSecretNycBrooklynBridgePhoto =>
      'Washington Street DUMBO 朝8時 — ツアー前の空いた石畳フレーム。';

  @override
  String get localSecretNycFerryGoldenHour => '日没時のスタテン島フェリー — 観光船なしで無料の港ループ。';

  @override
  String get momentsTitle => 'ルクソラの瞬間';

  @override
  String get momentsSubtitle => '場所ではなく、感覚を探してください。';

  @override
  String get momentFeelRelaxed => 'リラックスした気分になれます';

  @override
  String get momentImpressSpouse => '配偶者に好印象を与える';

  @override
  String get momentPerfectSunset => '完璧な夕日';

  @override
  String get momentFamilyMemory => '家族の思い出';

  @override
  String get momentLuxuryValue => '浪費せずに贅沢を';

  @override
  String get momentPromptRelaxed =>
      'これから数時間、ゆっくりと、美しく、混雑せずに完全にリラックスしたいと思っています。';

  @override
  String get momentPromptImpressSpouse => '今夜はロマンチックで予想外のことで配偶者を感動させたいと思っています。';

  @override
  String get momentPromptPerfectSunset =>
      '完璧なフロリダの日没の瞬間を過ごしたいのですが、どこにいて、いつ出発すればよいでしょうか?';

  @override
  String get momentPromptFamilyMemory =>
      '親にとっては優しく、子供にとっては魔法のような、思い出に残る家族のひとときを過ごしたいと思っています。';

  @override
  String get momentPromptLuxuryValue => 'お金をかけずに特別な贅沢をしたい。';

  @override
  String get visualShareImageButton => '画像カードを共有する';

  @override
  String get tripStoryTitle => 'あなたの旅の物語';

  @override
  String tripStoryHeading(String title) {
    return '$title — あなたのフロリダの物語';
  }

  @override
  String tripStoryBeatMoods(String moods) {
    return 'あなたは$moodsを求めて来たのです。';
  }

  @override
  String tripStoryBeatTitle(String title) {
    return 'この章: $title。';
  }

  @override
  String get tripStoryBeatClosing => 'Luxora はその瞬間を形作り、あなたはその瞬間を生きました。';

  @override
  String get tripsOpenStory => 'あなたの物語';

  @override
  String get conciergeVoiceHold => '押し続けて話す';

  @override
  String get conciergeVoiceSoon =>
      '音声コンシェルジュが間もなく登場します。今のところは、瞬間をタップするか、感じたいことを入力してください。';

  @override
  String get conciergeVoiceListening => 'ルクソラが聞いています…';

  @override
  String get conciergeVoiceSpeaking => 'ルクソラが話している…';

  @override
  String get conciergeVoiceRelease => 'リリースして送信する';

  @override
  String get conciergeVoiceSend => 'ルクソラに送る';

  @override
  String get conciergeVoiceProcessing => 'ルクソラに送信中…';

  @override
  String get conciergeVoiceNoSpeech =>
      '私はそれを聞き取れませんでした - ボタンを押したまま話し、そして放してください。';

  @override
  String get conciergeVoicePreviewFailed =>
      'プレビューを再生できませんでした。音量を確認して、もう一度お試しください。';

  @override
  String get conciergeVoiceUnavailable => 'このデバイスでは音声を利用できません。';

  @override
  String get conciergeVoiceSettingsTitle => 'ルクソラの声';

  @override
  String get conciergeVoiceSettingsSubtitle =>
      'Luxoraが話すときの声の選択 — アクセント、トーン、ペース。利用可能な場合は自然なOpenAIの声がデフォルトです。デバイス内の声も使用できます。';

  @override
  String get conciergeVoiceEngineSection => '音声の品質';

  @override
  String get conciergeVoiceEngineOpenAi => '自然 · OpenAI';

  @override
  String get conciergeVoiceEngineDevice => 'このデバイスで';

  @override
  String get conciergeVoiceEngineHint =>
      'コンシェルジュの声はOpenAIです。電話の声は、オンにするまでオフのままです。話すのは一つの声だけです。';

  @override
  String get conciergeVoiceRateLabel => '話すペース';

  @override
  String get conciergeVoiceRateSlow => '遅い';

  @override
  String get conciergeVoiceRateNatural => '自然';

  @override
  String get conciergeVoiceRateFast => '速い';

  @override
  String get conciergeVoicePreview => 'プレビュー音声';

  @override
  String get conciergeVoicePreviewCurrent => '現在の音声をプレビュー';

  @override
  String get conciergeVoicePreviewSample =>
      'こんにちは — 私はルクソラです。この旅行をどのように感じたいか教えてください。';

  @override
  String get conciergeVoiceDeviceNote =>
      'iPhoneの設定→アクセシビリティ→音声コンテンツ→音声でさらに音声をダウンロードします。ここに戻って「更新」をタップします。';

  @override
  String get conciergeVoiceDeviceSection => 'このiPhoneの音声';

  @override
  String get conciergeVoiceDeviceSectionHint =>
      'ダウンロードした音声が含まれています。Luxora で使用するには、1 つをタップします。';

  @override
  String get conciergeVoiceRefreshList => 'ボイスリストを更新';

  @override
  String get conciergeVoiceShowAllLanguages => 'すべての言語を表示';

  @override
  String get conciergeVoiceOpenSettings => 'iPhoneの音声設定を開く';

  @override
  String get conciergeVoiceNoDeviceVoices =>
      '音声が見つかりません — 設定でパックをダウンロードしてから更新してください。';

  @override
  String get conciergeVoiceNaturalSection => '自然なAI音声';

  @override
  String get conciergeVoiceNaturalHint =>
      'これらの音声はLuxoraのサーバーによって生成されたAI音声です。プレビューは短い保存されたサンプルを再生し、音声APIは使用していません。';

  @override
  String get conciergeVoiceAiDisclosure =>
      'コンシェルジュの音声はAI生成です — 人間のエージェントではありません。';

  @override
  String get conciergeVoiceGenderFeminine => '女性的';

  @override
  String get conciergeVoiceGenderMasculine => '男性的';

  @override
  String get conciergeVoiceNova => 'ノバ · デフォルト';

  @override
  String get conciergeVoiceMarin => 'マリン';

  @override
  String get conciergeVoiceCoral => 'コーラル';

  @override
  String get conciergeVoiceCedar => 'シーダー';

  @override
  String get conciergeVoiceAsh => 'Ash';

  @override
  String get conciergeVoiceRequiresUpgrade => 'ハウスTTSのアップグレードが必要です（有効ではありません）';

  @override
  String get conciergeVoicePresetSection => 'クイックペルソナ';

  @override
  String get conciergeVoiceRegionRecommended => '推奨';

  @override
  String get conciergeVoiceRegionEnglish => '英語';

  @override
  String get conciergeVoiceRegionRussian => 'ロシア';

  @override
  String get conciergeVoiceRegionSpanish => 'スペイン語';

  @override
  String get conciergeVoiceRegionFrench => 'フランス語';

  @override
  String get conciergeVoiceRegionGerman => 'ドイツ語';

  @override
  String get conciergeVoiceRegionOther => '他の';

  @override
  String get conciergeVoicePresetMatchApp => 'Luxora デフォルト · Kate (Premium)';

  @override
  String get conciergeVoicePresetEnUsF => 'アメリカ人・女性';

  @override
  String get conciergeVoicePresetEnUsM => 'アメリカ人・男性';

  @override
  String get conciergeVoicePresetEnGbF => 'イギリス人・女性';

  @override
  String get conciergeVoicePresetEnGbM => 'イギリス人・男性';

  @override
  String get conciergeVoicePresetRuF => 'ロシア人・女性';

  @override
  String get conciergeVoicePresetRuM => 'ロシア人・男性';

  @override
  String get conciergeVoicePresetEsF => 'スペイン人・女性';

  @override
  String get conciergeVoicePresetEsM => 'スペイン人・男性';

  @override
  String get conciergeVoicePresetFrF => 'フランス人・女性';

  @override
  String get conciergeVoicePresetFrM => 'フランス人・男性';

  @override
  String get conciergeVoicePresetDeF => 'ドイツ人・女性';

  @override
  String get conciergeVoicePresetDeM => 'ドイツ人・男性';

  @override
  String get conciergeThinking => 'ルクソラは考えている…';

  @override
  String get conciergeItinerarySynced =>
      'これを予定表に追加しました。同じ停留所が地図上にあり、共有する準備ができています。';

  @override
  String get conciergeAgendaUpdatedSnack => 'あなたの予定はマップと予定表で準備完了です';

  @override
  String get conciergeAgendaSyncFailed =>
      'マップとアジェンダが更新されませんでした。明確なリクエストを 1 つ試してください。たとえば、4 日間のディズニーとユニバーサル旅行を計画してください。';

  @override
  String get conciergeViewAgendaOnMap => '議題を見る';

  @override
  String get conciergeAgendaDealsIntro =>
      '公認のチケット取引と予定の停留所を一致させました。ゲートで購入する前に比較してください。';

  @override
  String get conciergeAgendaDealsSnack => 'あなたの予定に合わせたチケット取引';

  @override
  String get conciergeViewTicketDeals => 'お得な情報を見る';

  @override
  String ticketAgendaMatchLine(String stop, String amount, String source) {
    return '$stop · $source 経由で $amount を節約できる見込み';
  }

  @override
  String ticketAgendaStopsSummary(int count) {
    return 'あなたの予定にある $count か所の停留所には、パートナーの特典があります。ゲートで購入する前に、正規の特典を比較してください。';
  }

  @override
  String ticketAgendaStopsSavings(String amount) {
    return '推定家族割引 · $amount';
  }

  @override
  String get ticketBrowseAgendaDeals => '予定に合わせたセールを閲覧 →';

  @override
  String get conciergeFreshThread =>
      'あなたの予定は地図と予定表にあります。このチャットをアーカイブして、その日を微調整したり、取引を見つけたり、何か新しいことを質問したりして、新たに始めました。';

  @override
  String get conciergeThreadArchivedSnack =>
      'チャットはアーカイブされました — 新しいスレッドが開始されました';

  @override
  String get conciergeNewConversationTooltip => '新しい会話';

  @override
  String get itinerarySameAsMapAgenda =>
      '今日のコンシェルジュ プラン — 地図にも固定されています。以下の日のカードを共有してください。';

  @override
  String get conciergeTicketsFoundIntro =>
      'あなたの旅行に適した正規のチケット取引を見つけました。直接リンクについては、「アジェンダでチケットを予約」をタップしてください:';

  @override
  String conciergeTicketDealLine(
    String title,
    String price,
    String source,
    String savings,
  ) {
    return '• $title: $source 経由の $price ($savings を節約)';
  }

  @override
  String get conciergeTicketsTimelineHint =>
      'アジェンダ上の一致する各ストップには、再販業者リンクを含むチケットの予約ボタンが表示されます。';

  @override
  String itineraryBookTickets(String amount) {
    return 'チケットを予約する · $amount を節約';
  }

  @override
  String get itineraryOpenTicketDeal => 'チケットを予約する';

  @override
  String conciergeTripSaved(String title) {
    return '「$title」を旅行に保存しました — いつでも [旅行] タブを開いて再度アクセスしてください。';
  }

  @override
  String conciergeTripSavedWithStops(String title, int count) {
    return '$count 件のエクスペリエンスを含む「$title」をタイムラインに保存しました。';
  }

  @override
  String conciergeSavedTripsIntro(int count) {
    return '$count 件の旅行を保存しました:';
  }

  @override
  String conciergeSavedTripLine(String title, String dates, String status) {
    return '• $title ($dates) — $status';
  }

  @override
  String get conciergeSavedTripsEmpty =>
      '保存された旅行はまだありません。何か計画を立ててから「旅行を保存」と言ってください。';

  @override
  String get conciergeSavedTripsHint => '[旅行] タブを開いて、カードを表示、共有、または日付を編集します。';

  @override
  String get conciergeAiError => '今はルクソラに行けません。接続を確認して、もう一度試してください。';

  @override
  String get conciergeTryAgain => 'もう一度試す';

  @override
  String get conciergeAiErrorVoice => '申し訳ありませんが、今 Luxora のコンシェルジュに接続できませんでした。';

  @override
  String get conciergeAiNotConfigured =>
      'Luxora Conciergeは現在このデバイスでは利用できません。地図、旅程、および保存された旅行は引き続き機能します — しばらくしてから再試行してください。';

  @override
  String get conciergeAiOpenAiNotReady =>
      'Luxoraはあなたの声を聞きましたが、Conciergeは一時的に利用できません。しばらくしてから再試行してください。';

  @override
  String get conciergeAiFunctionNotFound =>
      'Luxora Conciergeは一時的に利用できません。しばらくしてから再試行してください。';

  @override
  String get conciergeAiAuthFailed =>
      'Luxoraは現在安全に接続できませんでした。接続を確認して再試行してください。';

  @override
  String get mapAiPowers => 'AI マップの力';

  @override
  String get mapNavLayerTitle => 'AI ナビゲーション層 (次)';

  @override
  String get mapNavLayerSubtitle =>
      '各「私の一日を計画する」ストップでの駐車と運転ストレスのヒント — さらにワンタップで再ルート。';

  @override
  String get mapBookingTitle => '予約';

  @override
  String get mapCapMoodTitle => '気分ベースのルート';

  @override
  String get mapCapMoodDesc => '単にドライブ時間が短いだけではなく、ロマンチック、健康、家族、または冒険に合った小道です。';

  @override
  String get mapCapDriveTitle => '運転時間の最適化';

  @override
  String get mapCapDriveDesc =>
      'スマートなシーケンスにより、ハイライト間の渋滞に巻き込まれずに、時間を感じながら過ごすことができます。';

  @override
  String get mapCapWeatherTitle => '天候に応じた提案';

  @override
  String get mapCapWeatherDesc => '雨のバックアップルートと、ビーチ、屋上、泉のライブウィンドウ。';

  @override
  String get mapCapSunsetTitle => '今が最高の夕日';

  @override
  String get mapCapSunsetDesc => '空の状態に基づいて、次の90分でゴールデンアワーが最も美しく見える場所。';

  @override
  String get mapCapCrowdTitle => 'タイミングのヒント';

  @override
  String get mapCapCrowdDesc =>
      '人気スポットでの静かな時間帯のための編集タイミングのヒント — ライブの混雑センサーではありません。';

  @override
  String get mapCapGemsTitle => '近くの隠れた宝石';

  @override
  String get mapCapGemsDesc =>
      'トップ 10 の観光スポットだけでなく、あなたのルートに沿ってインサイダー ピンが表示されました。';

  @override
  String get mapCapPersonalTitle => 'ルートのパーソナライゼーション';

  @override
  String get mapCapPersonalDesc => '旅行の気分、ペース、予算に応じて地図がリアルタイムで再形成されます。';

  @override
  String get mapFutureCrowdTitle => 'タイミングの見通し';

  @override
  String get mapFutureCrowdDesc =>
      '「私の一日を計画する」ストップのための編集された静かな時間から混雑する時間へのヒント。';

  @override
  String get mapFutureParkingTitle => '駐車の困難さ';

  @override
  String get mapFutureParkingDesc =>
      'コミットする前の摩擦スコア - 係員付きサービス、ガレージ、またはライドシェアのスイート スポット。';

  @override
  String get mapFutureTrafficTitle => 'ドライブフリクションスコア';

  @override
  String get mapFutureTrafficDesc =>
      'ストレスを加重したルーティング — 単なる分ではなく、ドライブの感触を考慮します。';

  @override
  String get mapFutureRerouteTitle => '自発的な再ルート';

  @override
  String get mapFutureRerouteDesc => '天候の変化？残りの一日を再構成するためのワンタップ。';

  @override
  String affiliateReserve(String category) {
    return '予約 · $category · プレミアム パートナー (近日中に)';
  }

  @override
  String get affiliateHotels => 'ホテルとステイケーション';

  @override
  String get affiliateExperiences => '体験＆ツアー';

  @override
  String get affiliateRestaurants => 'レストランの予約';

  @override
  String get affiliateThemeParks => 'テーマパークのチケット';

  @override
  String get affiliateDayPasses => 'リゾートパス / 一日パス';

  @override
  String get affiliateCarRentals => 'レンタカー';

  @override
  String get affiliateWellness => 'ウェルネスの予約';

  @override
  String get tripsBadge => 'コレクション';

  @override
  String get tripsTitle => '保存された旅行';

  @override
  String get tripsSubtitle =>
      '旅行をタップしてスナップショットを取得 — 次の瞬間、タイムライン、ヒント。ライブ天気は今日に適用され、数ヶ月先には適用されません。';

  @override
  String get tripsFooter => '旅行はムードカタログからカバー · サインイン時のクラウドバックアップ';

  @override
  String get tripsPlanNew => '新しい旅行を計画する';

  @override
  String get tripsEmptyTitle => '保存された旅行はまだありません';

  @override
  String get tripsEmptyBody => '初めての旅行を計画するとここに表示され、いつでも再訪できます。';

  @override
  String get tripsDeleteTitle => '旅行を削除しますか?';

  @override
  String tripsDeleteBody(String title) {
    return 'これにより、保存された旅行から「$title」が削除されます。これを元に戻すことはできません。';
  }

  @override
  String get tripsDeleted => '旅行が削除されました';

  @override
  String get tripsEditDates => '旅行日程';

  @override
  String get tripsSaveDates => '日付を保存する';

  @override
  String get tripsDatesUpdated => '旅行日程を更新しました';

  @override
  String get tripsDatesFlexible => '日付は柔軟です';

  @override
  String get tripsLiveWeather => 'ライブ天気';

  @override
  String get tripsNextUp => '次は';

  @override
  String get tripsSunsetWindow => '夕焼けの窓';

  @override
  String get tripsTimelineSnapshot => 'タイムラインのスナップショット';

  @override
  String get tripsOpenAgenda => '全ての議題を開く';

  @override
  String get tripsOpenTimeline => '完全なタイムラインを開く';

  @override
  String get tripsShare => '共有';

  @override
  String get shareItineraryFooter => '感情的に知的なフロリダのパートナーである Luxora と計画しました。';

  @override
  String get shareCardCta => 'ルクソラで計画を立てましょう';

  @override
  String get shareCardDownloadHint =>
      'iOS および Android で無料 · luxora.ai/download';

  @override
  String shareCardShareMessage(String title, String url) {
    return '$title\n\nLuxora AI を使用して計画 - 感情的にインテリジェントなフロリダ旅行。\nアプリを入手: $url';
  }

  @override
  String get conciergeLocalTryPlanning =>
      '旅行をどのように感じてほしいかを教えてください — 例: 「温泉とグルメを楽しみながら、リラックスした 2 日間のオーランド旅行を計画しましょう。」あなたのデバイス上で実際のアジェンダを作成します (クラウドは必要ありません)。';

  @override
  String conciergeLocalPlanBuilt(String city, int count) {
    return '私はあなたの $city 日を構築しました — $count か所の停留所を気分と運転時間に基づいて並べました。アジェンダまたはマップを開いてルートを確認します。';
  }

  @override
  String get conciergeLocalNoIntent =>
      '希望する雰囲気を説明してください。または「オーランドでの 1 日の計画を立ててください」と言えば、デバイス上で実際のルートを作成します。';

  @override
  String get ticketConciergeIntelBadge => 'コンシェルジュ・インテリジェンス';

  @override
  String get ticketConciergeIntelAgenda => '一般的なクーポン リストではなく、予定に合わせて停止します。';

  @override
  String get agendaFixAfternoonRain => '雨が降ってきた — 午後の準備を整える';

  @override
  String agendaRainRerouteDone(int count, int score) {
    return '午後更新 — $count 個の停留所が屋内に移動しました。休暇スコア $score/100。';
  }

  @override
  String get agendaRainRerouteNone => 'あなたの計画はこの天気ではすでに機能しています。';

  @override
  String get cloudTripsTitle => 'クラウドバックアップ';

  @override
  String get cloudTripsSubtitle =>
      '保存した旅行は、サインインするとデバイス間で同期されます。これは都市のロック解除に含まれます。';

  @override
  String get cloudTripsMoreSubSignedOut => '保存した旅行をバックアップするにはサインインしてください';

  @override
  String cloudTripsMoreSubSignedIn(String email) {
    return '$email としてサインインしました';
  }

  @override
  String get cloudTripsMoreSubSyncing => '同期中…';

  @override
  String get cloudTripsUnlockRequired => 'シティパックのロックを解除してクラウドバックアップを有効にします';

  @override
  String get cloudTripsUnlockCta => 'コンシェルジュのロックを解除する';

  @override
  String get cloudTripsEmailHint => '電子メールアドレス';

  @override
  String get cloudTripsSendCode => 'サインインコードを送信する';

  @override
  String get cloudTripsCodeHint => 'メールに記載された6桁のコード';

  @override
  String get cloudTripsVerify => '確認してサインインする';

  @override
  String get cloudTripsCodeSent => 'メールでサインイン コードを確認してください';

  @override
  String get cloudTripsSignOut => 'サインアウト';

  @override
  String get cloudTripsSyncNow => '今すぐ同期する';

  @override
  String get cloudTripsSyncSuccess => '旅行が同期されました';

  @override
  String get cloudTripsSyncError => '同期に失敗しました - もう一度試してください';

  @override
  String get cloudTripsBannerTitle => '旅行をバックアップ';

  @override
  String get cloudTripsBannerBody => 'サインインして、新しい携帯電話またはタブレットで旅行を復元します。';

  @override
  String get cloudTripsBannerCta => 'クラウドバックアップを設定する';

  @override
  String get cloudTripsNotConfigured =>
      'クラウド旅行バックアップはこのビルドではまだ利用できません。あなたの旅行はこのデバイスに保存されます。';

  @override
  String get paywallFeatureCloudBackup => 'クラウドトリップバックアップ';

  @override
  String shareSubject(String title) {
    return '私の$title';
  }

  @override
  String get itineraryBadge => 'あなたのタイムライン';

  @override
  String get itineraryTagline => 'あらゆる瞬間がつながり、期待が高まり、ストレスがなくなりました。';

  @override
  String itineraryDayTab(int day, String label) {
    return '日 $day · $label';
  }

  @override
  String get detailWhySpecial => 'なぜ特別なのか';

  @override
  String get detailBestTime => '旅行に最適な時期';

  @override
  String get detailInsiderTips => 'インサイダー ヒント';

  @override
  String detailFallbackEmotionalHook(String location) {
    return '$locationに到着し、息を吐いて、次の瞬間が展開する前にペースを再調整しましょう。';
  }

  @override
  String detailFallbackWhySpecial(String title, String category) {
    return '$titleは、Luxoraが計画を雰囲気に変える場所です。$categoryのエネルギーと意図的にキュレーションされたリズムが融合し、あなたの日が混雑することなく構成されたものに感じられます。ストレスのない発見の感覚を得られ、結果として個人的で映画的、そして静かに特別な章が生まれます。';
  }

  @override
  String get detailFallbackBestTime =>
      '人が少なく、雰囲気が穏やかな肩の時間帯（早朝またはゴールデンアワー）に楽しむのがベストです。昼間は混雑することがあるため、もし人が増えた場合、Luxoraはこのスポットを近くの代替地に変更できます。';

  @override
  String get detailFallbackInsiderTips =>
      '可能であれば正午前に主要なスロットを予約し、近くの停留所をまとめて短い移動にして、体験が急がないように20〜30分のバッファを残してください。スタッフにオフメニューのタイミングのおすすめを尋ねてみてください — 地元の人々は最も静かな時間帯をよく知っています。';

  @override
  String get detailVibeRomantic => 'ロマンチック';

  @override
  String get detailVibeWellness => 'ウェルネスリセット';

  @override
  String get detailVibeHiddenLuxury => '隠れた贅沢';

  @override
  String get detailVibeAestheticDining => '美的なダイニング';

  @override
  String get detailVibeNature => '自然重視';

  @override
  String get detailVibeCurated => 'キュレーションされた';

  @override
  String get detailVibeInsider => 'インサイダー感';

  @override
  String get detailVibeEmotionFirst => '感情優先';

  @override
  String get detailDurationTypical => '75〜120分';

  @override
  String get detailReserve => '体験予約';

  @override
  String get detailReserveSoon => '予約パートナーは近日公開予定です。';

  @override
  String get detailNearbyGems => '近くの宝石';

  @override
  String get detailDuration => '間隔';

  @override
  String get detailPractical => '実践的な詳細';

  @override
  String get detailCostRange => 'コスト範囲';

  @override
  String get detailBestFor => 'こんな方に最適';

  @override
  String get detailVibeMatch => 'バイブマッチ';

  @override
  String get detailCrowd => '群衆';

  @override
  String get detailTravelIntelTitle => '旅行摩擦の見通し';

  @override
  String get detailTravelIntelSubtitle => 'ライブセンサーではなく、カテゴリ、時間、距離から予測されます。';

  @override
  String detailCrowdOutlook(String level) {
    return '群衆: $level';
  }

  @override
  String detailParkingOutlook(String level) {
    return '駐車場: $level';
  }

  @override
  String detailDriveFrictionOutlook(int score) {
    return 'ドライブの摩擦: $score/90';
  }

  @override
  String get detailPrice => '価格';

  @override
  String get detailLocation => '位置';

  @override
  String get detailGetDirections => '道順を調べる';

  @override
  String get detailParkMap => '園内マップ';

  @override
  String get detailViewOnMap => '地図で見る';

  @override
  String get detailMapsError => 'このデバイスではマップを開けませんでした。';

  @override
  String get detailGoogleMaps => 'Googleマップ';

  @override
  String get detailAppleMaps => 'アップルマップ';

  @override
  String get detailOpenInMaps => 'マップで開く';

  @override
  String detailDriveFromOrlando(String time) {
    return 'オーランドから車で $time';
  }

  @override
  String detailDriveFromHub(String time, String hub) {
    return '$timeから車で $hub';
  }

  @override
  String get detailSaveToItinerary => '旅程に保存';

  @override
  String get detailSaved => '保存されました';

  @override
  String get detailSavedSnack => '旅程に保存されました';

  @override
  String get detailRemovedSnack => '旅程から削除されました';

  @override
  String get detailSetHomeBase => 'ホームベースとして設定する';

  @override
  String get detailHomeBaseActive => 'あなたの旅行のホームベース';

  @override
  String get detailHomeBaseHint => 'あなたの一日のルートはここで始まり、ここで終わります。';

  @override
  String get detailHomeBaseSetSnack => '旅行のホームベースとして設定する';

  @override
  String get detailHomeBaseClearedSnack => 'ホームベースクリア';

  @override
  String get detailMenuTitle => 'メニューのハイライト';

  @override
  String get detailMenuDisclaimer => '厳選されたハイライト — 全メニューと価格は会場によって異なる場合があります。';

  @override
  String get detailMenuComingSoon =>
      'このメニューはまだ検討中です。それまでの間、最新のメニューと価格をオンラインでご覧ください。';

  @override
  String get detailViewMenuOnline => 'メニューをオンラインで見る';

  @override
  String get photoClose => '近い';

  @override
  String get photoViewDestination => '目的地を表示';

  @override
  String get photoBy => '写真提供者';

  @override
  String get photoOn => '／';

  @override
  String milesFromOrlando(String distance) {
    return 'オーランドから$distance';
  }

  @override
  String milesFromHub(String distance, String hub) {
    return '$distanceからの$hub';
  }

  @override
  String get landingBadge => 'LUXORA · あなたのコンシェルジュ';

  @override
  String get landingTitle1 => '休暇';

  @override
  String get landingTitle2 => 'すでに始まっています。';

  @override
  String get landingSubtitle =>
      'Luxora AI は、あなたの感情的に知的なコンシェルジュです。隠れた宝石、屋上での夕日、そして荷物をまとめる前から忘れられない気分になる瞬間を提供します。';

  @override
  String get landingBegin => '旅を始める';

  @override
  String get landingTalk => 'ルクソラと話す';

  @override
  String get landingWhy => 'これを構築する理由';

  @override
  String get storyTitle => '私たちの物語';

  @override
  String get storyHeroBadge => '意図を持って構築';

  @override
  String get storyHeroCreator => 'クリエイター、Luxora AI';

  @override
  String get storyHeroSubtitle => 'フロリダ・感動ファースト旅行';

  @override
  String get storyHeading => '私たちが Luxora を構築する理由';

  @override
  String get storyProblemLead =>
      'フロリダ/オーランドへの旅行の計画は、驚くほど細分化されており、膨大な作業であることがわかりました。';

  @override
  String get storyJumpingBetween => '人々は通常、間を飛び越えます';

  @override
  String get storyProblemTail => '…それでも結局はありきたりな観光プランになってしまいます。';

  @override
  String get storyDifferentLead => '私たちは何か違うものを作りたいと思っています。';

  @override
  String get storyNotPlannerTitle => 'ただの旅行プランナーではない';

  @override
  String get storyNotPlannerBody => '感情優先の AI 旅行コンパニオン。';

  @override
  String get storyInsteadOfAsking => '尋ねる代わりに';

  @override
  String get storyAppAsks => 'アプリが尋ねる';

  @override
  String get storyInsteadQuestion => '「どこに行けばいいですか？」';

  @override
  String get storyFeelQuestion => '「今回の旅はどんな感じにしたいですか？」';

  @override
  String get storyMoodBuildLine => 'その後、AI がその気分に基づいてパーソナライズされたエクスペリエンスを構築します。';

  @override
  String get storyFloridaFirstTitle => 'なぜフロリダとオーランドが最初なのでしょうか?';

  @override
  String get storyFloridaFirstLead => 'オーランドは完璧なテスト市場です。';

  @override
  String get storyVisionTitle => '私たちのビジョン';

  @override
  String get storyVisionLead => '組み合わせる：';

  @override
  String get storyVisionCard =>
      'そのため、このアプリは、退屈な旅程作成ツールではなく、高級 AI コンシェルジュに近いものであると感じられます。';

  @override
  String get storyLongTermTitle => '長期的なチャンス';

  @override
  String get storySourceGoogleMaps => 'Googleマップ';

  @override
  String get storySourceTikTok => 'TikTok';

  @override
  String get storySourceInstagram => 'インスタグラムリール';

  @override
  String get storySourceTravelBlogs => '旅行ブログ';

  @override
  String get storySourceRestaurantApps => 'レストランアプリ';

  @override
  String get storySourceWeatherApps => '天気アプリ';

  @override
  String get storySourceTicketSites => 'チケットウェブサイト';

  @override
  String get storySourceTop10 => 'ランダムな「オーランド トップ 10」記事';

  @override
  String get storyBulletMarket => '巨大な観光市場';

  @override
  String get storyBulletAudience => '家族連れ、カップル、贅沢な旅行者、ウェルネス旅行者';

  @override
  String get storyBulletOptions => '数え切れないほどのレストラン、リゾート、隠れた名所、テーマパーク、温泉、ナイトライフ';

  @override
  String get storyBulletRepeat => '高いリピート訪問行動';

  @override
  String get storyBulletLogisticsGap =>
      'ほとんどの旅行アプリはエクスペリエンス デザインではなく、物流に重点を置いています';

  @override
  String get storyPillarAiItinerary => 'AIによる旅程生成';

  @override
  String get storyPillarMoodPlanning => '気分に基づいた旅行計画';

  @override
  String get storyPillarLiveDiscovery => 'ライブ発見とトレンド体験';

  @override
  String get storyPillarHiddenGems => '隠れた地元の宝石';

  @override
  String get storyPillarRouting => 'スマートなルーティング';

  @override
  String get storyPillarWeatherSunset => '天気と日没のインテリジェンス';

  @override
  String get storyPillarPremiumUx => 'プレミアムな美的UX';

  @override
  String get storyOpportunityMultilingual => '多言語展開';

  @override
  String get storyOpportunityAffiliate => 'アフィリエイトと予約パートナーシップ';

  @override
  String get storyOpportunityInventory => 'レストラン、体験、チケット';

  @override
  String get storyOpportunitySubscriptions => 'プレミアムサブスクリプション';

  @override
  String get storyOpportunityScale => 'フロリダを超えて拡張可能 → 後で他の目的地へ';

  @override
  String get landingValues => '思い出・感情・逃避・つながり';

  @override
  String get landingRegionBadge => 'Luxoraが輝く場所';

  @override
  String get landingRegionTitle => 'キュレーションされた目的地 — あなたの気持ちに合わせて計画されています';

  @override
  String get onboardFinish => 'コンシェルジュに会いましょう';

  @override
  String get onboardBuilding => '冒険を作成中…';

  @override
  String get onboardStep1Title => '夢が最初に着く場所';

  @override
  String get onboardStep1Subtitle => 'どこに向かっているのですか？';

  @override
  String get onboardDestination => '行き先';

  @override
  String get onboardRegion => '地域';

  @override
  String get onboardCityLabel => 'あなたの都市を選択してください';

  @override
  String get onboardCityUnlockNote =>
      '各目的地には独自のコンシェルジュによるロック解除があり、都市ごとに 1 回のみ購入できます。';

  @override
  String get landingCityLabel => 'どこに行くの？';

  @override
  String get paywallSwitchCity => '行き先';

  @override
  String get paywallUnlockingDestination => 'この旅行のロック解除';

  @override
  String paywallUnifiedPriceHeadline(String price) {
    return '各シティパックは$priceで解除';
  }

  @override
  String get paywallUnifiedPriceBody =>
      'オーランド、マイアミ、フロリダキーズ、タンパベイ、セントオーガスティン、ネイプルス、デスティン＆30A、ラスベガス、ニューヨーク — さらにDisney・Universalパック。同じ価格の買い切り。サブスクなし。';

  @override
  String paywallSelectedPackToday(String packName) {
    return '本日の解除：$packName';
  }

  @override
  String paywallAddonUnifiedHeadline(String price) {
    return 'Disney & Universal — $price 買い切り';
  }

  @override
  String get paywallAddonUnifiedBody => 'フロリダ各パックと同じシンプルな価格 — 一度の解除で生涯アクセス。';

  @override
  String get cityPickerUnlocked => 'ロック解除済み';

  @override
  String cityPickerUnlockPrice(String price) {
    return '$priceのロックを解除する';
  }

  @override
  String get cityPickerThemeParksSubtitle => 'オーランド アドオン · ディズニーとユニバーサルを一緒に';

  @override
  String get onboardStep2Title => '自由を感じる時間';

  @override
  String get onboardStep2Subtitle => '逃亡はいつ始まりますか？';

  @override
  String get onboardStartDateLabel => '開始日';

  @override
  String get onboardEndDateLabel => '終了日';

  @override
  String get onboardPickDate => 'タップして選択してください';

  @override
  String get onboardSelectStartDate => '開始日を選択してください';

  @override
  String get onboardSelectEndDate => '終了日を選択してください';

  @override
  String get onboardDatesHint => 'これらは [旅行] タブでいつでも変更できます。';

  @override
  String get onboardStepBudgetTitle => '簡単に計画を立てる';

  @override
  String get onboardStepBudgetSubtitle => 'この逃避には何が適切だと感じますか?';

  @override
  String get onboardBudget => '旅行予算 (USD)';

  @override
  String get onboardStep3Title => 'ストーリーを共有する人';

  @override
  String get onboardStep3Subtitle => '誰が一緒に旅行しますか?';

  @override
  String get onboardTravelers => '旅行者';

  @override
  String get onboardStep4Title => 'あなたのリズム';

  @override
  String get onboardStep4Subtitle => '日々はどのように流れるべきでしょうか？';

  @override
  String get onboardNightlife => 'ナイトライフへの興味';

  @override
  String get onboardFoodie => '食通の情熱';

  @override
  String get onboardPoolside => 'プールサイドとダウンタイム';

  @override
  String get onboardAdventure => '冒険とアウトドア';

  @override
  String get onboardCulture => '文化・観光';

  @override
  String get dayFlowSubtitle => 'チェックリストではなく、自分がどう感じたいかを中心に一日を形作ります。';

  @override
  String get dayFlowMorning => '朝';

  @override
  String get dayFlowMidday => '正午';

  @override
  String get dayFlowAfternoon => '午後';

  @override
  String get dayFlowEvening => '夕方';

  @override
  String get dayFlowNight => '夜';

  @override
  String get dayFlowReasonMorningPool => '一日が始まる前に、プールサイドやスパでゆっくりとおくつろぎください。';

  @override
  String get dayFlowReasonMorningCalm => 'トーンを設定する穏やかなスタート。';

  @override
  String get dayFlowReasonMiddayAdventure => 'エネルギーのピーク時間 — 元気なうちに大冒険。';

  @override
  String get dayFlowReasonMiddayCulture => '明るいうちに観光。';

  @override
  String get dayFlowReasonMiddayIcon => 'その日の代表的な瞬間。';

  @override
  String get dayFlowReasonMiddayLunch => '体験の合間に昼食を取るための休憩。';

  @override
  String get dayFlowReasonAfternoonDowntime => '午後は充電のための休憩時間。';

  @override
  String get dayFlowReasonAfternoonGem => '人混みから離れた隠れた宝石。';

  @override
  String get dayFlowReasonEveningDining => 'その日の食事 - グルメなあなたが選ぶもの。';

  @override
  String get dayFlowReasonNightOut => '最後の輝き、夜の外出。';

  @override
  String weatherToday(String place) {
    return 'ただいま $place にいます';
  }

  @override
  String weatherSunset(String time) {
    return '日没 $time';
  }

  @override
  String weatherRainNote(int percent) {
    return '$percent% の降水確率 — 薄手のものを用意してください。';
  }

  @override
  String get weatherConditionClear => 'クリア';

  @override
  String get weatherConditionPartlyCloudy => '所により曇り';

  @override
  String get weatherConditionCloudy => '曇り';

  @override
  String get weatherConditionFog => '霧';

  @override
  String get weatherConditionDrizzle => '霧雨';

  @override
  String get weatherConditionRain => '雨';

  @override
  String get weatherConditionSnow => '雪';

  @override
  String get weatherConditionThunder => '雷雨';

  @override
  String get weatherConciergeTitle => 'お天気コンシェルジュ';

  @override
  String get weatherConciergeTapHint => 'タップすると旅行を意識した天気予報が表示されます';

  @override
  String get weatherConciergeAdviceTitle => 'ルクソラの天気予報';

  @override
  String weatherFeelsLike(String temp) {
    return '$temp のような感じ';
  }

  @override
  String get weatherHumidity => '湿度';

  @override
  String get weatherWind => '風';

  @override
  String weatherWindValue(String dir, int speed) {
    return '$dir、時速 $speed マイル';
  }

  @override
  String get weatherUv => '紫外線指数';

  @override
  String get weatherCloudCover => '雲量';

  @override
  String get weatherVisibility => '可視性';

  @override
  String weatherVisibilityMiles(String miles) {
    return '$milesマイル';
  }

  @override
  String weatherSunrise(String time) {
    return '日の出 $time';
  }

  @override
  String get weatherStatRain => '雨';

  @override
  String get weatherWhatToBring => '今日持っていくもの';

  @override
  String get weatherPlanImpact => '計画への影響';

  @override
  String get weatherHourlyTitle => '1時間ごとの見通し';

  @override
  String get weatherHourlyUnavailable => 'データを読み込むと、時間ごとの予報が表示されます。';

  @override
  String get weatherLiveRadar => 'ライブレーダー';

  @override
  String get weatherRadarComingSoon => 'ライブレーダーは近日公開予定です。';

  @override
  String get weatherRadarPlay => 'ループ再生';

  @override
  String get weatherRadarPause => 'ループを一時停止する';

  @override
  String get weatherRadarTapToExpand => 'タップすると全画面表示になります';

  @override
  String get weatherRadarNow => '今';

  @override
  String weatherRadarMinutesAgo(int minutes) {
    return '$minutes 分前';
  }

  @override
  String weatherRadarMinutesAhead(int minutes) {
    return '+$minutes分';
  }

  @override
  String get weatherRadarStepBack => '前のフレーム';

  @override
  String get weatherRadarStepForward => '後のフレーム';

  @override
  String get weatherRadarJumpNow => '今';

  @override
  String get weatherRadarJump1h => '−1時間';

  @override
  String get weatherRadarJump2h => '−2時間';

  @override
  String get weatherRadarJump30m => '+30分';

  @override
  String get weatherRadarSpeedSlow => '遅い';

  @override
  String get weatherRadarSpeedNormal => '普通';

  @override
  String get weatherRadarSpeedFast => '速い';

  @override
  String get weatherRadarLoopNote =>
      'レーダー ループ: 過去約 2 時間 (10 分単位)、および利用可能な場合は短距離ナウキャスト (4 時間の予報ではありません)。';

  @override
  String get shareMapPreviewCaption => '地図のプレビュー · Luxora で開くとライブルートが表示されます';

  @override
  String get shareRadarPreviewCaption => 'ライブドップラーレーダー · フルループでルクソラでオープン';

  @override
  String get weatherMapOverlays => '地図オーバーレイ';

  @override
  String get weatherOverlayPrecip => '降水量';

  @override
  String get weatherOverlayTemp => '温度';

  @override
  String get weatherOverlayWind => '風';

  @override
  String get weatherOverlayCloud => '雲量';

  @override
  String get weatherComingSoon => '近日公開';

  @override
  String get weatherAdjustDay => '天気に合わせて一日を調整する';

  @override
  String get weatherBestOutdoorWindow => '最高の屋外窓';

  @override
  String get weatherRainWindow => '雨が降る可能性があります';

  @override
  String get weatherSunsetRec => 'サンセットのおすすめ';

  @override
  String weatherOutdoorAtRisk(int count) {
    return '$count か所の屋外停留所が影響を受ける可能性があります';
  }

  @override
  String get weatherIndoorBackup => '屋内バックアップのアイデア';

  @override
  String get weatherAdviceLightJacket => '今晩は薄手のジャケットをご持参ください。';

  @override
  String weatherAdviceOutdoorBefore(String time) {
    return '$time までに屋外アクティビティを計画してください。';
  }

  @override
  String get weatherAdviceHighUv =>
      '今日は紫外線が強いので、日焼け止めを持参し、日中に長時間直射日光にさらされるのを避けてください。';

  @override
  String get weatherAdviceRainLater => '今日は後半に雨の危険性が高まるため、屋内での体験は午後に変更してください。';

  @override
  String get weatherAdviceWindBeach =>
      '今日は風が強く、ビーチやボートでのアクティビティが快適ではなくなる可能性があります。';

  @override
  String get weatherAdviceGreatSunset =>
      '今夜は素晴らしい夕焼けの状態です。屋上でのディナーや湖の散歩を検討してください。';

  @override
  String get weatherAdviceDefault => '空は扱いやすそうです。計画に従って、薄手のレイヤーを手元に置いておきましょう。';

  @override
  String weatherSunsetRecRooftop(String time) {
    return '$time 付近は晴れています。屋上でのディナーや湖の散歩が映えるかもしれません。';
  }

  @override
  String get weatherPackSunscreen => '日焼け止め';

  @override
  String get weatherPackSunglasses => 'サングラス';

  @override
  String get weatherPackUmbrella => '傘';

  @override
  String get weatherPackLightJacket => 'ライトジャケット';

  @override
  String get weatherPackShoes => '快適な靴';

  @override
  String get weatherPackWater => '水筒';

  @override
  String get weatherPackHat => '帽子';

  @override
  String get weatherPackPoncho => 'ポンチョ';

  @override
  String get weatherPackSwimwear => '水着';

  @override
  String weatherImpactRainLater(
    String time,
    String outdoorStop,
    String indoorStop,
  ) {
    return '$time 以降、降雨の危険性が高まります。 $outdoorStop を早めに移動し、$indoorStop を後で保存しておくことを検討してください。';
  }

  @override
  String weatherImpactHeat(String time) {
    return '猛暑の日中 — $time 前に屋外散歩を計画してください。';
  }

  @override
  String get weatherImpactClear => '今朝はアウトドアの計画に適した空模様です。';

  @override
  String weatherImpactMixed(int count) {
    return '今日は $count か所の屋外停留所でタイミングの調整が必要になる可能性があります。';
  }

  @override
  String get weatherImpactNoPlanRain =>
      '雨が降る可能性があります。まず屋内アンカーを使用して 1 日を組み立てましょう。';

  @override
  String weatherImpactNoPlanClear(String start, String end) {
    return '熱やにわか雨が発生する前に、屋外の窓は $start ～ $end の状態が最適です。';
  }

  @override
  String get weatherImpactNoPlanDefault =>
      '天気は安定しているようです。立ち寄る場所を順番に決める準備ができたら、「今日の計画」をタップします。';

  @override
  String get weatherImpactIndoorFallback => 'スパや美術館';

  @override
  String get hotelIntelBadge => 'ホテルインテリジェンス';

  @override
  String get hotelIntelTitle => 'ホームベースを探す';

  @override
  String get hotelIntelSubtitle =>
      'Luxora は、希望する旅行に基づいて、予約グリッドではなく、あなたの一日を形作る滞在を選択します。';

  @override
  String get hotelDiscoveryTitle => 'オーランドのために厳選';

  @override
  String get hotelMatchmakerTeaser =>
      'Luxora にあなたの旅行スタイルを伝えて、コンシェルジュが選んだ 3 つの滞在を正直な条件でご予約ください。';

  @override
  String get hotelMatchmakerCta => 'AIホテル仲人';

  @override
  String get hotelMatchmakerTitle => 'ホテルの仲人';

  @override
  String get hotelMatchmakerSubtitle => '旅行方法を共有する — Luxora は、一日を過ごす場所を推奨します。';

  @override
  String get hotelMatchmakerRun => 'トップ 3 の滞在を探す';

  @override
  String get hotelMatchBudget => '予算に余裕のあるコンフォートゾーン';

  @override
  String get hotelMatchTravelers => '旅行者';

  @override
  String get hotelMatchAdults => '大人';

  @override
  String get hotelMatchKids => 'キッズ';

  @override
  String get hotelMatchAttractions => 'リストにある観光スポット';

  @override
  String get hotelMatchLuxuryLevel => '求められる高級感のレベル';

  @override
  String get hotelMatchTransport => '移動方法';

  @override
  String get hotelTransportCar => 'レンタカー';

  @override
  String get hotelTransportRideshare => 'ライドシェア';

  @override
  String get hotelTransportShuttle => 'リゾートシャトル';

  @override
  String get hotelTransportWalkable => '歩きやすい近所';

  @override
  String get hotelMatchResultsTitle => '上位 3 試合';

  @override
  String hotelMatchWhyTitle(int score) {
    return '試合スコア $score';
  }

  @override
  String get hotelMatchBestForLabel => '以下に最適:';

  @override
  String get hotelMatchItineraryLabel => '旅程：';

  @override
  String get hotelMatchTradeoffsLabel => 'トレードオフ:';

  @override
  String get hotelMatchNearbyLabel => '近く：';

  @override
  String get hotelLuxoraScore => 'ルクソラ';

  @override
  String get hotelHomeBaseBadge => 'ホームベース';

  @override
  String get hotelScoreLuxury => '贅沢';

  @override
  String get hotelScoreFamily => '家族';

  @override
  String get hotelScoreRomance => 'ロマンス';

  @override
  String get hotelScoreWalkability => '歩く';

  @override
  String get hotelWhyRecommendTitle => 'Luxora がこれを推奨する理由';

  @override
  String get hotelItineraryImpactTitle => 'これがあなたの日々をどのように形作るか';

  @override
  String hotelItineraryImpactBody(String driveTime, int friction) {
    return 'ハブからのおよそのドライブ: $driveTime。移動摩擦スコア: $friction/90 (値が低いほど穏やかです)。';
  }

  @override
  String get hotelAddHomeBase => 'ホームベースとして追加';

  @override
  String get hotelHomeBaseActive => 'ホームベースアクティブ';

  @override
  String get hotelViewOnMap => '地図で見る';

  @override
  String get hotelGetDirections => '道順を調べる';

  @override
  String get hotelCheckRates => '料金を確認する';

  @override
  String get hotelVisitWebsite => 'ウェブサイトにアクセス';

  @override
  String get hotelLinkUnavailable => 'この滞在では予約リンクがまだ利用できません。';

  @override
  String get hotelLinkOpenFailed => 'リンクを開けませんでした。ブラウザを確認するか、もう一度試してください。';

  @override
  String get hotelSave => 'ホテルを保存';

  @override
  String get hotelSaved => '保存されました';

  @override
  String get hotelDistanceTitle => '主要スポットまでの距離';

  @override
  String get hotelCompareTitle => '滞在を比較する';

  @override
  String get hotelCompareSubtitle => 'コンシェルジュによる横並びビュー - 最大 3 つのホテル。';

  @override
  String hotelCompareSelected(int count) {
    return '$count 個が選択されました';
  }

  @override
  String get hotelComparePrice => '価格帯';

  @override
  String get hotelCompareDriveImpact => '影響を与える';

  @override
  String get hotelCompareNearby => '近くの見どころ';

  @override
  String get hotelPriceBudget => '予算';

  @override
  String get hotelPriceModerate => '適度';

  @override
  String get hotelPriceUpscale => '高級感のある';

  @override
  String get hotelPriceLuxury => '贅沢';

  @override
  String get hotelTagCouples => 'カップルに最適';

  @override
  String get hotelTagDisney => 'ディズニーに最適';

  @override
  String get hotelTagUniversal => 'ユニバーサルに最適';

  @override
  String get hotelTagLuxuryStaycation => '贅沢なステイケーション';

  @override
  String get hotelTagFamily => 'ファミリー向け';

  @override
  String get hotelTagQuiet => '静かな逃避行';

  @override
  String get hotelTagWalkableDining => '歩きやすいダイニング';

  @override
  String get hotelTagResort => 'リゾート気分';

  @override
  String get hotelTagBudget => '予算に優しい';

  @override
  String get hotelReasonMatchesMood => '旅の気分やペースに合わせて。';

  @override
  String get hotelReasonCloseStops => 'タイムライン上の計画された停車地に近い。';

  @override
  String hotelReasonSavesDrive(String time) {
    return '一般的なハブと比較して、中心から約 $time 分の運転時間を節約します。';
  }

  @override
  String hotelReasonFitsBudget(String range) {
    return '間違ったリゾートに浪費することなく、$range の快適ゾーンに適合します。';
  }

  @override
  String get hotelReasonBetterGroup => 'グループのタイプとエネルギーレベルにより適しています。';

  @override
  String get hotelReasonNearbyDining => '気軽に夜を楽しめる近くのおいしいレストラン。';

  @override
  String get hotelReasonLowStress => 'リゾート スタイルの静けさ - 物流を減らし、より多くの休暇を。';

  @override
  String get hotelMatchAttractionsGeneral => '予定しているアトラクション';

  @override
  String hotelMatchWhyMulti(String attractions, String hotel) {
    return '$attractions の旅程に基づいて、$hotel は車での移動時間を短縮し、夜の過ごしやすさを確保します。';
  }

  @override
  String hotelMatchWhySingle(String hotel, String neighborhood) {
    return '$neighborhood の $hotel は、この旅行の感じ方にぴったりです。';
  }

  @override
  String get hotelMatchBestForFamily => '公園へのアクセスを犠牲にすることなく、プールで一日を楽しみたい家族。';

  @override
  String get hotelMatchBestForCouple => 'テーマパークのような混乱のないロマンスを望んでいるカップル。';

  @override
  String get hotelMatchBestForGroup => '快適さ、アクセス、そして穏やかな物流のバランスをとったグループ。';

  @override
  String hotelMatchImpactDisney(String time) {
    return 'ディズニーの運行距離は短くなります。自宅からパークまでは約 $time です。';
  }

  @override
  String get hotelMatchImpactUniversal =>
      'ユニバーサル エクスプレスの特典や水上タクシーの利用で、一日の時間を有効活用できます。';

  @override
  String get hotelMatchImpactWalkable =>
      '夕食まで歩いて行けます。長時間公園で過ごした後の駐車ストレスが軽減されます。';

  @override
  String hotelMatchImpactDefault(String time) {
    return '平均運転時間を $time 前後に保つことで、一日の流れをリラックスした状態に保ちます。';
  }

  @override
  String get hotelMatchTradeoffLuxuryBudget =>
      'プレミアム リゾート価格 — 部屋には多くの予算を設定し、他の場所では予算を抑えます。';

  @override
  String get hotelMatchTradeoffCarNeeded =>
      'どこにでも歩いて行ける拠点ではなく、車やライドシェアに頼ることになります。';

  @override
  String get hotelMatchTradeoffLessFamily =>
      '家族向けのリゾートほど、子供向けのアメニティには重点が置かれていません。';

  @override
  String get hotelMatchTradeoffLessRomantic =>
      '静かなカップルの隠れ家よりも、テーマパークのようなエネルギーがあふれています。';

  @override
  String get hotelMatchTradeoffDefault =>
      'すべての滞在にはトレードオフがあります。Luxora はこれを優先事項として最初に選びました。';

  @override
  String hotelNearbyDefault(String neighborhood) {
    return '$neighborhood周辺での食事と体験。';
  }

  @override
  String get mapHotelIntelBannerTitle => '適切なホームベースを選択する';

  @override
  String get mapHotelIntelBannerBody =>
      'ホテルによって、車での移動時間、一日の流れ、食事場所が決まります。 Luxora は、予約にプレッシャーをかけることなく、商品選びをお手伝いします。';

  @override
  String get mapHotelIntelBannerCta => 'ホテル インテリジェンスを探索する';

  @override
  String get sponsorLuxoraRecommended => 'ルクソラ推奨';

  @override
  String get sponsorBadgeFeaturedPartner => '注目のパートナー';

  @override
  String get sponsorBadgeSponsored => 'スポンサー付き';

  @override
  String get sponsorBadgePromoted => '昇格';

  @override
  String get sponsorBadgePartnerOffer => 'パートナーオファー';

  @override
  String get sponsorCtaVisitWebsite => 'ウェブサイトにアクセス';

  @override
  String get sponsorCtaBookNow => '今すぐ予約する';

  @override
  String get sponsorCtaCheckRates => '料金を確認する';

  @override
  String get sponsorCtaGetTickets => 'チケットを入手する';

  @override
  String get sponsorCtaViewOffer => 'オファーを見る';

  @override
  String get featuredStaysTitle => '注目の滞在';

  @override
  String get featuredStaysSubtitle =>
      'パートナー プレースメント — Luxora のオーガニック ホテル マッチ スコアとは別のものです。';

  @override
  String get featuredExperiencesTitle => '注目の体験';

  @override
  String get featuredExperiencesSubtitle =>
      '気分に合わせておすすめのアイテムをプロモートします。常にラベルが付けられ、AI ランクに偽装されることはありません。';

  @override
  String get featuredDiningTitle => '注目のダイニング';

  @override
  String get featuredDiningSubtitle =>
      'パートナー レストラン Luxora がハイライトする — あなたのオーガニック宝石リストは独立しています。';

  @override
  String get featuredTicketPartnersTitle => '注目のチケットパートナー';

  @override
  String get featuredTicketPartnersSubtitle =>
      '認定パートナーのオファー — 以下のオーガニック節約額と比較してください。';

  @override
  String get featuredCityHomeTitle => '注目のパートナー';

  @override
  String get featuredCityHomeSubtitle =>
      'オーランドにとって役立つパートナー オプション — AI が選択するように明確にマークされ、決して隠されることはありません。';

  @override
  String get dayFlowVibeFoodie => '食通';

  @override
  String get dayFlowVibeNightlife => 'ナイトライフ';

  @override
  String get dayFlowVibePoolside => 'プールサイド';

  @override
  String get dayFlowVibeAdventure => '冒険好き';

  @override
  String get dayFlowVibeCulture => '文化';

  @override
  String get onboardStep5Title => 'ルクソラの中心部';

  @override
  String get onboardStep5Subtitle => 'この旅行をどんな気分にしたいですか?';

  @override
  String get onboardTripFeelHint => '夕日が沈むディナー、ゆっくりとした朝、パートナーとの笑い…。';

  @override
  String get onboardStepNameEyebrow => 'あなたの物語は名前から始まります';

  @override
  String get onboardStepNameTitle => 'この旅行を何と呼べばいいでしょうか？';

  @override
  String get onboardStepNameSubtitle =>
      'Luxora では、あなたの雰囲気からタイトルを作成したり、独自のタイトルを入力したりできます。';

  @override
  String get onboardTripNameLuxora => 'ルクソーラに名前を付けましょう';

  @override
  String get onboardTripNameYours => '名前をつけておきます';

  @override
  String get onboardTripNameHint => '春の記念日の脱出…';

  @override
  String onboardTripNameSuggested(String name) {
    return 'Luxora は次のように提案します: $name';
  }

  @override
  String get conciergeTripNameLabel => '旅行名';

  @override
  String get moodRomantic => 'ロマンチック';

  @override
  String get moodRelaxing => 'リラックス';

  @override
  String get moodAdventurous => '冒険好き';

  @override
  String get moodLuxurious => '豪華な';

  @override
  String get moodFamily => '家族の絆';

  @override
  String get moodSocial => '社交';

  @override
  String get moodNature => '自然重視';

  @override
  String get moodWellness => 'ウェルネス リトリート';

  @override
  String get moodFoodie => 'グルメ体験';

  @override
  String get catHiddenGems => '隠れた宝石';

  @override
  String get catLuxuryStay => '贅沢なステイケーション';

  @override
  String get catBeaches => 'ビーチ';

  @override
  String get catRooftop => '屋上ダイニング';

  @override
  String get catSpas => 'スパ';

  @override
  String get catNightlife => 'ナイトライフ';

  @override
  String get catFamily => '家族';

  @override
  String get catEco => 'エコツーリズム';

  @override
  String get catThemeParks => 'テーマパーク';

  @override
  String get catRomantic => 'ロマンチックな休暇';

  @override
  String get catFood => '食体験';

  @override
  String get catSprings => 'スプリングス';

  @override
  String get catIslands => 'アイランドホッピング';

  @override
  String get catInfluencer => 'インフルエンサーにふさわしい';

  @override
  String get placeCatBeach => 'ビーチ';

  @override
  String get placeCatDining => 'ダイニング';

  @override
  String get placeCatNature => '自然';

  @override
  String get placeCatNightlife => 'ナイトライフ';

  @override
  String get placeCatWellness => 'ウェルネス';

  @override
  String get placeCatFamily => '家族';

  @override
  String get placeCatSprings => 'スプリングス';

  @override
  String get placeCatRomantic => 'ロマンチック';

  @override
  String get placeCatAdventure => 'アドベンチャー';

  @override
  String get placeCatHotel => 'ホテル';

  @override
  String get styleLessCrowded => '混雑が少ない';

  @override
  String get styleLuxurySubtle => '高級だけど派手さはない';

  @override
  String get styleHiddenLuxury => '隠れた贅沢';

  @override
  String get styleWalkable => '可能であれば歩いて行ける';

  @override
  String get styleSlowMornings => 'ゆっくりとした朝';

  @override
  String get styleNoTraps => '観光客の罠はありません';

  @override
  String get styleNatureHeavy => '自然が重い';

  @override
  String get styleNatureWellness => '自然 + ウェルネスのみ';

  @override
  String get styleAestheticDining => 'エステティックダイニング';

  @override
  String get styleFamilyEasy => '家族で使いやすい物流';

  @override
  String get paywallHeroEyebrow => 'あなたの専属コンシェルジュ';

  @override
  String get paywallHeroHeadline => '休暇を無駄にしないでください';

  @override
  String get paywallHeroSubheadline => 'Luxora は旅行を楽しめるように計画します。';

  @override
  String get paywallEmotionalLine => 'あなたはすでに休暇に何千ドルも費やしています。経験を偶然に任せないでください。';

  @override
  String paywallHeadlineCouples(String cityName) {
    return '$cityName での完璧な休暇はここから始まります。';
  }

  @override
  String paywallHeadlineFamily(String cityName) {
    return '$cityName での計画に費やす時間を減らし、思い出作りに多くの時間を費やしましょう。';
  }

  @override
  String paywallHeadlineLuxury(String cityName) {
    return '$cityName を今までとは違う体験にしてください。';
  }

  @override
  String paywallHeadlineAdventure(String cityName) {
    return 'ほとんどの観光客が見たことのない $cityName を発見してください。';
  }

  @override
  String paywallHeadlineFoodie(String cityName) {
    return '地元の情報通のように $cityName を味わいましょう。';
  }

  @override
  String get paywallWhatYouUnlock => 'ロックを解除するもの';

  @override
  String get paywallFeatureAiConcierge => 'AIコンシェルジュ';

  @override
  String get paywallFeatureItineraries => 'パーソナライズされた旅程';

  @override
  String get paywallFeatureHiddenGems => '隠された宝石';

  @override
  String get paywallFeatureHotelIntel => 'ホテルインテリジェンス';

  @override
  String get paywallFeatureTicketSavings => '賢くチケットを節約';

  @override
  String get paywallFeatureWeatherConcierge => 'お天気コンシェルジュ';

  @override
  String get paywallFeatureCrowdIntel => 'タイミングのヒント';

  @override
  String get paywallFeatureGpsNav => 'GPSナビゲーション';

  @override
  String get paywallFeatureLocalSecrets => 'ローカルの秘密';

  @override
  String get paywallFeatureDining => 'おすすめのダイニング';

  @override
  String get paywallFeatureUnlimitedPlanning => '無制限の都市計画';

  @override
  String get paywallWhyTravelersUnlock => '旅行者がルクソラのロックを解除する理由';

  @override
  String get paywallBenefitSaveTimeTitle => '時間を節約する';

  @override
  String get paywallBenefitSaveTimeBody => '何時間もかかる調査や計画を省略できます。';

  @override
  String get paywallBenefitSaveMoneyTitle => 'お金を節約する';

  @override
  String get paywallBenefitSaveMoneyBody => 'チケットの節約、地元のお得な情報、賢い選択を見つけてください。';

  @override
  String get paywallBenefitAvoidTrapsTitle => '観光客の罠を回避する';

  @override
  String get paywallBenefitAvoidTrapsBody => '地元の人が実際におすすめする体験を見つけてください。';

  @override
  String get paywallBenefitTravelSmarterTitle => 'よりスマートに旅行';

  @override
  String get paywallBenefitTravelSmarterBody =>
      '天気、混雑状況、旅行スタイルに基づいておすすめ情報を入手します。';

  @override
  String paywallValueStory(String cityName, String price) {
    return '各シティパック（オーランドのDisney・Universal含む）は$priceで解除。$cityName向けフルコンシェルジュ：旅程、隠れた名所、ホテル情報、無制限AIガイド。';
  }

  @override
  String get paywallRoiHook => '残念な食事、高いチケット、無駄な午後は、この買い切り解除より高くつきます。';

  @override
  String get paywallPeaceOfMindTitle => '安心感を標準装備';

  @override
  String get paywallPeaceOfMindBody =>
      '追加のサブスクではありません。到着前に計画され、現地でも支えられる、より賢い休暇を買うのです。';

  @override
  String get paywallLockedPreviewTitle => 'コンシェルジュの中でお待ちしています';

  @override
  String get paywallLockedPreviewSubtitle =>
      'ロックを解除すると、あなたの旅行に合わせたルートと秘密が明らかになります。';

  @override
  String get paywallLockedDateNight => 'ロマンチックなデートナイトルート';

  @override
  String get paywallLockedHiddenLuxury => '隠れた贅沢な体験';

  @override
  String get paywallLockedVipSecrets => 'VIP ローカルの秘密';

  @override
  String get paywallLockedConciergeRecs => 'コンシェルジュのおすすめ';

  @override
  String get paywallLockedFamilyPlans => 'ファミリーストレスフリープラン';

  @override
  String get paywallLockedWeatherReroute => '天候に応じたルート変更';

  @override
  String get paywallLockedHotelMatchmaker => 'スマートホテル仲人';

  @override
  String paywallUnlockCityConcierge(String cityName) {
    return '$cityName コンシェルジュのロックを解除する';
  }

  @override
  String get paywallOneTimePurchase => '1回限りの購入';

  @override
  String get paywallNoSubscription => '購読なし';

  @override
  String get paywallNoMonthlyFees => '月額料金なし';

  @override
  String paywallLifetimeAccess(String cityName) {
    return '生涯 $cityName アクセス';
  }

  @override
  String paywallFutureUpdatesIncluded(String cityName) {
    return '今後の $cityName のアップデートが含まれます';
  }

  @override
  String paywallMostVacationsCost(
    String cityName,
    String minUsd,
    String maxUsd,
  ) {
    return 'ほとんどの $cityName の休暇の費用は $minUsd～$maxUsd+';
  }

  @override
  String paywallLuxoraPriceLine(String price) {
    return '$price 1 回';
  }

  @override
  String get paywallLessThanDinner => '休暇のディナーの費用よりも安くなります。';

  @override
  String get paywallSocialProofTitle => 'ルクソラのロックを解除した旅行者';

  @override
  String get paywallSocialProofHeading => '着陸前から価値あり';

  @override
  String get paywallReview1 => '「計画に費やす時間を節約できました。」';

  @override
  String get paywallReview2 => '「私たちが決して発見できなかった場所を見つけました。」';

  @override
  String get paywallReview3 => '「隠された宝石だけでも価値があります。」';

  @override
  String paywallCtaUnlock(String cityName) {
    return '$cityName コンシェルジュのロックを解除する';
  }

  @override
  String get paywallContinueExploring => '探検を続ける';

  @override
  String get paywallConciergePromise => 'サブスクなし · 生涯シティアクセス';

  @override
  String get paywallRestorePurchases => '購入したものを復元する';

  @override
  String get paywallRestorePreviewDisabled =>
      'プレビューモードでは復元は無効です — 完全ビルドでテストしてください。';

  @override
  String get paywallPurchaseSuccess => '購入が完了しました - コンシェルジュのロックが解除されました。';

  @override
  String get paywallPurchasePending => '購入を完了しています…';

  @override
  String get paywallPurchaseFailed => '購入を完了できませんでした。もう一度試すか、購入を復元してください。';

  @override
  String get paywallPurchaseCanceled => '購入はキャンセルされました。';

  @override
  String get paywallRestoreComplete => '購入が復元されました。';

  @override
  String get paywallRestoreNone =>
      'この Apple ID または Google アカウントで以前に購入したものは見つかりませんでした。';

  @override
  String get paywallStoreUnavailable => 'このデバイスでは App Store での課金は利用できません。';

  @override
  String get paywallProductUnavailable => 'このパックはまだストアでは入手できません。';

  @override
  String get settingsUnlockConciergeTitle => 'シティコンシェルジュのロックを解除する';

  @override
  String get settingsUnlockConciergeSubtitle =>
      '1 回限りのシティ パック — サブスクリプションではありません';

  @override
  String get settingsOpenConciergeSubtitle => 'AI コンシェルジュ タブを開く';

  @override
  String get weatherMiamiHumidityIndoor =>
      '今日は湿度が高いですね。早めにビーチやプールに行き、最も暑い時間帯にはウィンウッドやブリッケルで屋内ダイニングやギャラリーを楽しみましょう。';

  @override
  String get weatherMiamiHeatAdvisory =>
      '暑さに関する注意喚起の条件 — 軽い生地、水分補給、屋外での休憩の間に日よけを休憩すること。';

  @override
  String get weatherMiamiBeachMorning =>
      '砂浜では強い紫外線が降り注ぐため、日焼け止めを塗り、帽子をかぶって、正午前のビーチタイムを過ごします。';

  @override
  String get weatherMiamiBoatWind =>
      '風が強い - ボートやヨットのアクティビティを再考してください。屋上ダイニングはまだ営業できるかもしれない。';

  @override
  String weatherMiamiRainReroute(String indoorSpot) {
    return '雨が降りそうなので、屋外の予定を $indoorSpot やギャラリーの時間に変更してください。';
  }

  @override
  String get weatherMiamiSunsetWaterfront =>
      '夕日が強く見えます。ウォーターフロントまたは東から西の景色を望む屋上です。';

  @override
  String get miamiBeachIntelTitle => 'ビーチインテリジェンス';

  @override
  String miamiBeachBestTime(String time) {
    return 'ベストタイム: $time';
  }

  @override
  String get miamiBeachFamilyScore => '家族';

  @override
  String get miamiBeachCrowdScore => '群衆';

  @override
  String get miamiBeachPhotoScore => '写真';

  @override
  String get miamiBeachRomanceScore => 'ロマンス';

  @override
  String get miamiBeachSunsetScore => '日没';

  @override
  String miamiBeachParking(String level) {
    return '駐車場: $level';
  }

  @override
  String get miamiNightlifeTitle => 'ナイトライフ コンシェルジュ';

  @override
  String miamiNightlifeDressCode(String code) {
    return 'ドレスコード: $code';
  }

  @override
  String miamiNightlifeArrival(String time) {
    return '最高の到着時間: $time';
  }

  @override
  String get miamiNightlifeReservation => '予約をお勧めします';

  @override
  String get miamiMoodRoutesTitle => 'マイアミ ムード ルート';

  @override
  String get tampaBayMoodRoutesTitle => 'タンパベイ・ムードルート';

  @override
  String get stAugustineMoodRoutesTitle => 'セントオーガスティン・ムードルート';

  @override
  String get naplesMoodRoutesTitle => 'ナプレス・ムードルート';

  @override
  String get destin30aMoodRoutesTitle => 'デスティン＆30A・ムードルート';

  @override
  String get vegasMoodRoutesTitle => 'ラスベガス・ムードルート';

  @override
  String miamiMoodRouteStart(String time) {
    return '$time 頃から開始';
  }

  @override
  String get keysWaterIntelTitle => 'キーズウォーターインテリジェンス';

  @override
  String keysWaterBestTime(String time) {
    return '最適なウィンドウ: $time';
  }

  @override
  String keysWaterTemp(String note) {
    return '水: $note';
  }

  @override
  String get keysWaterSnorkelScore => 'スノーケル';

  @override
  String get keysWaterDivingScore => 'ダイビング';

  @override
  String get keysWaterBoatingScore => 'ボート';

  @override
  String get keysWaterFishingScore => '魚';

  @override
  String get keysWaterWindScore => '風';

  @override
  String get keysWaterSunsetScore => '日没';

  @override
  String get keysWaterCrowdScore => '群衆';

  @override
  String get keysMoodRoutesTitle => 'キーズ島のルート';

  @override
  String keysMoodRouteStart(String time) {
    return '$timeを開始';
  }

  @override
  String get paywallHeadlineMiamiDefault => 'マイアミを一味違った体験してみませんか';

  @override
  String get paywallHeadlineMiamiWeekend => 'マイアミの週末を無駄にしないでください';

  @override
  String get paywallOrlandoAddonsHeading => 'テーマパークパック';

  @override
  String get paywallOrlandoBaseIncludes =>
      'オーランドのロック解除には、食事、隠れた宝石、ホテル、公園以外の体験が含まれます。ディズニーとユニバーサルのテーマパーク パックを一緒に追加します。';

  @override
  String get paywallAddonThemeParksTitle => 'ディズニー＆ユニバーサルパック';

  @override
  String get paywallAddonThemeParksSubtitle =>
      'ウォルト ディズニー ワールドとユニバーサル オーランド — すべてのパーク、セール、ルート、混雑情報を 1 回のロック解除で利用できます。';

  @override
  String paywallUnlockAddon(String packName, String price) {
    return '$packName · $price のロックを解除します';
  }

  @override
  String get paywallAddonUnlocked => 'ロック解除済み';

  @override
  String get paywallAddonRequiresOrlando => '最初にオーランドのロックを解除する必要があります';

  @override
  String paywallUnlockAddonPack(String packName) {
    return '$packName のロックを解除する';
  }

  @override
  String paywallCtaUnlockAddon(String packName) {
    return '$packName のロックを解除する';
  }

  @override
  String get orlandoThemeParksPromptTitle => 'オーランドのディズニーとユニバーサルのロックを解除しますか?';

  @override
  String get orlandoThemeParksPromptBody =>
      'ウォルト ディズニー ワールドとユニバーサル オーランドのテーマ パーク パックを追加すると、すべてのパーク、チケット取引、ルート、混雑情報が 1 回のロックで解除されます。';

  @override
  String orlandoThemeParksPromptUnlock(String price) {
    return 'ロックを解除 · $price';
  }

  @override
  String get orlandoThemeParksPromptNotNow => '今じゃない';

  @override
  String get onboardV2Eyebrow => 'あなたの完璧な旅行をデザインしましょう';

  @override
  String get onboardV2StepTravelerEyebrow => 'ステップ1';

  @override
  String get onboardV2StepTravelerTitle => '誰と一緒に旅行していますか?';

  @override
  String get onboardV2StepTravelerSubtitle =>
      'Luxora は、クルーに合わせて宿泊、食事、ペース調整を行います。';

  @override
  String get onboardV2ChildrenLabel => 'お子様が旅行中ですか？';

  @override
  String get onboardV2StepStyleEyebrow => 'ステップ2';

  @override
  String get onboardV2StepStyleTitle => 'どのような旅行をお探しですか?';

  @override
  String get onboardV2StepStyleSubtitle => '自分がワクワクするものをすべて選んでください。';

  @override
  String get onboardV2StepHotelEyebrow => 'ステップ3';

  @override
  String get onboardV2StepHotelTitle => 'どのようなタイプの場所に滞在したいですか?';

  @override
  String get onboardV2StepHotelSubtitle => 'ブティックの逸品とリゾートのアイコンを組み合わせます。';

  @override
  String get onboardV2HotelBudgetLabel => 'ホテルの予算';

  @override
  String get onboardV2HotelAmenitiesLabel => '必須のアメニティ';

  @override
  String get onboardV2StepFoodEyebrow => 'ステップ4';

  @override
  String get onboardV2StepFoodTitle => 'どのような種類のレストランが好きですか?';

  @override
  String get onboardV2StepFoodSubtitle => '料理とダイニング スタイル - 好きなものをすべてお選びください。';

  @override
  String get onboardV2CuisineLabel => '料理の種類';

  @override
  String get onboardV2DiningStyleLabel => 'ダイニングスタイル';

  @override
  String get onboardV2StepPaceEyebrow => 'ステップ5';

  @override
  String get onboardV2StepPaceTitle => '一日の計画をどのように立てますか？';

  @override
  String get onboardV2StepPaceSubtitle => 'リラックスした朝も、充実した冒険も、あなた次第です。';

  @override
  String get onboardV2PaceRelaxedTitle => 'リラックスした';

  @override
  String get onboardV2PaceRelaxedBody => '1 日あたり 2 ～ 3 つのアクティビティ';

  @override
  String get onboardV2PaceBalancedTitle => 'バランスのとれた';

  @override
  String get onboardV2PaceBalancedBody => '1 日あたり 4 ～ 5 つのアクティビティ';

  @override
  String get onboardV2PacePackedTitle => '詰め込まれた';

  @override
  String get onboardV2PacePackedBody => '毎日を最大限に活用する';

  @override
  String get onboardV2StepGoalsEyebrow => 'ステップ6';

  @override
  String get onboardV2StepGoalsTitle => 'この旅行で最も重要なことは何ですか?';

  @override
  String get onboardV2StepGoalsSubtitle => '最大 5 つの優先順位を選択します。';

  @override
  String get onboardV2StepExperienceEyebrow => 'ステップ7';

  @override
  String get onboardV2StepExperienceTitle => 'どのような体験をしてみたいですか？';

  @override
  String get onboardV2StepExperienceSubtitle => 'これらをあなたの旅程に織り込みます。';

  @override
  String get onboardV2StepAvoidEyebrow => 'ステップ8';

  @override
  String get onboardV2StepAvoidTitle => '避けたいものは何ですか?';

  @override
  String get onboardV2StepAvoidSubtitle => 'Luxora は、旅行に無駄なものを一切排除します。';

  @override
  String get onboardV2StepEmotionEyebrow => 'ステップ9';

  @override
  String get onboardV2StepEmotionTitle => 'この旅行が成功したと感じられるものは何ですか?';

  @override
  String get onboardV2StepEmotionSubtitle => '主な感情を 1 つ選択してください。';

  @override
  String get onboardV2StepSummaryEyebrow => 'LUXORA';

  @override
  String onboardV2StepSummaryTitle(String name) {
    return '素晴らしいです、$nameさん。';
  }

  @override
  String get onboardV2StepSummarySubtitle =>
      'あなたがどんな旅行者か少しわかりました。\n\nこれからは好みに合わせて場所、体験、レストラン、隠れた名所をおすすめします。\n\nすべてあなた専用の提案です。\n\n一緒に何が見つかるか見てみましょう。';

  @override
  String get onboardSummaryHotels => 'ホテル';

  @override
  String get onboardSummaryRestaurants => 'レストラン';

  @override
  String get onboardSummaryHiddenGems => '隠れた宝石';

  @override
  String get onboardSummaryExperiences => '体験談';

  @override
  String get onboardSummaryHotelDefault => '予算に合わせて厳選された滞在';

  @override
  String onboardSummaryHotelType(String type) {
    return '$type 滞在';
  }

  @override
  String get onboardSummaryRooftopDining => '屋上でのダイニング体験';

  @override
  String onboardSummaryCuisine(String cuisine) {
    return '$cuisine のお気に入り';
  }

  @override
  String onboardSummaryPace(String pace) {
    return '$pace の 1 日のペース';
  }

  @override
  String get onboardSummaryRomantic => 'ロマンチックな夕日体験';

  @override
  String onboardSummaryEmotion(String emotion) {
    return '$emotion に焦点を当てた旅';
  }

  @override
  String get onboardSummaryPremiumGems => 'プレミアムな隠れた逸品';

  @override
  String get agendaSuggestionsForYou => 'あなたのために選ばれました';

  @override
  String get agendaSuggestionsAlternates => 'こちらも素晴らしい';

  @override
  String get agendaSuggestionsBrowseAll => 'すべて閲覧する';

  @override
  String get onboardPrefTravelerSolo => 'ソロ';

  @override
  String get onboardPrefTravelerCouple => 'カップル';

  @override
  String get onboardPrefTravelerFamily => '家族';

  @override
  String get onboardPrefTravelerFriends => '友達';

  @override
  String get onboardPrefTravelerBusiness => '仕事';

  @override
  String get onboardPrefChildrenNone => '子供はいません';

  @override
  String get onboardPrefChildrenToddlers => '幼児';

  @override
  String get onboardPrefChildrenElementary => '小学生';

  @override
  String get onboardPrefChildrenTeenagers => 'ティーンエイジャー';

  @override
  String get onboardPrefStyleLuxury => '贅沢';

  @override
  String get onboardPrefStyleRelaxation => 'リラクゼーション';

  @override
  String get onboardPrefStyleAdventure => 'アドベンチャー';

  @override
  String get onboardPrefStyleThemeParks => 'テーマパーク';

  @override
  String get onboardPrefStyleFoodie => '食通';

  @override
  String get onboardPrefStyleNightlife => 'ナイトライフ';

  @override
  String get onboardPrefStyleRomance => 'ロマンス';

  @override
  String get onboardPrefStyleShopping => '買い物';

  @override
  String get onboardPrefStyleBeaches => 'ビーチ';

  @override
  String get onboardPrefStyleWellness => 'ウェルネス';

  @override
  String get onboardPrefStyleNature => '自然';

  @override
  String get onboardPrefStylePhotography => '写真';

  @override
  String get onboardPrefStyleHiddenGems => '隠された宝石';

  @override
  String get onboardPrefStyleFamilyActivities => '家族向けアクティビティ';

  @override
  String get onboardPrefStyleLocalExperiences => '地元の体験';

  @override
  String get onboardPrefStyleEntertainment => 'エンターテインメント';

  @override
  String get onboardPrefHotelLuxuryResort => 'ラグジュアリーリゾート';

  @override
  String get onboardPrefHotelBoutique => 'ブティックホテル';

  @override
  String get onboardPrefHotelFamilyResort => 'ファミリーリゾート';

  @override
  String get onboardPrefHotelBudgetFriendly => '予算に優しい';

  @override
  String get onboardPrefHotelAdultsOnly => '大人限定';

  @override
  String get onboardPrefHotelSpaResort => 'スパリゾート';

  @override
  String get onboardPrefHotelBeachfront => 'ビーチフロント';

  @override
  String get onboardPrefHotelDowntown => 'ダウンタウン';

  @override
  String get onboardPrefHotelWalkable => '歩きやすいエリア';

  @override
  String get onboardPrefHotelThemeParkArea => 'テーマパークエリア';

  @override
  String get onboardPrefHotelModern => 'モダンなホテル';

  @override
  String get onboardPrefHotelHistoric => '歴史あるホテル';

  @override
  String get onboardPrefBudgetOne => '\$';

  @override
  String get onboardPrefBudgetTwo => '\$\$';

  @override
  String get onboardPrefBudgetThree => '\$\$\$';

  @override
  String get onboardPrefBudgetFour => '\$\$\$\$';

  @override
  String get onboardPrefAmenityPool => 'プール';

  @override
  String get onboardPrefAmenitySpa => 'スパ';

  @override
  String get onboardPrefAmenityGym => 'ジム';

  @override
  String get onboardPrefAmenityBreakfast => '無料の朝食';

  @override
  String get onboardPrefAmenityOceanView => 'オーシャンビュー';

  @override
  String get onboardPrefAmenityBalcony => 'バルコニー';

  @override
  String get onboardPrefAmenityKitchen => '台所';

  @override
  String get onboardPrefAmenityShuttle => 'シャトルサービス';

  @override
  String get onboardPrefAmenityPetFriendly => 'ペット可';

  @override
  String get onboardPrefCuisineAmerican => 'アメリカ人';

  @override
  String get onboardPrefCuisineItalian => 'イタリア語';

  @override
  String get onboardPrefCuisineMexican => 'メキシコ人';

  @override
  String get onboardPrefCuisineSeafood => 'シーフード';

  @override
  String get onboardPrefCuisineSteakhouse => 'ステーキハウス';

  @override
  String get onboardPrefCuisineSushi => '寿司';

  @override
  String get onboardPrefCuisineCuban => 'キューバ人';

  @override
  String get onboardPrefCuisineMediterranean => '地中海料理';

  @override
  String get onboardPrefCuisineAsian => 'アジア人';

  @override
  String get onboardPrefCuisineBbq => 'バーベキュー';

  @override
  String get onboardPrefCuisineFineDining => '高級ダイニング';

  @override
  String get onboardPrefCuisineLocalFavorites => '地元のお気に入り';

  @override
  String get onboardPrefCuisineFoodTrucks => 'フードトラック';

  @override
  String get onboardPrefCuisineRooftop => '屋上ダイニング';

  @override
  String get onboardPrefCuisineBrunch => 'ブランチ';

  @override
  String get onboardPrefCuisineDessert => 'デザート';

  @override
  String get onboardPrefDiningQuick => 'クイックサービス';

  @override
  String get onboardPrefDiningCasual => 'カジュアルダイニング';

  @override
  String get onboardPrefDiningFamily => 'ファミリー向け';

  @override
  String get onboardPrefDiningDateNight => 'デートナイト';

  @override
  String get onboardPrefDiningFine => '高級ダイニング';

  @override
  String get onboardPrefDiningWaterfront => 'ウォーターフロント';

  @override
  String get onboardPrefDiningHiddenGems => '隠された宝石';

  @override
  String get onboardPrefDiningLocal => '地元のお気に入り';

  @override
  String get onboardPrefGoalMakeMemories => '思い出を作る';

  @override
  String get onboardPrefGoalSaveMoney => 'お金を節約する';

  @override
  String get onboardPrefGoalAvoidCrowds => '混雑を避ける';

  @override
  String get onboardPrefGoalLuxury => '贅沢な体験';

  @override
  String get onboardPrefGoalBestFood => '最高の食べ物';

  @override
  String get onboardPrefGoalHiddenGems => '隠された宝石';

  @override
  String get onboardPrefGoalRelaxation => 'リラクゼーション';

  @override
  String get onboardPrefGoalAdventure => 'アドベンチャー';

  @override
  String get onboardPrefGoalBestPhotos => 'ベストフォト';

  @override
  String get onboardPrefGoalFamilyTime => '家族の時間';

  @override
  String get onboardPrefGoalRomance => 'ロマンス';

  @override
  String get onboardPrefGoalNightlife => 'ナイトライフ';

  @override
  String get onboardPrefGoalLocal => '地元の体験';

  @override
  String get onboardPrefGoalStressFree => 'ストレスフリーなプランニング';

  @override
  String get onboardPrefExpBoatTours => 'ボートツアー';

  @override
  String get onboardPrefExpSunsetCruises => 'サンセットクルーズ';

  @override
  String get onboardPrefExpAirboat => 'エアボートツアー';

  @override
  String get onboardPrefExpThemeParks => 'テーマパーク';

  @override
  String get onboardPrefExpMuseums => '美術館・博物館';

  @override
  String get onboardPrefExpLiveShows => 'ライブショー';

  @override
  String get onboardPrefExpSpas => 'スパ';

  @override
  String get onboardPrefExpShopping => '買い物';

  @override
  String get onboardPrefExpWaterParks => 'ウォーターパーク';

  @override
  String get onboardPrefExpGolf => 'ゴルフ';

  @override
  String get onboardPrefExpFishing => '釣り';

  @override
  String get onboardPrefExpKayaking => 'カヤック';

  @override
  String get onboardPrefExpSnorkeling => 'シュノーケリング';

  @override
  String get onboardPrefExpRooftopBars => 'ルーフトップバー';

  @override
  String get onboardPrefExpNightclubs => 'ナイトクラブ';

  @override
  String get onboardPrefExpWildlife => '野生動物体験';

  @override
  String get onboardPrefExpFoodTours => 'グルメツアー';

  @override
  String get onboardPrefExpScenicDrives => '風光明媚なドライブコース';

  @override
  String get onboardPrefAvoidCrowds => '群衆';

  @override
  String get onboardPrefAvoidLongLines => '長い行列';

  @override
  String get onboardPrefAvoidExpensiveRestaurants => '高価なレストラン';

  @override
  String get onboardPrefAvoidWalking => '長距離を歩く';

  @override
  String get onboardPrefAvoidNightlife => 'ナイトライフ';

  @override
  String get onboardPrefAvoidDriving => '運転';

  @override
  String get onboardPrefAvoidTouristTraps => 'ツーリスト・トラップ';

  @override
  String get onboardPrefAvoidEarlyMornings => '早朝';

  @override
  String get onboardPrefAvoidLateNights => '深夜';

  @override
  String get onboardPrefAvoidFamilyAttractions => '家族向けアトラクション';

  @override
  String get onboardPrefAvoidThemeParks => 'テーマパーク';

  @override
  String get onboardPrefEmotionRelaxed => 'リラックスした';

  @override
  String get onboardPrefEmotionExcited => '興奮した';

  @override
  String get onboardPrefEmotionAdventurous => '冒険好き';

  @override
  String get onboardPrefEmotionRomantic => 'ロマンチック';

  @override
  String get onboardPrefEmotionLuxurious => '豪華な';

  @override
  String get onboardPrefEmotionFamilyFocused => '家族中心';

  @override
  String get onboardPrefEmotionMemorable => '思い出に残る';

  @override
  String get onboardPrefEmotionStressFree => 'ストレスフリー';

  @override
  String get onboardPrefEmotionInspiring => '感動する';

  @override
  String get onboardPrefPaceSlow => 'リラックスした';

  @override
  String get onboardPrefPaceBalanced => 'バランスのとれた';

  @override
  String get onboardPrefPacePacked => '詰め込まれた';

  @override
  String get onboardSummaryHiddenGemsInsight => '地元の隠れたレストランと逸品';

  @override
  String get onboardBuildFailedHint =>
      'あなたの設定を保存しましたが、旅程を作成するにはもう少し時間がかかります。プルしてアジェンダを更新するか、コンシェルジュを開きます。';

  @override
  String get onboardV2ChildrenSubtitle => '該当する年齢層をすべて選択してください。';

  @override
  String get onboardTravelerNameEyebrow => 'まず最初に';

  @override
  String get onboardTravelerNameTitle => 'ルクソラは何と呼べばいいでしょうか？';

  @override
  String get onboardTravelerNameSubtitle =>
      '下の名前だけで十分です。Luxora はチャット時にその名前を使用します。';

  @override
  String get onboardTravelerNameLabel => 'あなたの名前';

  @override
  String get onboardTravelerNameHint => '例えばマリア';

  @override
  String conciergeWelcomeNamed(String name) {
    return 'ようこそ、$nameさん。\n\n提案を選ぶか、この旅で味わいたい気持ちを書いてください。';
  }

  @override
  String conciergeWelcomeWarmNamed(String name) {
    return '$nameさん、この旅をどんな気持ちにしたいか教えてください。その感覚に合わせて一日を整えます。';
  }

  @override
  String get onboardWelcomeEyebrow => 'LUXORA';

  @override
  String get onboardWelcomeTitle => 'こんにちは、Luxoraです。';

  @override
  String get onboardWelcomeTagline => 'あなた専属のトラベルコンシェルジュ。';

  @override
  String get onboardWelcomeBody =>
      '素晴らしい場所の発見、観光客の罠を避けること、何年も思い出に残る休暇づくりをお手伝いします。\n\n忘れられない旅の計画を始めましょう。';

  @override
  String get onboardWelcomeCta => '旅を始める';

  @override
  String get onboardLuxoraGuideBody =>
      'これからは旅のすべての段階でサポートします。\n\n隠れた名所、素晴らしい食、忘れられない体験、またはストレスのない休暇 — お任せください。';

  @override
  String get onboardLuxoraReplyClosing => '一緒に完璧な冒険を作りましょう。';

  @override
  String onboardBuildingTitle(String name) {
    return '素敵な選択です、$nameさん。';
  }

  @override
  String get onboardBuildingBody =>
      '旅行スタイル、興味、ペース、食の好み、休暇の目標に基づいてパーソナライズした旅程を作成しています。\n\n少し時間がかかる場合があります。';

  @override
  String get onboardBuildingTagline => '良い休暇は偶然生まれる。\n\n最高の休暇は計画から生まれる。';

  @override
  String get onboardItineraryReadyTitle => '冒険の準備ができました。';

  @override
  String get onboardItineraryReadyBody =>
      'あなたの旅に合う体験、レストラン、名所、隠れた名所を慎重に選びました。\n\nもちろん途中でいつでも調整できます。\n\n最高の休暇は進みながら形を変えていきます。';

  @override
  String weatherRerouteLuxoraIntro(String name) {
    return '$nameさん、今日の予定の一部に天候の影響が出そうです。';
  }

  @override
  String get weatherRerouteLuxoraClosing => '予想外の出来事が最高の思い出になることもあります。';

  @override
  String rightNowLuxoraIntro(String name) {
    return '$nameさん、現在地、天気、好みから — 今ならこれをおすすめします。';
  }

  @override
  String get rightNowLuxoraClosing => '信じてください。\n\nきっと気に入ると思います。';

  @override
  String paywallPersonalPitch(String name, String cityName) {
    return '$nameさん、パーソナライズされた休暇プランが形になってきました。\n\n1日目は準備完了。\n\n残りの旅が待っています。\n\n$cityName Conciergeを解除して、完全な旅程、隠れた名所、ローカルシークレット、天候インテリジェンス、無制限コンシェルジュを。\n\n忘れられない休暇にしましょう。';
  }

  @override
  String get onboardLuxoraReplyEyebrow => 'ルクソラ';

  @override
  String onboardLuxoraReplyTitle(String name) {
    return '初めまして、$name。';
  }

  @override
  String onboardLuxoraGuideNamed(String name) {
    return 'これからは旅のすべての段階でサポートします。\n\n隠れた名所、素晴らしい食、忘れられない体験、またはストレスのない休暇 — お任せください。';
  }

  @override
  String get onboardLuxoraItineraryPromise => '一緒に完璧な冒険を作りましょう。';

  @override
  String get onboardReturningEyebrow => 'おかえりなさい';

  @override
  String onboardReturningTitle(String name) {
    return 'おかえりなさい、$nameさん。';
  }

  @override
  String get onboardReturningTitleGeneric => 'おかえりなさい。';

  @override
  String get onboardReturningSubtitle =>
      '冒険を続ける準備はできましたか？\n\n好み、お気に入りの場所、旅行プランを保存しました。前回の続きから始めましょう。\n\n今日何が待っているか見てみましょう。';

  @override
  String get todayPlanSectionTitle => '今日の予定';

  @override
  String get todayNextActivityLabel => '次へ';

  @override
  String get todayStaysDiningSection => '宿泊と食事のおすすめ';

  @override
  String get todayStaysDiningCollapsedHint => 'ホテルとレストランのアイデア — タップして展開します';

  @override
  String get todayPlanDetailsTitle => '全スケジュール';

  @override
  String todayPlanStopCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count つ今日停止します',
      one: '1 stop today',
    );
    return '$_temp0';
  }

  @override
  String todayDayHeading(int day) {
    return '$day日目';
  }

  @override
  String get todayHappeningNowLabel => '進行中';

  @override
  String get todayPlanComplete => '今日の予定は完了しました';

  @override
  String todayStartsIn(String duration) {
    return '$duration後に開始';
  }

  @override
  String get todayRainRerouteTitle => '天候ルート変更';

  @override
  String get todayExtrasSection => 'チケットと共有';

  @override
  String get todayExtrasCollapsedHint => 'セール、カードの共有など';

  @override
  String freemiumVacationTitle(String cityName) {
    return '$cityNameのバケーション';
  }

  @override
  String get freemiumDay1Ready => '✓ 1日目準備完了';

  @override
  String get freemiumUnlockFullPlan => 'バケーション全体のプランを解除';

  @override
  String freemiumLockedDayConcierge(int day) {
    return '$day日目 · コンシェルジュ最適化';
  }

  @override
  String get freemiumLockedDayGems => '3日目 · 隠れた名所ルート';

  @override
  String get freemiumLockedDayWeather => '4日目 · 天気対応プラン';

  @override
  String get freemiumLockedDayDeparture => '5日目 · 出発戦略';

  @override
  String freemiumConciergeRemaining(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '無料質問残り$count件',
      one: '無料質問残り1件',
    );
    return '$_temp0';
  }

  @override
  String get freemiumConciergeLimitReached =>
      '無料コンシェルジュ上限に達しました — 無制限プランのために解除。';

  @override
  String freemiumLockedHotels(int count) {
    return '🔒 あと$count件以上のホテル';
  }

  @override
  String freemiumLockedRestaurants(int count) {
    return '🔒 あと$count件以上のレストラン';
  }

  @override
  String freemiumLockedGems(int count) {
    return '🔒 あと$count件以上の隠れた名所';
  }

  @override
  String freemiumLockedSecrets(int count) {
    return '🔒 あと$count件以上のローカル秘密';
  }

  @override
  String freemiumLockedExperiences(int count) {
    return '🔒 あと$count件以上の体験';
  }

  @override
  String get freemiumLockedAttractions => '🔒 さらにアトラクションあり';

  @override
  String freemiumUnlockExplore(String cityName) {
    return '$cityName Conciergeを解除して探索を続ける。';
  }

  @override
  String freemiumUnlockConcierge(String cityName) {
    return '$cityName Conciergeを解除';
  }

  @override
  String freemiumHeadlineDayTwoPlus(String cityName) {
    return '次の日程の準備完了 — $cityNameの全プランを解除。';
  }

  @override
  String get freemiumHeadlineConciergeLimit => '無制限コンシェルジュで計画を続ける。';

  @override
  String freemiumHeadlineHotels(String cityName) {
    return 'すべての宿泊提案のために$cityName Conciergeを解除。';
  }

  @override
  String freemiumHeadlineRestaurants(String cityName) {
    return '$cityNameの全レストランコレクションを解除。';
  }

  @override
  String get freemiumHeadlineGems => '地元のおすすめと隠れた名所が待っています。';

  @override
  String get freemiumHeadlineSecrets => '地元の時間帯と駐車の秘密を解除。';

  @override
  String freemiumHeadlineExperiences(String cityName) {
    return '$cityName全体の厳選体験を解除。';
  }

  @override
  String get freemiumHeadlineAttractions => '全アトラクションコレクションを解除。';

  @override
  String get freemiumHeadlineHotelMatchmaker =>
      'すべての宿を比較するHotel Intelligenceを解除。';

  @override
  String get freemiumHeadlineFullItinerary => 'バケーション全体のプランを解除。';

  @override
  String get freemiumLocalSecretsTitle => 'ローカル秘密';

  @override
  String get freemiumLocalSecretsSubtitle => '地元が守る時間帯、駐車、絶景スポット。';

  @override
  String get onboardNeedChoiceHint => '続けるには、少なくとも1つ選択してください。';

  @override
  String get navHome => 'ホーム';

  @override
  String get navExplore => '探索';

  @override
  String get homeEyebrow => '次の体験が待っています';

  @override
  String get homeHeadline => '非凡な体験を見つける。';

  @override
  String homeSubtitle(String cityName) {
    return '$cityNameを、あなたらしく。';
  }

  @override
  String get homeAskLuxora => 'Luxoraに聞く';

  @override
  String get homeAskHint => 'どこへ行きたいですか？';

  @override
  String get homeDining => 'ダイニング';

  @override
  String get homeStays => '滞在';

  @override
  String get homeNearby => '周辺';

  @override
  String get homeToday => '今日';

  @override
  String get homeHandpicked => 'あなたへの厳選';

  @override
  String get homeExceptionalDining => '特別なダイニング';

  @override
  String get homeHiddenGems => '隠れた名所';

  @override
  String get homeUpNext => '次の予定';

  @override
  String get homeOpenToday => '今日を開く';

  @override
  String exploreKicker(String cityName) {
    return '探索 · $cityName';
  }

  @override
  String get exploreHeadline => 'まず感覚を、それから場所を。';

  @override
  String get exploreOpenMap => '地図を開く';

  @override
  String exploreOpenMapCity(String cityName) {
    return '$cityNameの地図を開く';
  }

  @override
  String get exploreShowLiveDiscovery => 'ライブディスカバリーを表示';

  @override
  String get exploreHideLiveDiscovery => '厳選スポットに戻る';

  @override
  String get homeMorningEyebrow => '今朝';

  @override
  String get homeAfternoonEyebrow => '今日の午後';

  @override
  String get homeEveningEyebrow => '今夜';

  @override
  String get homeDaypartMorning => '朝';

  @override
  String get homeDaypartAfternoon => '午後';

  @override
  String get homeDaypartEvening => '夜';

  @override
  String get homeRightNow => 'いま';

  @override
  String homeDaypartTitle(String cityName, String daypart) {
    return '$cityNameの$daypart';
  }

  @override
  String get homeRightNowFallback => 'ライブ天気と確認済みの目的地情報がここに表示されます。';

  @override
  String homeRightNowWeather(String weatherLine) {
    return '$weatherLine · 確認済みコンテンツのみ';
  }

  @override
  String get homeStayIntel => '滞在 · ホテルインテリジェンス';

  @override
  String get homeNearbyIntel => '周辺 · 地図と道順';

  @override
  String get homeOpenMap => '地図を開く';

  @override
  String homeResumeTrip(String tripTitle) {
    return '$tripTitleを再開';
  }

  @override
  String get homeVerifiedSavings => '確認済みの節約';

  @override
  String homeSavingsCount(int count) {
    return 'この目的地の確認済み特典 $count件';
  }

  @override
  String get restaurantCollectionsTitle => 'コレクション';

  @override
  String get restaurantCollectionRomantic => 'ロマンティックダイニング';

  @override
  String get restaurantCollectionLocalFavorites => '地元の人気店';

  @override
  String get restaurantCollectionFamily => '家族向けダイニング';

  @override
  String get restaurantCollectionFineDining => 'ファインダイニング';

  @override
  String get restaurantCollectionBudget => '手頃な食事';

  @override
  String get restaurantCollectionDaypart => 'この時間帯向け';

  @override
  String get restaurantVerifiedClosed => '閉店を確認 — 推奨しません';

  @override
  String get restaurantHoursUnverified => '営業時間は独自に未確認';

  @override
  String get exploreSectionAttractions => '観光スポット';

  @override
  String get exploreSectionHiddenGems => '隠れた名所';

  @override
  String get exploreSectionEntertainment => 'エンターテインメント';

  @override
  String get exploreSectionOutdoor => 'アウトドア';

  @override
  String get exploreSectionNightlife => 'ナイトライフ';

  @override
  String get exploreSectionDining => 'ダイニング';

  @override
  String exploreSectionDestination(String cityName) {
    return '$cityNameの発見';
  }

  @override
  String get exploreSectionLiveIntel => 'ライブディスカバリー';

  @override
  String get savingsCenterExploreCta => 'この目的地を探索';

  @override
  String get mapToolsTitle => 'マップツール';

  @override
  String get mapIntelTitle => '天気、レイヤー、当日の情報';

  @override
  String get tripClosedVenueFlag => '保存済みのこの立ち寄り先は永久閉店しています。';

  @override
  String get tripClosedVenueUnchanged => 'プランは変更していません。差し替える場合は確認済みの代替をご覧ください。';

  @override
  String tripClosedVenueAlternative(String name) {
    return '代替を見る: $name';
  }

  @override
  String get weatherForecastHorizonNote => '信頼できる予報は今日と明日のみです。';

  @override
  String get conciergeTripTools => '旅のツール';

  @override
  String get conciergeNewConversation => '新しい会話';

  @override
  String get conciergeConversationHistory => '会話履歴';

  @override
  String get conciergeClearConversation => '会話をクリア';

  @override
  String get conciergeClearConfirmTitle => 'この会話をクリアしますか？';

  @override
  String get conciergeClearConfirmBody =>
      '新しいコンシェルジュの会話が始まります。保存した旅行、好み、お気に入り、残りの無料質問はそのまま残ります。';

  @override
  String get conciergeClearConfirmAction => 'クリア';

  @override
  String get conciergeDeleteConversation => '会話を削除';

  @override
  String get conciergeStopSpeaking => '読み上げを停止';

  @override
  String get conciergeMutePlayback => '再生をミュート';

  @override
  String get conciergeUnmutePlayback => 'ミュートを解除';

  @override
  String get conciergeReplayResponse => '返答を再生';

  @override
  String get conciergeHistoryEmpty => '保存された会話はまだありません。';

  @override
  String conciergeLandingMorning(String destination) {
    return '$destination、おはようございます。';
  }

  @override
  String conciergeLandingAfternoon(String destination) {
    return '$destination、こんにちは。';
  }

  @override
  String conciergeLandingEvening(String destination) {
    return '$destination、こんばんは。';
  }

  @override
  String conciergeLandingNamed(String name, String greeting) {
    return '$nameさん、$greeting';
  }

  @override
  String get conciergeScreenTitle => 'あなたのコンシェルジュ';

  @override
  String conciergeAskDestination(String destination) {
    return '$destinationでの時間を特別にするなら、何がいいですか？';
  }

  @override
  String get conciergeTapToSpeak => 'タップして話す · ここにいます';

  @override
  String get conciergeInspirationEyebrow => '少しのヒント';

  @override
  String get conciergeInspirationDinner => '素敵なディナーの場所を見つける';

  @override
  String get conciergeInspirationRomantic => 'ロマンチックな夜を計画する';

  @override
  String get conciergeInspirationUnexpected => '思いがけない発見をする';

  @override
  String get conciergeTripToolsPreferences => '旅のツールと好み';

  @override
  String get conciergeAskAnything => '何でも聞いてください…';
}
