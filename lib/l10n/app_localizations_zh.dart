// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Chinese (`zh`).
class AppLocalizationsZh extends AppLocalizations {
  AppLocalizationsZh([String locale = 'zh']) : super(locale);

  @override
  String get appTitle => 'Luxora AI';

  @override
  String get settings => '设置';

  @override
  String get appearance => '外观';

  @override
  String get settingsThemeIntro => '电影感深色或度假村浅色 — 选择您的旅行氛围。';

  @override
  String get settingsThemeLabel => '主题';

  @override
  String get themeGoldenEmber => 'Golden Ember';

  @override
  String get themeGoldenEmberMood => '温暖超奢华';

  @override
  String get themeMidnightAmethyst => 'Midnight Amethyst';

  @override
  String get themeMidnightAmethystMood => '神秘而专属';

  @override
  String get themeEmeraldHaven => 'Emerald Haven';

  @override
  String get themeEmeraldHavenMood => '宁静热带奢华';

  @override
  String get themeRivieraWhite => 'Riviera White';

  @override
  String get themeRivieraWhiteMood => '优雅奢华旅行杂志风';

  @override
  String get themeCoastalGlass => 'Coastal Glass';

  @override
  String get themeCoastalGlassMood => '干净高级度假感';

  @override
  String get themeChampagneLuxe => 'Champagne Luxe';

  @override
  String get themeChampagneLuxeMood => '私人礼宾优雅风';

  @override
  String get themeBlackCard => 'Black Card';

  @override
  String get themeBlackCardMood => '私人航空尊贵感';

  @override
  String get settingsThemeSectionLuxury => '豪华影院级';

  @override
  String get settingsThemeSectionReadable => '干净且可读';

  @override
  String get settingsMapSkinSection => '地图底图';

  @override
  String get settingsMapSkinIntro => '选择地图标签页中地图图块的外观。';

  @override
  String get mapSkinVoyager => 'Voyager';

  @override
  String get mapSkinVoyagerMood => '柔和色彩 — 公园、水域、道路';

  @override
  String get mapSkinOsm => 'OpenStreetMap';

  @override
  String get mapSkinOsmMood => '经典，自然色调';

  @override
  String get mapSkinCartoLight => 'Carto Light';

  @override
  String get mapSkinCartoLightMood => '简约明亮';

  @override
  String get mapSkinCartoDark => 'Carto Dark';

  @override
  String get mapSkinCartoDarkMood => '夜间友好底图';

  @override
  String get mapSkinMapboxStreets => 'Mapbox Streets';

  @override
  String get mapSkinMapboxStreetsMood => '细节丰富，旅行应用风格';

  @override
  String get mapSkinMapboxOutdoors => 'Mapbox Outdoors';

  @override
  String get mapSkinMapboxOutdoorsMood => '强调绿色与地形';

  @override
  String get dark_mode => '深色模式';

  @override
  String get light_mode => '浅色模式';

  @override
  String get language => '语言';

  @override
  String get settings_language_picker_note => '更改会立即生效。';

  @override
  String get settings_regions_coming_title => '国家与城市';

  @override
  String get settings_regions_coming_subtitle => '主页枢纽和城市包即将推出。';

  @override
  String get commonSoon => '即将推出';

  @override
  String get commonContinue => '继续';

  @override
  String get commonNew => '新内容';

  @override
  String get commonRoadmap => '路线图';

  @override
  String get commonLive => '居住';

  @override
  String get commonClose => '关闭';

  @override
  String get commonCancel => '取消';

  @override
  String get commonDelete => '删除';

  @override
  String get settingsStartOverSubtitle => '从零开始全新的旅程';

  @override
  String get navConcierge => '礼宾';

  @override
  String get navAgenda => '今天';

  @override
  String get navDiscover => '发现';

  @override
  String get navMap => '地图';

  @override
  String get navTrips => '旅行';

  @override
  String get navMore => '更多的';

  @override
  String get navRestaurants => '餐厅';

  @override
  String get navTimeline => '行程';

  @override
  String get agendaTabItinerary => '天';

  @override
  String get agendaTabRestaurants => '餐厅';

  @override
  String get restaurantsPageTitle => '餐厅';

  @override
  String get restaurantsPageSubtitle => '浏览 Luxora 熟悉的餐饮 — 保存最爱或让礼宾人员挑选今晚的餐点。';

  @override
  String get restaurantsConciergePick => '为我选一家餐厅';

  @override
  String restaurantsConciergePickDone(String name) {
    return '已保存$name — 请礼宾人员将其添加到您的行程中。';
  }

  @override
  String restaurantsSavedCount(int count) {
    return '为您的行程保存了 $count 个';
  }

  @override
  String get restaurantsEmptyHint => '您发现的半径内没有餐馆 - 扩大地图上的半径。';

  @override
  String get moreCardRestaurantsSub => '浏览餐饮并让礼宾人员为您挑选';

  @override
  String get agendaHotelSuggestionsTitle => '住宿地点';

  @override
  String agendaHotelSuggestionsSubtitle(int budget) {
    return 'AI 与您的 ~$budget 美元旅行预算相匹配 - 点击即可查看所有选项。';
  }

  @override
  String agendaHotelTopPick(String name) {
    return '首选：$name';
  }

  @override
  String get agendaStayDropdownHint => '选择酒店';

  @override
  String get agendaDiningDropdownHint => '选择餐厅';

  @override
  String get agendaDaySelectLabel => '哪一天';

  @override
  String get agendaDayDiningTitle => '今晚去哪里吃饭';

  @override
  String agendaDayDiningSubtitle(int budget, String tier) {
    return '根据今天的计划为您提供 ~$budget 美元预算（$tier 餐饮）的建议。';
  }

  @override
  String get agendaDiningNearStops => '今日停靠点附近';

  @override
  String get agendaDiningFitsBudget => '适合您的旅行预算';

  @override
  String get agendaDiningMatchesDay => '很符合今天的氛围';

  @override
  String get agendaDiningFoodiePick => '美食家最爱';

  @override
  String get browseCatRecommended => '受到推崇的';

  @override
  String get browseCatDisneyHotels => '迪士尼区';

  @override
  String get browseCatBudgetFriendly => '预算友好';

  @override
  String get browseCatUpscaleLuxury => '高档与奢华';

  @override
  String get browseCatUniversalHotels => '通用区';

  @override
  String get browseCatThemeParkDining => '主题公园餐饮';

  @override
  String get browseCatUpscaleDining => '高档精致的餐饮';

  @override
  String get browseSearchAllHotels => '搜索完整的酒店目录……';

  @override
  String get browseSearchAllRestaurants => '搜索完整的餐厅目录...';

  @override
  String get browseCategoryEmpty => '此类别中没有适合您半径的匹配项 - 尝试搜索或扩大发现范围。';

  @override
  String get browseFullCatalogHint => '使用上面的搜索来获取完整的目录——Luxora 知道的每家酒店和餐厅。';

  @override
  String get agendaPageSubtitle => '我现在在做什么？';

  @override
  String get navGems => '秘境';

  @override
  String get navFeed => '动态';

  @override
  String get navTicketSavings => '优惠';

  @override
  String get navStays => '住宿';

  @override
  String get morePageTitle => '更多的';

  @override
  String get morePageSubtitle => '旅行工具、帐户和偏好 — 专为轻松访问而精心设计。';

  @override
  String get moreSectionTravelTools => '旅行工具';

  @override
  String get moreSectionAccount => '帐户';

  @override
  String get moreSectionApp => '应用程序';

  @override
  String get moreCardHotelsSub => '智能保持与您的心情相匹配';

  @override
  String get moreCardGemsSub => '知情人发现当地人守卫';

  @override
  String get moreCardTicketsSub => '比较授权合作伙伴节省的费用';

  @override
  String get moreCardWeatherSub => '预测日指导';

  @override
  String get savingsCenterTitle => '优惠中心';

  @override
  String get savingsCenterBrowse => '浏览';

  @override
  String get savingsCenterMySavings => '我的优惠';

  @override
  String get savingsCenterEyebrow => '优惠中心';

  @override
  String savingsCenterLiveUpdated(String when, String source) {
    return '实时优惠 · 更新于 $when · $source';
  }

  @override
  String get savingsCenterPullToRefresh => '下拉刷新已验证优惠';

  @override
  String get savingsCenterRefreshIssue => '刷新失败 — 显示上次已知优惠';

  @override
  String get savingsCenterEmptyFilter => '已保存的优惠仍在“我的优惠”中。在继续核验真实折扣期间，可先探索目的地。';

  @override
  String get savingsCenterEmptyTitle => '暂无已核验优惠';

  @override
  String get savingsCenterQuietEmptyBody => '该目的地暂无已核验优惠。已保存的优惠仍在“我的优惠”中。';

  @override
  String get savingsCenterLimitedBody => '这里有少量已核实优惠。没有匹配的分类会保持隐藏。';

  @override
  String get placeVerifiedOffersTitle => '此处已核实优惠';

  @override
  String get placeVerifiedOfferLabel => '已核实优惠';

  @override
  String get placeVerifiedOfferFreeLabel => '免费 / 赠送';

  @override
  String get moreCardTicketsSubQuiet => '已保存优惠与核实发现';

  @override
  String get moreCardTicketsSubLimited => '该目的地的少量已核实优惠';

  @override
  String savingsCenterPotentialConfirmed(int count, String amount) {
    return '已保存优惠：$count · 您确认节省：$amount（与估算分开）';
  }

  @override
  String get savingsCenterExpiringSoon => '即将到期';

  @override
  String get savingsCenterExpiresSoon => '即将到期';

  @override
  String get savingsCenterSavedForTrips => '行程收藏';

  @override
  String get savingsCenterSaveHint => '从浏览或礼宾保存优惠，即可在此集中查看。';

  @override
  String get savingsCenterSummaryDownloaded => '已下载摘要';

  @override
  String get savingsCenterCouponDownloaded => '已下载优惠券';

  @override
  String get savingsCenterRedeemed => '已兑换';

  @override
  String savingsCenterConfirmedUsd(String amount) {
    return '已确认 $amount';
  }

  @override
  String get savingsFilterAll => '全部';

  @override
  String get savingsFilterNearby => '附近';

  @override
  String get savingsFilterAccommodation => '住宿';

  @override
  String get savingsFilterDining => '餐厅';

  @override
  String get savingsFilterAttractions => '景点';

  @override
  String get savingsFilterRecreation => '休闲娱乐';

  @override
  String get savingsFilterEntertainment => '演出娱乐';

  @override
  String get savingsFilterTransport => '交通';

  @override
  String get savingsFilterShopping => '购物';

  @override
  String get savingsFilterFamily => '亲子';

  @override
  String get savingsFilterFree => '免费';

  @override
  String get savingsFilterEligibility => '资格限制';

  @override
  String get savingsFilterNew => '最新';

  @override
  String get savingsFilterExpiring => '即将到期';

  @override
  String get savingsOfferSave => '保存优惠';

  @override
  String get savingsOfferSaved => '已保存';

  @override
  String get savingsOfferOpenBooking => '打开官方链接';

  @override
  String get savingsOfferDirections => '路线';

  @override
  String get savingsOfferAddItinerary => '加入行程';

  @override
  String get savingsOfferShare => '分享';

  @override
  String get savingsOfferDownloadCoupon => '下载优惠券';

  @override
  String get savingsOfferDownloadSummary => '下载摘要';

  @override
  String get savingsOfferMarkRedeemed => '标记已兑换';

  @override
  String get savingsOfferLinkedItinerary => '已关联到行程规划';

  @override
  String get savingsOfferSummarySaved => '已保存信息摘要（非商家优惠券）';

  @override
  String get savingsOfferCouponSaved => '已下载商家优惠券';

  @override
  String get savingsOfferMarkedRedeemed => '已标记兑换';

  @override
  String get savingsOfferConfirmSavingsTitle => '确认节省金额（可选）';

  @override
  String get savingsOfferConfirmSavingsHint => '您实际节省的美元金额';

  @override
  String get savingsOfferSkip => '跳过';

  @override
  String get savingsOfferSaveAction => '保存';

  @override
  String get savingsOfferPromoCopied => '优惠码已复制';

  @override
  String get savingsOfferCopyCode => '复制代码';

  @override
  String savingsOfferCodeLabel(String code) {
    return '代码：$code';
  }

  @override
  String savingsOfferEligibilityConfirm(String detail) {
    return '资格：$detail — 领取前请确认';
  }

  @override
  String savingsOfferEligibility(String detail) {
    return '资格：$detail';
  }

  @override
  String savingsOfferBlackouts(String detail) {
    return '限制日期：$detail';
  }

  @override
  String savingsOfferExpires(String when) {
    return '有效期至 $when';
  }

  @override
  String savingsOfferVerified(String when) {
    return '验证于 $when';
  }

  @override
  String get savingsOfferMerchantConfirmed => '商家已确认';

  @override
  String get savingsOfferPermanentAmenity => '长期福利（非促销折扣）';

  @override
  String get savingsOfferMerchantCouponAvailable => '提供商家授权优惠券材料';

  @override
  String get savingsOfferInformationalSummary => '信息摘要 — 非商家签发优惠券';

  @override
  String get mapMyLocation => '我的位置';

  @override
  String get mapShowDestination => '显示目的地';

  @override
  String get mapLocationServicesOff => '定位服务已关闭。目的地图仍可使用。';

  @override
  String get mapLocationPermissionDenied => '已拒绝定位权限。目的地图仍可使用。';

  @override
  String get mapLocationUnavailable => '无法获取位置。目的地图仍可使用。';

  @override
  String get settingsDeleteAccountTitle => '删除账户与本地数据';

  @override
  String get settingsDeleteAccountSubtitle => '删除本机行程、已存优惠与偏好。购买可稍后恢复。';

  @override
  String get settingsDeleteAccountConfirmTitle => '删除您的 Luxora 数据？';

  @override
  String get settingsDeleteAccountConfirmBody =>
      '将永久清除本机行程数据、我的优惠与偏好。不会取消 App Store 或 Play 购买。若已登录，云账户删除需另行确认。';

  @override
  String get settingsDeleteAccountConfirmAction => '删除数据';

  @override
  String get settingsDeleteAccountDone => '本地数据已删除';

  @override
  String get settingsPrivacyPolicy => '隐私政策';

  @override
  String get settingsRestorePurchases => '恢复购买';

  @override
  String get settingsRestorePurchasesSubtitle => '重新应用此商店账户已购买的目的地解锁';

  @override
  String get settingsRestorePurchasesDone => '购买已恢复';

  @override
  String get settingsRestorePurchasesNone => '此商店账户没有可恢复的购买记录';

  @override
  String get settingsRestorePurchasesFailed => '无法恢复购买，请稍后重试。';

  @override
  String get cloudTripsDeleteAccount => '删除云账户';

  @override
  String get cloudTripsDeleteAccountConfirm =>
      '删除 Luxora 云账户及同步行程？此操作不可撤销。商店购买独立，仍可恢复。';

  @override
  String get cloudTripsDeleteAccountDone => '云账户已删除';

  @override
  String get cloudTripsDeleteAccountPartial =>
      '已删除同步行程并退出登录。完整身份删除需要 delete_own_account 数据库函数 — 若仍可登录请联系支持。';

  @override
  String get moreCardProfileTitle => '行程简介';

  @override
  String get moreCardProfileSub => '谁旅行，应该有什么感觉';

  @override
  String get moreCardFavoritesSub => '您已添加书签的目的地';

  @override
  String get moreCardNotificationsTitle => '通知';

  @override
  String get moreCardNotificationsSub => '行程提醒和礼宾服务更新';

  @override
  String get moreCardSettingsSub => '主题、城市包和偏好';

  @override
  String get moreCardAboutSub => '我们为何构建 Luxora';

  @override
  String get moreCardHelpSub => '指南和礼宾支持';

  @override
  String get moreCardCityPacksSub => '解锁目的地礼宾服务';

  @override
  String get moreCardPartnersSub => '特色合作伙伴体验';

  @override
  String get moreCardItinerarySub => '您每日的黄金之旅';

  @override
  String get moreCardDiscoverSub => '热门餐饮、体验和现场探索';

  @override
  String get savedFavoritesTitle => '已保存的收藏夹';

  @override
  String get savedFavoritesEmpty => '在地图或提要上为目的地添加书签 - 它们将显示在此处。';

  @override
  String get helpCenterTitle => '帮助中心';

  @override
  String get helpCenterBody => '发送电子邮件至 support@luxora.ai 获取礼宾帮助。应用内指南即将推出。';

  @override
  String get notificationsComingSoon => '旅行通知将在未来的更新中发布。';

  @override
  String get partnerOffersTitle => '合作伙伴优惠';

  @override
  String get ticketSavingsTitle => '智能门票节省';

  @override
  String get ticketSavingsBadgeLabel => '估计节省';

  @override
  String get ticketSavingsSubtitle => '来自已知促销的估计节省 - 价格可能会变动。购买前请务必在卖家网站上确认。';

  @override
  String ticketSavingsBadge(int percent) {
    return '节省 $percent%';
  }

  @override
  String get ticketOfficialPrice => '官方的';

  @override
  String get ticketDiscountPrice => '卢克索拉价格';

  @override
  String ticketSaveAmount(String amount) {
    return '节省$amount';
  }

  @override
  String get ticketSaveAmountLabel => '节省';

  @override
  String ticketSavePerTicket(String amount) {
    return '每张票您可以节省 $amount。';
  }

  @override
  String ticketFamilySave(String amount) {
    return '预计家庭节省：$amount。';
  }

  @override
  String ticketEstimatedFamilySave(String amount) {
    return '预计家庭节省：$amount。';
  }

  @override
  String ticketSource(String source) {
    return '来源：$source';
  }

  @override
  String ticketExpires(String date) {
    return '优惠截止日期：$date';
  }

  @override
  String get ticketBetterOption => 'Luxora 找到了更好的选择。';

  @override
  String get ticketOverpaying => '您可能以门票价格多付了钱。';

  @override
  String get ticketRecommendedSavings => '建议节省';

  @override
  String get ticketCalculatorTitle => '潜在的节省';

  @override
  String get ticketFilterLabel => '筛选';

  @override
  String get ticketFilterAll => '全部';

  @override
  String get ticketFilterThemeParks => '主题公园';

  @override
  String get ticketFilterAttractions => '景点';

  @override
  String get ticketFilterTours => '旅游';

  @override
  String get ticketFilterDining => '用餐体验';

  @override
  String get ticketFilterWaterParks => '水上乐园';

  @override
  String get ticketFilterFamily => '家庭活动';

  @override
  String get ticketFilterEntertainment => '娱乐';

  @override
  String get ticketSortLabel => '排序方式';

  @override
  String get ticketSortHighestSavings => '最高节省';

  @override
  String get ticketSortMostPopular => '最受欢迎';

  @override
  String get ticketSortFamilyFriendly => '适合家庭入住';

  @override
  String get ticketSortLuxury => '奢华体验';

  @override
  String get ticketSortClosest => '离我最近的';

  @override
  String get ticketDealsSectionTitle => '授权交易';

  @override
  String ticketDealsPricesAsOf(String date) {
    return '截至$date的价格';
  }

  @override
  String get ticketDealsRefreshFailed => '无法刷新价格 - 显示缓存的交易。';

  @override
  String get ticketDealsUpdating => '更新价格...';

  @override
  String get ticketNoDeals => '此过滤器中没有优惠 - 尝试其他类别。';

  @override
  String get ticketConfidenceHigh => '高置信度';

  @override
  String get ticketConfidenceVerified => '已验证经销商';

  @override
  String get ticketConfidenceLimited => '限时';

  @override
  String get ticketConfidenceEstimated => '估计 — 请在卖家处验证';

  @override
  String get ticketConfidenceHistorical => '历史 — 不当前';

  @override
  String get ticketAiInsightTitle => '卢克索拉推荐';

  @override
  String ticketInsightDisneyPass(String amount) {
    return '根据您的行程，3 天华特迪士尼世界通票代替单日门票可为您的家人节省约 $amount。';
  }

  @override
  String get ticketInsightUniversalCombo =>
      '您的计划包括环球影城——对于大多数家庭来说，一张 2 个园区的门票比单独购买几天要好。';

  @override
  String get ticketInsightSeaworldCombo =>
      '您路线上的海洋世界 - Aquatica 组合通常胜过两个单独的门票。';

  @override
  String get ticketInsightGeneric =>
      'Luxora 将节省的费用与您行程中的停留点进行匹配 - 在登机口购买之前进行比较。';

  @override
  String get ticketInsightMiamiCulture =>
      '文化在你的计划中停止——本周，Vizcaya 和 PAMM 合作伙伴的优惠可能会超过门禁价格。';

  @override
  String get ticketInsightMiamiEverglades => '您行程中的大沼泽地日——早上的汽船班次通常在周中更便宜。';

  @override
  String get ticketInsightMiamiWynwood =>
      '温伍德 (Wynwood) 在您的路线上 — 一场带导游的艺术漫步之旅比步行摊位的价格更优惠。';

  @override
  String get ticketItineraryMatchTitle => '行程优惠核对';

  @override
  String get conciergeBrand => 'LUXORA';

  @override
  String get conciergeTitle => '礼宾';

  @override
  String conciergeTripFeel(String feel) {
    return '旅行氛围：“$feel”';
  }

  @override
  String get conciergeWelcome => '欢迎来到 Luxora。\n\n选择一个提示，或描述你希望这趟旅行带来的感受。';

  @override
  String get conciergeQuickPrompts => '快速提示';

  @override
  String get conciergeRemembering => '为本次旅行记住';

  @override
  String get conciergeStyleMemory => '风格记忆';

  @override
  String get conciergeInputHint => '描述你希望这趟旅行带来的感觉…';

  @override
  String get conciergeGreetingMorning => '早上好。';

  @override
  String get conciergeGreetingAfternoon => '下午好。';

  @override
  String get conciergeGreetingEvening => '晚上好。';

  @override
  String get conciergeWelcomeWarm => '告诉我你希望这趟旅行是什么感觉。我会围绕这种感觉安排这一天。';

  @override
  String get conciergeRefineStyle => '完善我的风格';

  @override
  String get conciergeRecallReturning => '欢迎回来。';

  @override
  String conciergeRecallStyle(String prefs) {
    return '我记得你喜欢$prefs。';
  }

  @override
  String conciergeRecallFeelLine(String feel) {
    return '你希望这次旅行有“$feel”的感觉。';
  }

  @override
  String get conciergePromptRomantic => '浪漫度假';

  @override
  String get conciergePromptWellness => '身心重启';

  @override
  String get conciergePromptFamily => '家庭魔法';

  @override
  String get conciergePromptHiddenLuxury => '隐秘奢华';

  @override
  String get conciergePromptFoodie => '美食冒险';

  @override
  String get conciergePromptSoftLuxury => '柔和奢华逃离';

  @override
  String get conciergePromptAdventure => '冒险模式';

  @override
  String get conciergePromptDisney => '夜色迪士尼';

  @override
  String get discoverSearchHint => '搜索目的地…';

  @override
  String get discoverSearchTitle => '查找目的地';

  @override
  String get discoverFromOrlando => '从奥兰多出发';

  @override
  String discoverFromHub(String hub) {
    return '来自$hub';
  }

  @override
  String get discoverSearchScopeAll => '正在搜索佛罗里达全目录';

  @override
  String discoverSearchScopeRadius(String radius) {
    return '奥兰多 $radius 范围内';
  }

  @override
  String discoverSearchScopeRadiusHub(String radius, String hub) {
    return '在 $hub 的 $radius 内';
  }

  @override
  String get discoverSearchEmpty =>
      '此范围内没有匹配项。试试更短的名称，在地图或动态中扩大距离，或搜索“海滩”“Disney”“泉水”。';

  @override
  String get discoverFilterAll => '全部';

  @override
  String get discoverFilterHotels => '酒店';

  @override
  String get discoverFilterRestaurants => '餐厅';

  @override
  String get discoverFilterDestinations => '目的地';

  @override
  String get discoverPopularInRadius => '你范围内的热门';

  @override
  String get discoverTrySearching => '试着搜索';

  @override
  String scopeDestinationsRadius(int count, String radius) {
    return '$count 个精心策划的目的地 · 在 $radius 范围内的奥兰多';
  }

  @override
  String scopeDestinationsRadiusHub(int count, String radius, String hub) {
    return '$count 个精心策划的目的地 · 在 $radius 范围内的 $hub';
  }

  @override
  String scopeDestinationsAll(int count) {
    return '$count 个精心策划的目的地 · 全佛罗里达州';
  }

  @override
  String get radius25 => '25 英里';

  @override
  String get radius50 => '50 英里';

  @override
  String get radius100 => '100 英里';

  @override
  String get radiusAllFlorida => '全佛罗里达';

  @override
  String get radiusDesc25 => '奥兰多核心区周边一日游';

  @override
  String get radiusDesc50 => '泉水、海岸一日游、太空海岸';

  @override
  String get radiusDesc100 => '坦帕湾、代托纳、更远的墨西哥湾';

  @override
  String get radiusDescAll => '群岛、迈阿密及全州亮点';

  @override
  String get radiusDesc25Miami => '南海滩、布里克尔和核心社区';

  @override
  String get radiusDesc50Miami => '温伍德、椰林、比斯坎湾';

  @override
  String get radiusDesc100Miami => '大沼泽地、劳德代尔堡、南佛罗里达州深处';

  @override
  String get radiusDescAllMiami => '佛罗里达群岛步道和全州亮点';

  @override
  String get radiusDesc25Keys => '基拉戈岛、伊斯拉莫拉达和上层珊瑚礁走廊';

  @override
  String get radiusDesc50Keys => '马拉松、大松树和中群岛海滩';

  @override
  String get radiusDesc100Keys => '穿过基韦斯特的完整海外高速公路';

  @override
  String get radiusDescAllKeys => '整个岛链和一日游水域';

  @override
  String get feedBadge => '实时发现';

  @override
  String get feedTitle => '体验动态';

  @override
  String get feedSubtitle => '此刻正在发生的事：热门地点、新开业、创作者精选、季节路线和实时更新。';

  @override
  String get feedSubtitleFamily => '适合您的船员的家庭友好选择 - 公园、轻松获胜以及与孩子（和父母）一起度过的时光。';

  @override
  String get feedPillTrending => '热门';

  @override
  String get feedPillNewOpenings => '新开业';

  @override
  String get feedPillCreator => '创作者精选';

  @override
  String get feedPillLive => '实时更新';

  @override
  String get feedMoodPrompt => '您想要感觉如何？';

  @override
  String get feedMoodPromptFamily => '您的船员今天感觉如何？';

  @override
  String get feedMoodAll => '一切';

  @override
  String get feedMoodFamily => '家庭魔法';

  @override
  String get feedMoodRomantic => '浪漫的';

  @override
  String get feedMoodCalm => '冷静的';

  @override
  String get feedMoodAdventurous => '喜欢冒险';

  @override
  String get feedMoodPampered => '养尊处优';

  @override
  String get feedMoodSocial => '嗡嗡声';

  @override
  String get feedMoodFoodie => '美食家';

  @override
  String get vibeSunsetReady => '日落';

  @override
  String get vibeViral => '热门';

  @override
  String get vibeFamilyApproved => '亲子';

  @override
  String get vibeHiddenGem => '隐藏宝石';

  @override
  String get vibeRainSafe => '防雨';

  @override
  String get vibeDateNight => '约会';

  @override
  String get vibeNightVibe => '夜生活';

  @override
  String get vibeFoodie => '美食';

  @override
  String get vibeLuxury => '奢华';

  @override
  String get vibeTrending => '趋势';

  @override
  String get vibeLive => '直播';

  @override
  String get vibeSeasonal => '当季';

  @override
  String get vibeLocalPick => '本地';

  @override
  String get vibeAdventure => '冒险';

  @override
  String get vibeWellness => '养生';

  @override
  String get vibeBeachDay => '海滩';

  @override
  String get vibeLuxoraPick => 'Luxora 精选';

  @override
  String get mapLayersTitle => '地图图层';

  @override
  String get mapLayerAll => '全部';

  @override
  String get mapLayerGems => '宝石';

  @override
  String get mapLayerNight => '夜生活';

  @override
  String get mapLayerDateNight => '约会';

  @override
  String get mapLayerWeather => '最佳天气';

  @override
  String get mapLayerItinerary => '行程';

  @override
  String get mapExpandMap => '展开地图';

  @override
  String get mapFullscreenTitle => '地图';

  @override
  String get mapCloseFullscreen => '关闭地图';

  @override
  String get mapItineraryDayLabel => '显示行程';

  @override
  String get mapItineraryCurrentDay => '当前日';

  @override
  String get feedFamilyMoodHint => '主题公园、角色餐以及轻松的家长胜利——根据家庭标签进行过滤。';

  @override
  String get feedEmptyHint => '此范围内没有动态卡片。试试 50 mi 或全佛罗里达，查看墨西哥湾海岸和群岛亮点。';

  @override
  String get feedEmptyHintFamily => '此半径内没有带有家族标签的卡牌 - 尝试“冒险”或“一切”，或扩大半径。';

  @override
  String get gemsBadge => '内行精选';

  @override
  String get gemsTitle => '隐藏秘境';

  @override
  String get gemsSubtitle => '当地人守护的秘密发现 — 为什么特别，何时去，以及你在明信片上找不到的实用提示。';

  @override
  String get gemsPillHidden => '隐藏地点';

  @override
  String get gemsPillLocal => '本地限定';

  @override
  String get gemsPillInsider => '内行建议';

  @override
  String get gemsPillCrowd => '时机提示';

  @override
  String get gemsEmptyHint => '此范围内暂时没有秘境。扩大到 50 mi 或更远，发现泉水和太空海岸秘密。';

  @override
  String get gemsSearchHint => '搜索隐藏秘境和目的地…';

  @override
  String get gemLocalSecret => '本地秘密';

  @override
  String get gemsMatchedBadge => '你的风格';

  @override
  String gemsMatchedNote(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个宝石与您的风格匹配',
      one: '1 gem matched to your style',
    );
    return '$_temp0';
  }

  @override
  String get gemWhySpecial => '特别之处';

  @override
  String get gemBestTime => '最佳前往时间';

  @override
  String get gemCrowdLevel => '人潮程度';

  @override
  String get gemInsiderTip => '内行提示';

  @override
  String get gemLocalNote => '本地限定备注';

  @override
  String get mapBadge => 'AI 地图';

  @override
  String get mapTitle => '你的智能路线';

  @override
  String get mapSubtitle => '为你精选一天的标记：金色菱形是秘境，青色标记是今日行程，金线是情绪路线。';

  @override
  String get mapPlanDayTitle => '计划我的一天';

  @override
  String get mapPlanDaySuggested => '根据您的旅行心情推荐 - 为地点添加书签，使其成为您的旅行心情。';

  @override
  String get mapPlanDayEmpty =>
      '为目的地添加书签 (♥)，Luxora 会构建一条从您的奥兰多枢纽出发的优化路线 — 最少的驾驶，最多的感受。';

  @override
  String mapPlanDaySummary(int count, String miles, String time) {
    return '$count 站 · $miles · $time 车程';
  }

  @override
  String mapPlanDayHomeBase(String hotel) {
    return '从$hotel出发';
  }

  @override
  String shareDayLegDrive(String time, String miles) {
    return '$time 车程 · 距前一站 $miles';
  }

  @override
  String get mapCrowdLevelQuiet => '安静的';

  @override
  String get mapCrowdLevelModerate => '缓和';

  @override
  String get mapCrowdLevelBusy => '忙碌的';

  @override
  String get mapCrowdLevelPacked => '包装好的';

  @override
  String mapCrowdAtStop(String level) {
    return '人群：$level';
  }

  @override
  String get mapParkingLevelEasy => '简单的';

  @override
  String get mapParkingLevelModerate => '缓和';

  @override
  String get mapParkingLevelDifficult => '难的';

  @override
  String get mapParkingLevelLimited => '数量有限 · 提早到达';

  @override
  String mapParkingAtStop(String level) {
    return '停车场：$level';
  }

  @override
  String mapDriveFrictionAtStop(int score) {
    return '驱动摩擦：$score/90';
  }

  @override
  String get mapRerouteButton => '更改路线以安排更平静的停靠点';

  @override
  String mapRerouteApplied(int count) {
    return '日数调整 — $count 个停靠站更换为人流量较少的站点。';
  }

  @override
  String get mapRerouteNone => '你的路线看起来已经很平静了。';

  @override
  String get mapRerouteRainHint => '别担心——我已经在附近找到了替代方案，让你的一天依然轻松愉快。';

  @override
  String get dayFlowSwapTitle => '更改此站点';

  @override
  String dayFlowSwapSubtitle(String current) {
    return '告诉 Luxora 您更愿意做什么而不是 $current。';
  }

  @override
  String get dayFlowSwapTemplate => '我在想更像是……';

  @override
  String get dayFlowSwapHint => '例如今天早上安静的公园，或者晚餐吃海鲜';

  @override
  String get dayFlowSwapApply => '更新我的一天';

  @override
  String get dayFlowSwapViewPlace => '查看当前停靠站';

  @override
  String dayFlowSwapSuccess(String newStop, String phase) {
    return '更新 — $newStop 现在是您的 $phase 停靠点。';
  }

  @override
  String get dayFlowSwapNoMatch => '无法在附近找到匹配项 - 尝试更具体。';

  @override
  String get dayFlowSwapTapToChange => '更改此站点';

  @override
  String get dayFlowSwapHoldSpeak => '按住说话';

  @override
  String get dayFlowSwapListening => '正在听……';

  @override
  String get rightNowButton => '我们现在应该做什么？';

  @override
  String get rightNowEmpty => '您的半径范围内还没有强大的时刻 - 扩大发现或为一些最喜欢的书签添加书签。';

  @override
  String get rightNowResultTitle => '现在';

  @override
  String get rightNowTapForDetails => '点击查看详情';

  @override
  String rightNowScenicCoffee(
    int minutes,
    String district,
    String place,
    String walkArea,
    String crowd,
  ) {
    return '您距$minutes 还需 $district 分钟。天气非常好 — 在$place 喝杯咖啡，然后在人群到来（$crowd 人群）之前漫步 $walkArea。';
  }

  @override
  String rightNowPerfectWeather(
    int minutes,
    String district,
    String place,
    String crowd,
  ) {
    return '您距$minutes 还需 $district 分钟。天空看起来很棒 - 趁人群仍是 $crowd 时前往 $place。';
  }

  @override
  String rightNowGoldenHour(int minutes, String place, String crowd) {
    return '黄金时段即将到来 — 大约 $minutes 分钟后出发前往$place（日落时分$crowd）。';
  }

  @override
  String rightNowRainyIndoor(int minutes, String place) {
    return '雷达上有雨 — $minutes 分钟到达舒适的室内地点：$place。';
  }

  @override
  String rightNowFamilyCalm(int minutes, String place) {
    return '午睡窗外的平静 — 距离$minutes轻松的家庭重置还有$place分钟。';
  }

  @override
  String rightNowRomantic(int minutes, String place) {
    return '约会之夜的能量 — 距离高峰期还有 $minutes 分钟到达$place。';
  }

  @override
  String rightNowQuietGem(int minutes, String place, String crowd) {
    return '安静的窗口 — 距离$minutes还有 $place 分钟（现在有$crowd）。';
  }

  @override
  String get goldenHourTitle => '黄金时段';

  @override
  String goldenHourLeaveBy(String time, int minutes, String place) {
    return '在$time（$minutes分钟车程）出发前往$place — 日落前约 15 分钟到达。';
  }

  @override
  String get goldenHourKindBeach => '海滩夕阳窗';

  @override
  String get goldenHourKindRooftop => '屋顶黄金时段';

  @override
  String get goldenHourKindScenic => '风景摄影时机';

  @override
  String get vacationScoreTitle => '假期分数';

  @override
  String vacationScoreSubtitle(int score) {
    return '今天感觉像是$score/100 的一天。';
  }

  @override
  String get onboardOccasionLabel => '什么场合？';

  @override
  String get onboardThemeParksOccasionHint => '解锁奥兰多即可在下方显示迪士尼和环球影城主题公园场合。';

  @override
  String get occasionGeneral => '只是探索';

  @override
  String get occasionAnniversary => '周年纪念日';

  @override
  String get occasionHoneymoon => '蜜月';

  @override
  String get occasionDateNight => '约会之夜';

  @override
  String get occasionProposal => '求婚之旅';

  @override
  String get occasionFamily => '有孩子的家庭';

  @override
  String get occasionDisneyAdventure => '迪士尼冒险';

  @override
  String get occasionUniversalAdventure => '环球冒险';

  @override
  String get localSecretTitle => '当地秘密';

  @override
  String get localSecretWinterParkParkAvenue => '当地人躲进书店后面的小巷庭院——没有路牌。';

  @override
  String get localSecretWorldFoodTrucks => '点的是每日捕获的海鲜，而不是汉堡——远处窗口的队伍移动得更快。';

  @override
  String get localSecretWekiwaSprings => '下午 2 点后请跳过主木板路 — 北步道入口保持安静。';

  @override
  String get localSecretDisneySpringsParking =>
      '最好的停车位是橙色车库——沿着码头一侧走，而不是在主入口处。';

  @override
  String get localSecretLakeEolaSunset => '当天空变成金色时，面向圆形剧场一侧拍摄天鹅照片。';

  @override
  String get localSecretMiamiWynwoodAlley =>
      '穿过 Panther Coffee 后面的装货巷——当地人在没有主线人群的情况下拍摄壁画。';

  @override
  String get localSecretMiamiLittleHavanaDomino =>
      '首先在橱窗购物车上买咖啡——当你拿着 Cortadito 时，边线的常客就会打开。';

  @override
  String get localSecretMiamiVizcayaMangrove =>
      '跳过主要的露台高峰——从东花园进入，逆时针沿着红树林木板路行走。';

  @override
  String get localSecretMiamiOceanDriveSunrise =>
      '早上 7 点，鲁穆斯 (Lummus) 面向东 — 装饰艺术粉彩在早午餐人群到来之前闪闪发光。';

  @override
  String get localSecretMiamiPantherAlley =>
      '在窗口点餐，顺时针沿着小巷行走——早上 8:45 时，最好的壁画光线照射在绿松石色的墙壁上。';

  @override
  String get localSecretTampaBayRiverwalkParking =>
      '使用 Whiting Street 车库 — 沿河南行，避开码头附近的活动封路。';

  @override
  String get localSecretTampaBayClearwaterSunset =>
      '避开 Pier 60 栏杆人群 — 日落前 40 分钟走 Sand Key 北侧。';

  @override
  String get localSecretTampaBayDaliGarden => '预订下午最后时段 — 东花园观景台无露台拥挤即可捕捉桥光。';

  @override
  String get localSecretTampaBayPierTiming =>
      '工作日下午 4 点 pier 入场 — 无周末婴儿车拥堵的日落。';

  @override
  String get localSecretTampaBayYborCourtyard =>
      '古巴三明治外带 — 晚上 8 点后在当地人使用的砖砌庭院用餐。';

  @override
  String get localSecretTampaBaySpongeDocks =>
      '先在码头午餐，再看海绵船 — 工作日下午 1 点后 tour 团更少。';

  @override
  String get localSecretVegasBellagioFountains => '表演前15分钟站在草坪中央——前排栏杆会挡住完整水舞。';

  @override
  String get localSecretVegasFremontTiming => '工作日晚9点天幕下——完整Viva Vision无周六人潮。';

  @override
  String get localSecretVegasCaesarsEntrance => '走停车场连廊——晚餐高峰避开Strip人行道拥堵。';

  @override
  String get localSecretVegasVenetianWalk => '中午室内运河漫步——空调通道穿越Strip避开高温。';

  @override
  String get nycMoodRoutesTitle => '纽约心情路线';

  @override
  String get localSecretNycTimesSquareStrategy =>
      '从第七大道侧街进入——避开十字路口人潮，保留百老汇视野。';

  @override
  String get localSecretNycObservationDeck => '预订日落前最后时段——黄金光线，避开正午排队。';

  @override
  String get localSecretNycCentralParkEntrance =>
      '走72街横穿通道——更快到Bethesda，避开哥伦布圆环 crowd。';

  @override
  String get localSecretNycBroadwayTickets => 'TKTS当日午场队一早开放——抢票比游客价更划算。';

  @override
  String get localSecretNycBrooklynBridgePhoto =>
      'DUMBO华盛顿街早8点——旅游团到来前的空 cobblestone 画面。';

  @override
  String get localSecretNycFerryGoldenHour => '日落时出发的史泰登岛渡轮——免费港湾环线，无需观光船。';

  @override
  String get momentsTitle => '卢克索拉时刻';

  @override
  String get momentsSubtitle => '寻找一种感觉——而不是一个地方。';

  @override
  String get momentFeelRelaxed => '感觉轻松';

  @override
  String get momentImpressSpouse => '给我的配偶留下深刻印象';

  @override
  String get momentPerfectSunset => '完美的日落';

  @override
  String get momentFamilyMemory => '家族记忆';

  @override
  String get momentLuxuryValue => '奢华而不超支';

  @override
  String get momentPromptRelaxed => '我想在接下来的几个小时里感到完全放松——缓慢、美丽、没有人群。';

  @override
  String get momentPromptImpressSpouse => '今晚我想用一些浪漫和意想不到的东西给我的配偶留下深刻的印象。';

  @override
  String get momentPromptPerfectSunset => '我想要完美的佛罗里达日落时刻 - 我们应该在哪里以及什么时候离开？';

  @override
  String get momentPromptFamilyMemory => '我想要一个难忘的家庭时刻，对父母来说很轻松，对孩子来说却很神奇。';

  @override
  String get momentPromptLuxuryValue => '我想要一种不用花很多钱就能感觉特别的奢华。';

  @override
  String get visualShareImageButton => '分享图片卡';

  @override
  String get tripStoryTitle => '你的旅行故事';

  @override
  String tripStoryHeading(String title) {
    return '$title — 你的佛罗里达故事';
  }

  @override
  String tripStoryBeatMoods(String moods) {
    return '你是为了$moods而来的。';
  }

  @override
  String tripStoryBeatTitle(String title) {
    return '本章：$title。';
  }

  @override
  String get tripStoryBeatClosing => '卢克索拉塑造了那些时刻——你经历了它们。';

  @override
  String get tripsOpenStory => '你的故事';

  @override
  String get conciergeVoiceHold => '按住说话';

  @override
  String get conciergeVoiceSoon => '语音礼宾服务即将推出 - 现在，只需轻按某个时刻或输入您想要的感受即可。';

  @override
  String get conciergeVoiceListening => '卢克索拉正在倾听……';

  @override
  String get conciergeVoiceSpeaking => '卢克索拉正在讲话……';

  @override
  String get conciergeVoiceRelease => '释放发送';

  @override
  String get conciergeVoiceSend => '发送至 卢克索拉';

  @override
  String get conciergeVoiceProcessing => '发送至卢克索拉...';

  @override
  String get conciergeVoiceNoSpeech => '我没听清——按住按钮，说话，然后松开。';

  @override
  String get conciergeVoicePreviewFailed => '无法播放预览。检查音量并重试。';

  @override
  String get conciergeVoiceUnavailable => '此设备上无法使用语音。';

  @override
  String get conciergeVoiceSettingsTitle => '卢克索拉语音';

  @override
  String get conciergeVoiceSettingsSubtitle =>
      '选择 Luxora 说话时的声音 — 口音、语调和语速。可用时，自然的 OpenAI 声音是默认设置；你仍然可以使用设备上的声音。';

  @override
  String get conciergeVoiceEngineSection => '声音质量';

  @override
  String get conciergeVoiceEngineOpenAi => '自然 · OpenAI';

  @override
  String get conciergeVoiceEngineDevice => '在此设备上';

  @override
  String get conciergeVoiceEngineHint =>
      'OpenAI 是礼宾声音。手机声音在你打开之前保持关闭。只有一个声音会说话。';

  @override
  String get conciergeVoiceRateLabel => '说话节奏';

  @override
  String get conciergeVoiceRateSlow => '慢的';

  @override
  String get conciergeVoiceRateNatural => '自然的';

  @override
  String get conciergeVoiceRateFast => '快速地';

  @override
  String get conciergeVoicePreview => '预览语音';

  @override
  String get conciergeVoicePreviewCurrent => '预览当前语音';

  @override
  String get conciergeVoicePreviewSample => '你好——我是卢克索拉。告诉我你想要这次旅行的感觉如何。';

  @override
  String get conciergeVoiceDeviceNote =>
      '在 iPhone 设置 → 辅助功能 → 语音内容 → 语音中下载更多语音。返回此处并点击刷新。';

  @override
  String get conciergeVoiceDeviceSection => '此 iPhone 上的声音';

  @override
  String get conciergeVoiceDeviceSectionHint =>
      '包括您下载的语音 - 点击其中一个即可将其用于 Luxora。';

  @override
  String get conciergeVoiceRefreshList => '刷新语音列表';

  @override
  String get conciergeVoiceShowAllLanguages => '显示所有语言';

  @override
  String get conciergeVoiceOpenSettings => '打开 iPhone 语音设置';

  @override
  String get conciergeVoiceNoDeviceVoices => '未找到声音 - 在“设置”中下载包，然后刷新。';

  @override
  String get conciergeVoiceNaturalSection => '自然 AI 声音';

  @override
  String get conciergeVoiceNaturalHint =>
      '这些声音是由 Luxora 的服务器生成的 AI 声音。预览播放短暂的保存样本，不使用语音 API。';

  @override
  String get conciergeVoiceAiDisclosure => '礼宾语音是 AI 生成的 — 不是人类代理。';

  @override
  String get conciergeVoiceGenderFeminine => '女性';

  @override
  String get conciergeVoiceGenderMasculine => '男性';

  @override
  String get conciergeVoiceNova => 'Nova · 默认';

  @override
  String get conciergeVoiceMarin => '马林';

  @override
  String get conciergeVoiceCoral => '珊瑚';

  @override
  String get conciergeVoiceCedar => '雪松';

  @override
  String get conciergeVoiceAsh => 'Ash';

  @override
  String get conciergeVoiceRequiresUpgrade => '需要家庭 TTS 升级（未启用）';

  @override
  String get conciergeVoicePresetSection => '快速人物角色';

  @override
  String get conciergeVoiceRegionRecommended => '受到推崇的';

  @override
  String get conciergeVoiceRegionEnglish => '英语';

  @override
  String get conciergeVoiceRegionRussian => '俄语';

  @override
  String get conciergeVoiceRegionSpanish => '西班牙语';

  @override
  String get conciergeVoiceRegionFrench => '法语';

  @override
  String get conciergeVoiceRegionGerman => '德语';

  @override
  String get conciergeVoiceRegionOther => '其他';

  @override
  String get conciergeVoicePresetMatchApp => 'Luxora 默认 · Kate（Premium）';

  @override
  String get conciergeVoicePresetEnUsF => '美国 · 女';

  @override
  String get conciergeVoicePresetEnUsM => '美国 · 男';

  @override
  String get conciergeVoicePresetEnGbF => '英国 · 女';

  @override
  String get conciergeVoicePresetEnGbM => '英国 · 男';

  @override
  String get conciergeVoicePresetRuF => '俄语 · 女';

  @override
  String get conciergeVoicePresetRuM => '俄语 · 男';

  @override
  String get conciergeVoicePresetEsF => '西班牙语 · 女';

  @override
  String get conciergeVoicePresetEsM => '西班牙语 · 男';

  @override
  String get conciergeVoicePresetFrF => '法语 · 女';

  @override
  String get conciergeVoicePresetFrM => '法国 · 男';

  @override
  String get conciergeVoicePresetDeF => '德语 · 女';

  @override
  String get conciergeVoicePresetDeM => '德语 · 男';

  @override
  String get conciergeThinking => '卢克索拉正在思考……';

  @override
  String get conciergeItinerarySynced => '我已将其添加到您的议程中 - 地图上的相同站点，准备分享。';

  @override
  String get conciergeAgendaUpdatedSnack => '您的议程已在地图和议程上准备好';

  @override
  String get conciergeAgendaSyncFailed =>
      '地图和议程未更新。尝试提出一个明确的要求，例如：计划 4 天的迪士尼和环球影城之旅。';

  @override
  String get conciergeViewAgendaOnMap => '查看议程';

  @override
  String get conciergeAgendaDealsIntro =>
      '我将授权门票优惠与您议程上的站点进行了匹配 - 在登机口购买之前进行比较：';

  @override
  String get conciergeAgendaDealsSnack => '符合您日程的门票优惠';

  @override
  String get conciergeViewTicketDeals => '查看优惠';

  @override
  String ticketAgendaMatchLine(String stop, String amount, String source) {
    return '$stop · 预计通过 $source 节省 $amount';
  }

  @override
  String ticketAgendaStopsSummary(int count) {
    return '您议程上的 $count 个站点有合作伙伴优惠 - 在登机口购买之前先比较授权优惠。';
  }

  @override
  String ticketAgendaStopsSavings(String amount) {
    return '预计家庭节省 · $amount';
  }

  @override
  String get ticketBrowseAgendaDeals => '浏览适合您议程的优惠 →';

  @override
  String get conciergeFreshThread =>
      '您的议程位于地图和议程上。我已经存档了这次聊天并开始了新的生活——调整一天，寻找优惠，或者询问一些新的东西。';

  @override
  String get conciergeThreadArchivedSnack => '聊天记录已存档 — 新线程开始';

  @override
  String get conciergeNewConversationTooltip => '新对话';

  @override
  String get itinerarySameAsMapAgenda => '今天的礼宾计划 — 也固定在地图上。下面分享一下日卡。';

  @override
  String get conciergeTicketsFoundIntro =>
      '我找到了适合您旅行的授权机票优惠 - 点击“议程上的预订门票”以获取直接链接：';

  @override
  String conciergeTicketDealLine(
    String title,
    String price,
    String source,
    String savings,
  ) {
    return '• $title：$price，来自 $source（节省 $savings）';
  }

  @override
  String get conciergeTicketsTimelineHint => '议程上的每个匹配站点现在都有一个带有经销商链接的订票按钮。';

  @override
  String itineraryBookTickets(String amount) {
    return '预订门票 · 节省 $amount';
  }

  @override
  String get itineraryOpenTicketDeal => '订票';

  @override
  String conciergeTripSaved(String title) {
    return '已将“$title”保存到您的行程中 - 随时打开“行程”选项卡即可重新访问它。';
  }

  @override
  String conciergeTripSavedWithStops(String title, int count) {
    return '在您的时间轴上保存了包含 $count 次体验的“$title”。';
  }

  @override
  String conciergeSavedTripsIntro(int count) {
    return '您已保存 $count 次行程：';
  }

  @override
  String conciergeSavedTripLine(String title, String dates, String status) {
    return '• $title（$dates）— $status';
  }

  @override
  String get conciergeSavedTripsEmpty => '您还没有任何保存的行程 - 让我计划一些事情，然后说“保存我的行程”。';

  @override
  String get conciergeSavedTripsHint => '打开“行程”选项卡可查看卡片、共享或编辑日期。';

  @override
  String get conciergeAiError => '我现在无法联系卢克索拉。检查您的连接并重试。';

  @override
  String get conciergeTryAgain => '重试';

  @override
  String get conciergeAiErrorVoice => '抱歉，我刚才无法联系 Luxora 的礼宾部。';

  @override
  String get conciergeAiNotConfigured =>
      'Luxora Concierge 目前在此设备上不可用。地图、行程和保存的旅行仍然可以使用 — 请稍后再试。';

  @override
  String get conciergeAiOpenAiNotReady =>
      'Luxora 听到了你，但 Concierge 暂时不可用。请稍后再试。';

  @override
  String get conciergeAiFunctionNotFound => 'Luxora Concierge 暂时不可用。请稍后再试。';

  @override
  String get conciergeAiAuthFailed => 'Luxora 目前无法安全连接。检查你的连接并重试。';

  @override
  String get mapAiPowers => 'AI 地图能力';

  @override
  String get mapNavLayerTitle => 'AI 导航层（下一步）';

  @override
  String get mapNavLayerSubtitle => '每个“规划我的一天”停靠点的停车和驾驶压力提示 — 以及一键重新规划。';

  @override
  String get mapBookingTitle => '预订';

  @override
  String get mapCapMoodTitle => '按心情规划路线';

  @override
  String get mapCapMoodDesc => '匹配浪漫、疗愈、家庭或冒险的路径，而不只是最短车程。';

  @override
  String get mapCapDriveTitle => '车程时间优化';

  @override
  String get mapCapDriveDesc => '智能排序，让你把时间花在感受上，而不是堵在亮点之间。';

  @override
  String get mapCapWeatherTitle => '天气感知建议';

  @override
  String get mapCapWeatherDesc => '雨天备用路线，以及海滩、屋顶和泉水的实时窗口。';

  @override
  String get mapCapSunsetTitle => '此刻最佳日落';

  @override
  String get mapCapSunsetDesc => '根据天空条件，在接下来的 90 分钟内，黄金时刻最佳观赏地点。';

  @override
  String get mapCapCrowdTitle => '时机提示';

  @override
  String get mapCapCrowdDesc => '热门地点的编辑时机提示 — 不是实时人群传感器。';

  @override
  String get mapCapGemsTitle => '附近隐藏秘境';

  @override
  String get mapCapGemsDesc => '沿路线浮现内行标记，而不只是十大游客站点。';

  @override
  String get mapCapPersonalTitle => '路线个性化';

  @override
  String get mapCapPersonalDesc => '你的旅行氛围、节奏和预算会实时重塑地图。';

  @override
  String get mapFutureCrowdTitle => '时机展望';

  @override
  String get mapFutureCrowdDesc => '“规划我的一天”停靠点的编辑安静到繁忙的时机提示。';

  @override
  String get mapFutureParkingTitle => '停车难度';

  @override
  String get mapFutureParkingDesc => '出发前的阻力评分：代客泊车、车库，或最合适的网约车上下车点。';

  @override
  String get mapFutureTrafficTitle => '驾驶阻力评分';

  @override
  String get mapFutureTrafficDesc => '按压力加权的路线，不只看分钟数，也看车程感受。';

  @override
  String get mapFutureRerouteTitle => '即时改线';

  @override
  String get mapFutureRerouteDesc => '天气变化？一键重塑你余下的日程。';

  @override
  String affiliateReserve(String category) {
    return '预订 · $category · 高端合作伙伴（即将推出）';
  }

  @override
  String get affiliateHotels => '酒店与宅度假';

  @override
  String get affiliateExperiences => '体验与导览';

  @override
  String get affiliateRestaurants => '餐厅预订';

  @override
  String get affiliateThemeParks => '主题公园门票';

  @override
  String get affiliateDayPasses => 'ResortPass / 日票';

  @override
  String get affiliateCarRentals => '租车';

  @override
  String get affiliateWellness => '康养预订';

  @override
  String get tripsBadge => '收藏集';

  @override
  String get tripsTitle => '已保存旅行';

  @override
  String get tripsSubtitle => '点击一次旅行以获取快照 — 下一刻、时间线和提示。实时天气适用于今天，而不是几个月后。';

  @override
  String get tripsFooter => '旅行覆盖来自情绪目录 · 登录时的云备份';

  @override
  String get tripsPlanNew => '计划新的旅行';

  @override
  String get tripsEmptyTitle => '尚未保存行程';

  @override
  String get tripsEmptyBody => '计划您的第一次旅行，它会出现在这里，供您随时重游。';

  @override
  String get tripsDeleteTitle => '删除行程？';

  @override
  String tripsDeleteBody(String title) {
    return '这将从您保存的行程中删除“$title”。此操作无法撤消。';
  }

  @override
  String get tripsDeleted => '行程已删除';

  @override
  String get tripsEditDates => '旅行日期';

  @override
  String get tripsSaveDates => '保存日期';

  @override
  String get tripsDatesUpdated => '旅行日期已更新';

  @override
  String get tripsDatesFlexible => '日期灵活';

  @override
  String get tripsLiveWeather => '实时天气';

  @override
  String get tripsNextUp => '接下来';

  @override
  String get tripsSunsetWindow => '日落窗';

  @override
  String get tripsTimelineSnapshot => '时间轴快照';

  @override
  String get tripsOpenAgenda => '打开完整议程';

  @override
  String get tripsOpenTimeline => '打开完整的时间线';

  @override
  String get tripsShare => '分享';

  @override
  String get shareItineraryFooter => '与 Luxora 一起计划——您高情商的佛罗里达伴侣。';

  @override
  String get shareCardCta => '规划您的卢克索拉之旅';

  @override
  String get shareCardDownloadHint => 'iOS 和 Android 上免费 · luxora.ai/download';

  @override
  String shareCardShareMessage(String title, String url) {
    return '$title\n\n与 Luxora AI 一起计划——高情商的佛罗里达旅行。\n获取应用程序：$url';
  }

  @override
  String get conciergeLocalTryPlanning =>
      '告诉我你想要这次旅行的感觉如何——例如“计划一次轻松的奥兰多 2 天之旅，享受温泉和美食。”我将在您的设备上构建一个真实的议程（不需要云）。';

  @override
  String conciergeLocalPlanBuilt(String city, int count) {
    return '我为您制定了 $city 日 — $count 个停车点，按心情和驾驶时间排序。打开议程或地图查看您的路线。';
  }

  @override
  String get conciergeLocalNoIntent =>
      '描述您想要的感觉 - 或者说“计划我的奥兰多一天” - 我将在设备上构建一条真实的路线。';

  @override
  String get ticketConciergeIntelBadge => '礼宾英特尔';

  @override
  String get ticketConciergeIntelAgenda => '与您的议程站点相匹配 - 而不是通用的优惠券列表。';

  @override
  String get agendaFixAfternoonRain => '雨来了——修复我的下午';

  @override
  String agendaRainRerouteDone(int count, int score) {
    return '下午更新 — $count 个车站移至室内。假期分数$score/100。';
  }

  @override
  String get agendaRainRerouteNone => '你的计划已经适合这种天气了。';

  @override
  String get cloudTripsTitle => '云备份';

  @override
  String get cloudTripsSubtitle => '当您登录时，您保存的行程会在设备之间同步 - 包含在任何城市解锁中。';

  @override
  String get cloudTripsMoreSubSignedOut => '登录以备份已保存的行程';

  @override
  String cloudTripsMoreSubSignedIn(String email) {
    return '以 $email 身份登录';
  }

  @override
  String get cloudTripsMoreSubSyncing => '正在同步...';

  @override
  String get cloudTripsUnlockRequired => '解锁城市包以启用云备份';

  @override
  String get cloudTripsUnlockCta => '解锁礼宾服务';

  @override
  String get cloudTripsEmailHint => '电子邮件';

  @override
  String get cloudTripsSendCode => '发送登录代码';

  @override
  String get cloudTripsCodeHint => '电子邮件中的 6 位数代码';

  @override
  String get cloudTripsVerify => '验证并登录';

  @override
  String get cloudTripsCodeSent => '检查您的电子邮件中是否有登录代码';

  @override
  String get cloudTripsSignOut => '登出';

  @override
  String get cloudTripsSyncNow => '立即同步';

  @override
  String get cloudTripsSyncSuccess => '行程已同步';

  @override
  String get cloudTripsSyncError => '同步失败 — 重试';

  @override
  String get cloudTripsBannerTitle => '备份您的旅行';

  @override
  String get cloudTripsBannerBody => '登录以在新手机或平板电脑上恢复行程。';

  @override
  String get cloudTripsBannerCta => '设置云备份';

  @override
  String get cloudTripsNotConfigured => '云旅行备份在此版本中尚不可用。你的旅行仍然保存在此设备上。';

  @override
  String get paywallFeatureCloudBackup => '云旅行备份';

  @override
  String shareSubject(String title) {
    return '我的$title';
  }

  @override
  String get itineraryBadge => '你的行程';

  @override
  String get itineraryTagline => '每个时刻相连：期待感已内置，压力被留在外面。';

  @override
  String itineraryDayTab(int day, String label) {
    return '第 $day 天 · $label';
  }

  @override
  String get detailWhySpecial => '特别之处';

  @override
  String get detailBestTime => '最佳前往时间';

  @override
  String get detailInsiderTips => '内行建议';

  @override
  String detailFallbackEmotionalHook(String location) {
    return '到达，呼吸，让 $location 在下一个时刻展开之前重新调整你的节奏。';
  }

  @override
  String detailFallbackWhySpecial(String title, String category) {
    return '$title 是 Luxora 将规划转化为氛围的地方。它将 $category 的能量与精心策划的节奏相结合，让你的一天感觉从容而不拥挤。你能感受到探索的乐趣，而无需猜测的压力。结果是一个感觉个人化、电影化且安静独特的篇章。';
  }

  @override
  String get detailFallbackBestTime =>
      '在肩部时段（清晨或黄金时刻）享受最佳体验，此时排队较少，气氛更为宁静。中午可能会更忙；如果人群激增，Luxora 可以将此站点调整为附近的替代选项。';

  @override
  String get detailFallbackInsiderTips =>
      '尽可能在中午之前预定你的关键时段，通过聚集附近的站点来缩短转移时间，并留出 20-30 分钟的缓冲时间，以便体验感觉不匆忙。向工作人员询问非菜单的时间建议——当地人通常知道最安静的时段。';

  @override
  String get detailVibeRomantic => '浪漫';

  @override
  String get detailVibeWellness => '健康重置';

  @override
  String get detailVibeHiddenLuxury => '隐秘奢华';

  @override
  String get detailVibeAestheticDining => '美学餐饮';

  @override
  String get detailVibeNature => '自然丰富';

  @override
  String get detailVibeCurated => '精心策划';

  @override
  String get detailVibeInsider => '内部感觉';

  @override
  String get detailVibeEmotionFirst => '情感优先';

  @override
  String get detailDurationTypical => '75-120 分钟';

  @override
  String get detailReserve => '预订体验';

  @override
  String get detailReserveSoon => '预订合作伙伴即将上线。';

  @override
  String get detailNearbyGems => '附近秘境';

  @override
  String get detailDuration => '时长';

  @override
  String get detailPractical => '实用细节';

  @override
  String get detailCostRange => '成本范围';

  @override
  String get detailBestFor => '最适合';

  @override
  String get detailVibeMatch => '氛围匹配';

  @override
  String get detailCrowd => '人潮';

  @override
  String get detailTravelIntelTitle => '行程摩擦展望';

  @override
  String get detailTravelIntelSubtitle => '根据类别、时间和距离预测——而不是实时传感器。';

  @override
  String detailCrowdOutlook(String level) {
    return '人群：$level';
  }

  @override
  String detailParkingOutlook(String level) {
    return '停车场：$level';
  }

  @override
  String detailDriveFrictionOutlook(int score) {
    return '驱动摩擦：$score/90';
  }

  @override
  String get detailPrice => '价格';

  @override
  String get detailLocation => '位置';

  @override
  String get detailGetDirections => '获取路线';

  @override
  String get detailParkMap => '公园地图';

  @override
  String get detailViewOnMap => '在地图上查看';

  @override
  String get detailMapsError => '无法在此设备上打开地图。';

  @override
  String get detailGoogleMaps => '谷歌地图';

  @override
  String get detailAppleMaps => '苹果地图';

  @override
  String get detailOpenInMaps => '在地图中打开';

  @override
  String detailDriveFromOrlando(String time) {
    return '从奥兰多出发 $time 车程';
  }

  @override
  String detailDriveFromHub(String time, String hub) {
    return '从$time出发的$hub车程';
  }

  @override
  String get detailSaveToItinerary => '保存至行程';

  @override
  String get detailSaved => '已保存';

  @override
  String get detailSavedSnack => '已保存至您的行程';

  @override
  String get detailRemovedSnack => '已从您的行程中删除';

  @override
  String get detailSetHomeBase => '设置为大本营';

  @override
  String get detailHomeBaseActive => '您的旅行大本营';

  @override
  String get detailHomeBaseHint => '您一天的路线从这里开始和结束。';

  @override
  String get detailHomeBaseSetSnack => '设为您的旅行大本营';

  @override
  String get detailHomeBaseClearedSnack => '基地已清除';

  @override
  String get detailMenuTitle => '菜单亮点';

  @override
  String get detailMenuDisclaimer => '精选亮点 - 完整菜单和价格可能因场地而异。';

  @override
  String get detailMenuComingSoon => '我们仍在策划这个菜单。同时在线查看最新菜单和价格。';

  @override
  String get detailViewMenuOnline => '在线查看菜单';

  @override
  String get photoClose => '关闭';

  @override
  String get photoViewDestination => '查看目的地';

  @override
  String get photoBy => '摄影：';

  @override
  String get photoOn => '来自';

  @override
  String milesFromOrlando(String distance) {
    return '距奥兰多 $distance';
  }

  @override
  String milesFromHub(String distance, String hub) {
    return '距$distance的$hub';
  }

  @override
  String get landingBadge => 'LUXORA · 您的礼宾服务';

  @override
  String get landingTitle1 => '假期';

  @override
  String get landingTitle2 => '已经开始。';

  @override
  String get landingSubtitle =>
      'Luxora AI 是你的情绪智能礼宾：隐藏秘境、屋顶日落，以及在你打包前就令人难忘的时刻。';

  @override
  String get landingBegin => '开始我的旅程';

  @override
  String get landingTalk => '和 Luxora 对话';

  @override
  String get landingWhy => '我们为何打造它';

  @override
  String get storyTitle => '我们的故事';

  @override
  String get storyHeroBadge => '精心打造';

  @override
  String get storyHeroCreator => 'Luxora AI 创始人';

  @override
  String get storyHeroSubtitle => '佛罗里达·情感至上的旅行';

  @override
  String get storyHeading => '我们为何构建 Luxora';

  @override
  String get storyProblemLead => '我们意识到，计划佛罗里达/奥兰多旅行是令人惊讶的支离破碎和难以承受。';

  @override
  String get storyJumpingBetween => '人们通常会在之间跳跃';

  @override
  String get storyProblemTail => '......最终仍然有通用的旅游计划。';

  @override
  String get storyDifferentLead => '我们想要打造一些不同的东西。';

  @override
  String get storyNotPlannerTitle => '不仅仅是旅行规划师';

  @override
  String get storyNotPlannerBody => '情感至上的人工智能旅行伴侣。';

  @override
  String get storyInsteadOfAsking => '而不是问';

  @override
  String get storyAppAsks => '该应用程序询问';

  @override
  String get storyInsteadQuestion => '“我该去哪里？”';

  @override
  String get storyFeelQuestion => '“你希望这次旅行有什么感觉？”';

  @override
  String get storyMoodBuildLine => '然后人工智能围绕这种情绪构建个性化体验。';

  @override
  String get storyFloridaFirstTitle => '为什么首先是佛罗里达/奥兰多？';

  @override
  String get storyFloridaFirstLead => '奥兰多是一个完美的测试市场：';

  @override
  String get storyVisionTitle => '我们的愿景';

  @override
  String get storyVisionLead => '结合：';

  @override
  String get storyVisionCard => '因此，该应用程序感觉更接近豪华的人工智能礼宾服务，而不是另一个无聊的行程工具。';

  @override
  String get storyLongTermTitle => '长期机会';

  @override
  String get storySourceGoogleMaps => '谷歌地图';

  @override
  String get storySourceTikTok => '抖音';

  @override
  String get storySourceInstagram => 'Instagram 卷轴';

  @override
  String get storySourceTravelBlogs => '旅游博客';

  @override
  String get storySourceRestaurantApps => '餐厅应用程序';

  @override
  String get storySourceWeatherApps => '天气应用程序';

  @override
  String get storySourceTicketSites => '票务网站';

  @override
  String get storySourceTop10 => '随机“奥兰多 10 佳”文章';

  @override
  String get storyBulletMarket => '旅游市场巨大';

  @override
  String get storyBulletAudience => '家庭、情侣、豪华旅行者和健康旅行者';

  @override
  String get storyBulletOptions => '数不胜数的餐厅、度假村、隐藏的瑰宝、主题公园、温泉和夜生活';

  @override
  String get storyBulletRepeat => '高重复访问行为';

  @override
  String get storyBulletLogisticsGap => '大多数旅行应用程序专注于物流，而不是体验设计';

  @override
  String get storyPillarAiItinerary => 'AI行程生成';

  @override
  String get storyPillarMoodPlanning => '基于心情的旅行计划';

  @override
  String get storyPillarLiveDiscovery => '实时发现和热门体验';

  @override
  String get storyPillarHiddenGems => '隐藏的当地宝石';

  @override
  String get storyPillarRouting => '智能路由';

  @override
  String get storyPillarWeatherSunset => '天气和日落情报';

  @override
  String get storyPillarPremiumUx => '高级美学用户体验';

  @override
  String get storyOpportunityMultilingual => '多语言扩展';

  @override
  String get storyOpportunityAffiliate => '附属机构和预订合作伙伴';

  @override
  String get storyOpportunityInventory => '餐厅、体验和门票';

  @override
  String get storyOpportunitySubscriptions => '高级订阅';

  @override
  String get storyOpportunityScale => '可扩展到佛罗里达州以外 → 稍后扩展到其他目的地';

  @override
  String get landingValues => '回忆 · 情绪 · 逃离 · 连接';

  @override
  String get landingRegionBadge => 'Luxora 的闪耀之地';

  @override
  String get landingRegionTitle => '精心策划的目的地 — 按照您想要的感觉进行规划';

  @override
  String get onboardFinish => '认识你的礼宾';

  @override
  String get onboardBuilding => '正在打造你的冒险…';

  @override
  String get onboardStep1Title => '梦想最先降落的地方';

  @override
  String get onboardStep1Subtitle => '你要去哪里？';

  @override
  String get onboardDestination => '目的地';

  @override
  String get onboardRegion => '地区';

  @override
  String get onboardCityLabel => '选择您的城市';

  @override
  String get onboardCityUnlockNote => '每个目的地都有自己的礼宾服务解锁——每个城市一次性购买。';

  @override
  String get landingCityLabel => '你要去哪里？';

  @override
  String get paywallSwitchCity => '目的地';

  @override
  String get paywallUnlockingDestination => '本次行程解锁';

  @override
  String paywallUnifiedPriceHeadline(String price) {
    return '每个城市包解锁价格为 $price';
  }

  @override
  String get paywallUnifiedPriceBody =>
      '奥兰多、迈阿密、佛罗里达群岛、坦帕湾、圣奥古斯丁、那不勒斯、德斯廷与30A、拉斯维加斯与纽约 — 外加迪士尼与环球影城扩展包。相同价格一次性购买。无订阅。';

  @override
  String paywallSelectedPackToday(String packName) {
    return '今日解锁：$packName';
  }

  @override
  String paywallAddonUnifiedHeadline(String price) {
    return '迪士尼和环球影城 — $price 一次性';
  }

  @override
  String get paywallAddonUnifiedBody => '与每个佛罗里达包相同的简单定价 — 一次解锁，终身访问。';

  @override
  String get cityPickerUnlocked => '解锁';

  @override
  String cityPickerUnlockPrice(String price) {
    return '解锁$price';
  }

  @override
  String get cityPickerThemeParksSubtitle => '奥兰多附加项目 · 迪士尼和环球影城一起';

  @override
  String get onboardStep2Title => '该感受自由了';

  @override
  String get onboardStep2Subtitle => '你的逃离何时开始？';

  @override
  String get onboardStartDateLabel => '开始日期';

  @override
  String get onboardEndDateLabel => '结束日期';

  @override
  String get onboardPickDate => '点击选择';

  @override
  String get onboardSelectStartDate => '选择开始日期';

  @override
  String get onboardSelectEndDate => '选择结束日期';

  @override
  String get onboardDatesHint => '您可以随时从“行程”选项卡更改这些内容。';

  @override
  String get onboardStepBudgetTitle => '轻松计划';

  @override
  String get onboardStepBudgetSubtitle => '这次逃亡感觉如何？';

  @override
  String get onboardBudget => '旅行预算（USD）';

  @override
  String get onboardStep3Title => '谁一起书写故事';

  @override
  String get onboardStep3Subtitle => '谁和你同行？';

  @override
  String get onboardTravelers => '旅行者';

  @override
  String get onboardStep4Title => '你的节奏';

  @override
  String get onboardStep4Subtitle => '你希望每天如何展开？';

  @override
  String get onboardNightlife => '夜生活兴趣';

  @override
  String get onboardFoodie => '美食热情';

  @override
  String get onboardPoolside => '池畔和休息时间';

  @override
  String get onboardAdventure => '探险与户外';

  @override
  String get onboardCulture => '文化与观光';

  @override
  String get dayFlowSubtitle => '这一天是围绕您想要的感受而设计的，而不是一张清单。';

  @override
  String get dayFlowMorning => '早晨';

  @override
  String get dayFlowMidday => '正午';

  @override
  String get dayFlowAfternoon => '下午';

  @override
  String get dayFlowEvening => '晚上';

  @override
  String get dayFlowNight => '夜晚';

  @override
  String get dayFlowReasonMorningPool => '在一天开始之前，在池畔或水疗中心慢慢放松。';

  @override
  String get dayFlowReasonMorningCalm => '温和的开始定下基调。';

  @override
  String get dayFlowReasonMiddayAdventure => '精力充沛的时间——趁你精力充沛的时候来一次大冒险。';

  @override
  String get dayFlowReasonMiddayCulture => '趁着灯光明亮的时候游览。';

  @override
  String get dayFlowReasonMiddayIcon => '当天的签名时刻。';

  @override
  String get dayFlowReasonMiddayLunch => '体验之间的午餐休息。';

  @override
  String get dayFlowReasonAfternoonDowntime => '下午休息充电。';

  @override
  String get dayFlowReasonAfternoonGem => '远离人群的隐藏宝石。';

  @override
  String get dayFlowReasonEveningDining => '当天的美食 — 您的美食家之选。';

  @override
  String get dayFlowReasonNightOut => '最后的光芒——一个夜晚。';

  @override
  String weatherToday(String place) {
    return '现在在$place';
  }

  @override
  String weatherSunset(String time) {
    return '日落$time';
  }

  @override
  String weatherRainNote(int percent) {
    return '$percent% 几率下雨 — 带上薄薄的一层。';
  }

  @override
  String get weatherConditionClear => '清除';

  @override
  String get weatherConditionPartlyCloudy => '多云';

  @override
  String get weatherConditionCloudy => '多云';

  @override
  String get weatherConditionFog => '多雾路段';

  @override
  String get weatherConditionDrizzle => '细雨';

  @override
  String get weatherConditionRain => '雨';

  @override
  String get weatherConditionSnow => '雪';

  @override
  String get weatherConditionThunder => '雷暴';

  @override
  String get weatherConciergeTitle => '天气礼宾部';

  @override
  String get weatherConciergeTapHint => '点击即可获取旅行感知预报';

  @override
  String get weatherConciergeAdviceTitle => '卢克索拉 天气建议';

  @override
  String weatherFeelsLike(String temp) {
    return '感觉就像$temp';
  }

  @override
  String get weatherHumidity => '湿度';

  @override
  String get weatherWind => '风';

  @override
  String weatherWindValue(String dir, int speed) {
    return '$dir，速度为 $speed 英里/小时';
  }

  @override
  String get weatherUv => '紫外线指数';

  @override
  String get weatherCloudCover => '云层覆盖';

  @override
  String get weatherVisibility => '能见度';

  @override
  String weatherVisibilityMiles(String miles) {
    return '$miles 英里';
  }

  @override
  String weatherSunrise(String time) {
    return '日出$time';
  }

  @override
  String get weatherStatRain => '雨';

  @override
  String get weatherWhatToBring => '今天要带什么';

  @override
  String get weatherPlanImpact => '对您的计划的影响';

  @override
  String get weatherHourlyTitle => '每小时展望';

  @override
  String get weatherHourlyUnavailable => '数据加载时将出现每小时预测。';

  @override
  String get weatherLiveRadar => '实时雷达';

  @override
  String get weatherRadarComingSoon => '实时雷达即将推出。';

  @override
  String get weatherRadarPlay => '循环播放';

  @override
  String get weatherRadarPause => '暂停循环';

  @override
  String get weatherRadarTapToExpand => '点击全屏';

  @override
  String get weatherRadarNow => '现在';

  @override
  String weatherRadarMinutesAgo(int minutes) {
    return '$minutes 分钟前';
  }

  @override
  String weatherRadarMinutesAhead(int minutes) {
    return '+$minutes 分钟';
  }

  @override
  String get weatherRadarStepBack => '较早的框架';

  @override
  String get weatherRadarStepForward => '稍后的帧';

  @override
  String get weatherRadarJumpNow => '现在';

  @override
  String get weatherRadarJump1h => '−1小时';

  @override
  String get weatherRadarJump2h => '−2小时';

  @override
  String get weatherRadarJump30m => '+30 分钟';

  @override
  String get weatherRadarSpeedSlow => '慢的';

  @override
  String get weatherRadarSpeedNormal => '普通的';

  @override
  String get weatherRadarSpeedFast => '快速地';

  @override
  String get weatherRadarLoopNote =>
      '雷达环路：过去大约 2 小时（以 10 分钟为步长），加上可用的短程临近预报 - 而不是 4 小时预报。';

  @override
  String get shareMapPreviewCaption => '地图预览 · 在 Luxora 中打开以获取实时路线';

  @override
  String get shareRadarPreviewCaption => '实时多普勒雷达·在卢克索拉开放用于全环路';

  @override
  String get weatherMapOverlays => '地图叠加';

  @override
  String get weatherOverlayPrecip => '沉淀';

  @override
  String get weatherOverlayTemp => '温度';

  @override
  String get weatherOverlayWind => '风';

  @override
  String get weatherOverlayCloud => '云层覆盖';

  @override
  String get weatherComingSoon => '即将推出';

  @override
  String get weatherAdjustDay => '根据天气调整我的一天';

  @override
  String get weatherBestOutdoorWindow => '最佳户外窗户';

  @override
  String get weatherRainWindow => '可能会下雨';

  @override
  String get weatherSunsetRec => '日落推荐';

  @override
  String weatherOutdoorAtRisk(int count) {
    return '$count 个室外站点可能会受到影响';
  }

  @override
  String get weatherIndoorBackup => '室内备份想法';

  @override
  String get weatherAdviceLightJacket => '今晚带一件薄外套。';

  @override
  String weatherAdviceOutdoorBefore(String time) {
    return '在$time之前计划户外活动。';
  }

  @override
  String get weatherAdviceHighUv => '今天紫外线很高——带上防晒霜，避免中午长时间直接暴露在阳光下。';

  @override
  String get weatherAdviceRainLater => '今天晚些时候，降雨风险会增加，因此请将室内体验移至下午。';

  @override
  String get weatherAdviceWindBeach => '今天，风可能会使海滩或乘船活动变得不太舒适。';

  @override
  String get weatherAdviceGreatSunset => '今晚的日落条件非常好——考虑一下屋顶晚餐或湖边散步。';

  @override
  String get weatherAdviceDefault => '天空看起来很容易控制——按照你的计划进行，并在手边准备一层薄层。';

  @override
  String weatherSunsetRecRooftop(String time) {
    return '$time 附近天空晴朗 — 屋顶晚餐或湖边散步可能会闪闪发光。';
  }

  @override
  String get weatherPackSunscreen => '防晒霜';

  @override
  String get weatherPackSunglasses => '太阳镜';

  @override
  String get weatherPackUmbrella => '伞';

  @override
  String get weatherPackLightJacket => '轻便夹克';

  @override
  String get weatherPackShoes => '舒适的鞋子';

  @override
  String get weatherPackWater => '水瓶';

  @override
  String get weatherPackHat => '帽子';

  @override
  String get weatherPackPoncho => '雨披';

  @override
  String get weatherPackSwimwear => '泳装';

  @override
  String weatherImpactRainLater(
    String time,
    String outdoorStop,
    String indoorStop,
  ) {
    return '$time 之后降雨风险上升。考虑提前移动 $outdoorStop 并保存 $indoorStop 以供稍后使用。';
  }

  @override
  String weatherImpactHeat(String time) {
    return '正午高温 — 在 $time 之前计划户外散步。';
  }

  @override
  String get weatherImpactClear => '今天早上的天空看起来很适合你的户外计划。';

  @override
  String weatherImpactMixed(int count) {
    return '今天，$count 个室外站点可能需要调整时间。';
  }

  @override
  String get weatherImpactNoPlanRain => '雨是其中的一部分——首先用室内锚来度过你的一天。';

  @override
  String weatherImpactNoPlanClear(String start, String end) {
    return '最好的室外窗户看起来是在炎热或阵雨形成之前的 $start–$end。';
  }

  @override
  String get weatherImpactNoPlanDefault =>
      '天气看起来很稳定 - 当您准备好按顺序停靠时，请点击“计划我的一天”。';

  @override
  String get weatherImpactIndoorFallback => '水疗中心或博物馆';

  @override
  String get hotelIntelBadge => '酒店情报';

  @override
  String get hotelIntelTitle => '找到你的基地';

  @override
  String get hotelIntelSubtitle => 'Luxora 会根据您想要的旅行选择适合您一天的住宿，而不是预订网格。';

  @override
  String get hotelDiscoveryTitle => '为奥兰多策划';

  @override
  String get hotelMatchmakerTeaser => '告诉卢克索拉您的旅行风格，并通过诚实的权衡获得礼宾精选的三种住宿。';

  @override
  String get hotelMatchmakerCta => 'AI酒店红娘';

  @override
  String get hotelMatchmakerTitle => '酒店红娘';

  @override
  String get hotelMatchmakerSubtitle => '分享您的旅行方式 — Luxora 推荐您在哪里度过美好时光。';

  @override
  String get hotelMatchmakerRun => '查找我最喜欢的 3 家住宿';

  @override
  String get hotelMatchBudget => '预算舒适区';

  @override
  String get hotelMatchTravelers => '旅行者';

  @override
  String get hotelMatchAdults => '成年人';

  @override
  String get hotelMatchKids => '孩子们';

  @override
  String get hotelMatchAttractions => '您清单上的景点';

  @override
  String get hotelMatchLuxuryLevel => '想要的奢华程度';

  @override
  String get hotelMatchTransport => '出行';

  @override
  String get hotelTransportCar => '租车';

  @override
  String get hotelTransportRideshare => '共乘';

  @override
  String get hotelTransportShuttle => '度假村班车';

  @override
  String get hotelTransportWalkable => '适合步行的街区';

  @override
  String get hotelMatchResultsTitle => '您最喜欢的 3 场比赛';

  @override
  String hotelMatchWhyTitle(int score) {
    return '比赛得分 $score';
  }

  @override
  String get hotelMatchBestForLabel => '最适合：';

  @override
  String get hotelMatchItineraryLabel => '行程：';

  @override
  String get hotelMatchTradeoffsLabel => '权衡：';

  @override
  String get hotelMatchNearbyLabel => '附近：';

  @override
  String get hotelLuxoraScore => '卢克索拉';

  @override
  String get hotelHomeBaseBadge => '基地';

  @override
  String get hotelScoreLuxury => '奢华';

  @override
  String get hotelScoreFamily => '家庭';

  @override
  String get hotelScoreRomance => '浪漫';

  @override
  String get hotelScoreWalkability => '走';

  @override
  String get hotelWhyRecommendTitle => '为什么 Luxora 推荐这个';

  @override
  String get hotelItineraryImpactTitle => '这如何塑造你的日子';

  @override
  String hotelItineraryImpactBody(String driveTime, int friction) {
    return '从集线器出发的粗略行驶时间：$driveTime。旅行摩擦分数：$friction/90（越低越平静）。';
  }

  @override
  String get hotelAddHomeBase => '添加为基地';

  @override
  String get hotelHomeBaseActive => '基地活动';

  @override
  String get hotelViewOnMap => '在地图上查看';

  @override
  String get hotelGetDirections => '获取路线';

  @override
  String get hotelCheckRates => '查看价格';

  @override
  String get hotelVisitWebsite => '访问网站';

  @override
  String get hotelLinkUnavailable => '此次住宿的预订链接尚不可用。';

  @override
  String get hotelLinkOpenFailed => '无法打开链接 - 请检查您的浏览器或重试。';

  @override
  String get hotelSave => '保存酒店';

  @override
  String get hotelSaved => '已保存';

  @override
  String get hotelDistanceTitle => '到关键地点的距离';

  @override
  String get hotelCompareTitle => '比较住宿';

  @override
  String get hotelCompareSubtitle => '并排礼宾视图 — 最多三家酒店。';

  @override
  String hotelCompareSelected(int count) {
    return '已选择 $count 个';
  }

  @override
  String get hotelComparePrice => '价格范围';

  @override
  String get hotelCompareDriveImpact => '推动影响';

  @override
  String get hotelCompareNearby => '附近亮点';

  @override
  String get hotelPriceBudget => '预算';

  @override
  String get hotelPriceModerate => '缓和';

  @override
  String get hotelPriceUpscale => '高档';

  @override
  String get hotelPriceLuxury => '奢华';

  @override
  String get hotelTagCouples => '最适合情侣';

  @override
  String get hotelTagDisney => '最适合迪士尼';

  @override
  String get hotelTagUniversal => '最适合环球';

  @override
  String get hotelTagLuxuryStaycation => '豪华住宿';

  @override
  String get hotelTagFamily => '适合家庭入住';

  @override
  String get hotelTagQuiet => '安静的逃离';

  @override
  String get hotelTagWalkableDining => '适合步行就餐';

  @override
  String get hotelTagResort => '度假村的感觉';

  @override
  String get hotelTagBudget => '预算友好';

  @override
  String get hotelReasonMatchesMood => '符合您的旅行心情和节奏。';

  @override
  String get hotelReasonCloseStops => '接近您时间表上的计划停靠点。';

  @override
  String hotelReasonSavesDrive(String time) {
    return '与通用枢纽相比可节省行驶时间 — 距中心约 $time。';
  }

  @override
  String hotelReasonFitsBudget(String range) {
    return '适合 $range 舒适区，不会在错误的度假村上超支。';
  }

  @override
  String get hotelReasonBetterGroup => '更适合您的团体类型和能量水平。';

  @override
  String get hotelReasonNearbyDining => '附近有很多餐厅，让您度过轻松的夜晚。';

  @override
  String get hotelReasonLowStress => '度假村式的平静——更少的后勤工作，更多的假期。';

  @override
  String get hotelMatchAttractionsGeneral => '您计划的景点';

  @override
  String hotelMatchWhyMulti(String attractions, String hotel) {
    return '$hotel 根据您的$attractions 行程，缩短行车时间，让夜晚轻松度过。';
  }

  @override
  String hotelMatchWhySingle(String hotel, String neighborhood) {
    return '$neighborhood 的 $hotel 符合您想要的这次旅行的感觉。';
  }

  @override
  String get hotelMatchBestForFamily => '想要享受泳池时光而又不想牺牲公园使用权的家庭。';

  @override
  String get hotelMatchBestForCouple => '想要浪漫而又不想主题公园混乱的情侣。';

  @override
  String get hotelMatchBestForGroup => '团体平衡舒适性、便利性和平静的后勤。';

  @override
  String hotelMatchImpactDisney(String time) {
    return '较短的迪士尼线路 — 从您家门口到公园大约需要 $time。';
  }

  @override
  String get hotelMatchImpactUniversal => '环球快车福利或水上出租车服务可以节省您一天的时间。';

  @override
  String get hotelMatchImpactWalkable => '步行去吃晚饭——在公园度过漫长的一天后，可以减少停车压力。';

  @override
  String hotelMatchImpactDefault(String time) {
    return '将平均驾驶时间保持在 $time 左右，以便您的一天流程保持轻松。';
  }

  @override
  String get hotelMatchTradeoffLuxuryBudget => '高级度假村定价——房间预算更多，其他地方预算更少。';

  @override
  String get hotelMatchTradeoffCarNeeded => '您将依赖汽车或拼车服务，而不是步行到任何地方的基地。';

  @override
  String get hotelMatchTradeoffLessFamily => '与专门的家庭度假村相比，较少关注以儿童为中心的设施。';

  @override
  String get hotelMatchTradeoffLessRomantic => '主题公园的活力比安静的情侣休养地还要多。';

  @override
  String get hotelMatchTradeoffDefault => '每次住宿都会有一些权衡——Luxora 选择了这里作为您的首要任务。';

  @override
  String hotelNearbyDefault(String neighborhood) {
    return '$neighborhood 周围的餐饮和体验。';
  }

  @override
  String get mapHotelIntelBannerTitle => '选择合适的基地';

  @override
  String get mapHotelIntelBannerBody =>
      '您的酒店决定了驾车时间、日间流量以及就餐地点。 Luxora 可帮助您挑选 — 无预订压力。';

  @override
  String get mapHotelIntelBannerCta => '探索酒店智能';

  @override
  String get sponsorLuxoraRecommended => '卢克索拉推荐';

  @override
  String get sponsorBadgeFeaturedPartner => '特色合作伙伴';

  @override
  String get sponsorBadgeSponsored => '赞助';

  @override
  String get sponsorBadgePromoted => '晋升';

  @override
  String get sponsorBadgePartnerOffer => '合作伙伴优惠';

  @override
  String get sponsorCtaVisitWebsite => '访问网站';

  @override
  String get sponsorCtaBookNow => '立即预订';

  @override
  String get sponsorCtaCheckRates => '查看价格';

  @override
  String get sponsorCtaGetTickets => '获取门票';

  @override
  String get sponsorCtaViewOffer => '查看报价';

  @override
  String get featuredStaysTitle => '特色住宿';

  @override
  String get featuredStaysSubtitle => '合作伙伴安置 — 与 Luxora 的有机酒店比赛分数分开。';

  @override
  String get featuredExperiencesTitle => '特色体验';

  @override
  String get featuredExperiencesSubtitle => '根据您的心情推荐的推荐 — 始终贴上标签，从不伪装成 AI 排名。';

  @override
  String get featuredDiningTitle => '特色餐饮';

  @override
  String get featuredDiningSubtitle => 'Luxora 合作餐厅的亮点 — 您的有机宝石清单保持独立。';

  @override
  String get featuredTicketPartnersTitle => '精选票务合作伙伴';

  @override
  String get featuredTicketPartnersSubtitle => '授权合作伙伴提供的优惠 — 与下面的自然节省进行比较。';

  @override
  String get featuredCityHomeTitle => '特色合作伙伴';

  @override
  String get featuredCityHomeSubtitle => '奥兰多有用的合作伙伴选项 - 清晰标记，绝不会隐藏为人工智能选择。';

  @override
  String get dayFlowVibeFoodie => '美食家前卫';

  @override
  String get dayFlowVibeNightlife => '夜生活';

  @override
  String get dayFlowVibePoolside => '池畔';

  @override
  String get dayFlowVibeAdventure => '喜欢冒险';

  @override
  String get dayFlowVibeCulture => '文化';

  @override
  String get onboardStep5Title => 'Luxora 的核心';

  @override
  String get onboardStep5Subtitle => '你希望这趟旅行带来什么感觉？';

  @override
  String get onboardTripFeelHint => '日落晚餐、慢悠悠的早晨、和伴侣一起大笑…';

  @override
  String get onboardStepNameEyebrow => '你的故事从一个名字开始';

  @override
  String get onboardStepNameTitle => '我们应该如何称呼这次旅行呢？';

  @override
  String get onboardStepNameSubtitle => 'Luxora 可以根据您的氛围制作一个标题，或者输入您自己的标题。';

  @override
  String get onboardTripNameLuxora => '让卢克索拉命名吧';

  @override
  String get onboardTripNameYours => '我来命名它';

  @override
  String get onboardTripNameHint => '我们的春季周年纪念逃亡......';

  @override
  String onboardTripNameSuggested(String name) {
    return '卢克索拉建议：$name';
  }

  @override
  String get conciergeTripNameLabel => '行程名称';

  @override
  String get moodRomantic => '浪漫';

  @override
  String get moodRelaxing => '放松';

  @override
  String get moodAdventurous => '冒险';

  @override
  String get moodLuxurious => '奢华';

  @override
  String get moodFamily => '家庭联结';

  @override
  String get moodSocial => '社交';

  @override
  String get moodNature => '自然导向';

  @override
  String get moodWellness => '康养静修';

  @override
  String get moodFoodie => '美食体验';

  @override
  String get catHiddenGems => '隐藏秘境';

  @override
  String get catLuxuryStay => '奢华宅度假';

  @override
  String get catBeaches => '海滩';

  @override
  String get catRooftop => '屋顶用餐';

  @override
  String get catSpas => '水疗';

  @override
  String get catNightlife => '夜生活';

  @override
  String get catFamily => '家庭';

  @override
  String get catEco => '生态旅游';

  @override
  String get catThemeParks => '主题公园';

  @override
  String get catRomantic => '浪漫出游';

  @override
  String get catFood => '美食体验';

  @override
  String get catSprings => '泉水';

  @override
  String get catIslands => '跳岛';

  @override
  String get catInfluencer => '适合出片';

  @override
  String get placeCatBeach => '海滩';

  @override
  String get placeCatDining => '餐饮';

  @override
  String get placeCatNature => '自然';

  @override
  String get placeCatNightlife => '夜生活';

  @override
  String get placeCatWellness => '康养';

  @override
  String get placeCatFamily => '家庭';

  @override
  String get placeCatSprings => '泉水';

  @override
  String get placeCatRomantic => '浪漫';

  @override
  String get placeCatAdventure => '冒险';

  @override
  String get placeCatHotel => '酒店';

  @override
  String get styleLessCrowded => '人更少';

  @override
  String get styleLuxurySubtle => '奢华但不张扬';

  @override
  String get styleHiddenLuxury => '隐秘奢华';

  @override
  String get styleWalkable => '尽量可步行';

  @override
  String get styleSlowMornings => '慢节奏早晨';

  @override
  String get styleNoTraps => '避开游客陷阱';

  @override
  String get styleNatureHeavy => '自然为主';

  @override
  String get styleNatureWellness => '只要自然与康养';

  @override
  String get styleAestheticDining => '高颜值餐饮';

  @override
  String get styleFamilyEasy => '适合家庭的轻松动线';

  @override
  String get paywallHeroEyebrow => '您的私人礼宾服务';

  @override
  String get paywallHeroHeadline => '不要浪费你的假期';

  @override
  String get paywallHeroSubheadline => 'Luxora 计划了这次旅行，以便您可以享受它。';

  @override
  String get paywallEmotionalLine => '您已经在假期上花费了数千美元。不要把体验留给机会。';

  @override
  String paywallHeadlineCouples(String cityName) {
    return '您的完美$cityName度假之旅从这里开始。';
  }

  @override
  String paywallHeadlineFamily(String cityName) {
    return '花更少的时间规划，花更多的时间在 $cityName 留下美好回忆。';
  }

  @override
  String paywallHeadlineLuxury(String cityName) {
    return '以不同的方式体验$cityName。';
  }

  @override
  String paywallHeadlineAdventure(String cityName) {
    return '探索大多数游客从未见过的$cityName。';
  }

  @override
  String paywallHeadlineFoodie(String cityName) {
    return '像当地人一样品尝$cityName。';
  }

  @override
  String get paywallWhatYouUnlock => '你解锁什么';

  @override
  String get paywallFeatureAiConcierge => '人工智能礼宾';

  @override
  String get paywallFeatureItineraries => '个性化行程';

  @override
  String get paywallFeatureHiddenGems => '隐藏的宝石';

  @override
  String get paywallFeatureHotelIntel => '酒店情报';

  @override
  String get paywallFeatureTicketSavings => '智能门票节省';

  @override
  String get paywallFeatureWeatherConcierge => '天气礼宾部';

  @override
  String get paywallFeatureCrowdIntel => '时机提示';

  @override
  String get paywallFeatureGpsNav => 'GPS导航';

  @override
  String get paywallFeatureLocalSecrets => '当地秘密';

  @override
  String get paywallFeatureDining => '餐饮推荐';

  @override
  String get paywallFeatureUnlimitedPlanning => '无限的城市规划';

  @override
  String get paywallWhyTravelersUnlock => '为什么旅行者解锁卢克索拉';

  @override
  String get paywallBenefitSaveTimeTitle => '节省时间';

  @override
  String get paywallBenefitSaveTimeBody => '跳过数小时的研究和规划。';

  @override
  String get paywallBenefitSaveMoneyTitle => '省钱';

  @override
  String get paywallBenefitSaveMoneyBody => '了解门票优惠、本地优惠和更明智的选择。';

  @override
  String get paywallBenefitAvoidTrapsTitle => '避免旅游陷阱';

  @override
  String get paywallBenefitAvoidTrapsBody => '寻找当地人真正推荐的体验。';

  @override
  String get paywallBenefitTravelSmarterTitle => '更智慧的旅行';

  @override
  String get paywallBenefitTravelSmarterBody => '根据天气、人群和您的旅行方式获取建议。';

  @override
  String paywallValueStory(String cityName, String price) {
    return '每个城市包（包括奥兰多的迪士尼和环球影城）解锁价格为 $price。您将获得 $cityName 的完整礼宾服务：行程、隐藏宝藏、酒店情报和无限 AI 指导。';
  }

  @override
  String get paywallRoiHook => '一顿糟糕的餐食、昂贵的门票或浪费的下午，都比这次一次性解锁更贵。';

  @override
  String get paywallPeaceOfMindTitle => '内置安心保障';

  @override
  String get paywallPeaceOfMindBody =>
      '您不是在购买又一个订阅。您是在购买更聪明的假期 — 落地前已规划，旅途中持续支持。';

  @override
  String get paywallLockedPreviewTitle => '在礼宾部等候';

  @override
  String get paywallLockedPreviewSubtitle => '解锁以揭示为您的旅行量身定制的路线和秘密。';

  @override
  String get paywallLockedDateNight => '浪漫约会之夜路线';

  @override
  String get paywallLockedHiddenLuxury => '隐藏的奢华体验';

  @override
  String get paywallLockedVipSecrets => 'VIP 本地秘密';

  @override
  String get paywallLockedConciergeRecs => '礼宾建议';

  @override
  String get paywallLockedFamilyPlans => '家庭无压力计划';

  @override
  String get paywallLockedWeatherReroute => '天气感知重新路由';

  @override
  String get paywallLockedHotelMatchmaker => '智能酒店红娘';

  @override
  String paywallUnlockCityConcierge(String cityName) {
    return '解锁$cityName礼宾服务';
  }

  @override
  String get paywallOneTimePurchase => '一次性购买';

  @override
  String get paywallNoSubscription => '没有订阅';

  @override
  String get paywallNoMonthlyFees => '无月费';

  @override
  String paywallLifetimeAccess(String cityName) {
    return '终身使用 $cityName';
  }

  @override
  String paywallFutureUpdatesIncluded(String cityName) {
    return '包含未来的 $cityName 更新';
  }

  @override
  String paywallMostVacationsCost(
    String cityName,
    String minUsd,
    String maxUsd,
  ) {
    return '大多数 $cityName 假期费用为 $minUsd–$maxUsd+';
  }

  @override
  String paywallLuxoraPriceLine(String price) {
    return '$price一次';
  }

  @override
  String get paywallLessThanDinner => '比一顿假期晚餐的费用还要少。';

  @override
  String get paywallSocialProofTitle => '解锁卢克索拉的旅行者';

  @override
  String get paywallSocialProofHeading => '落地前就值得';

  @override
  String get paywallReview1 => '“节省了我们数小时的计划时间。”';

  @override
  String get paywallReview2 => '“发现了我们永远不会发现的地方。”';

  @override
  String get paywallReview3 => '“仅为了隐藏的宝石就值得了。”';

  @override
  String paywallCtaUnlock(String cityName) {
    return '解锁$cityName礼宾服务';
  }

  @override
  String get paywallContinueExploring => '继续探索';

  @override
  String get paywallConciergePromise => '无订阅 · 终身城市访问';

  @override
  String get paywallRestorePurchases => '恢复购买';

  @override
  String get paywallRestorePreviewDisabled => '预览模式下无法恢复购买 — 请使用完整版本测试恢复功能。';

  @override
  String get paywallPurchaseSuccess => '购买完成——您的礼宾服务已解锁。';

  @override
  String get paywallPurchasePending => '完成购买...';

  @override
  String get paywallPurchaseFailed => '购买无法完成。请重试或恢复购买。';

  @override
  String get paywallPurchaseCanceled => '购买取消。';

  @override
  String get paywallRestoreComplete => '恢复购买。';

  @override
  String get paywallRestoreNone => '未找到该 Apple ID 或 Google 帐户之前的购买记录。';

  @override
  String get paywallStoreUnavailable => '此设备不支持 App Store 结算。';

  @override
  String get paywallProductUnavailable => '该包尚未在商店出售。';

  @override
  String get settingsUnlockConciergeTitle => '解锁城市礼宾服务';

  @override
  String get settingsUnlockConciergeSubtitle => '一次性城市包——不是订阅';

  @override
  String get settingsOpenConciergeSubtitle => '打开您的 AI 礼宾选项卡';

  @override
  String get weatherMiamiHumidityIndoor =>
      '今天湿度高。早点去海滩或泳池，然后在最热的时候前往温伍德或布里克尔的室内餐厅和画廊。';

  @override
  String get weatherMiamiHeatAdvisory => '炎热建议条件——轻质织物、保湿和户外停留之间的遮阳休息。';

  @override
  String get weatherMiamiBeachMorning => '沙滩上有强烈的紫外线——涂防晒霜、戴帽子，中午之前的海滩时间。';

  @override
  String get weatherMiamiBoatWind => '风力增强——重新考虑乘船或游艇活动；屋顶用餐可能仍然有效。';

  @override
  String weatherMiamiRainReroute(String indoorSpot) {
    return '前方有雨 — 将户外计划改为 $indoorSpot 或画廊时间。';
  }

  @override
  String get weatherMiamiSunsetWaterfront => '日落看起来很强烈——海滨或屋顶可以看到东西向的景色。';

  @override
  String get miamiBeachIntelTitle => '海滩情报';

  @override
  String miamiBeachBestTime(String time) {
    return '最佳时间：$time';
  }

  @override
  String get miamiBeachFamilyScore => '家庭';

  @override
  String get miamiBeachCrowdScore => '人群';

  @override
  String get miamiBeachPhotoScore => '照片';

  @override
  String get miamiBeachRomanceScore => '浪漫';

  @override
  String get miamiBeachSunsetScore => '日落';

  @override
  String miamiBeachParking(String level) {
    return '停车场：$level';
  }

  @override
  String get miamiNightlifeTitle => '夜生活礼宾部';

  @override
  String miamiNightlifeDressCode(String code) {
    return '着装要求：$code';
  }

  @override
  String miamiNightlifeArrival(String time) {
    return '最佳到达时间：$time';
  }

  @override
  String get miamiNightlifeReservation => '建议预订';

  @override
  String get miamiMoodRoutesTitle => '迈阿密风情路线';

  @override
  String get tampaBayMoodRoutesTitle => '坦帕湾心情路线';

  @override
  String get stAugustineMoodRoutesTitle => '圣奥古斯丁心情路线';

  @override
  String get naplesMoodRoutesTitle => '那不勒斯心情路线';

  @override
  String get destin30aMoodRoutesTitle => '德斯廷与 30A 心情路线';

  @override
  String get vegasMoodRoutesTitle => '拉斯维加斯心情路线';

  @override
  String miamiMoodRouteStart(String time) {
    return '在 $time 左右开始';
  }

  @override
  String get keysWaterIntelTitle => '水智能关键';

  @override
  String keysWaterBestTime(String time) {
    return '最佳窗口：$time';
  }

  @override
  String keysWaterTemp(String note) {
    return '水：$note';
  }

  @override
  String get keysWaterSnorkelScore => '通气管';

  @override
  String get keysWaterDivingScore => '潜水';

  @override
  String get keysWaterBoatingScore => '船';

  @override
  String get keysWaterFishingScore => '鱼';

  @override
  String get keysWaterWindScore => '风';

  @override
  String get keysWaterSunsetScore => '日落';

  @override
  String get keysWaterCrowdScore => '人群';

  @override
  String get keysMoodRoutesTitle => '基斯岛航线';

  @override
  String keysMoodRouteStart(String time) {
    return '开始$time';
  }

  @override
  String get paywallHeadlineMiamiDefault => '体验不同的迈阿密';

  @override
  String get paywallHeadlineMiamiWeekend => '不要浪费你的迈阿密周末';

  @override
  String get paywallOrlandoAddonsHeading => '主题公园包';

  @override
  String get paywallOrlandoBaseIncludes =>
      '奥兰多解锁包括餐饮、隐藏的宝石、酒店和非公园体验。将迪士尼和环球影城的主题公园包添加在一起。';

  @override
  String get paywallAddonThemeParksTitle => '迪士尼与环球包';

  @override
  String get paywallAddonThemeParksSubtitle =>
      '华特迪士尼世界和奥兰多环球影城——一次解锁所有公园、优惠、路线和人群信息。';

  @override
  String paywallUnlockAddon(String packName, String price) {
    return '解锁 $packName · $price';
  }

  @override
  String get paywallAddonUnlocked => '解锁';

  @override
  String get paywallAddonRequiresOrlando => '需要先解锁奥兰多';

  @override
  String paywallUnlockAddonPack(String packName) {
    return '解锁$packName';
  }

  @override
  String paywallCtaUnlockAddon(String packName) {
    return '解锁$packName';
  }

  @override
  String get orlandoThemeParksPromptTitle => '解锁奥兰多迪士尼和环球影城？';

  @override
  String get orlandoThemeParksPromptBody =>
      '添加华特迪士尼世界和奥兰多环球影城的主题公园包 - 一次解锁所有公园、门票优惠、路线和人群信息。';

  @override
  String orlandoThemeParksPromptUnlock(String price) {
    return '解锁·$price';
  }

  @override
  String get orlandoThemeParksPromptNotNow => '现在不要';

  @override
  String get onboardV2Eyebrow => '让我们一起设计您的完美旅程';

  @override
  String get onboardV2StepTravelerEyebrow => '步骤1';

  @override
  String get onboardV2StepTravelerTitle => '你和谁一起旅行？';

  @override
  String get onboardV2StepTravelerSubtitle =>
      '卢克索拉 (Luxora) 为您的船员量身定制住宿、餐饮和节奏。';

  @override
  String get onboardV2ChildrenLabel => '孩子出行？';

  @override
  String get onboardV2StepStyleEyebrow => '步骤2';

  @override
  String get onboardV2StepStyleTitle => '您正在寻找什么样的旅行？';

  @override
  String get onboardV2StepStyleSubtitle => '选择一切让你兴奋的事情。';

  @override
  String get onboardV2StepHotelEyebrow => '步骤3';

  @override
  String get onboardV2StepHotelTitle => '您想入住什么类型的地方？';

  @override
  String get onboardV2StepHotelSubtitle => '我们将搭配精品宝石和度假村标志。';

  @override
  String get onboardV2HotelBudgetLabel => '酒店预算';

  @override
  String get onboardV2HotelAmenitiesLabel => '必备设施';

  @override
  String get onboardV2StepFoodEyebrow => '步骤4';

  @override
  String get onboardV2StepFoodTitle => '您喜欢什么类型的餐厅？';

  @override
  String get onboardV2StepFoodSubtitle => '美食和用餐风格——选择您喜欢的一切。';

  @override
  String get onboardV2CuisineLabel => '菜品种类';

  @override
  String get onboardV2DiningStyleLabel => '餐饮风格';

  @override
  String get onboardV2StepPaceEyebrow => '步骤5';

  @override
  String get onboardV2StepPaceTitle => '您希望您的日子如何计划？';

  @override
  String get onboardV2StepPaceSubtitle => '轻松的早晨或充实的冒险——您可以选择。';

  @override
  String get onboardV2PaceRelaxedTitle => '轻松';

  @override
  String get onboardV2PaceRelaxedBody => '每天 2-3 次活动';

  @override
  String get onboardV2PaceBalancedTitle => '均衡';

  @override
  String get onboardV2PaceBalancedBody => '每天 4-5 次活动';

  @override
  String get onboardV2PacePackedTitle => '包装好的';

  @override
  String get onboardV2PacePackedBody => '每天最大化';

  @override
  String get onboardV2StepGoalsEyebrow => '步骤6';

  @override
  String get onboardV2StepGoalsTitle => '这次旅行最重要的是什么？';

  @override
  String get onboardV2StepGoalsSubtitle => '选择最多五个优先级。';

  @override
  String get onboardV2StepExperienceEyebrow => '步骤7';

  @override
  String get onboardV2StepExperienceTitle => '您会享受哪些体验？';

  @override
  String get onboardV2StepExperienceSubtitle => '我们会将这些融入您的行程中。';

  @override
  String get onboardV2StepAvoidEyebrow => '步骤8';

  @override
  String get onboardV2StepAvoidTitle => '您希望避免什么？';

  @override
  String get onboardV2StepAvoidSubtitle => '卢克索拉 (Luxora) 会避开那些让您的旅行精疲力尽的事情。';

  @override
  String get onboardV2StepEmotionEyebrow => '步骤9';

  @override
  String get onboardV2StepEmotionTitle => '是什么让这次旅行感到成功？';

  @override
  String get onboardV2StepEmotionSubtitle => '选择一种主要感觉。';

  @override
  String get onboardV2StepSummaryEyebrow => 'LUXORA';

  @override
  String onboardV2StepSummaryTitle(String name) {
    return '太好了，$name。';
  }

  @override
  String get onboardV2StepSummarySubtitle =>
      '我了解了一些你的旅行风格。\n\n现在我会根据你的偏好推荐地点、体验、餐厅和隐藏宝藏。\n\n每条推荐都专为你定制。\n\n看看我们能发现什么。';

  @override
  String get onboardSummaryHotels => '酒店';

  @override
  String get onboardSummaryRestaurants => '餐厅';

  @override
  String get onboardSummaryHiddenGems => '隐藏的宝石';

  @override
  String get onboardSummaryExperiences => '经验';

  @override
  String get onboardSummaryHotelDefault => '符合您预算的精选住宿';

  @override
  String onboardSummaryHotelType(String type) {
    return '$type 停留';
  }

  @override
  String get onboardSummaryRooftopDining => '屋顶用餐体验';

  @override
  String onboardSummaryCuisine(String cuisine) {
    return '最喜欢的$cuisine';
  }

  @override
  String onboardSummaryPace(String pace) {
    return '$pace 每日配速';
  }

  @override
  String get onboardSummaryRomantic => '浪漫的日落体验';

  @override
  String onboardSummaryEmotion(String emotion) {
    return '以$emotion为中心的旅程';
  }

  @override
  String get onboardSummaryPremiumGems => '优质隐藏宝石';

  @override
  String get agendaSuggestionsForYou => '为您挑选的';

  @override
  String get agendaSuggestionsAlternates => '也很棒';

  @override
  String get agendaSuggestionsBrowseAll => '浏览全部';

  @override
  String get onboardPrefTravelerSolo => '独奏';

  @override
  String get onboardPrefTravelerCouple => '夫妻';

  @override
  String get onboardPrefTravelerFamily => '家庭';

  @override
  String get onboardPrefTravelerFriends => '朋友们';

  @override
  String get onboardPrefTravelerBusiness => '商业';

  @override
  String get onboardPrefChildrenNone => '没有孩子';

  @override
  String get onboardPrefChildrenToddlers => '幼儿';

  @override
  String get onboardPrefChildrenElementary => '小学生年龄';

  @override
  String get onboardPrefChildrenTeenagers => '青少年';

  @override
  String get onboardPrefStyleLuxury => '奢华';

  @override
  String get onboardPrefStyleRelaxation => '松弛';

  @override
  String get onboardPrefStyleAdventure => '冒险';

  @override
  String get onboardPrefStyleThemeParks => '主题公园';

  @override
  String get onboardPrefStyleFoodie => '美食家';

  @override
  String get onboardPrefStyleNightlife => '夜生活';

  @override
  String get onboardPrefStyleRomance => '浪漫';

  @override
  String get onboardPrefStyleShopping => '购物';

  @override
  String get onboardPrefStyleBeaches => '海滩';

  @override
  String get onboardPrefStyleWellness => '健康';

  @override
  String get onboardPrefStyleNature => '自然';

  @override
  String get onboardPrefStylePhotography => '摄影';

  @override
  String get onboardPrefStyleHiddenGems => '隐藏的宝石';

  @override
  String get onboardPrefStyleFamilyActivities => '家庭活动';

  @override
  String get onboardPrefStyleLocalExperiences => '当地体验';

  @override
  String get onboardPrefStyleEntertainment => '娱乐';

  @override
  String get onboardPrefHotelLuxuryResort => '豪华度假村';

  @override
  String get onboardPrefHotelBoutique => '精品酒店';

  @override
  String get onboardPrefHotelFamilyResort => '家庭度假村';

  @override
  String get onboardPrefHotelBudgetFriendly => '预算友好';

  @override
  String get onboardPrefHotelAdultsOnly => '仅限成人';

  @override
  String get onboardPrefHotelSpaResort => '温泉度假村';

  @override
  String get onboardPrefHotelBeachfront => '海滨';

  @override
  String get onboardPrefHotelDowntown => '市中心';

  @override
  String get onboardPrefHotelWalkable => '适合步行的区域';

  @override
  String get onboardPrefHotelThemeParkArea => '主题公园区';

  @override
  String get onboardPrefHotelModern => '现代酒店';

  @override
  String get onboardPrefHotelHistoric => '历史悠久的酒店';

  @override
  String get onboardPrefBudgetOne => '\$';

  @override
  String get onboardPrefBudgetTwo => '\$\$';

  @override
  String get onboardPrefBudgetThree => '\$\$\$';

  @override
  String get onboardPrefBudgetFour => '\$\$\$\$';

  @override
  String get onboardPrefAmenityPool => '水池';

  @override
  String get onboardPrefAmenitySpa => '温泉';

  @override
  String get onboardPrefAmenityGym => '健身房';

  @override
  String get onboardPrefAmenityBreakfast => '免费早餐';

  @override
  String get onboardPrefAmenityOceanView => '海景房';

  @override
  String get onboardPrefAmenityBalcony => '阳台';

  @override
  String get onboardPrefAmenityKitchen => '厨房';

  @override
  String get onboardPrefAmenityShuttle => '班车服务';

  @override
  String get onboardPrefAmenityPetFriendly => '允许携带宠物';

  @override
  String get onboardPrefCuisineAmerican => '美国人';

  @override
  String get onboardPrefCuisineItalian => '意大利语';

  @override
  String get onboardPrefCuisineMexican => '墨西哥人';

  @override
  String get onboardPrefCuisineSeafood => '海鲜';

  @override
  String get onboardPrefCuisineSteakhouse => '牛排馆';

  @override
  String get onboardPrefCuisineSushi => '寿司';

  @override
  String get onboardPrefCuisineCuban => '古巴人';

  @override
  String get onboardPrefCuisineMediterranean => '地中海';

  @override
  String get onboardPrefCuisineAsian => '亚洲人';

  @override
  String get onboardPrefCuisineBbq => '烧烤';

  @override
  String get onboardPrefCuisineFineDining => '精致餐饮';

  @override
  String get onboardPrefCuisineLocalFavorites => '本地最爱';

  @override
  String get onboardPrefCuisineFoodTrucks => '餐车';

  @override
  String get onboardPrefCuisineRooftop => '屋顶用餐';

  @override
  String get onboardPrefCuisineBrunch => '早午餐';

  @override
  String get onboardPrefCuisineDessert => '甜点';

  @override
  String get onboardPrefDiningQuick => '快速服务';

  @override
  String get onboardPrefDiningCasual => '休闲餐饮';

  @override
  String get onboardPrefDiningFamily => '适合家庭入住';

  @override
  String get onboardPrefDiningDateNight => '约会之夜';

  @override
  String get onboardPrefDiningFine => '精致餐饮';

  @override
  String get onboardPrefDiningWaterfront => '海滨';

  @override
  String get onboardPrefDiningHiddenGems => '隐藏的宝石';

  @override
  String get onboardPrefDiningLocal => '本地最爱';

  @override
  String get onboardPrefGoalMakeMemories => '留下回忆';

  @override
  String get onboardPrefGoalSaveMoney => '省钱';

  @override
  String get onboardPrefGoalAvoidCrowds => '避开人群';

  @override
  String get onboardPrefGoalLuxury => '奢华体验';

  @override
  String get onboardPrefGoalBestFood => '最好的食物';

  @override
  String get onboardPrefGoalHiddenGems => '隐藏的宝石';

  @override
  String get onboardPrefGoalRelaxation => '松弛';

  @override
  String get onboardPrefGoalAdventure => '冒险';

  @override
  String get onboardPrefGoalBestPhotos => '最佳照片';

  @override
  String get onboardPrefGoalFamilyTime => '家庭时光';

  @override
  String get onboardPrefGoalRomance => '浪漫';

  @override
  String get onboardPrefGoalNightlife => '夜生活';

  @override
  String get onboardPrefGoalLocal => '当地体验';

  @override
  String get onboardPrefGoalStressFree => '无压力的规划';

  @override
  String get onboardPrefExpBoatTours => '乘船游览';

  @override
  String get onboardPrefExpSunsetCruises => '日落巡游';

  @override
  String get onboardPrefExpAirboat => '汽船之旅';

  @override
  String get onboardPrefExpThemeParks => '主题公园';

  @override
  String get onboardPrefExpMuseums => '博物馆';

  @override
  String get onboardPrefExpLiveShows => '现场表演';

  @override
  String get onboardPrefExpSpas => '水疗中心';

  @override
  String get onboardPrefExpShopping => '购物';

  @override
  String get onboardPrefExpWaterParks => '水上乐园';

  @override
  String get onboardPrefExpGolf => '高尔夫球';

  @override
  String get onboardPrefExpFishing => '钓鱼';

  @override
  String get onboardPrefExpKayaking => '皮划艇';

  @override
  String get onboardPrefExpSnorkeling => '浮潜';

  @override
  String get onboardPrefExpRooftopBars => '屋顶酒吧';

  @override
  String get onboardPrefExpNightclubs => '夜总会';

  @override
  String get onboardPrefExpWildlife => '野生动物体验';

  @override
  String get onboardPrefExpFoodTours => '美食之旅';

  @override
  String get onboardPrefExpScenicDrives => '风景驾车';

  @override
  String get onboardPrefAvoidCrowds => '人群';

  @override
  String get onboardPrefAvoidLongLines => '排长队';

  @override
  String get onboardPrefAvoidExpensiveRestaurants => '昂贵的餐厅';

  @override
  String get onboardPrefAvoidWalking => '长距离行走';

  @override
  String get onboardPrefAvoidNightlife => '夜生活';

  @override
  String get onboardPrefAvoidDriving => '驾驶';

  @override
  String get onboardPrefAvoidTouristTraps => '旅游陷阱';

  @override
  String get onboardPrefAvoidEarlyMornings => '清晨';

  @override
  String get onboardPrefAvoidLateNights => '深夜';

  @override
  String get onboardPrefAvoidFamilyAttractions => '家庭景点';

  @override
  String get onboardPrefAvoidThemeParks => '主题公园';

  @override
  String get onboardPrefEmotionRelaxed => '轻松';

  @override
  String get onboardPrefEmotionExcited => '兴奋的';

  @override
  String get onboardPrefEmotionAdventurous => '喜欢冒险';

  @override
  String get onboardPrefEmotionRomantic => '浪漫的';

  @override
  String get onboardPrefEmotionLuxurious => '豪华';

  @override
  String get onboardPrefEmotionFamilyFocused => '以家庭为中心';

  @override
  String get onboardPrefEmotionMemorable => '难忘';

  @override
  String get onboardPrefEmotionStressFree => '无压力';

  @override
  String get onboardPrefEmotionInspiring => '鼓舞人心';

  @override
  String get onboardPrefPaceSlow => '轻松';

  @override
  String get onboardPrefPaceBalanced => '均衡';

  @override
  String get onboardPrefPacePacked => '包装好的';

  @override
  String get onboardSummaryHiddenGemsInsight => '隐藏的当地餐厅和瑰宝';

  @override
  String get onboardBuildFailedHint => '我们已保存您的偏好，但行程需要再考虑一下。拉动以刷新议程或打开礼宾服务。';

  @override
  String get onboardV2ChildrenSubtitle => '选择所有适用的年龄组。';

  @override
  String get onboardTravelerNameEyebrow => '首先要事';

  @override
  String get onboardTravelerNameTitle => '卢克索拉应该怎么称呼您？';

  @override
  String get onboardTravelerNameSubtitle => '您的名字就足够了——Luxora 会在你们聊天时使用它。';

  @override
  String get onboardTravelerNameLabel => '你的名字';

  @override
  String get onboardTravelerNameHint => '例如玛丽亚';

  @override
  String conciergeWelcomeNamed(String name) {
    return '欢迎你，$name。\n\n选择一个提示，或描述你希望这趟旅行带来的感受。';
  }

  @override
  String conciergeWelcomeWarmNamed(String name) {
    return '$name，告诉我你希望这趟旅行是什么感觉。我会围绕这种感觉安排这一天。';
  }

  @override
  String get onboardWelcomeEyebrow => 'LUXORA';

  @override
  String get onboardWelcomeTitle => '你好，我是 Luxora。';

  @override
  String get onboardWelcomeTagline => '你的私人旅行礼宾。';

  @override
  String get onboardWelcomeBody =>
      '我帮你发现精彩地点、避开游客陷阱，打造值得铭记多年的假期。\n\n让我们开始规划难忘的旅程。';

  @override
  String get onboardWelcomeCta => '开始我的旅程';

  @override
  String get onboardLuxoraGuideBody =>
      '从此刻起，我会在每一步为你指引。\n\n无论是隐藏宝藏、美食、难忘体验，还是轻松无压力的假期——我都在。';

  @override
  String get onboardLuxoraReplyClosing => '一起创造你的完美冒险。';

  @override
  String onboardBuildingTitle(String name) {
    return '太棒了，$name。';
  }

  @override
  String get onboardBuildingBody =>
      '我正在根据你的旅行风格、兴趣、节奏、餐饮偏好和度假目标打造个性化行程。\n\n这可能需要一点时间。';

  @override
  String get onboardBuildingTagline => '好假期靠偶然。\n\n精彩假期靠计划。';

  @override
  String get onboardItineraryReadyTitle => '你的冒险已就绪。';

  @override
  String get onboardItineraryReadyBody =>
      '我精心挑选了与你描述之旅匹配的体验、餐厅、景点和隐藏宝藏。\n\n当然，我们随时都可以调整。\n\n最好的假期会在进行中不断演变。';

  @override
  String weatherRerouteLuxoraIntro(String name) {
    return '$name，天气可能会影响今天部分计划。';
  }

  @override
  String get weatherRerouteLuxoraClosing => '有时意外会创造最好的回忆。';

  @override
  String rightNowLuxoraIntro(String name) {
    return '$name，根据你的位置、当前天气和偏好——我现在会推荐这个。';
  }

  @override
  String get rightNowLuxoraClosing => '相信我的判断。\n\n你会喜欢的。';

  @override
  String paywallPersonalPitch(String name, String cityName) {
    return '$name，你的个性化度假计划正在成形。\n\n第1天已就绪。\n\n其余旅程在等待。\n\n解锁 $cityName Concierge，获取完整行程、隐藏宝藏、本地秘密、天气智能和无限礼宾指导。\n\n让这次度假难忘。';
  }

  @override
  String get onboardLuxoraReplyEyebrow => '卢克索拉';

  @override
  String onboardLuxoraReplyTitle(String name) {
    return '很高兴认识你，$name。';
  }

  @override
  String onboardLuxoraGuideNamed(String name) {
    return '从此刻起，我会在每一步为你指引。\n\n无论是隐藏宝藏、美食、难忘体验，还是轻松无压力的假期——我都在。';
  }

  @override
  String get onboardLuxoraItineraryPromise => '一起创造你的完美冒险。';

  @override
  String get onboardReturningEyebrow => '欢迎回来';

  @override
  String onboardReturningTitle(String name) {
    return '欢迎回来，$name。';
  }

  @override
  String get onboardReturningTitleGeneric => '欢迎回来。';

  @override
  String get onboardReturningSubtitle =>
      '准备好继续冒险了吗？\n\n我已保存你的偏好、喜爱地点和旅行计划，可以从上次继续。\n\n看看今天有什么在等你。';

  @override
  String get todayPlanSectionTitle => '今天的计划';

  @override
  String get todayNextActivityLabel => '接下来';

  @override
  String get todayStaysDiningSection => '住宿和餐饮精选';

  @override
  String get todayStaysDiningCollapsedHint => '酒店和餐厅创意 — 点击即可扩展';

  @override
  String get todayPlanDetailsTitle => '完整日程';

  @override
  String todayPlanStopCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 今天停止',
      one: '1 stop today',
    );
    return '$_temp0';
  }

  @override
  String todayDayHeading(int day) {
    return '第 $day 天';
  }

  @override
  String get todayHappeningNowLabel => '正在进行';

  @override
  String get todayPlanComplete => '今日行程已完成';

  @override
  String todayStartsIn(String duration) {
    return '$duration后开始';
  }

  @override
  String get todayRainRerouteTitle => '天气改道';

  @override
  String get todayExtrasSection => '门票与分享';

  @override
  String get todayExtrasCollapsedHint => '优惠、分享卡等';

  @override
  String freemiumVacationTitle(String cityName) {
    return '您的$cityName假期';
  }

  @override
  String get freemiumDay1Ready => '✓ 第 1 天已就绪';

  @override
  String get freemiumUnlockFullPlan => '解锁完整假期计划';

  @override
  String freemiumLockedDayConcierge(int day) {
    return '第 $day 天 · 礼宾优化';
  }

  @override
  String get freemiumLockedDayGems => '第 3 天 · 隐藏宝石路线';

  @override
  String get freemiumLockedDayWeather => '第 4 天 · 天气感知规划';

  @override
  String get freemiumLockedDayDeparture => '第 5 天 · 离境策略';

  @override
  String freemiumConciergeRemaining(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '还剩 $count 个免费问题',
      one: '还剩 1 个免费问题',
    );
    return '$_temp0';
  }

  @override
  String get freemiumConciergeLimitReached => '已达免费礼宾上限 — 解锁无限规划。';

  @override
  String freemiumLockedHotels(int count) {
    return '🔒 还有 $count+ 家酒店';
  }

  @override
  String freemiumLockedRestaurants(int count) {
    return '🔒 还有 $count+ 家餐厅';
  }

  @override
  String freemiumLockedGems(int count) {
    return '🔒 还有 $count+ 个隐藏宝石';
  }

  @override
  String freemiumLockedSecrets(int count) {
    return '🔒 还有 $count+ 个当地秘密';
  }

  @override
  String freemiumLockedExperiences(int count) {
    return '🔒 还有 $count+ 个体验';
  }

  @override
  String get freemiumLockedAttractions => '🔒 更多景点可用';

  @override
  String freemiumUnlockExplore(String cityName) {
    return '解锁$cityName Concierge以继续探索。';
  }

  @override
  String freemiumUnlockConcierge(String cityName) {
    return '解锁$cityName Concierge';
  }

  @override
  String freemiumHeadlineDayTwoPlus(String cityName) {
    return '接下来的日程已就绪 — 解锁完整$cityName计划。';
  }

  @override
  String get freemiumHeadlineConciergeLimit => '无限礼宾访问，继续规划行程。';

  @override
  String freemiumHeadlineHotels(String cityName) {
    return '解锁$cityName Concierge查看全部住宿推荐。';
  }

  @override
  String freemiumHeadlineRestaurants(String cityName) {
    return '解锁$cityName完整餐厅合集。';
  }

  @override
  String get freemiumHeadlineGems => '当地精选与隐藏宝石等你发现。';

  @override
  String get freemiumHeadlineSecrets => '解锁居民才知的时段与停车秘诀。';

  @override
  String freemiumHeadlineExperiences(String cityName) {
    return '解锁$cityName全区域精选体验。';
  }

  @override
  String get freemiumHeadlineAttractions => '解锁完整景点合集。';

  @override
  String get freemiumHeadlineHotelMatchmaker => '解锁 Hotel Intelligence 比较所有住宿。';

  @override
  String get freemiumHeadlineFullItinerary => '解锁完整假期计划。';

  @override
  String get freemiumLocalSecretsTitle => '当地秘密';

  @override
  String get freemiumLocalSecretsSubtitle => '当地人私藏的时间、停车与观景点。';

  @override
  String get onboardNeedChoiceHint => '请至少选择一项后再继续。';

  @override
  String get navHome => '首页';

  @override
  String get navExplore => '探索';

  @override
  String get homeEyebrow => '下一段体验正在等你';

  @override
  String get homeHeadline => '发现非凡。';

  @override
  String homeSubtitle(String cityName) {
    return '按你的方式体验$cityName。';
  }

  @override
  String get homeAskLuxora => '询问 Luxora';

  @override
  String get homeAskHint => '你想去哪里？';

  @override
  String get homeDining => '餐饮';

  @override
  String get homeStays => '住宿';

  @override
  String get homeNearby => '附近';

  @override
  String get homeToday => '今天';

  @override
  String get homeHandpicked => '为你精选';

  @override
  String get homeExceptionalDining => '出色餐饮';

  @override
  String get homeHiddenGems => '隐藏亮点';

  @override
  String get homeUpNext => '下一站';

  @override
  String get homeOpenToday => '打开今天';

  @override
  String exploreKicker(String cityName) {
    return '探索 · $cityName';
  }

  @override
  String get exploreHeadline => '先找到感觉，再找到地方。';

  @override
  String get exploreOpenMap => '打开地图';

  @override
  String exploreOpenMapCity(String cityName) {
    return '打开$cityName地图';
  }

  @override
  String get exploreShowLiveDiscovery => '显示实时发现';

  @override
  String get exploreHideLiveDiscovery => '返回精选地点';

  @override
  String get homeMorningEyebrow => '今天上午';

  @override
  String get homeAfternoonEyebrow => '今天下午';

  @override
  String get homeEveningEyebrow => '今晚';

  @override
  String get homeDaypartMorning => '上午';

  @override
  String get homeDaypartAfternoon => '下午';

  @override
  String get homeDaypartEvening => '晚上';

  @override
  String get homeRightNow => '此刻';

  @override
  String homeDaypartTitle(String cityName, String daypart) {
    return '你的$cityName$daypart';
  }

  @override
  String get homeRightNowFallback => '实时天气与已核验的目的地情报会显示在这里。';

  @override
  String homeRightNowWeather(String weatherLine) {
    return '$weatherLine · 仅显示已核验内容';
  }

  @override
  String get homeStayIntel => '住宿 · 酒店情报';

  @override
  String get homeNearbyIntel => '附近 · 地图与路线';

  @override
  String get homeOpenMap => '打开地图';

  @override
  String homeResumeTrip(String tripTitle) {
    return '继续$tripTitle';
  }

  @override
  String get homeVerifiedSavings => '已核验优惠';

  @override
  String homeSavingsCount(int count) {
    return '该目的地有 $count 条已核验优惠';
  }

  @override
  String get restaurantCollectionsTitle => '精选合集';

  @override
  String get restaurantCollectionRomantic => '浪漫用餐';

  @override
  String get restaurantCollectionLocalFavorites => '本地人气';

  @override
  String get restaurantCollectionFamily => '家庭用餐';

  @override
  String get restaurantCollectionFineDining => '高级餐饮';

  @override
  String get restaurantCollectionBudget => '经济用餐';

  @override
  String get restaurantCollectionDaypart => '适合此时段';

  @override
  String get restaurantVerifiedClosed => '已核实关闭 — 不推荐';

  @override
  String get restaurantHoursUnverified => '营业时间尚未独立核验';

  @override
  String get exploreSectionAttractions => '景点';

  @override
  String get exploreSectionHiddenGems => '隐藏亮点';

  @override
  String get exploreSectionEntertainment => '娱乐';

  @override
  String get exploreSectionOutdoor => '户外';

  @override
  String get exploreSectionNightlife => '夜生活';

  @override
  String get exploreSectionDining => '餐饮';

  @override
  String exploreSectionDestination(String cityName) {
    return '$cityName 发现';
  }

  @override
  String get exploreSectionLiveIntel => '实时发现';

  @override
  String get savingsCenterExploreCta => '探索此目的地';

  @override
  String get mapToolsTitle => '地图工具';

  @override
  String get mapIntelTitle => '天气、图层与当日信息';

  @override
  String get tripClosedVenueFlag => '此已保存站点已永久关闭。';

  @override
  String get tripClosedVenueUnchanged => '行程未被更改。如需替换，请查看已核验的替代选项。';

  @override
  String tripClosedVenueAlternative(String name) {
    return '查看替代：$name';
  }

  @override
  String get weatherForecastHorizonNote => '可靠预报仅覆盖今天和明天。';

  @override
  String get conciergeTripTools => '行程工具';

  @override
  String get conciergeNewConversation => '新对话';

  @override
  String get conciergeConversationHistory => '对话记录';

  @override
  String get conciergeClearConversation => '清除对话';

  @override
  String get conciergeClearConfirmTitle => '清除这次对话？';

  @override
  String get conciergeClearConfirmBody => '这将开始新的礼宾对话。已保存的行程、偏好、收藏和剩余免费提问都会保留。';

  @override
  String get conciergeClearConfirmAction => '清除';

  @override
  String get conciergeDeleteConversation => '删除对话';

  @override
  String get conciergeStopSpeaking => '停止朗读';

  @override
  String get conciergeMutePlayback => '静音播放';

  @override
  String get conciergeUnmutePlayback => '取消静音';

  @override
  String get conciergeReplayResponse => '重播回复';

  @override
  String get conciergeHistoryEmpty => '还没有保存的对话。';

  @override
  String conciergeLandingMorning(String destination) {
    return '$destination，早上好。';
  }

  @override
  String conciergeLandingAfternoon(String destination) {
    return '$destination，下午好。';
  }

  @override
  String conciergeLandingEvening(String destination) {
    return '$destination，晚上好。';
  }

  @override
  String conciergeLandingNamed(String name, String greeting) {
    return '$name，$greeting';
  }

  @override
  String get conciergeScreenTitle => '你的礼宾';

  @override
  String conciergeAskDestination(String destination) {
    return '怎样才能让你在$destination的时光变得非凡？';
  }

  @override
  String get conciergeTapToSpeak => '点按说话 · 我在这里';

  @override
  String get conciergeInspirationEyebrow => '一点灵感';

  @override
  String get conciergeInspirationDinner => '找一处美妙的晚餐地点';

  @override
  String get conciergeInspirationRomantic => '安排一个浪漫的夜晚';

  @override
  String get conciergeInspirationUnexpected => '发现一些意想不到的事物';

  @override
  String get conciergeTripToolsPreferences => '行程工具与偏好';

  @override
  String get conciergeAskAnything => '问我任何事…';
}

/// The translations for Chinese, using the Han script (`zh_Hant`).
class AppLocalizationsZhHant extends AppLocalizationsZh {
  AppLocalizationsZhHant() : super('zh_Hant');

  @override
  String get appTitle => 'Luxora AI';

  @override
  String get settings => '設定';

  @override
  String get appearance => '外觀';

  @override
  String get settingsThemeIntro => '電影感深色或度假村淺色 — 選擇您的旅行氛圍。';

  @override
  String get settingsThemeLabel => '主題';

  @override
  String get themeGoldenEmber => 'Golden Ember';

  @override
  String get themeGoldenEmberMood => '溫暖超奢華';

  @override
  String get themeMidnightAmethyst => 'Midnight Amethyst';

  @override
  String get themeMidnightAmethystMood => '神秘而專屬';

  @override
  String get themeEmeraldHaven => 'Emerald Haven';

  @override
  String get themeEmeraldHavenMood => '寧靜熱帶奢華';

  @override
  String get themeRivieraWhite => 'Riviera White';

  @override
  String get themeRivieraWhiteMood => '優雅奢華旅行雜誌風';

  @override
  String get themeCoastalGlass => 'Coastal Glass';

  @override
  String get themeCoastalGlassMood => '乾淨高級度假感';

  @override
  String get themeChampagneLuxe => 'Champagne Luxe';

  @override
  String get themeChampagneLuxeMood => '私人禮賓優雅風';

  @override
  String get themeBlackCard => 'Black Card';

  @override
  String get themeBlackCardMood => '私人航空尊貴感';

  @override
  String get settingsThemeSectionLuxury => '豪華影院級';

  @override
  String get settingsThemeSectionReadable => '乾淨且可讀';

  @override
  String get settingsMapSkinSection => '地圖底圖';

  @override
  String get settingsMapSkinIntro => '選擇地圖標籤頁中地圖圖塊的外觀。';

  @override
  String get mapSkinVoyager => 'Voyager';

  @override
  String get mapSkinVoyagerMood => '柔和色彩 — 公園、水域、道路';

  @override
  String get mapSkinOsm => 'OpenStreetMap';

  @override
  String get mapSkinOsmMood => '經典，自然色調';

  @override
  String get mapSkinCartoLight => 'Carto Light';

  @override
  String get mapSkinCartoLightMood => '簡約明亮';

  @override
  String get mapSkinCartoDark => 'Carto Dark';

  @override
  String get mapSkinCartoDarkMood => '夜間友好底圖';

  @override
  String get mapSkinMapboxStreets => 'Mapbox Streets';

  @override
  String get mapSkinMapboxStreetsMood => '細節豐富，旅行應用風格';

  @override
  String get mapSkinMapboxOutdoors => 'Mapbox Outdoors';

  @override
  String get mapSkinMapboxOutdoorsMood => '強調綠色與地形';

  @override
  String get dark_mode => '深色模式';

  @override
  String get light_mode => '淺色模式';

  @override
  String get language => '語言';

  @override
  String get settings_language_picker_note => '更改會立即生效。';

  @override
  String get settings_regions_coming_title => '國家與城市';

  @override
  String get settings_regions_coming_subtitle => '首頁樞紐和城市包即將推出。';

  @override
  String get commonSoon => '即將推出';

  @override
  String get commonContinue => '繼續';

  @override
  String get commonNew => '新內容';

  @override
  String get commonRoadmap => '路線圖';

  @override
  String get commonLive => '居住';

  @override
  String get commonClose => '關閉';

  @override
  String get commonCancel => '取消';

  @override
  String get commonDelete => '刪除';

  @override
  String get settingsStartOverSubtitle => '從零開始全新的旅程';

  @override
  String get navConcierge => '禮賓';

  @override
  String get navAgenda => '今天';

  @override
  String get navDiscover => '發現';

  @override
  String get navMap => '地圖';

  @override
  String get navTrips => '旅行';

  @override
  String get navMore => '更多的';

  @override
  String get navRestaurants => '餐廳';

  @override
  String get navTimeline => '行程';

  @override
  String get agendaTabItinerary => '天';

  @override
  String get agendaTabRestaurants => '餐廳';

  @override
  String get restaurantsPageTitle => '餐廳';

  @override
  String get restaurantsPageSubtitle => '瀏覽 Luxora 熟悉的餐飲 — 保存最愛或讓禮賓人員挑選今晚的餐點。';

  @override
  String get restaurantsConciergePick => '為我選一家餐廳';

  @override
  String restaurantsConciergePickDone(String name) {
    return '已保存$name — 請禮賓人員將其添加到您的行程中。';
  }

  @override
  String restaurantsSavedCount(int count) {
    return '為您的行程保存了 $count 個';
  }

  @override
  String get restaurantsEmptyHint => '您發現的半徑內沒有餐館 - 擴大地圖上的半徑。';

  @override
  String get moreCardRestaurantsSub => '瀏覽餐飲並讓禮賓人員為您挑選';

  @override
  String get agendaHotelSuggestionsTitle => '住宿地點';

  @override
  String agendaHotelSuggestionsSubtitle(int budget) {
    return 'AI 與您的 ~$budget 美元旅行預算相匹配 - 點擊即可查看所有選項。';
  }

  @override
  String agendaHotelTopPick(String name) {
    return '首選：$name';
  }

  @override
  String get agendaStayDropdownHint => '選擇酒店';

  @override
  String get agendaDiningDropdownHint => '選擇餐廳';

  @override
  String get agendaDaySelectLabel => '哪一天';

  @override
  String get agendaDayDiningTitle => '今晚去哪裡吃飯';

  @override
  String agendaDayDiningSubtitle(int budget, String tier) {
    return '根據今天的計劃為您提供 ~$budget 美元預算（$tier 餐飲）的建議。';
  }

  @override
  String get agendaDiningNearStops => '今日停靠點附近';

  @override
  String get agendaDiningFitsBudget => '適合您的旅行預算';

  @override
  String get agendaDiningMatchesDay => '很符合今天的氛圍';

  @override
  String get agendaDiningFoodiePick => '美食家最愛';

  @override
  String get browseCatRecommended => '受到推崇的';

  @override
  String get browseCatDisneyHotels => '迪士尼區';

  @override
  String get browseCatBudgetFriendly => '預算友好';

  @override
  String get browseCatUpscaleLuxury => '高檔與奢華';

  @override
  String get browseCatUniversalHotels => '通用區';

  @override
  String get browseCatThemeParkDining => '主題公園餐飲';

  @override
  String get browseCatUpscaleDining => '高檔精緻的餐飲';

  @override
  String get browseSearchAllHotels => '搜索完整的酒店目錄……';

  @override
  String get browseSearchAllRestaurants => '搜索完整的餐廳目錄...';

  @override
  String get browseCategoryEmpty => '此類別中沒有適合您半徑的匹配項 - 嘗試搜索或擴大發現範圍。';

  @override
  String get browseFullCatalogHint => '使用上面的搜索來獲取完整的目錄——Luxora 知道的每家酒店和餐廳。';

  @override
  String get agendaPageSubtitle => '我現在在做什麼？';

  @override
  String get navGems => '秘境';

  @override
  String get navFeed => '動態';

  @override
  String get navTicketSavings => '優惠';

  @override
  String get navStays => '住宿';

  @override
  String get morePageTitle => '更多的';

  @override
  String get morePageSubtitle => '旅行工具、帳戶和偏好 — 專為輕鬆訪問而精心設計。';

  @override
  String get moreSectionTravelTools => '旅行工具';

  @override
  String get moreSectionAccount => '帳戶';

  @override
  String get moreSectionApp => '應用程式';

  @override
  String get moreCardHotelsSub => '智能保持與您的心情相匹配';

  @override
  String get moreCardGemsSub => '知情人發現當地人守衛';

  @override
  String get moreCardTicketsSub => '比較授權合作夥伴節省的費用';

  @override
  String get moreCardWeatherSub => '預測日指導';

  @override
  String get savingsCenterTitle => '優惠中心';

  @override
  String get savingsCenterBrowse => '瀏覽';

  @override
  String get savingsCenterMySavings => '我的優惠';

  @override
  String get savingsCenterEyebrow => '優惠中心';

  @override
  String savingsCenterLiveUpdated(String when, String source) {
    return '即時優惠 · 更新於 $when · $source';
  }

  @override
  String get savingsCenterPullToRefresh => '下拉重新整理已驗證優惠';

  @override
  String get savingsCenterRefreshIssue => '重新整理失敗 — 顯示上次已知優惠';

  @override
  String get savingsCenterEmptyFilter => '已儲存的優惠仍在「我的優惠」中。在繼續核驗真實折扣期間，可先探索目的地。';

  @override
  String get savingsCenterEmptyTitle => '尚無已核驗優惠';

  @override
  String get savingsCenterQuietEmptyBody => '此目的地尚無已核驗優惠。已儲存的優惠仍在「我的優惠」中。';

  @override
  String get savingsCenterLimitedBody => '這裡有少量已核實優惠。沒有符合項目的分類會保持隱藏。';

  @override
  String get placeVerifiedOffersTitle => '此處已核實優惠';

  @override
  String get placeVerifiedOfferLabel => '已核實優惠';

  @override
  String get placeVerifiedOfferFreeLabel => '免費 / 贈送';

  @override
  String get moreCardTicketsSubQuiet => '已儲存優惠與核實發現';

  @override
  String get moreCardTicketsSubLimited => '此地點的少量已核實優惠';

  @override
  String savingsCenterPotentialConfirmed(int count, String amount) {
    return '已儲存優惠：$count · 您確認節省：$amount（與估算分開）';
  }

  @override
  String get savingsCenterExpiringSoon => '即將到期';

  @override
  String get savingsCenterExpiresSoon => '即將到期';

  @override
  String get savingsCenterSavedForTrips => '行程收藏';

  @override
  String get savingsCenterSaveHint => '从瀏覽或礼宾儲存優惠，即可在此集中查看。';

  @override
  String get savingsCenterSummaryDownloaded => '已下載摘要';

  @override
  String get savingsCenterCouponDownloaded => '已下載優惠券';

  @override
  String get savingsCenterRedeemed => '已兌換';

  @override
  String savingsCenterConfirmedUsd(String amount) {
    return '已確認 $amount';
  }

  @override
  String get savingsFilterAll => '全部';

  @override
  String get savingsFilterNearby => '附近';

  @override
  String get savingsFilterAccommodation => '住宿';

  @override
  String get savingsFilterDining => '餐廳';

  @override
  String get savingsFilterAttractions => '景點';

  @override
  String get savingsFilterRecreation => '休閒娛樂';

  @override
  String get savingsFilterEntertainment => '演出娛樂';

  @override
  String get savingsFilterTransport => '交通';

  @override
  String get savingsFilterShopping => '購物';

  @override
  String get savingsFilterFamily => '親子';

  @override
  String get savingsFilterFree => '免費';

  @override
  String get savingsFilterEligibility => '資格限制';

  @override
  String get savingsFilterNew => '最新';

  @override
  String get savingsFilterExpiring => '即將到期';

  @override
  String get savingsOfferSave => '儲存優惠';

  @override
  String get savingsOfferSaved => '已儲存';

  @override
  String get savingsOfferOpenBooking => '開啟官方連結';

  @override
  String get savingsOfferDirections => '路線';

  @override
  String get savingsOfferAddItinerary => '加入行程';

  @override
  String get savingsOfferShare => '分享';

  @override
  String get savingsOfferDownloadCoupon => '下載優惠券';

  @override
  String get savingsOfferDownloadSummary => '下載摘要';

  @override
  String get savingsOfferMarkRedeemed => '标记已兌換';

  @override
  String get savingsOfferLinkedItinerary => '已關聯到行程規劃';

  @override
  String get savingsOfferSummarySaved => '已儲存信息摘要（非商家优惠券）';

  @override
  String get savingsOfferCouponSaved => '已下載商家優惠券';

  @override
  String get savingsOfferMarkedRedeemed => '已標記兌換';

  @override
  String get savingsOfferConfirmSavingsTitle => '確認節省金額（可選）';

  @override
  String get savingsOfferConfirmSavingsHint => '您實際節省的美元金額';

  @override
  String get savingsOfferSkip => '跳過';

  @override
  String get savingsOfferSaveAction => '儲存';

  @override
  String get savingsOfferPromoCopied => '優惠碼已複製';

  @override
  String get savingsOfferCopyCode => '複製代碼';

  @override
  String savingsOfferCodeLabel(String code) {
    return '代碼：$code';
  }

  @override
  String savingsOfferEligibilityConfirm(String detail) {
    return '資格：$detail — 領取前請確認';
  }

  @override
  String savingsOfferEligibility(String detail) {
    return '資格：$detail';
  }

  @override
  String savingsOfferBlackouts(String detail) {
    return '限制日期：$detail';
  }

  @override
  String savingsOfferExpires(String when) {
    return '有效期至 $when';
  }

  @override
  String savingsOfferVerified(String when) {
    return '驗證於 $when';
  }

  @override
  String get savingsOfferMerchantConfirmed => '商家已確認';

  @override
  String get savingsOfferPermanentAmenity => '長期福利（非促銷折扣）';

  @override
  String get savingsOfferMerchantCouponAvailable => '提供商家授權優惠券材料';

  @override
  String get savingsOfferInformationalSummary => '資訊摘要 — 非商家簽發優惠券';

  @override
  String get mapMyLocation => '我的位置';

  @override
  String get mapShowDestination => '顯示目的地';

  @override
  String get mapLocationServicesOff => '定位服務已關閉。目的地圖仍可使用。';

  @override
  String get mapLocationPermissionDenied => '已拒絕定位權限。目的地圖仍可使用。';

  @override
  String get mapLocationUnavailable => '無法取得位置。目的地圖仍可使用。';

  @override
  String get settingsDeleteAccountTitle => '刪除帳戶與本機資料';

  @override
  String get settingsDeleteAccountSubtitle => '刪除本機行程、已存優惠與偏好。購買可稍後還原。';

  @override
  String get settingsDeleteAccountConfirmTitle => '刪除您的 Luxora 資料？';

  @override
  String get settingsDeleteAccountConfirmBody =>
      '将永久清除本机行程数据、我的優惠与偏好。不会取消 App Store 或 Play 购买。若已登录，云账户删除需另行确认。';

  @override
  String get settingsDeleteAccountConfirmAction => '刪除資料';

  @override
  String get settingsDeleteAccountDone => '本機資料已刪除';

  @override
  String get settingsPrivacyPolicy => '隱私權政策';

  @override
  String get settingsRestorePurchases => '還原購買';

  @override
  String get settingsRestorePurchasesSubtitle => '重新套用此商店帳戶已購買的目的地解鎖';

  @override
  String get settingsRestorePurchasesDone => '購買已還原';

  @override
  String get settingsRestorePurchasesNone => '此商店帳戶沒有可還原的購買紀錄';

  @override
  String get settingsRestorePurchasesFailed => '无法還原購買，请稍后重试。';

  @override
  String get cloudTripsDeleteAccount => '刪除雲端帳戶';

  @override
  String get cloudTripsDeleteAccountConfirm =>
      '刪除 Luxora 雲端帳戶及同步行程？此操作無法復原。商店購買獨立，仍可還原。';

  @override
  String get cloudTripsDeleteAccountDone => '雲端帳戶已刪除';

  @override
  String get cloudTripsDeleteAccountPartial =>
      '已刪除同步行程並登出。完整身分刪除需要 delete_own_account 資料庫函式 — 若仍可登入請聯絡支援。';

  @override
  String get moreCardProfileTitle => '行程簡介';

  @override
  String get moreCardProfileSub => '誰旅行，應該有什麼感覺';

  @override
  String get moreCardFavoritesSub => '您已添加書籤的目的地';

  @override
  String get moreCardNotificationsTitle => '通知';

  @override
  String get moreCardNotificationsSub => '行程提醒和禮賓服務更新';

  @override
  String get moreCardSettingsSub => '主題、城市包和偏好';

  @override
  String get moreCardAboutSub => '我們為何構建 Luxora';

  @override
  String get moreCardHelpSub => '指南和禮賓支持';

  @override
  String get moreCardCityPacksSub => '解鎖目的地禮賓服務';

  @override
  String get moreCardPartnersSub => '特色合作夥伴體驗';

  @override
  String get moreCardItinerarySub => '您每日的黃金之旅';

  @override
  String get moreCardDiscoverSub => '熱門餐飲、體驗和現場探索';

  @override
  String get savedFavoritesTitle => '已保存的收藏夾';

  @override
  String get savedFavoritesEmpty => '在地圖或提要上為目的地添加書籤 - 它們將顯示在此處。';

  @override
  String get helpCenterTitle => '幫助中心';

  @override
  String get helpCenterBody => '發送電子郵件至 support@luxora.ai 獲取禮賓幫助。應用內指南即將推出。';

  @override
  String get notificationsComingSoon => '旅行通知將在未來的更新中發布。';

  @override
  String get partnerOffersTitle => '合作夥伴優惠';

  @override
  String get ticketSavingsTitle => '智能門票節省';

  @override
  String get ticketSavingsBadgeLabel => '估計節省';

  @override
  String get ticketSavingsSubtitle => '來自已知促銷的估計節省 - 價格可能會變動。購買前請務必在賣家網站上確認。';

  @override
  String ticketSavingsBadge(int percent) {
    return '節省 $percent%';
  }

  @override
  String get ticketOfficialPrice => '官方的';

  @override
  String get ticketDiscountPrice => 'Luxora 價格';

  @override
  String ticketSaveAmount(String amount) {
    return '節省 $amount';
  }

  @override
  String get ticketSaveAmountLabel => '優惠';

  @override
  String ticketSavePerTicket(String amount) {
    return '每張票您可以節省 $amount。';
  }

  @override
  String ticketFamilySave(String amount) {
    return '預估家庭優惠：$amount。';
  }

  @override
  String ticketEstimatedFamilySave(String amount) {
    return '預估家庭優惠：$amount。';
  }

  @override
  String ticketSource(String source) {
    return '來源：$source';
  }

  @override
  String ticketExpires(String date) {
    return '優惠截止日期：$date';
  }

  @override
  String get ticketBetterOption => 'Luxora 找到了更好的選擇。';

  @override
  String get ticketOverpaying => '您可能以門票價格多付了錢。';

  @override
  String get ticketRecommendedSavings => '建議節省';

  @override
  String get ticketCalculatorTitle => '潛在的節省';

  @override
  String get ticketFilterLabel => '篩選';

  @override
  String get ticketFilterAll => '全部';

  @override
  String get ticketFilterThemeParks => '主題公園';

  @override
  String get ticketFilterAttractions => '景點';

  @override
  String get ticketFilterTours => '旅遊';

  @override
  String get ticketFilterDining => '用餐體驗';

  @override
  String get ticketFilterWaterParks => '水上樂園';

  @override
  String get ticketFilterFamily => '家庭活動';

  @override
  String get ticketFilterEntertainment => '娛樂';

  @override
  String get ticketSortLabel => '排序方式';

  @override
  String get ticketSortHighestSavings => '最高節省';

  @override
  String get ticketSortMostPopular => '最受歡迎';

  @override
  String get ticketSortFamilyFriendly => '適合家庭入住';

  @override
  String get ticketSortLuxury => '奢華體驗';

  @override
  String get ticketSortClosest => '離我最近的';

  @override
  String get ticketDealsSectionTitle => '授權交易';

  @override
  String ticketDealsPricesAsOf(String date) {
    return '截至 $date 的價格';
  }

  @override
  String get ticketDealsRefreshFailed => '無法刷新價格 - 顯示快取的交易。';

  @override
  String get ticketDealsUpdating => '更新價格...';

  @override
  String get ticketNoDeals => '此篩選器中沒有優惠 - 嘗試其他類別。';

  @override
  String get ticketConfidenceHigh => '高置信度';

  @override
  String get ticketConfidenceVerified => '已驗證經銷商';

  @override
  String get ticketConfidenceLimited => '限時';

  @override
  String get ticketConfidenceEstimated => '估計 — 請在賣家處驗證';

  @override
  String get ticketConfidenceHistorical => '歷史 — 不當前';

  @override
  String get ticketAiInsightTitle => '盧克索拉推薦';

  @override
  String ticketInsightDisneyPass(String amount) {
    return '根據您的行程，3 天華特迪士尼世界通票代替單日門票可為您的家人節省約 $amount。';
  }

  @override
  String get ticketInsightUniversalCombo =>
      '您的計劃包括環球影城——對於大多數家庭來說，一張 2 個園區的門票比單獨購買幾天要好。';

  @override
  String get ticketInsightSeaworldCombo =>
      '您路線上的海洋世界 - Aquatica 組合通常勝過兩個單獨的門票。';

  @override
  String get ticketInsightGeneric =>
      'Luxora 將節省的費用與您行程中的停留點進行匹配 - 在登機口購買之前進行比較。';

  @override
  String get ticketInsightMiamiCulture =>
      '文化在你的計劃中停止——本週，Vizcaya 和 PAMM 合作夥伴的優惠可能會超過門禁價格。';

  @override
  String get ticketInsightMiamiEverglades => '您行程中的大沼澤地日——早上的汽船班次通常在週中更便宜。';

  @override
  String get ticketInsightMiamiWynwood =>
      '溫伍德 (Wynwood) 在您的路線上 — 一場帶導遊的藝術漫步之旅比步行攤位的價格更優惠。';

  @override
  String get ticketItineraryMatchTitle => '行程優惠核對';

  @override
  String get conciergeBrand => 'LUXORA';

  @override
  String get conciergeTitle => '禮賓';

  @override
  String conciergeTripFeel(String feel) {
    return '旅行氛圍：“$feel”';
  }

  @override
  String get conciergeWelcome => '歡迎來到 Luxora。\n\n選擇一個提示，或描述你希望這趟旅行帶來的感受。';

  @override
  String get conciergeQuickPrompts => '快速提示';

  @override
  String get conciergeRemembering => '為本次旅行記住';

  @override
  String get conciergeStyleMemory => '風格記憶';

  @override
  String get conciergeInputHint => '描述你希望這趟旅行帶來的感覺…';

  @override
  String get conciergeGreetingMorning => '早上好。';

  @override
  String get conciergeGreetingAfternoon => '下午好。';

  @override
  String get conciergeGreetingEvening => '晚上好。';

  @override
  String get conciergeWelcomeWarm => '告訴我你希望這趟旅行是什麼感覺。我會圍繞這種感覺安排這一天。';

  @override
  String get conciergeRefineStyle => '完善我的風格';

  @override
  String get conciergeRecallReturning => '歡迎回來。';

  @override
  String conciergeRecallStyle(String prefs) {
    return '我記得你喜歡$prefs。';
  }

  @override
  String conciergeRecallFeelLine(String feel) {
    return '你希望這次旅行有“$feel”的感覺。';
  }

  @override
  String get conciergePromptRomantic => '浪漫度假';

  @override
  String get conciergePromptWellness => '身心重啟';

  @override
  String get conciergePromptFamily => '家庭魔法';

  @override
  String get conciergePromptHiddenLuxury => '隱秘奢華';

  @override
  String get conciergePromptFoodie => '美食冒險';

  @override
  String get conciergePromptSoftLuxury => '柔和奢華逃離';

  @override
  String get conciergePromptAdventure => '冒險模式';

  @override
  String get conciergePromptDisney => '夜色迪士尼';

  @override
  String get discoverSearchHint => '搜索目的地…';

  @override
  String get discoverSearchTitle => '查找目的地';

  @override
  String get discoverFromOrlando => '從奧蘭多出發';

  @override
  String discoverFromHub(String hub) {
    return '來自$hub';
  }

  @override
  String get discoverSearchScopeAll => '正在搜索佛羅里達全目錄';

  @override
  String discoverSearchScopeRadius(String radius) {
    return '奧蘭多 $radius 範圍內';
  }

  @override
  String discoverSearchScopeRadiusHub(String radius, String hub) {
    return '距離 $hub $radius 內';
  }

  @override
  String get discoverSearchEmpty =>
      '此範圍內沒有匹配項。試試更短的名稱，在地圖或動態中擴大距離，或搜索「海灘」「Disney」「泉水」。';

  @override
  String get discoverFilterAll => '全部';

  @override
  String get discoverFilterHotels => '酒店';

  @override
  String get discoverFilterRestaurants => '餐廳';

  @override
  String get discoverFilterDestinations => '目的地';

  @override
  String get discoverPopularInRadius => '你範圍內的熱門';

  @override
  String get discoverTrySearching => '試著搜索';

  @override
  String scopeDestinationsRadius(int count, String radius) {
    return '$count 個精心策劃的目的地 · 在 $radius 範圍內的奧蘭多';
  }

  @override
  String scopeDestinationsRadiusHub(int count, String radius, String hub) {
    return '$count 個精心策劃的目的地 · 在 $radius 範圍內的 $hub';
  }

  @override
  String scopeDestinationsAll(int count) {
    return '$count 個精心策劃的目的地 · 全佛羅里達州';
  }

  @override
  String get radius25 => '25 英里';

  @override
  String get radius50 => '50 英里';

  @override
  String get radius100 => '100 英里';

  @override
  String get radiusAllFlorida => '全佛羅里達';

  @override
  String get radiusDesc25 => '奧蘭多核心區周邊一日遊';

  @override
  String get radiusDesc50 => '泉水、海岸一日遊、太空海岸';

  @override
  String get radiusDesc100 => '坦帕灣、代托納、更遠的墨西哥灣';

  @override
  String get radiusDescAll => '群島、邁阿密及全州亮點';

  @override
  String get radiusDesc25Miami => '南海灘、布里克爾和核心社區';

  @override
  String get radiusDesc50Miami => '溫伍德、椰林、比斯坎灣';

  @override
  String get radiusDesc100Miami => '大沼澤地、勞德代爾堡、南佛羅里達州深處';

  @override
  String get radiusDescAllMiami => '佛羅里達群島步道和全州亮點';

  @override
  String get radiusDesc25Keys => '基拉戈島、伊斯拉莫拉達和上層珊瑚礁走廊';

  @override
  String get radiusDesc50Keys => '馬拉松、大松樹和中群島海灘';

  @override
  String get radiusDesc100Keys => '穿過基韋斯特的完整海外高速公路';

  @override
  String get radiusDescAllKeys => '整個島鏈和一日遊水域';

  @override
  String get feedBadge => '即時發現';

  @override
  String get feedTitle => '體驗動態';

  @override
  String get feedSubtitle => '此刻正在發生的事：熱門地點、新開業、創作者精選、季節路線和即時更新。';

  @override
  String get feedSubtitleFamily => '適合您的船員的家庭友好選擇 - 公園、輕鬆獲勝以及與孩子（和父母）一起度過的時光。';

  @override
  String get feedPillTrending => '熱門';

  @override
  String get feedPillNewOpenings => '新開業';

  @override
  String get feedPillCreator => '創作者精選';

  @override
  String get feedPillLive => '即時更新';

  @override
  String get feedMoodPrompt => '您想要感覺如何？';

  @override
  String get feedMoodPromptFamily => '您的船員今天感覺如何？';

  @override
  String get feedMoodAll => '一切';

  @override
  String get feedMoodFamily => '家庭魔法';

  @override
  String get feedMoodRomantic => '浪漫的';

  @override
  String get feedMoodCalm => '冷靜的';

  @override
  String get feedMoodAdventurous => '喜歡冒險';

  @override
  String get feedMoodPampered => '養尊處優';

  @override
  String get feedMoodSocial => '嗡嗡聲';

  @override
  String get feedMoodFoodie => '美食家';

  @override
  String get vibeSunsetReady => '日落';

  @override
  String get vibeViral => '熱門';

  @override
  String get vibeFamilyApproved => '親子';

  @override
  String get vibeHiddenGem => '隱藏寶石';

  @override
  String get vibeRainSafe => '防雨';

  @override
  String get vibeDateNight => '約會';

  @override
  String get vibeNightVibe => '夜生活';

  @override
  String get vibeFoodie => '美食';

  @override
  String get vibeLuxury => '奢華';

  @override
  String get vibeTrending => '趨勢';

  @override
  String get vibeLive => '直播';

  @override
  String get vibeSeasonal => '當季';

  @override
  String get vibeLocalPick => '本地';

  @override
  String get vibeAdventure => '冒險';

  @override
  String get vibeWellness => '養生';

  @override
  String get vibeBeachDay => '海灘';

  @override
  String get vibeLuxoraPick => 'Luxora 精選';

  @override
  String get mapLayersTitle => '地圖圖層';

  @override
  String get mapLayerAll => '全部';

  @override
  String get mapLayerGems => '寶石';

  @override
  String get mapLayerNight => '夜生活';

  @override
  String get mapLayerDateNight => '約會';

  @override
  String get mapLayerWeather => '最佳天氣';

  @override
  String get mapLayerItinerary => '行程';

  @override
  String get mapExpandMap => '展開地圖';

  @override
  String get mapFullscreenTitle => '地圖';

  @override
  String get mapCloseFullscreen => '關閉地圖';

  @override
  String get mapItineraryDayLabel => '顯示行程';

  @override
  String get mapItineraryCurrentDay => '當前日';

  @override
  String get feedFamilyMoodHint => '主題公園、角色餐以及輕鬆的家長勝利——根據家庭標籤進行過濾。';

  @override
  String get feedEmptyHint => '此範圍內沒有動態卡片。試試 50 mi 或全佛羅里達，查看墨西哥灣海岸和群島亮點。';

  @override
  String get feedEmptyHintFamily => '此半徑內沒有帶有家族標籤的卡牌 - 嘗試“冒險”或“一切”，或擴大半徑。';

  @override
  String get gemsBadge => '內行精選';

  @override
  String get gemsTitle => '隱藏秘境';

  @override
  String get gemsSubtitle => '當地人守護的秘密發現 — 為什麼特別，何時去，以及你在明信片上找不到的實用提示。';

  @override
  String get gemsPillHidden => '隱藏地點';

  @override
  String get gemsPillLocal => '本地限定';

  @override
  String get gemsPillInsider => '內行建議';

  @override
  String get gemsPillCrowd => '時機提示';

  @override
  String get gemsEmptyHint => '此範圍內暫時沒有秘境。擴大到 50 mi 或更遠，發現泉水和太空海岸秘密。';

  @override
  String get gemsSearchHint => '搜索隱藏秘境和目的地…';

  @override
  String get gemLocalSecret => '本地秘密';

  @override
  String get gemsMatchedBadge => '你的風格';

  @override
  String gemsMatchedNote(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 個寶石與您的風格匹配',
      one: '1 gem matched to your style',
    );
    return '$_temp0';
  }

  @override
  String get gemWhySpecial => '特別之處';

  @override
  String get gemBestTime => '最佳前往時間';

  @override
  String get gemCrowdLevel => '人潮程度';

  @override
  String get gemInsiderTip => '內行提示';

  @override
  String get gemLocalNote => '本地限定備註';

  @override
  String get mapBadge => 'AI 地圖';

  @override
  String get mapTitle => '你的智能路線';

  @override
  String get mapSubtitle => '為你精選一天的標記：金色菱形是秘境，青色標記是今日行程，金線是情緒路線。';

  @override
  String get mapPlanDayTitle => '計劃我的一天';

  @override
  String get mapPlanDaySuggested => '根據您的旅行心情推薦 - 為地點添加書籤，使其成為您的旅行心情。';

  @override
  String get mapPlanDayEmpty =>
      '為目的地添加書籤 (♥)，Luxora 會構建一條從您的奧蘭多樞紐出發的優化路線 — 最少的駕駛，最多的感受。';

  @override
  String mapPlanDaySummary(int count, String miles, String time) {
    return '$count 站 · $miles · $time 車程';
  }

  @override
  String mapPlanDayHomeBase(String hotel) {
    return '從$hotel出發';
  }

  @override
  String shareDayLegDrive(String time, String miles) {
    return '$time 車程 · 距前一站 $miles';
  }

  @override
  String get mapCrowdLevelQuiet => '安靜的';

  @override
  String get mapCrowdLevelModerate => '緩和';

  @override
  String get mapCrowdLevelBusy => '忙碌的';

  @override
  String get mapCrowdLevelPacked => '包裝好的';

  @override
  String mapCrowdAtStop(String level) {
    return '人群：$level';
  }

  @override
  String get mapParkingLevelEasy => '簡單的';

  @override
  String get mapParkingLevelModerate => '緩和';

  @override
  String get mapParkingLevelDifficult => '難的';

  @override
  String get mapParkingLevelLimited => '數量有限 · 提早到達';

  @override
  String mapParkingAtStop(String level) {
    return '停車場：$level';
  }

  @override
  String mapDriveFrictionAtStop(int score) {
    return '驅動摩擦：$score/90';
  }

  @override
  String get mapRerouteButton => '更改路線以安排更平靜的停靠點';

  @override
  String mapRerouteApplied(int count) {
    return '日數調整 — $count 個停靠站更換為人流量較少的站點。';
  }

  @override
  String get mapRerouteNone => '你的路線看起來已經很平靜了。';

  @override
  String get mapRerouteRainHint => '別擔心——我已經在附近找到了替代方案，讓你的一天依然輕鬆愉快。';

  @override
  String get dayFlowSwapTitle => '更改此站點';

  @override
  String dayFlowSwapSubtitle(String current) {
    return '告訴 Luxora 您更願意做什麼而不是 $current。';
  }

  @override
  String get dayFlowSwapTemplate => '我在想更像是……';

  @override
  String get dayFlowSwapHint => '例如今天早上安靜的公園，或者晚餐吃海鮮';

  @override
  String get dayFlowSwapApply => '更新我的一天';

  @override
  String get dayFlowSwapViewPlace => '查看當前停靠站';

  @override
  String dayFlowSwapSuccess(String newStop, String phase) {
    return '更新 — $newStop 現在是您的 $phase 停靠點。';
  }

  @override
  String get dayFlowSwapNoMatch => '無法在附近找到匹配項 - 嘗試更具體。';

  @override
  String get dayFlowSwapTapToChange => '更改此站點';

  @override
  String get dayFlowSwapHoldSpeak => '按住說話';

  @override
  String get dayFlowSwapListening => '正在聽……';

  @override
  String get rightNowButton => '我們現在應該做什麼？';

  @override
  String get rightNowEmpty => '您的半徑範圍內還沒有強大的時刻 - 擴大发現或為一些最喜歡的書籤添加書籤。';

  @override
  String get rightNowResultTitle => '現在';

  @override
  String get rightNowTapForDetails => '點擊查看詳情';

  @override
  String rightNowScenicCoffee(
    int minutes,
    String district,
    String place,
    String walkArea,
    String crowd,
  ) {
    return '您距離 $district 僅需 $minutes 分鐘。天氣完美 — 在 $place 喝杯咖啡，然後在 $walkArea 散步，趁人潮尚未湧現 ($crowd 人潮)。';
  }

  @override
  String rightNowPerfectWeather(
    int minutes,
    String district,
    String place,
    String crowd,
  ) {
    return '您距離 $district 僅需 $minutes 分鐘。天空看起來很好 — 在人潮仍然 $crowd 的時候前往 $place。';
  }

  @override
  String rightNowGoldenHour(int minutes, String place, String crowd) {
    return '黃金時段即將到來 — 大約 $minutes 分鐘後出發前往$place（日落時分$crowd）。';
  }

  @override
  String rightNowRainyIndoor(int minutes, String place) {
    return '雷達上有雨 — $minutes 分鐘到達舒適的室內地點：$place。';
  }

  @override
  String rightNowFamilyCalm(int minutes, String place) {
    return '午睡窗外的平靜 — 距離$minutes輕鬆的家庭重置還有$place分鐘。';
  }

  @override
  String rightNowRomantic(int minutes, String place) {
    return '約會之夜的能量 — 距離高峰期還有 $minutes 分鐘到達$place。';
  }

  @override
  String rightNowQuietGem(int minutes, String place, String crowd) {
    return '安靜的窗口 — 距離$minutes還有 $place 分鐘（現在有$crowd）。';
  }

  @override
  String get goldenHourTitle => '黃金時段';

  @override
  String goldenHourLeaveBy(String time, int minutes, String place) {
    return '在$time（$minutes分鐘車程）出發前往$place — 日落前約 15 分鐘到達。';
  }

  @override
  String get goldenHourKindBeach => '海灘夕陽窗';

  @override
  String get goldenHourKindRooftop => '屋頂黃金時段';

  @override
  String get goldenHourKindScenic => '風景攝影時機';

  @override
  String get vacationScoreTitle => '假期分數';

  @override
  String vacationScoreSubtitle(int score) {
    return '今天感覺像是$score/100 的一天。';
  }

  @override
  String get onboardOccasionLabel => '什麼場合？';

  @override
  String get onboardThemeParksOccasionHint => '解鎖奧蘭多即可在下方顯示迪士尼和環球影城主題公園場合。';

  @override
  String get occasionGeneral => '只是探索';

  @override
  String get occasionAnniversary => '周年紀念日';

  @override
  String get occasionHoneymoon => '蜜月';

  @override
  String get occasionDateNight => '約會之夜';

  @override
  String get occasionProposal => '求婚之旅';

  @override
  String get occasionFamily => '有孩子的家庭';

  @override
  String get occasionDisneyAdventure => '迪士尼冒險';

  @override
  String get occasionUniversalAdventure => '環球冒險';

  @override
  String get localSecretTitle => '當地秘密';

  @override
  String get localSecretWinterParkParkAvenue => '當地人躲進書店後面的小巷庭院——沒有路牌。';

  @override
  String get localSecretWorldFoodTrucks => '點的是每日捕獲的海鮮，而不是漢堡——遠處窗口的隊伍移動得更快。';

  @override
  String get localSecretWekiwaSprings => '下午 2 點後請跳過主木板路 — 北步道入口保持安靜。';

  @override
  String get localSecretDisneySpringsParking =>
      '最好的停車位是橙色車庫——沿著碼頭一側走，而不是在主入口處。';

  @override
  String get localSecretLakeEolaSunset => '當天空變成金色時，面向圓形劇場一側拍攝天鵝照片。';

  @override
  String get localSecretMiamiWynwoodAlley =>
      '穿過 Panther Coffee 後面的裝貨巷——當地人在沒有主線人群的情況下拍攝壁畫。';

  @override
  String get localSecretMiamiLittleHavanaDomino =>
      '首先在櫥窗購物車上買咖啡——當你拿著 Cortadito 時，邊線的常客就會打開。';

  @override
  String get localSecretMiamiVizcayaMangrove =>
      '跳過主要的露台高峰——從東花園進入，逆時針沿著紅樹林木板路行走。';

  @override
  String get localSecretMiamiOceanDriveSunrise =>
      '早上 7 點，魯穆斯 (Lummus) 面向東 — 裝飾藝術粉彩在早午餐人群到來之前閃閃發光。';

  @override
  String get localSecretMiamiPantherAlley =>
      '在窗口點餐，順時針沿著小巷行走——早上 8:45 時，最好的壁畫光線照射在綠松石色的牆壁上。';

  @override
  String get localSecretTampaBayRiverwalkParking =>
      '使用 Whiting Street 車庫 — 沿河南行，避開碼頭附近的活動封路。';

  @override
  String get localSecretTampaBayClearwaterSunset =>
      '避開 Pier 60 欄杆人群 — 日落前 40 分鐘走 Sand Key 北側。';

  @override
  String get localSecretTampaBayDaliGarden => '預訂下午最後時段 — 東花園觀景台無露台擁擠即可捕捉橋光。';

  @override
  String get localSecretTampaBayPierTiming =>
      '工作日下午 4 點 pier 入場 — 無週末嬰兒車擁堵的日落。';

  @override
  String get localSecretTampaBayYborCourtyard =>
      '古巴三明治外帶 — 晚上 8 點後在當地人使用的磚砌庭院用餐。';

  @override
  String get localSecretTampaBaySpongeDocks =>
      '先在碼頭午餐，再看海綿船 — 工作日下午 1 點後 tour 團更少。';

  @override
  String get localSecretVegasBellagioFountains => '表演前15分鐘站在草坪中央——前排欄杆會擋住完整水舞。';

  @override
  String get localSecretVegasFremontTiming => '工作日晚9點天幕下——完整Viva Vision無週六人潮。';

  @override
  String get localSecretVegasCaesarsEntrance => '走停車場連廊——晚餐高峰避開Strip人行道擁堵。';

  @override
  String get localSecretVegasVenetianWalk => '中午室內運河漫步——空調通道穿越Strip避開高溫。';

  @override
  String get nycMoodRoutesTitle => '紐約心情路線';

  @override
  String get localSecretNycTimesSquareStrategy =>
      '從第七大道側街進入——避開十字路口人潮，保留百老匯視野。';

  @override
  String get localSecretNycObservationDeck => '預訂日落前最後時段——黃金光線，避開正午排隊。';

  @override
  String get localSecretNycCentralParkEntrance =>
      '走72街橫穿通道——更快到Bethesda，避開哥倫布圓環 crowd。';

  @override
  String get localSecretNycBroadwayTickets => 'TKTS當日午場隊一早開放——搶票比遊客價更划算。';

  @override
  String get localSecretNycBrooklynBridgePhoto =>
      'DUMBO華盛頓街早8點——旅遊團到來前的空 cobblestone 畫面。';

  @override
  String get localSecretNycFerryGoldenHour => '日落時出發的史泰登島渡輪——免費港灣環線，無需觀光船。';

  @override
  String get momentsTitle => '盧克索拉時刻';

  @override
  String get momentsSubtitle => '尋找一種感覺——而不是一個地方。';

  @override
  String get momentFeelRelaxed => '感覺輕鬆';

  @override
  String get momentImpressSpouse => '給我的配偶留下深刻印象';

  @override
  String get momentPerfectSunset => '完美的日落';

  @override
  String get momentFamilyMemory => '家族記憶';

  @override
  String get momentLuxuryValue => '奢華而不超支';

  @override
  String get momentPromptRelaxed => '我想在接下來的幾個小時裡感到完全放鬆——緩慢、美麗、沒有擁擠。';

  @override
  String get momentPromptImpressSpouse => '今晚我想用一些浪漫和意想不到的東西給我的配偶留下深刻的印象。';

  @override
  String get momentPromptPerfectSunset => '我想要完美的佛羅里達日落時刻 - 我們應該在哪裡以及什麼時候離開？';

  @override
  String get momentPromptFamilyMemory => '我想要一個難忘的家庭時刻，對父母來說很輕鬆，對孩子來說卻很神奇。';

  @override
  String get momentPromptLuxuryValue => '我想要一種不用花很多錢就能感覺特別的奢華。';

  @override
  String get visualShareImageButton => '分享圖片卡';

  @override
  String get tripStoryTitle => '你的旅行故事';

  @override
  String tripStoryHeading(String title) {
    return '$title — 你的佛羅里達故事';
  }

  @override
  String tripStoryBeatMoods(String moods) {
    return '你是為了$moods而來的。';
  }

  @override
  String tripStoryBeatTitle(String title) {
    return '本章：$title。';
  }

  @override
  String get tripStoryBeatClosing => 'Luxora塑造了那些時刻——你經歷了它們。';

  @override
  String get tripsOpenStory => '你的故事';

  @override
  String get conciergeVoiceHold => '按住說話';

  @override
  String get conciergeVoiceSoon => '語音禮賓服務即將推出 - 現在，只需輕按某個時刻或輸入您想要的感受即可。';

  @override
  String get conciergeVoiceListening => 'Luxora正在傾聽……';

  @override
  String get conciergeVoiceSpeaking => 'Luxora正在講話……';

  @override
  String get conciergeVoiceRelease => '釋放發送';

  @override
  String get conciergeVoiceSend => '發送至 Luxora';

  @override
  String get conciergeVoiceProcessing => '發送至Luxora...';

  @override
  String get conciergeVoiceNoSpeech => '我沒聽清——按住按鈕，說話，然後鬆開。';

  @override
  String get conciergeVoicePreviewFailed => '無法播放預覽。檢查音量並重試。';

  @override
  String get conciergeVoiceUnavailable => '此設備上無法使用語音。';

  @override
  String get conciergeVoiceSettingsTitle => 'Luxora語音';

  @override
  String get conciergeVoiceSettingsSubtitle =>
      '選擇 Luxora 說話時的聲音 — 口音、語調和語速。可用時，自然的 OpenAI 聲音是默認設置；你仍然可以使用設備上的聲音。';

  @override
  String get conciergeVoiceEngineSection => '聲音質量';

  @override
  String get conciergeVoiceEngineOpenAi => '自然 · OpenAI';

  @override
  String get conciergeVoiceEngineDevice => '在此設備上';

  @override
  String get conciergeVoiceEngineHint =>
      'OpenAI 是禮賓聲音。手機聲音在你打開之前保持關閉。只有一個聲音會說話。';

  @override
  String get conciergeVoiceRateLabel => '說話節奏';

  @override
  String get conciergeVoiceRateSlow => '慢的';

  @override
  String get conciergeVoiceRateNatural => '自然的';

  @override
  String get conciergeVoiceRateFast => '快速地';

  @override
  String get conciergeVoicePreview => '預覽語音';

  @override
  String get conciergeVoicePreviewCurrent => '預覽當前語音';

  @override
  String get conciergeVoicePreviewSample => '你好——我是Luxora。告訴我你想要這次旅行的感覺如何。';

  @override
  String get conciergeVoiceDeviceNote =>
      '在 iPhone 設定 → 輔助功能 → 語音內容 → 語音中下載更多語音。返回此處並點擊刷新。';

  @override
  String get conciergeVoiceDeviceSection => '此 iPhone 上的聲音';

  @override
  String get conciergeVoiceDeviceSectionHint =>
      '包括您下載的語音 - 點擊其中一個即可將其用於 Luxora。';

  @override
  String get conciergeVoiceRefreshList => '刷新語音列表';

  @override
  String get conciergeVoiceShowAllLanguages => '顯示所有語言';

  @override
  String get conciergeVoiceOpenSettings => '打開 iPhone 語音設置';

  @override
  String get conciergeVoiceNoDeviceVoices => '未找到聲音 - 在“設置”中下載包，然後刷新。';

  @override
  String get conciergeVoiceNaturalSection => '自然 AI 聲音';

  @override
  String get conciergeVoiceNaturalHint =>
      '這些聲音是由 Luxora 的伺服器生成的 AI 聲音。預覽播放短暫的保存樣本，不使用語音 API。';

  @override
  String get conciergeVoiceAiDisclosure => '禮賓語音是 AI 生成的 — 不是人類代理。';

  @override
  String get conciergeVoiceGenderFeminine => '女性';

  @override
  String get conciergeVoiceGenderMasculine => '男性';

  @override
  String get conciergeVoiceNova => 'Nova · 預設';

  @override
  String get conciergeVoiceMarin => '馬林';

  @override
  String get conciergeVoiceCoral => '珊瑚';

  @override
  String get conciergeVoiceCedar => '雪松';

  @override
  String get conciergeVoiceAsh => 'Ash';

  @override
  String get conciergeVoiceRequiresUpgrade => '需要家庭 TTS 升級（未啟用）';

  @override
  String get conciergeVoicePresetSection => '快速人物角色';

  @override
  String get conciergeVoiceRegionRecommended => '受到推崇的';

  @override
  String get conciergeVoiceRegionEnglish => '英語';

  @override
  String get conciergeVoiceRegionRussian => '俄語';

  @override
  String get conciergeVoiceRegionSpanish => '西班牙語';

  @override
  String get conciergeVoiceRegionFrench => '法語';

  @override
  String get conciergeVoiceRegionGerman => '德語';

  @override
  String get conciergeVoiceRegionOther => '其他';

  @override
  String get conciergeVoicePresetMatchApp => 'Luxora 默認 · Kate（Premium）';

  @override
  String get conciergeVoicePresetEnUsF => '美國 · 女';

  @override
  String get conciergeVoicePresetEnUsM => '美國 · 男';

  @override
  String get conciergeVoicePresetEnGbF => '英國 · 女';

  @override
  String get conciergeVoicePresetEnGbM => '英國 · 男';

  @override
  String get conciergeVoicePresetRuF => '俄語 · 女';

  @override
  String get conciergeVoicePresetRuM => '俄語 · 男';

  @override
  String get conciergeVoicePresetEsF => '西班牙語 · 女';

  @override
  String get conciergeVoicePresetEsM => '西班牙語 · 男';

  @override
  String get conciergeVoicePresetFrF => '法語 · 女';

  @override
  String get conciergeVoicePresetFrM => '法國 · 男';

  @override
  String get conciergeVoicePresetDeF => '德語 · 女';

  @override
  String get conciergeVoicePresetDeM => '德語 · 男';

  @override
  String get conciergeThinking => 'Luxora 正在思考……';

  @override
  String get conciergeItinerarySynced => '我已將其添加到您的議程中 - 地圖上的相同站點，準備分享。';

  @override
  String get conciergeAgendaUpdatedSnack => '您的議程已在地圖和議程上準備好';

  @override
  String get conciergeAgendaSyncFailed =>
      '地圖和議程未更新。嘗試提出一個明確的要求，例如：計劃 4 天的迪士尼和環球影城之旅。';

  @override
  String get conciergeViewAgendaOnMap => '查看議程';

  @override
  String get conciergeAgendaDealsIntro =>
      '我將授權門票優惠與您議程上的站點進行了匹配 - 在登機口購買之前進行比較：';

  @override
  String get conciergeAgendaDealsSnack => '符合您日程的門票優惠';

  @override
  String get conciergeViewTicketDeals => '查看優惠';

  @override
  String ticketAgendaMatchLine(String stop, String amount, String source) {
    return '$stop · 預估節省 $amount 透過 $source';
  }

  @override
  String ticketAgendaStopsSummary(int count) {
    return '您議程上的 $count 個站點有合作夥伴優惠 - 在登機口購買之前先比較授權優惠。';
  }

  @override
  String ticketAgendaStopsSavings(String amount) {
    return '預估家庭優惠 · $amount';
  }

  @override
  String get ticketBrowseAgendaDeals => '瀏覽適合您議程的優惠 →';

  @override
  String get conciergeFreshThread =>
      '您的議程位於地圖和議程上。我已經存檔了這次聊天並開始了新的生活——調整一天，尋找優惠，或者詢問一些新的東西。';

  @override
  String get conciergeThreadArchivedSnack => '聊天記錄已存檔 — 新線程開始';

  @override
  String get conciergeNewConversationTooltip => '新對話';

  @override
  String get itinerarySameAsMapAgenda => '今天的禮賓計劃 — 也固定在地圖上。下面分享一下日卡。';

  @override
  String get conciergeTicketsFoundIntro =>
      '我找到了適合您旅行的授權機票優惠 - 點擊“議程上的預訂門票”以獲取直接鏈接：';

  @override
  String conciergeTicketDealLine(
    String title,
    String price,
    String source,
    String savings,
  ) {
    return '• $title：$price，來自 $source（節省 $savings）';
  }

  @override
  String get conciergeTicketsTimelineHint => '議程上的每個匹配站點現在都有一個帶有經銷商鏈接的訂票按鈕。';

  @override
  String itineraryBookTickets(String amount) {
    return '預訂門票 · 節省 $amount';
  }

  @override
  String get itineraryOpenTicketDeal => '訂票';

  @override
  String conciergeTripSaved(String title) {
    return '已將“$title”保存到您的行程中 - 隨時打開“行程”選項卡即可重新訪問它。';
  }

  @override
  String conciergeTripSavedWithStops(String title, int count) {
    return '已保存“$title”與 $count 個體驗在您的時間線上。';
  }

  @override
  String conciergeSavedTripsIntro(int count) {
    return '您已保存 $count 次行程：';
  }

  @override
  String conciergeSavedTripLine(String title, String dates, String status) {
    return '• $title（$dates）— $status';
  }

  @override
  String get conciergeSavedTripsEmpty => '您還沒有任何保存的行程 - 讓我計劃一些事情，然後說“保存我的行程”。';

  @override
  String get conciergeSavedTripsHint => '打開“行程”選項卡可查看卡片、共享或編輯日期。';

  @override
  String get conciergeAiError => '我現在無法聯繫 Luxora。檢查您的連接並重試。';

  @override
  String get conciergeTryAgain => '重試';

  @override
  String get conciergeAiErrorVoice => '抱歉，我剛才無法聯繫 Luxora 的禮賓部。';

  @override
  String get conciergeAiNotConfigured =>
      'Luxora Concierge 目前在此設備上不可用。地圖、行程和保存的旅行仍然可以使用 — 請稍後再試。';

  @override
  String get conciergeAiOpenAiNotReady =>
      'Luxora 聽到了你，但 Concierge 暫時不可用。請稍後再試。';

  @override
  String get conciergeAiFunctionNotFound => 'Luxora Concierge 暫時不可用。請稍後再試。';

  @override
  String get conciergeAiAuthFailed => 'Luxora 目前無法安全連接。檢查你的連接並重試。';

  @override
  String get mapAiPowers => 'AI 地圖能力';

  @override
  String get mapNavLayerTitle => 'AI 導航層（下一步）';

  @override
  String get mapNavLayerSubtitle => '每個“規劃我的一天”停靠點的停車和駕駛壓力提示 — 以及一鍵重新規劃。';

  @override
  String get mapBookingTitle => '預訂';

  @override
  String get mapCapMoodTitle => '按心情規劃路線';

  @override
  String get mapCapMoodDesc => '匹配浪漫、療癒、家庭或冒險的路徑，而不只是最短車程。';

  @override
  String get mapCapDriveTitle => '車程時間優化';

  @override
  String get mapCapDriveDesc => '智能排序，讓你把時間花在感受上，而不是堵在亮點之間。';

  @override
  String get mapCapWeatherTitle => '天氣感知建議';

  @override
  String get mapCapWeatherDesc => '雨天備用路線，以及海灘、屋頂和泉水的實時窗口。';

  @override
  String get mapCapSunsetTitle => '此刻最佳日落';

  @override
  String get mapCapSunsetDesc => '根據天空條件，在接下來的 90 分鐘內，黃金時刻最佳觀賞地點。';

  @override
  String get mapCapCrowdTitle => '時機提示';

  @override
  String get mapCapCrowdDesc => '熱門地點的編輯時機提示 — 不是實時人群傳感器。';

  @override
  String get mapCapGemsTitle => '附近隱藏秘境';

  @override
  String get mapCapGemsDesc => '沿路線浮現內行標記，而不只是十大遊客站點。';

  @override
  String get mapCapPersonalTitle => '路線個性化';

  @override
  String get mapCapPersonalDesc => '你的旅行氛圍、節奏和預算會實時重塑地圖。';

  @override
  String get mapFutureCrowdTitle => '時機展望';

  @override
  String get mapFutureCrowdDesc => '“規劃我的一天”停靠點的編輯安靜到繁忙的時機提示。';

  @override
  String get mapFutureParkingTitle => '停車難度';

  @override
  String get mapFutureParkingDesc => '出發前的阻力評分：代客泊車、車庫，或最合適的網約車上下車點。';

  @override
  String get mapFutureTrafficTitle => '駕駛阻力評分';

  @override
  String get mapFutureTrafficDesc => '按壓力加權的路線，不只看分鐘數，也看車程感受。';

  @override
  String get mapFutureRerouteTitle => '即時改線';

  @override
  String get mapFutureRerouteDesc => '天氣變化？一鍵重塑你餘下的日程。';

  @override
  String affiliateReserve(String category) {
    return '預訂 · $category · 高端合作夥伴（即將推出）';
  }

  @override
  String get affiliateHotels => '酒店與宅度假';

  @override
  String get affiliateExperiences => '體驗與導覽';

  @override
  String get affiliateRestaurants => '餐廳預訂';

  @override
  String get affiliateThemeParks => '主題公園門票';

  @override
  String get affiliateDayPasses => 'ResortPass / 日票';

  @override
  String get affiliateCarRentals => '租車';

  @override
  String get affiliateWellness => '康養預訂';

  @override
  String get tripsBadge => '收藏集';

  @override
  String get tripsTitle => '已保存旅行';

  @override
  String get tripsSubtitle => '點擊一次旅行以獲取快照 — 下一刻、時間線和提示。實時天氣適用於今天，而不是幾個月後。';

  @override
  String get tripsFooter => '旅行覆蓋來自情緒目錄 · 登錄時的雲備份';

  @override
  String get tripsPlanNew => '計劃新的旅行';

  @override
  String get tripsEmptyTitle => '尚未保存行程';

  @override
  String get tripsEmptyBody => '計劃您的第一次旅行，它會出現在這裡，供您隨時重遊。';

  @override
  String get tripsDeleteTitle => '刪除行程？';

  @override
  String tripsDeleteBody(String title) {
    return '這將從您保存的行程中刪除“$title”。此操作無法撤銷。';
  }

  @override
  String get tripsDeleted => '行程已刪除';

  @override
  String get tripsEditDates => '旅行日期';

  @override
  String get tripsSaveDates => '保存日期';

  @override
  String get tripsDatesUpdated => '旅行日期已更新';

  @override
  String get tripsDatesFlexible => '日期靈活';

  @override
  String get tripsLiveWeather => '實時天氣';

  @override
  String get tripsNextUp => '接下來';

  @override
  String get tripsSunsetWindow => '日落窗';

  @override
  String get tripsTimelineSnapshot => '時間軸快照';

  @override
  String get tripsOpenAgenda => '打開完整議程';

  @override
  String get tripsOpenTimeline => '打開完整的時間線';

  @override
  String get tripsShare => '分享';

  @override
  String get shareItineraryFooter => '與 Luxora 一起計劃——您高情商的佛羅里達伴侶。';

  @override
  String get shareCardCta => '規劃您的盧克索拉之旅';

  @override
  String get shareCardDownloadHint => 'iOS 和 Android 上免費 · luxora.ai/download';

  @override
  String shareCardShareMessage(String title, String url) {
    return '$title\n\n與 Luxora AI 一起計劃——高情商的佛羅里達旅行。\n獲取應用程式：$url';
  }

  @override
  String get conciergeLocalTryPlanning =>
      '告訴我你想要這次旅行的感覺如何——例如“計劃一次輕鬆的奧蘭多 2 天之旅，享受溫泉和美食。”我將在您的設備上構建一個真實的議程（不需要雲）。';

  @override
  String conciergeLocalPlanBuilt(String city, int count) {
    return '我為您制定了 $city 日 — $count 個停車點，按心情和駕駛時間排序。打開議程或地圖查看您的路線。';
  }

  @override
  String get conciergeLocalNoIntent =>
      '描述您想要的感覺 - 或者說“計劃我的奧蘭多一天” - 我將在設備上構建一條真實的路線。';

  @override
  String get ticketConciergeIntelBadge => '禮賓英特爾';

  @override
  String get ticketConciergeIntelAgenda => '與您的議程站點相匹配 - 而不是通用的優惠券列表。';

  @override
  String get agendaFixAfternoonRain => '雨來了——修復我的下午';

  @override
  String agendaRainRerouteDone(int count, int score) {
    return '下午更新 — $count 個車站移至室內。假期分數$score/100。';
  }

  @override
  String get agendaRainRerouteNone => '你的計劃已經適合這種天氣了。';

  @override
  String get cloudTripsTitle => '雲備份';

  @override
  String get cloudTripsSubtitle => '當您登入時，您保存的行程會在設備之間同步 - 包含在任何城市解鎖中。';

  @override
  String get cloudTripsMoreSubSignedOut => '登入以備份已保存的行程';

  @override
  String cloudTripsMoreSubSignedIn(String email) {
    return '以 $email 身份登入';
  }

  @override
  String get cloudTripsMoreSubSyncing => '正在同步...';

  @override
  String get cloudTripsUnlockRequired => '解鎖城市包以啟用雲備份';

  @override
  String get cloudTripsUnlockCta => '解鎖禮賓服務';

  @override
  String get cloudTripsEmailHint => '電子郵件';

  @override
  String get cloudTripsSendCode => '發送登入代碼';

  @override
  String get cloudTripsCodeHint => '電子郵件中的 6 位數代碼';

  @override
  String get cloudTripsVerify => '驗證並登入';

  @override
  String get cloudTripsCodeSent => '檢查您的電子郵件中是否有登入代碼';

  @override
  String get cloudTripsSignOut => '登出';

  @override
  String get cloudTripsSyncNow => '立即同步';

  @override
  String get cloudTripsSyncSuccess => '行程已同步';

  @override
  String get cloudTripsSyncError => '同步失敗 — 重試';

  @override
  String get cloudTripsBannerTitle => '備份您的旅行';

  @override
  String get cloudTripsBannerBody => '登入以在新手機或平板電腦上恢復行程。';

  @override
  String get cloudTripsBannerCta => '設置雲備份';

  @override
  String get cloudTripsNotConfigured => '雲旅行備份在此版本中尚不可用。你的旅行仍然保存在此設備上。';

  @override
  String get paywallFeatureCloudBackup => '雲旅行備份';

  @override
  String shareSubject(String title) {
    return '我的$title';
  }

  @override
  String get itineraryBadge => '你的行程';

  @override
  String get itineraryTagline => '每個時刻相連：期待感已內置，壓力被留在外面。';

  @override
  String itineraryDayTab(int day, String label) {
    return '第 $day 天 · $label';
  }

  @override
  String get detailWhySpecial => '特別之處';

  @override
  String get detailBestTime => '最佳前往時間';

  @override
  String get detailInsiderTips => '內行建議';

  @override
  String detailFallbackEmotionalHook(String location) {
    return '抵達，深呼吸，讓 $location 在下一個時刻展開之前重新調整你的步伐。';
  }

  @override
  String detailFallbackWhySpecial(String title, String category) {
    return '$title 是 Luxora 將計劃轉化為氛圍的地方。它將 $category 的能量與精心策劃的節奏融合，使你的一天感覺從容而非擁擠。你能感受到探索的樂趣，而不必承受猜測的壓力。結果是一個感覺個人化、電影化且低調獨特的篇章。';
  }

  @override
  String get detailFallbackBestTime =>
      '最佳享受時間為肩部時段（清晨或黃金時刻），此時排隊人數較少，氛圍較為平靜。中午可能會更繁忙；如果人潮激增，Luxora 可以將此站點轉移到附近的替代選擇。';

  @override
  String get detailFallbackInsiderTips =>
      '在中午之前盡可能預訂你的關鍵時段，通過聚集附近的停靠點來縮短轉乘時間，並留出 20-30 分鐘的緩衝時間，以便體驗感覺不急促。向工作人員詢問非菜單的時間建議——當地人通常知道最安靜的時段。';

  @override
  String get detailVibeRomantic => '浪漫';

  @override
  String get detailVibeWellness => '健康重置';

  @override
  String get detailVibeHiddenLuxury => '隱藏的奢華';

  @override
  String get detailVibeAestheticDining => '美學餐飲';

  @override
  String get detailVibeNature => '自然為主';

  @override
  String get detailVibeCurated => '精心策劃';

  @override
  String get detailVibeInsider => '內部感受';

  @override
  String get detailVibeEmotionFirst => '情感優先';

  @override
  String get detailDurationTypical => '75–120 分鐘';

  @override
  String get detailReserve => '預訂體驗';

  @override
  String get detailReserveSoon => '預訂合作夥伴即將上線。';

  @override
  String get detailNearbyGems => '附近秘境';

  @override
  String get detailDuration => '時長';

  @override
  String get detailPractical => '實用細節';

  @override
  String get detailCostRange => '成本範圍';

  @override
  String get detailBestFor => '最適合';

  @override
  String get detailVibeMatch => '氛圍匹配';

  @override
  String get detailCrowd => '人潮';

  @override
  String get detailTravelIntelTitle => '行程摩擦展望';

  @override
  String get detailTravelIntelSubtitle => '根據類別、時間和距離預測——而不是即時感測器。';

  @override
  String detailCrowdOutlook(String level) {
    return '人群：$level';
  }

  @override
  String detailParkingOutlook(String level) {
    return '停車場：$level';
  }

  @override
  String detailDriveFrictionOutlook(int score) {
    return '驅動摩擦：$score/90';
  }

  @override
  String get detailPrice => '價格';

  @override
  String get detailLocation => '位置';

  @override
  String get detailGetDirections => '獲取路線';

  @override
  String get detailParkMap => '公園地圖';

  @override
  String get detailViewOnMap => '在地圖上查看';

  @override
  String get detailMapsError => '無法在此設備上打開地圖。';

  @override
  String get detailGoogleMaps => '谷歌地圖';

  @override
  String get detailAppleMaps => '蘋果地圖';

  @override
  String get detailOpenInMaps => '在地圖中打開';

  @override
  String detailDriveFromOrlando(String time) {
    return '從奧蘭多出發 $time 車程';
  }

  @override
  String detailDriveFromHub(String time, String hub) {
    return '從$time出發的$hub車程';
  }

  @override
  String get detailSaveToItinerary => '保存至行程';

  @override
  String get detailSaved => '已保存';

  @override
  String get detailSavedSnack => '已保存至您的行程';

  @override
  String get detailRemovedSnack => '已從您的行程中刪除';

  @override
  String get detailSetHomeBase => '設置為大本營';

  @override
  String get detailHomeBaseActive => '您的旅行大本營';

  @override
  String get detailHomeBaseHint => '您一天的路線從這裡開始和結束。';

  @override
  String get detailHomeBaseSetSnack => '設為您的旅行大本營';

  @override
  String get detailHomeBaseClearedSnack => '基地已清除';

  @override
  String get detailMenuTitle => '菜單亮點';

  @override
  String get detailMenuDisclaimer => '精選亮點 - 完整菜單和價格可能因場地而異。';

  @override
  String get detailMenuComingSoon => '我們仍在策劃這個菜單。同時在線查看最新菜單和價格。';

  @override
  String get detailViewMenuOnline => '在線查看菜單';

  @override
  String get photoClose => '關閉';

  @override
  String get photoViewDestination => '查看目的地';

  @override
  String get photoBy => '攝影：';

  @override
  String get photoOn => '來自';

  @override
  String milesFromOrlando(String distance) {
    return '距奧蘭多 $distance';
  }

  @override
  String milesFromHub(String distance, String hub) {
    return '距$distance的$hub';
  }

  @override
  String get landingBadge => 'LUXORA · 您的禮賓服務';

  @override
  String get landingTitle1 => '假期';

  @override
  String get landingTitle2 => '已經開始。';

  @override
  String get landingSubtitle =>
      'Luxora AI 是你的情緒智能禮賓：隱藏秘境、屋頂日落，以及在你打包前就令人難忘的時刻。';

  @override
  String get landingBegin => '開始我的旅程';

  @override
  String get landingTalk => '和 Luxora 對話';

  @override
  String get landingWhy => '我們為何打造它';

  @override
  String get storyTitle => '我們的故事';

  @override
  String get storyHeroBadge => '精心打造';

  @override
  String get storyHeroCreator => 'Luxora AI 創始人';

  @override
  String get storyHeroSubtitle => '佛羅里達·情感至上的旅行';

  @override
  String get storyHeading => '我們為何構建 Luxora';

  @override
  String get storyProblemLead => '我們意識到，計劃佛羅里達/奧蘭多旅行是令人驚訝的支離破碎和難以承受。';

  @override
  String get storyJumpingBetween => '人們通常會在之間跳躍';

  @override
  String get storyProblemTail => '......最終仍然有通用的旅遊計劃。';

  @override
  String get storyDifferentLead => '我們想要打造一些不同的東西。';

  @override
  String get storyNotPlannerTitle => '不僅僅是旅行規劃師';

  @override
  String get storyNotPlannerBody => '情感至上的人工智慧旅行伴侶。';

  @override
  String get storyInsteadOfAsking => '而不是問';

  @override
  String get storyAppAsks => '該應用程式詢問';

  @override
  String get storyInsteadQuestion => '“我該去哪里？”';

  @override
  String get storyFeelQuestion => '“你希望這次旅行有什麼感覺？”';

  @override
  String get storyMoodBuildLine => '然後人工智慧圍繞這種情緒構建個性化體驗。';

  @override
  String get storyFloridaFirstTitle => '為什麼首先是佛羅里達/奧蘭多？';

  @override
  String get storyFloridaFirstLead => '奧蘭多是一個完美的測試市場：';

  @override
  String get storyVisionTitle => '我們的願景';

  @override
  String get storyVisionLead => '結合：';

  @override
  String get storyVisionCard => '因此，該應用程式感覺更接近豪華的人工智慧禮賓服務，而不是另一個無聊的行程工具。';

  @override
  String get storyLongTermTitle => '長期機會';

  @override
  String get storySourceGoogleMaps => '谷歌地圖';

  @override
  String get storySourceTikTok => '抖音';

  @override
  String get storySourceInstagram => 'Instagram 卷軸';

  @override
  String get storySourceTravelBlogs => '旅遊部落格';

  @override
  String get storySourceRestaurantApps => '餐廳應用程式';

  @override
  String get storySourceWeatherApps => '天氣應用程式';

  @override
  String get storySourceTicketSites => '票務網站';

  @override
  String get storySourceTop10 => '隨機“奧蘭多 10 佳”文章';

  @override
  String get storyBulletMarket => '旅遊市場巨大';

  @override
  String get storyBulletAudience => '家庭、情侶、豪華旅行者和健康旅行者';

  @override
  String get storyBulletOptions => '數不勝數的餐廳、度假村、隱藏的瑰寶、主題公園、溫泉和夜生活';

  @override
  String get storyBulletRepeat => '高重複訪問行為';

  @override
  String get storyBulletLogisticsGap => '大多數旅行應用程式專注於物流，而不是體驗設計';

  @override
  String get storyPillarAiItinerary => 'AI行程生成';

  @override
  String get storyPillarMoodPlanning => '基於心情的旅行計劃';

  @override
  String get storyPillarLiveDiscovery => '即時發現和熱門體驗';

  @override
  String get storyPillarHiddenGems => '隱藏的當地寶石';

  @override
  String get storyPillarRouting => '智能路由';

  @override
  String get storyPillarWeatherSunset => '天氣和日落情報';

  @override
  String get storyPillarPremiumUx => '高級美學用戶體驗';

  @override
  String get storyOpportunityMultilingual => '多語言擴展';

  @override
  String get storyOpportunityAffiliate => '附屬機構和預訂合作夥伴';

  @override
  String get storyOpportunityInventory => '餐廳、體驗和門票';

  @override
  String get storyOpportunitySubscriptions => '高級訂閱';

  @override
  String get storyOpportunityScale => '可擴展到佛羅里達州以外 → 稍後擴展到其他目的地';

  @override
  String get landingValues => '回憶 · 情緒 · 逃離 · 連結';

  @override
  String get landingRegionBadge => 'Luxora 的閃耀之地';

  @override
  String get landingRegionTitle => '精心策劃的目的地 — 按照您想要的感覺進行規劃';

  @override
  String get onboardFinish => '認識你的禮賓';

  @override
  String get onboardBuilding => '正在打造你的冒險…';

  @override
  String get onboardStep1Title => '夢想最先降落的地方';

  @override
  String get onboardStep1Subtitle => '你要去哪裡？';

  @override
  String get onboardDestination => '目的地';

  @override
  String get onboardRegion => '地區';

  @override
  String get onboardCityLabel => '選擇您的城市';

  @override
  String get onboardCityUnlockNote => '每個目的地都有自己的禮賓服務解鎖——每個城市一次性購買。';

  @override
  String get landingCityLabel => '你要去哪裡？';

  @override
  String get paywallSwitchCity => '目的地';

  @override
  String get paywallUnlockingDestination => '本次行程解鎖';

  @override
  String paywallUnifiedPriceHeadline(String price) {
    return '每個城市包解鎖價格為 $price';
  }

  @override
  String get paywallUnifiedPriceBody =>
      '奧蘭多、邁阿密、佛羅里達群島、坦帕灣、聖奧古斯丁、那不勒斯、德斯廷與30A、拉斯維加斯與紐約 — 外加迪士尼與環球影城擴展包。相同價格一次性購買。無訂閱。';

  @override
  String paywallSelectedPackToday(String packName) {
    return '今日解鎖：$packName';
  }

  @override
  String paywallAddonUnifiedHeadline(String price) {
    return '迪士尼和環球影城 — $price 一次性';
  }

  @override
  String get paywallAddonUnifiedBody => '與每個佛羅里達包相同的簡單定價 — 一次解鎖，終身訪問。';

  @override
  String get cityPickerUnlocked => '解鎖';

  @override
  String cityPickerUnlockPrice(String price) {
    return '解鎖$price';
  }

  @override
  String get cityPickerThemeParksSubtitle => '奧蘭多附加項目 · 迪士尼和環球影城一起';

  @override
  String get onboardStep2Title => '該感受自由了';

  @override
  String get onboardStep2Subtitle => '你的逃離何時開始？';

  @override
  String get onboardStartDateLabel => '開始日期';

  @override
  String get onboardEndDateLabel => '結束日期';

  @override
  String get onboardPickDate => '點擊選擇';

  @override
  String get onboardSelectStartDate => '選擇開始日期';

  @override
  String get onboardSelectEndDate => '選擇結束日期';

  @override
  String get onboardDatesHint => '您可以隨時從“行程”選項卡更改這些內容。';

  @override
  String get onboardStepBudgetTitle => '輕鬆計劃';

  @override
  String get onboardStepBudgetSubtitle => '這次逃亡感覺如何？';

  @override
  String get onboardBudget => '旅行預算（USD）';

  @override
  String get onboardStep3Title => '誰一起書寫故事';

  @override
  String get onboardStep3Subtitle => '誰和你同行？';

  @override
  String get onboardTravelers => '旅行者';

  @override
  String get onboardStep4Title => '你的節奏';

  @override
  String get onboardStep4Subtitle => '你希望每天如何展開？';

  @override
  String get onboardNightlife => '夜生活興趣';

  @override
  String get onboardFoodie => '美食熱情';

  @override
  String get onboardPoolside => '池畔和休息時間';

  @override
  String get onboardAdventure => '探險與戶外';

  @override
  String get onboardCulture => '文化與觀光';

  @override
  String get dayFlowSubtitle => '這一天是圍繞您想要的感受而設計的，而不是一張清單。';

  @override
  String get dayFlowMorning => '早晨';

  @override
  String get dayFlowMidday => '正午';

  @override
  String get dayFlowAfternoon => '下午';

  @override
  String get dayFlowEvening => '晚上';

  @override
  String get dayFlowNight => '夜晚';

  @override
  String get dayFlowReasonMorningPool => '在一天開始之前，在池畔或水療中心慢慢放鬆。';

  @override
  String get dayFlowReasonMorningCalm => '溫和的開始定下基調。';

  @override
  String get dayFlowReasonMiddayAdventure => '精力充沛的時間——趁你精力充沛的時候來一次大冒險。';

  @override
  String get dayFlowReasonMiddayCulture => '趁著燈光明亮的時候遊覽。';

  @override
  String get dayFlowReasonMiddayIcon => '當天的簽名時刻。';

  @override
  String get dayFlowReasonMiddayLunch => '體驗之間的午餐休息。';

  @override
  String get dayFlowReasonAfternoonDowntime => '下午休息充電。';

  @override
  String get dayFlowReasonAfternoonGem => '遠離人群的隱藏寶石。';

  @override
  String get dayFlowReasonEveningDining => '當天的美食 — 你的美食家之選。';

  @override
  String get dayFlowReasonNightOut => '最後的光芒——一個夜晚。';

  @override
  String weatherToday(String place) {
    return '現在在$place';
  }

  @override
  String weatherSunset(String time) {
    return '日落$time';
  }

  @override
  String weatherRainNote(int percent) {
    return '$percent% 幾率下雨 — 帶上薄薄的一層。';
  }

  @override
  String get weatherConditionClear => '清除';

  @override
  String get weatherConditionPartlyCloudy => '多雲';

  @override
  String get weatherConditionCloudy => '多雲';

  @override
  String get weatherConditionFog => '多霧路段';

  @override
  String get weatherConditionDrizzle => '細雨';

  @override
  String get weatherConditionRain => '雨';

  @override
  String get weatherConditionSnow => '雪';

  @override
  String get weatherConditionThunder => '雷暴';

  @override
  String get weatherConciergeTitle => '天氣禮賓部';

  @override
  String get weatherConciergeTapHint => '點擊即可獲取旅行感知預報';

  @override
  String get weatherConciergeAdviceTitle => 'Luxora 天氣建議';

  @override
  String weatherFeelsLike(String temp) {
    return '感覺就像 $temp';
  }

  @override
  String get weatherHumidity => '濕度';

  @override
  String get weatherWind => '風';

  @override
  String weatherWindValue(String dir, int speed) {
    return '$dir，速度為 $speed 英里/小時';
  }

  @override
  String get weatherUv => '紫外線指數';

  @override
  String get weatherCloudCover => '雲層覆蓋';

  @override
  String get weatherVisibility => '能見度';

  @override
  String weatherVisibilityMiles(String miles) {
    return '$miles 英里';
  }

  @override
  String weatherSunrise(String time) {
    return '日出 $time';
  }

  @override
  String get weatherStatRain => '雨';

  @override
  String get weatherWhatToBring => '今天要帶什麼';

  @override
  String get weatherPlanImpact => '對您的計劃的影響';

  @override
  String get weatherHourlyTitle => '每小時展望';

  @override
  String get weatherHourlyUnavailable => '數據加載時將出現每小時預測。';

  @override
  String get weatherLiveRadar => '實時雷達';

  @override
  String get weatherRadarComingSoon => '實時雷達即將推出。';

  @override
  String get weatherRadarPlay => '循環播放';

  @override
  String get weatherRadarPause => '暫停循環';

  @override
  String get weatherRadarTapToExpand => '點擊全屏';

  @override
  String get weatherRadarNow => '現在';

  @override
  String weatherRadarMinutesAgo(int minutes) {
    return '$minutes 分鐘前';
  }

  @override
  String weatherRadarMinutesAhead(int minutes) {
    return '+$minutes 分鐘';
  }

  @override
  String get weatherRadarStepBack => '較早的框架';

  @override
  String get weatherRadarStepForward => '稍後的幀';

  @override
  String get weatherRadarJumpNow => '現在';

  @override
  String get weatherRadarJump1h => '−1小時';

  @override
  String get weatherRadarJump2h => '−2小時';

  @override
  String get weatherRadarJump30m => '+30 分鐘';

  @override
  String get weatherRadarSpeedSlow => '慢的';

  @override
  String get weatherRadarSpeedNormal => '普通的';

  @override
  String get weatherRadarSpeedFast => '快速地';

  @override
  String get weatherRadarLoopNote =>
      '雷達環路：過去大約 2 小時（以 10 分鐘為步長），加上可用的短程臨近預報 - 而不是 4 小時預報。';

  @override
  String get shareMapPreviewCaption => '地圖預覽 · 在 Luxora 中打開以獲取實時路線';

  @override
  String get shareRadarPreviewCaption => '實時多普勒雷達 · 在 Luxora 開放用於全环路';

  @override
  String get weatherMapOverlays => '地圖疊加';

  @override
  String get weatherOverlayPrecip => '沉澱';

  @override
  String get weatherOverlayTemp => '溫度';

  @override
  String get weatherOverlayWind => '風';

  @override
  String get weatherOverlayCloud => '雲層覆蓋';

  @override
  String get weatherComingSoon => '即將推出';

  @override
  String get weatherAdjustDay => '根據天氣調整我的一天';

  @override
  String get weatherBestOutdoorWindow => '最佳戶外時段';

  @override
  String get weatherRainWindow => '可能會下雨';

  @override
  String get weatherSunsetRec => '日落推薦';

  @override
  String weatherOutdoorAtRisk(int count) {
    return '$count 個戶外站點可能會受到影響';
  }

  @override
  String get weatherIndoorBackup => '室內備選想法';

  @override
  String get weatherAdviceLightJacket => '今晚帶一件薄外套。';

  @override
  String weatherAdviceOutdoorBefore(String time) {
    return '在 $time 之前計劃戶外活動。';
  }

  @override
  String get weatherAdviceHighUv => '今天紫外線很高——帶上防曬霜，避免中午長時間直接暴露在陽光下。';

  @override
  String get weatherAdviceRainLater => '今天晚些時候，降雨風險會增加，因此請將室內體驗移至下午。';

  @override
  String get weatherAdviceWindBeach => '今天，風可能會使海灘或乘船活動變得不太舒適。';

  @override
  String get weatherAdviceGreatSunset => '今晚的日落條件非常好——考慮一下屋頂晚餐或湖邊散步。';

  @override
  String get weatherAdviceDefault => '天空看起來很容易控制——按照你的計劃進行，並在手邊準備一層薄層。';

  @override
  String weatherSunsetRecRooftop(String time) {
    return '$time 附近天空晴朗 — 屋頂晚餐或湖邊散步可能會閃閃發光。';
  }

  @override
  String get weatherPackSunscreen => '防曬霜';

  @override
  String get weatherPackSunglasses => '太陽眼鏡';

  @override
  String get weatherPackUmbrella => '雨傘';

  @override
  String get weatherPackLightJacket => '輕便夾克';

  @override
  String get weatherPackShoes => '舒適的鞋子';

  @override
  String get weatherPackWater => '水瓶';

  @override
  String get weatherPackHat => '帽子';

  @override
  String get weatherPackPoncho => '雨披';

  @override
  String get weatherPackSwimwear => '泳裝';

  @override
  String weatherImpactRainLater(
    String time,
    String outdoorStop,
    String indoorStop,
  ) {
    return '$time 之後降雨風險上升。考慮提前移動 $outdoorStop 並保存 $indoorStop 以供稍後使用。';
  }

  @override
  String weatherImpactHeat(String time) {
    return '正午高溫 — 在 $time 之前計劃戶外散步。';
  }

  @override
  String get weatherImpactClear => '今天早上的天空看起來很適合你的戶外計劃。';

  @override
  String weatherImpactMixed(int count) {
    return '今天，$count 個戶外站點可能需要調整時間。';
  }

  @override
  String get weatherImpactNoPlanRain => '雨是其中的一部分——首先用室內活動來度過你的一天。';

  @override
  String weatherImpactNoPlanClear(String start, String end) {
    return '最好的戶外時段看起來是在炎熱或陣雨形成之前的 $start–$end。';
  }

  @override
  String get weatherImpactNoPlanDefault =>
      '天氣看起來很穩定 - 當您準備好按順序停靠時，請點擊「計劃我的一天」。';

  @override
  String get weatherImpactIndoorFallback => '水療中心或博物館';

  @override
  String get hotelIntelBadge => '酒店情報';

  @override
  String get hotelIntelTitle => '找到你的基地';

  @override
  String get hotelIntelSubtitle => 'Luxora 會根據您想要的旅行選擇適合您一天的住宿，而不是預訂網格。';

  @override
  String get hotelDiscoveryTitle => '為奧蘭多策劃';

  @override
  String get hotelMatchmakerTeaser => '告訴 Luxora 您的旅行風格，並通過誠實的權衡獲得禮賓精選的三種住宿。';

  @override
  String get hotelMatchmakerCta => 'AI酒店紅娘';

  @override
  String get hotelMatchmakerTitle => '酒店紅娘';

  @override
  String get hotelMatchmakerSubtitle => '分享您的旅行方式 — Luxora 推薦您在哪裡度過美好時光。';

  @override
  String get hotelMatchmakerRun => '查找我最喜歡的 3 家住宿';

  @override
  String get hotelMatchBudget => '預算舒適區';

  @override
  String get hotelMatchTravelers => '旅行者';

  @override
  String get hotelMatchAdults => '成年人';

  @override
  String get hotelMatchKids => '孩子們';

  @override
  String get hotelMatchAttractions => '您清單上的景點';

  @override
  String get hotelMatchLuxuryLevel => '想要的奢華程度';

  @override
  String get hotelMatchTransport => '出行';

  @override
  String get hotelTransportCar => '租車';

  @override
  String get hotelTransportRideshare => '共乘';

  @override
  String get hotelTransportShuttle => '度假村班車';

  @override
  String get hotelTransportWalkable => '適合步行的街區';

  @override
  String get hotelMatchResultsTitle => '您最喜歡的 3 場比賽';

  @override
  String hotelMatchWhyTitle(int score) {
    return '比賽得分 $score';
  }

  @override
  String get hotelMatchBestForLabel => '最適合：';

  @override
  String get hotelMatchItineraryLabel => '行程：';

  @override
  String get hotelMatchTradeoffsLabel => '權衡：';

  @override
  String get hotelMatchNearbyLabel => '附近：';

  @override
  String get hotelLuxoraScore => '盧克索拉';

  @override
  String get hotelHomeBaseBadge => '基地';

  @override
  String get hotelScoreLuxury => '奢華';

  @override
  String get hotelScoreFamily => '家庭';

  @override
  String get hotelScoreRomance => '浪漫';

  @override
  String get hotelScoreWalkability => '走';

  @override
  String get hotelWhyRecommendTitle => '為什麼 Luxora 推薦這個';

  @override
  String get hotelItineraryImpactTitle => '這如何塑造你的日子';

  @override
  String hotelItineraryImpactBody(String driveTime, int friction) {
    return '從集線器出發的粗略行駛時間：$driveTime。旅行摩擦分數：$friction/90（越低越平靜）。';
  }

  @override
  String get hotelAddHomeBase => '添加為基地';

  @override
  String get hotelHomeBaseActive => '基地活動';

  @override
  String get hotelViewOnMap => '在地圖上查看';

  @override
  String get hotelGetDirections => '獲取路線';

  @override
  String get hotelCheckRates => '查看價格';

  @override
  String get hotelVisitWebsite => '訪問網站';

  @override
  String get hotelLinkUnavailable => '此次住宿的預訂鏈接尚不可用。';

  @override
  String get hotelLinkOpenFailed => '無法打開鏈接 - 請檢查您的瀏覽器或重試。';

  @override
  String get hotelSave => '保存酒店';

  @override
  String get hotelSaved => '已保存';

  @override
  String get hotelDistanceTitle => '到關鍵地點的距離';

  @override
  String get hotelCompareTitle => '比較住宿';

  @override
  String get hotelCompareSubtitle => '並排禮賓視圖 — 最多三家酒店。';

  @override
  String hotelCompareSelected(int count) {
    return '已選擇 $count 個';
  }

  @override
  String get hotelComparePrice => '價格範圍';

  @override
  String get hotelCompareDriveImpact => '推動影響';

  @override
  String get hotelCompareNearby => '附近亮點';

  @override
  String get hotelPriceBudget => '預算';

  @override
  String get hotelPriceModerate => '緩和';

  @override
  String get hotelPriceUpscale => '高檔';

  @override
  String get hotelPriceLuxury => '奢華';

  @override
  String get hotelTagCouples => '最適合情侶';

  @override
  String get hotelTagDisney => '最適合迪士尼';

  @override
  String get hotelTagUniversal => '最適合環球';

  @override
  String get hotelTagLuxuryStaycation => '豪華住宿';

  @override
  String get hotelTagFamily => '適合家庭入住';

  @override
  String get hotelTagQuiet => '安靜的逃離';

  @override
  String get hotelTagWalkableDining => '適合步行就餐';

  @override
  String get hotelTagResort => '度假村的感覺';

  @override
  String get hotelTagBudget => '預算友好';

  @override
  String get hotelReasonMatchesMood => '符合您的旅行心情和節奏。';

  @override
  String get hotelReasonCloseStops => '接近您時間表上的計劃停靠點。';

  @override
  String hotelReasonSavesDrive(String time) {
    return '與通用樞紐相比可節省行駛時間 — 距中心約 $time。';
  }

  @override
  String hotelReasonFitsBudget(String range) {
    return '適合 $range 舒適區，不會在錯誤的度假村上超支。';
  }

  @override
  String get hotelReasonBetterGroup => '更適合您的團體類型和能量水平。';

  @override
  String get hotelReasonNearbyDining => '附近有很多餐廳，讓您度過輕鬆的夜晚。';

  @override
  String get hotelReasonLowStress => '度假村式的平靜——更少的後勤工作，更多的假期。';

  @override
  String get hotelMatchAttractionsGeneral => '您計劃的景點';

  @override
  String hotelMatchWhyMulti(String attractions, String hotel) {
    return '根據您的 $attractions 行程，$hotel 減少駕車時間並保持晚上的輕鬆。';
  }

  @override
  String hotelMatchWhySingle(String hotel, String neighborhood) {
    return '$hotel 在 $neighborhood 符合您對這次旅行的期望。';
  }

  @override
  String get hotelMatchBestForFamily => '想要享受泳池時光而又不想犧牲公園使用權的家庭。';

  @override
  String get hotelMatchBestForCouple => '想要浪漫而又不想主題公園混亂的情侶。';

  @override
  String get hotelMatchBestForGroup => '團體平衡舒適性、便利性和平靜的後勤。';

  @override
  String hotelMatchImpactDisney(String time) {
    return '較短的迪士尼路線 — 從您家門口到公園大約需要 $time。';
  }

  @override
  String get hotelMatchImpactUniversal => '環球快車福利或水上出租車服務可以節省您一天的時間。';

  @override
  String get hotelMatchImpactWalkable => '步行去吃晚飯——在公園度過漫長的一天後，可以減少停車壓力。';

  @override
  String hotelMatchImpactDefault(String time) {
    return '將平均駕駛時間保持在 $time 左右，以便您的一天流程保持輕鬆。';
  }

  @override
  String get hotelMatchTradeoffLuxuryBudget => '高級度假村定價——房間預算更多，其他地方預算更少。';

  @override
  String get hotelMatchTradeoffCarNeeded => '您將依賴汽車或拼車服務，而不是步行到任何地方的基地。';

  @override
  String get hotelMatchTradeoffLessFamily => '與專門的家庭度假村相比，較少關注以兒童為中心的設施。';

  @override
  String get hotelMatchTradeoffLessRomantic => '主題公園的活力比安靜的情侶休養地還要多。';

  @override
  String get hotelMatchTradeoffDefault => '每次住宿都會有一些權衡——Luxora 選擇了這裡作為您的首要任務。';

  @override
  String hotelNearbyDefault(String neighborhood) {
    return '$neighborhood 周圍的餐飲和體驗。';
  }

  @override
  String get mapHotelIntelBannerTitle => '選擇合適的基地';

  @override
  String get mapHotelIntelBannerBody =>
      '您的酒店決定了駕車時間、日間流量以及就餐地點。 Luxora 可幫助您挑選 — 無預訂壓力。';

  @override
  String get mapHotelIntelBannerCta => '探索酒店智能';

  @override
  String get sponsorLuxoraRecommended => 'Luxora 推薦';

  @override
  String get sponsorBadgeFeaturedPartner => '特色合作夥伴';

  @override
  String get sponsorBadgeSponsored => '贊助';

  @override
  String get sponsorBadgePromoted => '晉升';

  @override
  String get sponsorBadgePartnerOffer => '合作夥伴優惠';

  @override
  String get sponsorCtaVisitWebsite => '訪問網站';

  @override
  String get sponsorCtaBookNow => '立即預訂';

  @override
  String get sponsorCtaCheckRates => '查看價格';

  @override
  String get sponsorCtaGetTickets => '獲取門票';

  @override
  String get sponsorCtaViewOffer => '查看報價';

  @override
  String get featuredStaysTitle => '特色住宿';

  @override
  String get featuredStaysSubtitle => '合作夥伴安置 — 與 Luxora 的有機酒店比賽分數分開。';

  @override
  String get featuredExperiencesTitle => '特色體驗';

  @override
  String get featuredExperiencesSubtitle => '根據您的心情推薦的推薦 — 始終貼上標籤，從不偽裝成 AI 排名。';

  @override
  String get featuredDiningTitle => '特色餐飲';

  @override
  String get featuredDiningSubtitle => 'Luxora 合作餐廳的亮點 — 您的有機寶石清單保持獨立。';

  @override
  String get featuredTicketPartnersTitle => '精選票務合作夥伴';

  @override
  String get featuredTicketPartnersSubtitle => '授權合作夥伴提供的優惠 — 與下面的自然節省進行比較。';

  @override
  String get featuredCityHomeTitle => '特色合作夥伴';

  @override
  String get featuredCityHomeSubtitle => '奧蘭多有用的合作夥伴選項 - 清晰標記，絕不會隱藏為人工智慧選擇。';

  @override
  String get dayFlowVibeFoodie => '美食家前衛';

  @override
  String get dayFlowVibeNightlife => '夜生活';

  @override
  String get dayFlowVibePoolside => '池畔';

  @override
  String get dayFlowVibeAdventure => '喜歡冒險';

  @override
  String get dayFlowVibeCulture => '文化';

  @override
  String get onboardStep5Title => 'Luxora 的核心';

  @override
  String get onboardStep5Subtitle => '你希望這趟旅行帶來什麼感覺？';

  @override
  String get onboardTripFeelHint => '日落晚餐、慢悠悠的早晨、和伴侶一起大笑…';

  @override
  String get onboardStepNameEyebrow => '你的故事從一個名字開始';

  @override
  String get onboardStepNameTitle => '我們應該如何稱呼這次旅行呢？';

  @override
  String get onboardStepNameSubtitle => 'Luxora 可以根據您的氛圍製作一個標題，或者輸入您自己的標題。';

  @override
  String get onboardTripNameLuxora => '讓 Luxora 命名吧';

  @override
  String get onboardTripNameYours => '我來命名它';

  @override
  String get onboardTripNameHint => '我們的春季周年紀念逃亡......';

  @override
  String onboardTripNameSuggested(String name) {
    return 'Luxora 建議：$name';
  }

  @override
  String get conciergeTripNameLabel => '行程名稱';

  @override
  String get moodRomantic => '浪漫';

  @override
  String get moodRelaxing => '放鬆';

  @override
  String get moodAdventurous => '冒險';

  @override
  String get moodLuxurious => '奢華';

  @override
  String get moodFamily => '家庭連結';

  @override
  String get moodSocial => '社交';

  @override
  String get moodNature => '自然導向';

  @override
  String get moodWellness => '康養靜修';

  @override
  String get moodFoodie => '美食體驗';

  @override
  String get catHiddenGems => '隱藏秘境';

  @override
  String get catLuxuryStay => '奢華宅度假';

  @override
  String get catBeaches => '海灘';

  @override
  String get catRooftop => '屋頂用餐';

  @override
  String get catSpas => '水療';

  @override
  String get catNightlife => '夜生活';

  @override
  String get catFamily => '家庭';

  @override
  String get catEco => '生態旅遊';

  @override
  String get catThemeParks => '主題公園';

  @override
  String get catRomantic => '浪漫出遊';

  @override
  String get catFood => '美食體驗';

  @override
  String get catSprings => '泉水';

  @override
  String get catIslands => '跳島';

  @override
  String get catInfluencer => '適合出片';

  @override
  String get placeCatBeach => '海灘';

  @override
  String get placeCatDining => '餐飲';

  @override
  String get placeCatNature => '自然';

  @override
  String get placeCatNightlife => '夜生活';

  @override
  String get placeCatWellness => '康養';

  @override
  String get placeCatFamily => '家庭';

  @override
  String get placeCatSprings => '泉水';

  @override
  String get placeCatRomantic => '浪漫';

  @override
  String get placeCatAdventure => '冒險';

  @override
  String get placeCatHotel => '酒店';

  @override
  String get styleLessCrowded => '人更少';

  @override
  String get styleLuxurySubtle => '奢華但不張揚';

  @override
  String get styleHiddenLuxury => '隱秘奢華';

  @override
  String get styleWalkable => '盡量可步行';

  @override
  String get styleSlowMornings => '慢節奏早晨';

  @override
  String get styleNoTraps => '避開遊客陷阱';

  @override
  String get styleNatureHeavy => '自然為主';

  @override
  String get styleNatureWellness => '只要自然與康養';

  @override
  String get styleAestheticDining => '高顏值餐飲';

  @override
  String get styleFamilyEasy => '適合家庭的輕鬆動線';

  @override
  String get paywallHeroEyebrow => '您的私人禮賓服務';

  @override
  String get paywallHeroHeadline => '不要浪費你的假期';

  @override
  String get paywallHeroSubheadline => 'Luxora  計劃了這次旅行，以便您可以享受它。';

  @override
  String get paywallEmotionalLine => '您已經在假期上花費了數千美元。不要把體驗留給機會。';

  @override
  String paywallHeadlineCouples(String cityName) {
    return '您的完美$cityName度假之旅從這裡開始。';
  }

  @override
  String paywallHeadlineFamily(String cityName) {
    return '花更少的時間規劃，花更多的時間在 $cityName 留下美好回憶。';
  }

  @override
  String paywallHeadlineLuxury(String cityName) {
    return '以不同的方式體驗$cityName。';
  }

  @override
  String paywallHeadlineAdventure(String cityName) {
    return '探索大多數遊客從未見過的$cityName。';
  }

  @override
  String paywallHeadlineFoodie(String cityName) {
    return '像當地人一樣品嚐$cityName。';
  }

  @override
  String get paywallWhatYouUnlock => '你解鎖什麼';

  @override
  String get paywallFeatureAiConcierge => '人工智慧禮賓';

  @override
  String get paywallFeatureItineraries => '個性化行程';

  @override
  String get paywallFeatureHiddenGems => '隱藏的寶石';

  @override
  String get paywallFeatureHotelIntel => '酒店情報';

  @override
  String get paywallFeatureTicketSavings => '智能門票節省';

  @override
  String get paywallFeatureWeatherConcierge => '天氣禮賓部';

  @override
  String get paywallFeatureCrowdIntel => '時機提示';

  @override
  String get paywallFeatureGpsNav => 'GPS導航';

  @override
  String get paywallFeatureLocalSecrets => '當地秘密';

  @override
  String get paywallFeatureDining => '餐飲推薦';

  @override
  String get paywallFeatureUnlimitedPlanning => '無限的城市規劃';

  @override
  String get paywallWhyTravelersUnlock => '為什麼旅行者解鎖Luxora';

  @override
  String get paywallBenefitSaveTimeTitle => '節省時間';

  @override
  String get paywallBenefitSaveTimeBody => '跳過數小時的研究和規劃。';

  @override
  String get paywallBenefitSaveMoneyTitle => '省錢';

  @override
  String get paywallBenefitSaveMoneyBody => '了解門票優惠、本地優惠和更明智的選擇。';

  @override
  String get paywallBenefitAvoidTrapsTitle => '避免旅遊陷阱';

  @override
  String get paywallBenefitAvoidTrapsBody => '尋找當地人真正推薦的體驗。';

  @override
  String get paywallBenefitTravelSmarterTitle => '更智慧的旅行';

  @override
  String get paywallBenefitTravelSmarterBody => '根據天氣、人群和您的旅行方式獲取建議。';

  @override
  String paywallValueStory(String cityName, String price) {
    return '每個城市包（包括奧蘭多的迪士尼和環球影城）解鎖價格為 $price。您將獲得 $cityName 的完整禮賓服務：行程、隱藏寶藏、酒店情報和無限 AI 指導。';
  }

  @override
  String get paywallRoiHook => '一頓糟糕的餐食、昂貴的門票或浪費的下午，都比這次一次性解鎖更貴。';

  @override
  String get paywallPeaceOfMindTitle => '內建安心保障';

  @override
  String get paywallPeaceOfMindBody =>
      '您不是在購買又一個訂閱。您是在購買更聰明的假期 — 落地前已規劃，旅途中持續支持。';

  @override
  String get paywallLockedPreviewTitle => '在禮賓部等候';

  @override
  String get paywallLockedPreviewSubtitle => '解鎖以揭示為您的旅行量身定制的路線和秘密。';

  @override
  String get paywallLockedDateNight => '浪漫約會之夜路線';

  @override
  String get paywallLockedHiddenLuxury => '隱藏的奢華體驗';

  @override
  String get paywallLockedVipSecrets => 'VIP 本地秘密';

  @override
  String get paywallLockedConciergeRecs => '禮賓建議';

  @override
  String get paywallLockedFamilyPlans => '家庭無壓力計劃';

  @override
  String get paywallLockedWeatherReroute => '天氣感知重新路由';

  @override
  String get paywallLockedHotelMatchmaker => '智能酒店紅娘';

  @override
  String paywallUnlockCityConcierge(String cityName) {
    return '解鎖 $cityName 禮賓服務';
  }

  @override
  String get paywallOneTimePurchase => '一次性購買';

  @override
  String get paywallNoSubscription => '沒有訂閱';

  @override
  String get paywallNoMonthlyFees => '無月費';

  @override
  String paywallLifetimeAccess(String cityName) {
    return '終身使用 $cityName';
  }

  @override
  String paywallFutureUpdatesIncluded(String cityName) {
    return '包含未來的 $cityName 更新';
  }

  @override
  String paywallMostVacationsCost(
    String cityName,
    String minUsd,
    String maxUsd,
  ) {
    return '大多數 $cityName 假期費用為 $minUsd–$maxUsd+';
  }

  @override
  String paywallLuxoraPriceLine(String price) {
    return '$price 一次';
  }

  @override
  String get paywallLessThanDinner => '比一頓假期晚餐的費用還要少。';

  @override
  String get paywallSocialProofTitle => '解鎖 Luxora 的旅行者';

  @override
  String get paywallSocialProofHeading => '落地前就值得';

  @override
  String get paywallReview1 => '“節省了我們數小時的計劃時間。”';

  @override
  String get paywallReview2 => '“發現了我們永遠不會發現的地方。”';

  @override
  String get paywallReview3 => '“僅為了隱藏的寶石就值得了。”';

  @override
  String paywallCtaUnlock(String cityName) {
    return '解鎖 $cityName 禮賓服務';
  }

  @override
  String get paywallContinueExploring => '繼續探索';

  @override
  String get paywallConciergePromise => '無訂閱 · 終身城市訪問';

  @override
  String get paywallRestorePurchases => '恢復購買';

  @override
  String get paywallRestorePreviewDisabled => '預覽模式下無法恢復購買 — 請使用完整版本測試恢復功能。';

  @override
  String get paywallPurchaseSuccess => '購買完成——您的禮賓服務已解鎖。';

  @override
  String get paywallPurchasePending => '完成購買...';

  @override
  String get paywallPurchaseFailed => '購買無法完成。請重試或恢復購買。';

  @override
  String get paywallPurchaseCanceled => '購買取消。';

  @override
  String get paywallRestoreComplete => '恢復購買。';

  @override
  String get paywallRestoreNone => '未找到該 Apple ID 或 Google 帳戶之前的購買記錄。';

  @override
  String get paywallStoreUnavailable => '此設備不支持 App Store 結算。';

  @override
  String get paywallProductUnavailable => '該包尚未在商店出售。';

  @override
  String get settingsUnlockConciergeTitle => '解鎖城市禮賓服務';

  @override
  String get settingsUnlockConciergeSubtitle => '一次性城市包——不是訂閱';

  @override
  String get settingsOpenConciergeSubtitle => '打開您的 AI 禮賓選項卡';

  @override
  String get weatherMiamiHumidityIndoor =>
      '今天濕度高。早点去海灘或泳池，然後在最熱的時候前往溫伍德或布里克爾的室內餐廳和畫廊。';

  @override
  String get weatherMiamiHeatAdvisory => '炎熱建議條件——輕質織物、保濕和戶外停留之間的遮陽休息。';

  @override
  String get weatherMiamiBeachMorning => '沙灘上有強烈的紫外線——塗防曬霜、戴帽子，中午之前的海灘時間。';

  @override
  String get weatherMiamiBoatWind => '風力增強——重新考慮乘船或遊艇活動；屋頂用餐可能仍然有效。';

  @override
  String weatherMiamiRainReroute(String indoorSpot) {
    return '前方有雨 — 將戶外計劃改為 $indoorSpot 或畫廊時間。';
  }

  @override
  String get weatherMiamiSunsetWaterfront => '日落看起來很強烈——海濱或屋頂可以看到西向的景色。';

  @override
  String get miamiBeachIntelTitle => '海灘情報';

  @override
  String miamiBeachBestTime(String time) {
    return '最佳時間：$time';
  }

  @override
  String get miamiBeachFamilyScore => '家庭';

  @override
  String get miamiBeachCrowdScore => '人群';

  @override
  String get miamiBeachPhotoScore => '照片';

  @override
  String get miamiBeachRomanceScore => '浪漫';

  @override
  String get miamiBeachSunsetScore => '日落';

  @override
  String miamiBeachParking(String level) {
    return '停車場：$level';
  }

  @override
  String get miamiNightlifeTitle => '夜生活禮賓部';

  @override
  String miamiNightlifeDressCode(String code) {
    return '著裝要求：$code';
  }

  @override
  String miamiNightlifeArrival(String time) {
    return '最佳到達時間：$time';
  }

  @override
  String get miamiNightlifeReservation => '建議預訂';

  @override
  String get miamiMoodRoutesTitle => '邁阿密風情路線';

  @override
  String get tampaBayMoodRoutesTitle => '坦帕灣心情路線';

  @override
  String get stAugustineMoodRoutesTitle => '聖奧古斯丁心情路線';

  @override
  String get naplesMoodRoutesTitle => '那不勒斯心情路線';

  @override
  String get destin30aMoodRoutesTitle => '德斯廷與 30A 心情路線';

  @override
  String get vegasMoodRoutesTitle => '拉斯維加斯心情路線';

  @override
  String miamiMoodRouteStart(String time) {
    return '在 $time 左右開始';
  }

  @override
  String get keysWaterIntelTitle => '水智能關鍵';

  @override
  String keysWaterBestTime(String time) {
    return '最佳窗口：$time';
  }

  @override
  String keysWaterTemp(String note) {
    return '水：$note';
  }

  @override
  String get keysWaterSnorkelScore => '通氣管';

  @override
  String get keysWaterDivingScore => '潛水';

  @override
  String get keysWaterBoatingScore => '船';

  @override
  String get keysWaterFishingScore => '魚';

  @override
  String get keysWaterWindScore => '風';

  @override
  String get keysWaterSunsetScore => '日落';

  @override
  String get keysWaterCrowdScore => '人群';

  @override
  String get keysMoodRoutesTitle => '基斯島航線';

  @override
  String keysMoodRouteStart(String time) {
    return '開始$time';
  }

  @override
  String get paywallHeadlineMiamiDefault => '體驗不同的邁阿密';

  @override
  String get paywallHeadlineMiamiWeekend => '不要浪費你的邁阿密週末';

  @override
  String get paywallOrlandoAddonsHeading => '主題公園包';

  @override
  String get paywallOrlandoBaseIncludes =>
      '奧蘭多解鎖包括餐飲、隱藏的寶石、酒店和非公園體驗。將迪士尼和環球影城的主題公園包添加在一起。';

  @override
  String get paywallAddonThemeParksTitle => '迪士尼與環球包';

  @override
  String get paywallAddonThemeParksSubtitle =>
      '華特迪士尼世界和奧蘭多環球影城——一次解鎖所有公園、優惠、路線和人群信息。';

  @override
  String paywallUnlockAddon(String packName, String price) {
    return '解鎖 $packName · $price';
  }

  @override
  String get paywallAddonUnlocked => '解鎖';

  @override
  String get paywallAddonRequiresOrlando => '需要先解鎖奧蘭多';

  @override
  String paywallUnlockAddonPack(String packName) {
    return '解鎖$packName';
  }

  @override
  String paywallCtaUnlockAddon(String packName) {
    return '解鎖$packName';
  }

  @override
  String get orlandoThemeParksPromptTitle => '解鎖奧蘭多迪士尼和環球影城？';

  @override
  String get orlandoThemeParksPromptBody =>
      '添加華特迪士尼世界和奧蘭多環球影城的主題公園包 - 一次解鎖所有公園、門票優惠、路線和人群信息。';

  @override
  String orlandoThemeParksPromptUnlock(String price) {
    return '解鎖·$price';
  }

  @override
  String get orlandoThemeParksPromptNotNow => '現在不要';

  @override
  String get onboardV2Eyebrow => '讓我們一起設計您的完美旅程';

  @override
  String get onboardV2StepTravelerEyebrow => '步驟1';

  @override
  String get onboardV2StepTravelerTitle => '你和誰一起旅行？';

  @override
  String get onboardV2StepTravelerSubtitle => 'Luxora 為您的船員量身定制住宿、餐飲和節奏。';

  @override
  String get onboardV2ChildrenLabel => '孩子出行？';

  @override
  String get onboardV2StepStyleEyebrow => '步驟2';

  @override
  String get onboardV2StepStyleTitle => '您正在尋找什麼樣的旅行？';

  @override
  String get onboardV2StepStyleSubtitle => '選擇一切讓你興奮的事情。';

  @override
  String get onboardV2StepHotelEyebrow => '步驟3';

  @override
  String get onboardV2StepHotelTitle => '您想入住什麼類型的地方？';

  @override
  String get onboardV2StepHotelSubtitle => '我們將搭配精品寶石和度假村標誌。';

  @override
  String get onboardV2HotelBudgetLabel => '酒店預算';

  @override
  String get onboardV2HotelAmenitiesLabel => '必備設施';

  @override
  String get onboardV2StepFoodEyebrow => '步驟4';

  @override
  String get onboardV2StepFoodTitle => '您喜歡什麼類型的餐廳？';

  @override
  String get onboardV2StepFoodSubtitle => '美食和用餐風格——選擇您喜歡的一切。';

  @override
  String get onboardV2CuisineLabel => '菜品種類';

  @override
  String get onboardV2DiningStyleLabel => '餐飲風格';

  @override
  String get onboardV2StepPaceEyebrow => '步驟5';

  @override
  String get onboardV2StepPaceTitle => '您希望您的日子如何計劃？';

  @override
  String get onboardV2StepPaceSubtitle => '輕鬆的早晨或充實的冒險——您可以選擇。';

  @override
  String get onboardV2PaceRelaxedTitle => '輕鬆';

  @override
  String get onboardV2PaceRelaxedBody => '每天 2-3 次活動';

  @override
  String get onboardV2PaceBalancedTitle => '均衡';

  @override
  String get onboardV2PaceBalancedBody => '每天 4-5 次活動';

  @override
  String get onboardV2PacePackedTitle => '打包好的';

  @override
  String get onboardV2PacePackedBody => '每天最大化';

  @override
  String get onboardV2StepGoalsEyebrow => '步驟6';

  @override
  String get onboardV2StepGoalsTitle => '這次旅行最重要的是什麼？';

  @override
  String get onboardV2StepGoalsSubtitle => '選擇最多五個優先級。';

  @override
  String get onboardV2StepExperienceEyebrow => '步驟7';

  @override
  String get onboardV2StepExperienceTitle => '您會享受哪些體驗？';

  @override
  String get onboardV2StepExperienceSubtitle => '我們會將這些融入您的行程中。';

  @override
  String get onboardV2StepAvoidEyebrow => '步驟8';

  @override
  String get onboardV2StepAvoidTitle => '您希望避免什麼？';

  @override
  String get onboardV2StepAvoidSubtitle => 'Luxora 會避開那些讓您的旅行精疲力盡的事情。';

  @override
  String get onboardV2StepEmotionEyebrow => '步驟9';

  @override
  String get onboardV2StepEmotionTitle => '是什麼讓這次旅行感到成功？';

  @override
  String get onboardV2StepEmotionSubtitle => '選擇一種主要感覺。';

  @override
  String get onboardV2StepSummaryEyebrow => 'LUXORA';

  @override
  String onboardV2StepSummaryTitle(String name) {
    return '太好了，$name。';
  }

  @override
  String get onboardV2StepSummarySubtitle =>
      '我了解了一些你的旅行風格。\n\n現在我會根據你的偏好推薦地點、體驗、餐廳和隱藏寶藏。\n\n每條推薦都專為你定制。\n\n看看我們能發現什麼。';

  @override
  String get onboardSummaryHotels => '酒店';

  @override
  String get onboardSummaryRestaurants => '餐廳';

  @override
  String get onboardSummaryHiddenGems => '隱藏的寶石';

  @override
  String get onboardSummaryExperiences => '經驗';

  @override
  String get onboardSummaryHotelDefault => '符合您預算的精選住宿';

  @override
  String onboardSummaryHotelType(String type) {
    return '$type 停留';
  }

  @override
  String get onboardSummaryRooftopDining => '屋頂用餐體驗';

  @override
  String onboardSummaryCuisine(String cuisine) {
    return '最喜歡的 $cuisine';
  }

  @override
  String onboardSummaryPace(String pace) {
    return '$pace 每日配速';
  }

  @override
  String get onboardSummaryRomantic => '浪漫的日落體驗';

  @override
  String onboardSummaryEmotion(String emotion) {
    return '以 $emotion 為中心的旅程';
  }

  @override
  String get onboardSummaryPremiumGems => '優質隱藏寶石';

  @override
  String get agendaSuggestionsForYou => '為您挑選的';

  @override
  String get agendaSuggestionsAlternates => '也很棒';

  @override
  String get agendaSuggestionsBrowseAll => '瀏覽全部';

  @override
  String get onboardPrefTravelerSolo => '獨奏';

  @override
  String get onboardPrefTravelerCouple => '夫妻';

  @override
  String get onboardPrefTravelerFamily => '家庭';

  @override
  String get onboardPrefTravelerFriends => '朋友們';

  @override
  String get onboardPrefTravelerBusiness => '商業';

  @override
  String get onboardPrefChildrenNone => '沒有孩子';

  @override
  String get onboardPrefChildrenToddlers => '幼兒';

  @override
  String get onboardPrefChildrenElementary => '小學生年齡';

  @override
  String get onboardPrefChildrenTeenagers => '青少年';

  @override
  String get onboardPrefStyleLuxury => '奢華';

  @override
  String get onboardPrefStyleRelaxation => '松弛';

  @override
  String get onboardPrefStyleAdventure => '冒險';

  @override
  String get onboardPrefStyleThemeParks => '主題公園';

  @override
  String get onboardPrefStyleFoodie => '美食家';

  @override
  String get onboardPrefStyleNightlife => '夜生活';

  @override
  String get onboardPrefStyleRomance => '浪漫';

  @override
  String get onboardPrefStyleShopping => '購物';

  @override
  String get onboardPrefStyleBeaches => '海灘';

  @override
  String get onboardPrefStyleWellness => '健康';

  @override
  String get onboardPrefStyleNature => '自然';

  @override
  String get onboardPrefStylePhotography => '攝影';

  @override
  String get onboardPrefStyleHiddenGems => '隱藏的寶石';

  @override
  String get onboardPrefStyleFamilyActivities => '家庭活動';

  @override
  String get onboardPrefStyleLocalExperiences => '當地體驗';

  @override
  String get onboardPrefStyleEntertainment => '娛樂';

  @override
  String get onboardPrefHotelLuxuryResort => '豪華度假村';

  @override
  String get onboardPrefHotelBoutique => '精品酒店';

  @override
  String get onboardPrefHotelFamilyResort => '家庭度假村';

  @override
  String get onboardPrefHotelBudgetFriendly => '預算友好';

  @override
  String get onboardPrefHotelAdultsOnly => '僅限成人';

  @override
  String get onboardPrefHotelSpaResort => '溫泉度假村';

  @override
  String get onboardPrefHotelBeachfront => '海濱';

  @override
  String get onboardPrefHotelDowntown => '市中心';

  @override
  String get onboardPrefHotelWalkable => '適合步行的區域';

  @override
  String get onboardPrefHotelThemeParkArea => '主題公園區';

  @override
  String get onboardPrefHotelModern => '現代酒店';

  @override
  String get onboardPrefHotelHistoric => '歷史悠久的酒店';

  @override
  String get onboardPrefBudgetOne => '\$';

  @override
  String get onboardPrefBudgetTwo => '\$\$';

  @override
  String get onboardPrefBudgetThree => '\$\$\$';

  @override
  String get onboardPrefBudgetFour => '\$\$\$\$';

  @override
  String get onboardPrefAmenityPool => '游泳池';

  @override
  String get onboardPrefAmenitySpa => '溫泉';

  @override
  String get onboardPrefAmenityGym => '健身房';

  @override
  String get onboardPrefAmenityBreakfast => '免費早餐';

  @override
  String get onboardPrefAmenityOceanView => '海景房';

  @override
  String get onboardPrefAmenityBalcony => '陽台';

  @override
  String get onboardPrefAmenityKitchen => '廚房';

  @override
  String get onboardPrefAmenityShuttle => '班車服務';

  @override
  String get onboardPrefAmenityPetFriendly => '允許攜帶寵物';

  @override
  String get onboardPrefCuisineAmerican => '美國料理';

  @override
  String get onboardPrefCuisineItalian => '義大利料理';

  @override
  String get onboardPrefCuisineMexican => '墨西哥料理';

  @override
  String get onboardPrefCuisineSeafood => '海鮮';

  @override
  String get onboardPrefCuisineSteakhouse => '牛排館';

  @override
  String get onboardPrefCuisineSushi => '壽司';

  @override
  String get onboardPrefCuisineCuban => '古巴料理';

  @override
  String get onboardPrefCuisineMediterranean => '地中海料理';

  @override
  String get onboardPrefCuisineAsian => '亞洲料理';

  @override
  String get onboardPrefCuisineBbq => '燒烤';

  @override
  String get onboardPrefCuisineFineDining => '精緻餐飲';

  @override
  String get onboardPrefCuisineLocalFavorites => '當地最愛';

  @override
  String get onboardPrefCuisineFoodTrucks => '餐車';

  @override
  String get onboardPrefCuisineRooftop => '屋頂用餐';

  @override
  String get onboardPrefCuisineBrunch => '早午餐';

  @override
  String get onboardPrefCuisineDessert => '甜點';

  @override
  String get onboardPrefDiningQuick => '快速服務';

  @override
  String get onboardPrefDiningCasual => '休閒餐飲';

  @override
  String get onboardPrefDiningFamily => '適合家庭';

  @override
  String get onboardPrefDiningDateNight => '約會之夜';

  @override
  String get onboardPrefDiningFine => '精緻餐飲';

  @override
  String get onboardPrefDiningWaterfront => '海濱';

  @override
  String get onboardPrefDiningHiddenGems => '隱藏的寶石';

  @override
  String get onboardPrefDiningLocal => '當地最愛';

  @override
  String get onboardPrefGoalMakeMemories => '留下回憶';

  @override
  String get onboardPrefGoalSaveMoney => '省錢';

  @override
  String get onboardPrefGoalAvoidCrowds => '避開人群';

  @override
  String get onboardPrefGoalLuxury => '奢華體驗';

  @override
  String get onboardPrefGoalBestFood => '最佳美食';

  @override
  String get onboardPrefGoalHiddenGems => '隱藏的寶石';

  @override
  String get onboardPrefGoalRelaxation => '放鬆';

  @override
  String get onboardPrefGoalAdventure => '冒險';

  @override
  String get onboardPrefGoalBestPhotos => '最佳照片';

  @override
  String get onboardPrefGoalFamilyTime => '家庭時光';

  @override
  String get onboardPrefGoalRomance => '浪漫';

  @override
  String get onboardPrefGoalNightlife => '夜生活';

  @override
  String get onboardPrefGoalLocal => '當地體驗';

  @override
  String get onboardPrefGoalStressFree => '無壓力的規劃';

  @override
  String get onboardPrefExpBoatTours => '乘船遊覽';

  @override
  String get onboardPrefExpSunsetCruises => '日落巡航';

  @override
  String get onboardPrefExpAirboat => '汽船之旅';

  @override
  String get onboardPrefExpThemeParks => '主題公園';

  @override
  String get onboardPrefExpMuseums => '博物館';

  @override
  String get onboardPrefExpLiveShows => '現場表演';

  @override
  String get onboardPrefExpSpas => '水療中心';

  @override
  String get onboardPrefExpShopping => '購物';

  @override
  String get onboardPrefExpWaterParks => '水上樂園';

  @override
  String get onboardPrefExpGolf => '高爾夫球';

  @override
  String get onboardPrefExpFishing => '釣魚';

  @override
  String get onboardPrefExpKayaking => '皮划艇';

  @override
  String get onboardPrefExpSnorkeling => '浮潛';

  @override
  String get onboardPrefExpRooftopBars => '屋頂酒吧';

  @override
  String get onboardPrefExpNightclubs => '夜總會';

  @override
  String get onboardPrefExpWildlife => '野生動物體驗';

  @override
  String get onboardPrefExpFoodTours => '美食之旅';

  @override
  String get onboardPrefExpScenicDrives => '風景駕車';

  @override
  String get onboardPrefAvoidCrowds => '人群';

  @override
  String get onboardPrefAvoidLongLines => '排長隊';

  @override
  String get onboardPrefAvoidExpensiveRestaurants => '昂貴的餐廳';

  @override
  String get onboardPrefAvoidWalking => '長距離行走';

  @override
  String get onboardPrefAvoidNightlife => '夜生活';

  @override
  String get onboardPrefAvoidDriving => '駕駛';

  @override
  String get onboardPrefAvoidTouristTraps => '旅遊陷阱';

  @override
  String get onboardPrefAvoidEarlyMornings => '清晨';

  @override
  String get onboardPrefAvoidLateNights => '深夜';

  @override
  String get onboardPrefAvoidFamilyAttractions => '家庭景點';

  @override
  String get onboardPrefAvoidThemeParks => '主題公園';

  @override
  String get onboardPrefEmotionRelaxed => '輕鬆';

  @override
  String get onboardPrefEmotionExcited => '興奮的';

  @override
  String get onboardPrefEmotionAdventurous => '喜歡冒險';

  @override
  String get onboardPrefEmotionRomantic => '浪漫的';

  @override
  String get onboardPrefEmotionLuxurious => '豪華';

  @override
  String get onboardPrefEmotionFamilyFocused => '以家庭為中心';

  @override
  String get onboardPrefEmotionMemorable => '難忘';

  @override
  String get onboardPrefEmotionStressFree => '無壓力';

  @override
  String get onboardPrefEmotionInspiring => '鼓舞人心';

  @override
  String get onboardPrefPaceSlow => '輕鬆';

  @override
  String get onboardPrefPaceBalanced => '均衡';

  @override
  String get onboardPrefPacePacked => '包裝好的';

  @override
  String get onboardSummaryHiddenGemsInsight => '隱藏的當地餐廳和瑰寶';

  @override
  String get onboardBuildFailedHint => '我們已保存您的偏好，但行程需要再考慮一下。拉動以刷新議程或打開禮賓服務。';

  @override
  String get onboardV2ChildrenSubtitle => '選擇所有適用的年齡組。';

  @override
  String get onboardTravelerNameEyebrow => '首先要事';

  @override
  String get onboardTravelerNameTitle => 'Luxora 應該怎麼稱呼您？';

  @override
  String get onboardTravelerNameSubtitle => '您的名字就足夠了——Luxora 會在你們聊天時使用它。';

  @override
  String get onboardTravelerNameLabel => '你的名字';

  @override
  String get onboardTravelerNameHint => '例如瑪麗亞';

  @override
  String conciergeWelcomeNamed(String name) {
    return '歡迎你，$name。\n\n選擇一個提示，或描述你希望這趟旅行帶來的感受。';
  }

  @override
  String conciergeWelcomeWarmNamed(String name) {
    return '$name，告訴我你希望這趟旅行是什麼感覺。我會圍繞這種感覺安排這一天。';
  }

  @override
  String get onboardWelcomeEyebrow => 'LUXORA';

  @override
  String get onboardWelcomeTitle => '你好，我是 Luxora。';

  @override
  String get onboardWelcomeTagline => '你的私人旅行禮賓。';

  @override
  String get onboardWelcomeBody =>
      '我幫你發現精彩地點、避開遊客陷阱，打造值得銘記多年的假期。\n\n讓我們開始規劃難忘的旅程。';

  @override
  String get onboardWelcomeCta => '開始我的旅程';

  @override
  String get onboardLuxoraGuideBody =>
      '從此刻起，我會在每一步為你指引。\n\n無論是隱藏寶藏、美食、難忘體驗，還是輕鬆無壓力的假期——我都在。';

  @override
  String get onboardLuxoraReplyClosing => '一起創造你的完美冒險。';

  @override
  String onboardBuildingTitle(String name) {
    return '太棒了，$name。';
  }

  @override
  String get onboardBuildingBody =>
      '我正在根據你的旅行風格、興趣、節奏、餐飲偏好和度假目標打造個性化行程。\n\n這可能需要一點時間。';

  @override
  String get onboardBuildingTagline => '好假期靠偶然。\n\n精彩假期靠計劃。';

  @override
  String get onboardItineraryReadyTitle => '你的冒險已就緒。';

  @override
  String get onboardItineraryReadyBody =>
      '我精心挑選了與你描述之旅匹配的體驗、餐廳、景點和隱藏寶藏。\n\n當然，我們隨時都可以調整。\n\n最好的假期會在進行中不斷演變。';

  @override
  String weatherRerouteLuxoraIntro(String name) {
    return '$name，天氣可能會影響今天部分計劃。';
  }

  @override
  String get weatherRerouteLuxoraClosing => '有時意外會創造最好的回憶。';

  @override
  String rightNowLuxoraIntro(String name) {
    return '$name，根據你的位置、當前天氣和偏好——我現在會推薦這個。';
  }

  @override
  String get rightNowLuxoraClosing => '相信我的判斷。\n\n你會喜歡的。';

  @override
  String paywallPersonalPitch(String name, String cityName) {
    return '$name，你的個性化度假計劃正在成形。\n\n第1天已就緒。\n\n其餘旅程在等待。\n\n解鎖 $cityName Concierge，獲取完整行程、隱藏寶藏、本地秘密、天氣智能和無限禮賓指導。\n\n讓這次度假難忘。';
  }

  @override
  String get onboardLuxoraReplyEyebrow => '盧克索拉';

  @override
  String onboardLuxoraReplyTitle(String name) {
    return '很高興認識你，$name。';
  }

  @override
  String onboardLuxoraGuideNamed(String name) {
    return '從此刻起，我會在每一步為你指引。\n\n無論是隱藏寶藏、美食、難忘體驗，還是輕鬆無壓力的假期——我都在。';
  }

  @override
  String get onboardLuxoraItineraryPromise => '一起創造你的完美冒險。';

  @override
  String get onboardReturningEyebrow => '歡迎回來';

  @override
  String onboardReturningTitle(String name) {
    return '歡迎回來，$name。';
  }

  @override
  String get onboardReturningTitleGeneric => '歡迎回來。';

  @override
  String get onboardReturningSubtitle =>
      '準備好繼續冒險了嗎？\n\n我已保存你的偏好、喜愛地點和旅行計劃，可以從上次繼續。\n\n看看今天有什麼在等你。';

  @override
  String get todayPlanSectionTitle => '今天的計劃';

  @override
  String get todayNextActivityLabel => '接下來';

  @override
  String get todayStaysDiningSection => '住宿和餐飲精選';

  @override
  String get todayStaysDiningCollapsedHint => '酒店和餐廳創意 — 點擊即可擴展';

  @override
  String get todayPlanDetailsTitle => '完整日程';

  @override
  String todayPlanStopCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 今天停止',
      one: '1 stop today',
    );
    return '$_temp0';
  }

  @override
  String todayDayHeading(int day) {
    return '第 $day 天';
  }

  @override
  String get todayHappeningNowLabel => '正在進行';

  @override
  String get todayPlanComplete => '今日行程已完成';

  @override
  String todayStartsIn(String duration) {
    return '$duration後開始';
  }

  @override
  String get todayRainRerouteTitle => '天氣改道';

  @override
  String get todayExtrasSection => '門票與分享';

  @override
  String get todayExtrasCollapsedHint => '優惠、分享卡等';

  @override
  String freemiumVacationTitle(String cityName) {
    return '您的$cityName假期';
  }

  @override
  String get freemiumDay1Ready => '✓ 第 1 天已就緒';

  @override
  String get freemiumUnlockFullPlan => '解鎖完整假期計劃';

  @override
  String freemiumLockedDayConcierge(int day) {
    return '第 $day 天 · 禮賓優化';
  }

  @override
  String get freemiumLockedDayGems => '第 3 天 · 隱藏寶石路線';

  @override
  String get freemiumLockedDayWeather => '第 4 天 · 天氣感知規劃';

  @override
  String get freemiumLockedDayDeparture => '第 5 天 · 離境策略';

  @override
  String freemiumConciergeRemaining(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '還剩 $count 個免費問題',
      one: '1 free question remaining',
    );
    return '$_temp0';
  }

  @override
  String get freemiumConciergeLimitReached => '已達免費禮賓上限 — 解鎖無限規劃。';

  @override
  String freemiumLockedHotels(int count) {
    return '🔒 還有 $count+ 家酒店';
  }

  @override
  String freemiumLockedRestaurants(int count) {
    return '🔒 還有 $count+ 家餐廳';
  }

  @override
  String freemiumLockedGems(int count) {
    return '🔒 還有 $count+ 個隱藏寶石';
  }

  @override
  String freemiumLockedSecrets(int count) {
    return '🔒 還有 $count+ 個當地秘密';
  }

  @override
  String freemiumLockedExperiences(int count) {
    return '🔒 還有 $count+ 個體驗';
  }

  @override
  String get freemiumLockedAttractions => '🔒 更多景點可用';

  @override
  String freemiumUnlockExplore(String cityName) {
    return '解鎖$cityName Concierge以繼續探索。';
  }

  @override
  String freemiumUnlockConcierge(String cityName) {
    return '解鎖$cityName Concierge';
  }

  @override
  String freemiumHeadlineDayTwoPlus(String cityName) {
    return '接下來的日程已就緒 — 解鎖完整$cityName計劃。';
  }

  @override
  String get freemiumHeadlineConciergeLimit => '無限禮賓訪問，繼續規劃行程。';

  @override
  String freemiumHeadlineHotels(String cityName) {
    return '解鎖$cityName Concierge查看全部住宿推薦。';
  }

  @override
  String freemiumHeadlineRestaurants(String cityName) {
    return '解鎖$cityName完整餐廳合集。';
  }

  @override
  String get freemiumHeadlineGems => '當地精選與隱藏寶石等你發現。';

  @override
  String get freemiumHeadlineSecrets => '解鎖居民才知的時段與停車秘訣。';

  @override
  String freemiumHeadlineExperiences(String cityName) {
    return '解鎖$cityName全區域精選體驗。';
  }

  @override
  String get freemiumHeadlineAttractions => '解鎖完整景點合集。';

  @override
  String get freemiumHeadlineHotelMatchmaker => '解鎖 Hotel Intelligence 比較所有住宿。';

  @override
  String get freemiumHeadlineFullItinerary => '解鎖完整假期計劃。';

  @override
  String get freemiumLocalSecretsTitle => '當地秘密';

  @override
  String get freemiumLocalSecretsSubtitle => '當地人私藏的時間、停車與觀景點。';

  @override
  String get onboardNeedChoiceHint => '請至少選擇一項後再繼續。';

  @override
  String get navHome => '首頁';

  @override
  String get navExplore => '探索';

  @override
  String get homeEyebrow => '下一段體驗正在等你';

  @override
  String get homeHeadline => '發現非凡。';

  @override
  String homeSubtitle(String cityName) {
    return '按你的方式體驗$cityName。';
  }

  @override
  String get homeAskLuxora => '詢問 Luxora';

  @override
  String get homeAskHint => '你想去哪裡？';

  @override
  String get homeDining => '餐飲';

  @override
  String get homeStays => '住宿';

  @override
  String get homeNearby => '附近';

  @override
  String get homeToday => '今天';

  @override
  String get homeHandpicked => '為你精選';

  @override
  String get homeExceptionalDining => '出色餐飲';

  @override
  String get homeHiddenGems => '隱藏亮點';

  @override
  String get homeUpNext => '下一站';

  @override
  String get homeOpenToday => '打開今天';

  @override
  String exploreKicker(String cityName) {
    return '探索 · $cityName';
  }

  @override
  String get exploreHeadline => '先找到感覺，再找到地方。';

  @override
  String get exploreOpenMap => '打開地圖';

  @override
  String exploreOpenMapCity(String cityName) {
    return '打開$cityName地圖';
  }

  @override
  String get exploreShowLiveDiscovery => '顯示即時發現';

  @override
  String get exploreHideLiveDiscovery => '返回精選地點';

  @override
  String get homeMorningEyebrow => '今天上午';

  @override
  String get homeAfternoonEyebrow => '今天下午';

  @override
  String get homeEveningEyebrow => '今晚';

  @override
  String get homeDaypartMorning => '上午';

  @override
  String get homeDaypartAfternoon => '下午';

  @override
  String get homeDaypartEvening => '晚上';

  @override
  String get homeRightNow => '此刻';

  @override
  String homeDaypartTitle(String cityName, String daypart) {
    return '你的$cityName$daypart';
  }

  @override
  String get homeRightNowFallback => '即時天氣與已核驗的目的地情報會顯示在這裡。';

  @override
  String homeRightNowWeather(String weatherLine) {
    return '$weatherLine · 僅顯示已核驗內容';
  }

  @override
  String get homeStayIntel => '住宿 · 酒店情報';

  @override
  String get homeNearbyIntel => '附近 · 地圖與路線';

  @override
  String get homeOpenMap => '打開地圖';

  @override
  String homeResumeTrip(String tripTitle) {
    return '繼續$tripTitle';
  }

  @override
  String get homeVerifiedSavings => '已核驗優惠';

  @override
  String homeSavingsCount(int count) {
    return '此目的地有 $count 條已核驗優惠';
  }

  @override
  String get restaurantCollectionsTitle => '精選合集';

  @override
  String get restaurantCollectionRomantic => '浪漫用餐';

  @override
  String get restaurantCollectionLocalFavorites => '在地人氣';

  @override
  String get restaurantCollectionFamily => '家庭用餐';

  @override
  String get restaurantCollectionFineDining => '高級餐飲';

  @override
  String get restaurantCollectionBudget => '經濟用餐';

  @override
  String get restaurantCollectionDaypart => '適合此時段';

  @override
  String get restaurantVerifiedClosed => '已核實關閉 — 不推薦';

  @override
  String get restaurantHoursUnverified => '營業時間尚未獨立核驗';

  @override
  String get exploreSectionAttractions => '景點';

  @override
  String get exploreSectionHiddenGems => '隱藏亮點';

  @override
  String get exploreSectionEntertainment => '娛樂';

  @override
  String get exploreSectionOutdoor => '戶外';

  @override
  String get exploreSectionNightlife => '夜生活';

  @override
  String get exploreSectionDining => '餐飲';

  @override
  String exploreSectionDestination(String cityName) {
    return '$cityName 發現';
  }

  @override
  String get exploreSectionLiveIntel => '即時發現';

  @override
  String get savingsCenterExploreCta => '探索此目的地';

  @override
  String get mapToolsTitle => '地圖工具';

  @override
  String get mapIntelTitle => '天氣、圖層與當日資訊';

  @override
  String get tripClosedVenueFlag => '此已儲存站點已永久關閉。';

  @override
  String get tripClosedVenueUnchanged => '行程未被更改。如需替換，請查看已核驗的替代選項。';

  @override
  String tripClosedVenueAlternative(String name) {
    return '查看替代：$name';
  }

  @override
  String get weatherForecastHorizonNote => '可靠預報僅涵蓋今天和明天。';

  @override
  String get conciergeTripTools => '行程工具';

  @override
  String get conciergeNewConversation => '新對話';

  @override
  String get conciergeConversationHistory => '對話紀錄';

  @override
  String get conciergeClearConversation => '清除對話';

  @override
  String get conciergeClearConfirmTitle => '清除這次對話？';

  @override
  String get conciergeClearConfirmBody => '這會開始新的禮賓對話。已儲存的行程、偏好、收藏和剩餘免費提問都會保留。';

  @override
  String get conciergeClearConfirmAction => '清除';

  @override
  String get conciergeDeleteConversation => '刪除對話';

  @override
  String get conciergeStopSpeaking => '停止朗讀';

  @override
  String get conciergeMutePlayback => '靜音播放';

  @override
  String get conciergeUnmutePlayback => '取消靜音';

  @override
  String get conciergeReplayResponse => '重播回覆';

  @override
  String get conciergeHistoryEmpty => '還沒有儲存的對話。';

  @override
  String conciergeLandingMorning(String destination) {
    return '$destination，早安。';
  }

  @override
  String conciergeLandingAfternoon(String destination) {
    return '$destination，午安。';
  }

  @override
  String conciergeLandingEvening(String destination) {
    return '$destination，晚安。';
  }

  @override
  String conciergeLandingNamed(String name, String greeting) {
    return '$name，$greeting';
  }

  @override
  String get conciergeScreenTitle => '你的禮賓';

  @override
  String conciergeAskDestination(String destination) {
    return '怎樣才能讓你在$destination的時光變得非凡？';
  }

  @override
  String get conciergeTapToSpeak => '點按說話 · 我在這裡';

  @override
  String get conciergeInspirationEyebrow => '一點靈感';

  @override
  String get conciergeInspirationDinner => '找一處美妙的晚餐地點';

  @override
  String get conciergeInspirationRomantic => '安排一個浪漫的夜晚';

  @override
  String get conciergeInspirationUnexpected => '發現一些意想不到的事物';

  @override
  String get conciergeTripToolsPreferences => '行程工具與偏好';

  @override
  String get conciergeAskAnything => '問我任何事…';
}
