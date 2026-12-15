import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import 'package:luxora_ai/l10n/luxora_l10n_ext.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/city_pack_registry.dart';
import 'package:luxora_ai/services/concierge_ticket_sync.dart';
import 'package:luxora_ai/services/my_savings_store.dart';
import 'package:luxora_ai/services/savings_telemetry_service.dart';
import 'package:luxora_ai/services/savings_wallet_service.dart';
import 'package:luxora_ai/services/trip_profile_store.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/util/lux_snack_bar.dart';

/// Full offer detail — only verified fields; coupon vs informational clearly labeled.
Future<void> showSavingsOfferDetailSheet(
  BuildContext context, {
  required TicketDeal deal,
}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: LuxColors.gemSurface,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (ctx) => _SavingsOfferDetailBody(deal: deal),
  );
}

class _SavingsOfferDetailBody extends StatefulWidget {
  const _SavingsOfferDetailBody({required this.deal});
  final TicketDeal deal;

  @override
  State<_SavingsOfferDetailBody> createState() =>
      _SavingsOfferDetailBodyState();
}

class _SavingsOfferDetailBodyState extends State<_SavingsOfferDetailBody> {
  bool _saved = false;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    unawaited(_boot());
  }

  Future<void> _boot() async {
    await MySavingsStore.instance.load();
    final saved = await MySavingsStore.instance.isSaved(widget.deal.id);
    final cityId = CityPackRegistry.instance.active.cityId;
    unawaited(SavingsTelemetryService.record(
      kind: 'offer_view',
      cityId: cityId,
      offerId: widget.deal.id,
    ));
    if (mounted) setState(() => _saved = saved);
  }

  String get _cityId =>
      widget.deal.cityId ?? CityPackRegistry.instance.active.cityId;

  @override
  Widget build(BuildContext context) {
    final deal = widget.deal;
    final locale = Localizations.localeOf(context).toLanguageTag();
    final expires = DateFormat.yMMMd(locale).format(deal.expiresAt.toLocal());
    final verified = deal.lastVerifiedAt != null
        ? DateFormat.yMMMd(locale).format(deal.lastVerifiedAt!.toLocal())
        : null;

    return DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.88,
      minChildSize: 0.45,
      maxChildSize: 0.95,
      builder: (context, scroll) {
        return ListView(
          controller: scroll,
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 32),
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: 14),
                decoration: BoxDecoration(
                  color: LuxColors.stone500,
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
            Text(
              deal.displayMerchant,
              style: const TextStyle(
                color: LuxColors.gold,
                fontWeight: FontWeight.w700,
                fontSize: 13,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              deal.title,
              style: const TextStyle(
                color: LuxColors.cream,
                fontWeight: FontWeight.w800,
                fontSize: 22,
                height: 1.25,
              ),
            ),
            if (deal.offerDescription != null &&
                deal.offerDescription!.trim().isNotEmpty) ...[
              const SizedBox(height: 8),
              Text(
                deal.offerDescription!,
                style: TextStyle(
                  color: LuxColors.cream.withValues(alpha: 0.8),
                  height: 1.4,
                ),
              ),
            ],
            const SizedBox(height: 14),
            _row(Icons.verified_outlined, deal.verifiedBenefitLabel),
            if (deal.location != null)
              _row(Icons.place_outlined, deal.location!),
            if (deal.promoCode != null) ...[
              _row(
                Icons.confirmation_number_outlined,
                context.l10n.savingsOfferCodeLabel(deal.promoCode!),
              ),
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton(
                  onPressed: () async {
                    await Clipboard.setData(ClipboardData(text: deal.promoCode!));
                    if (!context.mounted) return;
                    LuxSnackBar.show(
                      context,
                      message: context.l10n.savingsOfferPromoCopied,
                    );
                  },
                  child: Text(context.l10n.savingsOfferCopyCode),
                ),
              ),
            ],
            if (deal.eligibility != null)
              _row(
                Icons.badge_outlined,
                deal.requiresEligibilityConfirm
                    ? context.l10n
                        .savingsOfferEligibilityConfirm(deal.eligibility!)
                    : context.l10n.savingsOfferEligibility(deal.eligibility!),
              ),
            if (deal.restrictionsNote != null)
              _row(Icons.info_outline, deal.restrictionsNote!),
            if (deal.blackoutDates != null)
              _row(
                Icons.event_busy_outlined,
                context.l10n.savingsOfferBlackouts(deal.blackoutDates!),
              ),
            _row(
              Icons.event_outlined,
              context.l10n.savingsOfferExpires(expires),
            ),
            if (verified != null)
              _row(
                Icons.update,
                context.l10n.savingsOfferVerified(verified),
              ),
            if (deal.merchantConfirmed)
              _row(Icons.mail_outline, context.l10n.savingsOfferMerchantConfirmed),
            if (deal.isPermanentAmenity)
              _row(
                Icons.local_parking_outlined,
                context.l10n.savingsOfferPermanentAmenity,
              ),
            if (deal.hasMerchantCoupon)
              _row(
                Icons.picture_as_pdf_outlined,
                context.l10n.savingsOfferMerchantCouponAvailable,
              )
            else
              _row(
                Icons.description_outlined,
                context.l10n.savingsOfferInformationalSummary,
              ),
            const SizedBox(height: 18),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _chip(
                  _saved
                      ? context.l10n.savingsOfferSaved
                      : context.l10n.savingsOfferSave,
                  Icons.bookmark_border,
                  _toggleSave,
                ),
                _chip(context.l10n.savingsOfferOpenBooking, Icons.open_in_new, () async {
                  // Link open ≠ successful redemption or confirmed savings
                  unawaited(SavingsTelemetryService.record(
                    kind: 'redemption_link_open',
                    cityId: _cityId,
                    offerId: deal.id,
                    meta: const {
                      'notSuccessfulRedemption': true,
                    },
                  ));
                  await SavingsWalletService.openRedemption(deal);
                }),
                _chip(context.l10n.savingsOfferDirections, Icons.directions_outlined, () async {
                  unawaited(SavingsTelemetryService.record(
                    kind: 'directions_open',
                    cityId: _cityId,
                    offerId: deal.id,
                  ));
                  await SavingsWalletService.openDirections(deal);
                }),
                _chip(context.l10n.savingsOfferAddItinerary, Icons.playlist_add, _addItinerary),
                _chip(context.l10n.savingsOfferShare, Icons.ios_share, () async {
                  unawaited(SavingsTelemetryService.record(
                    kind: 'offer_share',
                    cityId: _cityId,
                    offerId: deal.id,
                  ));
                  await SavingsWalletService.shareOffer(deal);
                }),
                _chip(
                  deal.hasMerchantCoupon
                      ? context.l10n.savingsOfferDownloadCoupon
                      : context.l10n.savingsOfferDownloadSummary,
                  Icons.download_outlined,
                  _download,
                ),
                // Wallet chips only when founder enables LUXORA_WALLET_PASSES.
                if (SavingsWalletService.walletPassesEnabled) ...[
                  _chip('Apple Wallet', Icons.wallet_outlined, () => _wallet(WalletPassKind.apple)),
                  _chip('Google Wallet', Icons.account_balance_wallet_outlined, () => _wallet(WalletPassKind.google)),
                ],
                _chip(context.l10n.savingsOfferMarkRedeemed, Icons.check_circle_outline, _markRedeemed),
              ],
            ),
            if (_busy)
              const Padding(
                padding: EdgeInsets.only(top: 16),
                child: Center(child: CircularProgressIndicator(strokeWidth: 2)),
              ),
          ],
        );
      },
    );
  }

  Widget _row(IconData icon, String text) {
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 16, color: LuxColors.stone400),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              text,
              style: const TextStyle(color: LuxColors.stone300, height: 1.35),
            ),
          ),
        ],
      ),
    );
  }

  Widget _chip(String label, IconData icon, Future<void> Function() onTap) {
    return Material(
      color: LuxColors.gold.withValues(alpha: 0.14),
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: _busy ? null : () => onTap(),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 15, color: LuxColors.gold),
              const SizedBox(width: 6),
              Text(
                label,
                style: const TextStyle(
                  color: LuxColors.cream,
                  fontWeight: FontWeight.w700,
                  fontSize: 12,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _toggleSave() async {
    setState(() => _busy = true);
    if (_saved) {
      await MySavingsStore.instance.remove(widget.deal.id);
      unawaited(SavingsTelemetryService.record(
        kind: 'offer_unsave',
        cityId: _cityId,
        offerId: widget.deal.id,
      ));
      if (mounted) setState(() => _saved = false);
    } else {
      await MySavingsStore.instance.save(widget.deal);
      unawaited(SavingsTelemetryService.record(
        kind: 'offer_save',
        cityId: _cityId,
        offerId: widget.deal.id,
      ));
      if (mounted) setState(() => _saved = true);
    }
    if (mounted) setState(() => _busy = false);
  }

  Future<void> _addItinerary() async {
    setState(() => _busy = true);
    await ConciergeTicketSync.enrichActivePlanWithDeals(
      userMessage: widget.deal.title,
      cityId: _cityId,
      profile: TripProfileStore.instance.profile.value,
    );
    unawaited(SavingsTelemetryService.record(
      kind: 'itinerary_add',
      cityId: _cityId,
      offerId: widget.deal.id,
    ));
    if (!mounted) return;
    setState(() => _busy = false);
    LuxSnackBar.show(context, message: context.l10n.savingsOfferLinkedItinerary);
  }

  Future<void> _download() async {
    setState(() => _busy = true);
    final result =
        await SavingsWalletService.downloadCouponMaterial(widget.deal);
    await MySavingsStore.instance.save(widget.deal);
    await MySavingsStore.instance.markDownloaded(
      widget.deal.id,
      localPath: result.path,
      informationalSummaryOnly: result.informational,
    );
    unawaited(SavingsTelemetryService.record(
      kind: result.informational
          ? 'offer_download_summary'
          : 'offer_download_coupon',
      cityId: _cityId,
      offerId: widget.deal.id,
    ));
    if (!mounted) return;
    setState(() {
      _busy = false;
      _saved = true;
    });
    LuxSnackBar.show(
      context,
      message: result.informational
          ? context.l10n.savingsOfferSummarySaved
          : context.l10n.savingsOfferCouponSaved,
    );
  }

  Future<void> _wallet(WalletPassKind kind) async {
    setState(() => _busy = true);
    unawaited(SavingsTelemetryService.record(
      kind: kind == WalletPassKind.apple
          ? 'wallet_apple_request'
          : 'wallet_google_request',
      cityId: _cityId,
      offerId: widget.deal.id,
    ));
    final result = await SavingsWalletService.requestPass(
      deal: widget.deal,
      kind: kind,
      cityId: _cityId,
    );
    if (!mounted) return;
    setState(() => _busy = false);
    final msg = result.ready
        ? (result.disclaimer ?? 'Wallet pass ready')
        : (result.message ??
            'Wallet signing not configured — opening official redemption');
    LuxSnackBar.show(context, message: msg);
    if (!result.ready && result.redemptionUrl != null) {
      await SavingsWalletService.openRedemption(widget.deal);
    }
  }

  Future<void> _markRedeemed() async {
    await MySavingsStore.instance.save(widget.deal);
    await MySavingsStore.instance.markRedeemed(widget.deal.id);
    unawaited(SavingsTelemetryService.record(
      kind: 'offer_redeemed_mark',
      cityId: _cityId,
      offerId: widget.deal.id,
    ));
    if (!mounted) return;
    final controller = TextEditingController();
    final confirmed = await showDialog<int>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: LuxColors.gemSurface,
        title: Text(
          context.l10n.savingsOfferConfirmSavingsTitle,
          style: const TextStyle(color: LuxColors.cream),
        ),
        content: TextField(
          controller: controller,
          keyboardType: TextInputType.number,
          style: const TextStyle(color: LuxColors.cream),
          decoration: InputDecoration(
            labelText: context.l10n.savingsOfferConfirmSavingsHint,
            labelStyle: const TextStyle(color: LuxColors.stone400),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(context.l10n.savingsOfferSkip),
          ),
          TextButton(
            onPressed: () {
              final n = int.tryParse(controller.text.trim()) ?? 0;
              Navigator.pop(ctx, n);
            },
            child: Text(context.l10n.savingsOfferSaveAction),
          ),
        ],
      ),
    );
    if (confirmed != null && confirmed > 0) {
      await MySavingsStore.instance.confirmSavings(widget.deal.id, confirmed);
      unawaited(SavingsTelemetryService.record(
        kind: 'savings_confirmed',
        cityId: _cityId,
        offerId: widget.deal.id,
        meta: {'usd': confirmed},
      ));
    }
    if (!mounted) return;
    LuxSnackBar.show(context, message: context.l10n.savingsOfferMarkedRedeemed);
  }
}
