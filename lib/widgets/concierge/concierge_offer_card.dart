import 'dart:async';

import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/experiential_learning_service.dart';
import 'package:luxora_ai/services/my_savings_store.dart';
import 'package:luxora_ai/services/savings_wallet_service.dart';
import 'package:luxora_ai/services/ticket_deal_source_links.dart';
import 'package:luxora_ai/theme/lux_theme.dart';
import 'package:luxora_ai/util/lux_snack_bar.dart';
import 'package:luxora_ai/widgets/savings/savings_offer_detail_sheet.dart';
import 'package:url_launcher/url_launcher.dart';

/// Compact interactive savings card for Concierge chat (text + voice turns).
/// Only renders fields backed by verified data — never invents terms.
class ConciergeOfferCard extends StatefulWidget {
  const ConciergeOfferCard({
    super.key,
    required this.deal,
    this.onAddToItinerary,
  });

  final TicketDeal deal;
  final Future<void> Function(TicketDeal deal)? onAddToItinerary;

  @override
  State<ConciergeOfferCard> createState() => _ConciergeOfferCardState();
}

class _ConciergeOfferCardState extends State<ConciergeOfferCard> {
  bool _saved = false;

  @override
  void initState() {
    super.initState();
    unawaited(_loadSaved());
  }

  Future<void> _loadSaved() async {
    await MySavingsStore.instance.load();
    final saved = await MySavingsStore.instance.isSaved(widget.deal.id);
    if (mounted) setState(() => _saved = saved);
  }

  @override
  Widget build(BuildContext context) {
    final deal = widget.deal;
    final locale = Localizations.localeOf(context).toLanguageTag();
    final expires =
        DateFormat.yMMMd(locale).format(deal.expiresAt.toLocal());
    final verified = deal.lastVerifiedAt != null
        ? DateFormat.yMMMd(locale).format(deal.lastVerifiedAt!.toLocal())
        : null;
    final redemption = TicketDealSourceLinks.resolve(deal) ?? deal.sourceUrl;

    return Container(
      margin: const EdgeInsets.only(top: 8, bottom: 4),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: LuxColors.gemSurface.withValues(alpha: 0.85),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: LuxColors.gold.withValues(alpha: 0.28)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            deal.displayMerchant,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: LuxColors.gold,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            deal.title,
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w800,
              color: LuxColors.cream,
              height: 1.25,
            ),
          ),
          if (deal.offerDescription != null &&
              deal.offerDescription!.trim().isNotEmpty &&
              deal.offerDescription!.trim() != deal.title) ...[
            const SizedBox(height: 4),
            Text(
              deal.offerDescription!,
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 12,
                height: 1.35,
                color: LuxColors.cream.withValues(alpha: 0.78),
              ),
            ),
          ],
          if (deal.location != null && deal.location!.trim().isNotEmpty) ...[
            const SizedBox(height: 6),
            _meta(Icons.place_outlined, deal.location!),
          ],
          const SizedBox(height: 6),
          _meta(Icons.verified_outlined, deal.verifiedBenefitLabel),
          if (deal.eligibility != null && deal.eligibility!.trim().isNotEmpty)
            _meta(
              Icons.badge_outlined,
              deal.requiresEligibilityConfirm
                  ? 'Eligibility: ${deal.eligibility} — confirm before claiming'
                  : 'Eligibility: ${deal.eligibility}',
            ),
          if (deal.restrictionsNote != null &&
              deal.restrictionsNote!.trim().isNotEmpty)
            _meta(Icons.info_outline, deal.restrictionsNote!),
          _meta(Icons.event_outlined, 'Expires $expires'),
          if (verified != null) _meta(Icons.update, 'Verified $verified'),
          if (deal.merchantConfirmed)
            _meta(Icons.mail_outline, 'Merchant-confirmed'),
          if (deal.isPermanentAmenity)
            _meta(
              Icons.local_parking_outlined,
              'Permanent amenity (not a promotional discount)',
            ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              if (redemption != null && redemption.isNotEmpty)
                _actionChip(
                  label: 'Redeem / book',
                  icon: Icons.open_in_new,
                  onTap: () => _openUrl(redemption),
                ),
              if (widget.onAddToItinerary != null)
                _actionChip(
                  label: 'Add to itinerary',
                  icon: Icons.playlist_add,
                  onTap: () async {
                    await widget.onAddToItinerary!(deal);
                    unawaited(
                      ExperientialLearningService.recommendationAccepted(
                        cityId: deal.cityId,
                        category: 'savings_offer',
                      ),
                    );
                    if (!context.mounted) return;
                    LuxSnackBar.show(
                      context,
                      message: 'Offer linked for itinerary planning',
                    );
                  },
                ),
              _actionChip(
                label: _saved ? 'Saved' : 'Save offer',
                icon: _saved ? Icons.bookmark : Icons.bookmark_border,
                onTap: () async {
                  if (_saved) {
                    await MySavingsStore.instance.remove(deal.id);
                    if (mounted) setState(() => _saved = false);
                  } else {
                    await MySavingsStore.instance.save(deal);
                    if (mounted) setState(() => _saved = true);
                    unawaited(
                      ExperientialLearningService.recommendationAccepted(
                        cityId: deal.cityId,
                        category: 'savings_offer',
                      ),
                    );
                  }
                },
              ),
              _actionChip(
                label: 'Details',
                icon: Icons.info_outline,
                onTap: () async {
                  await showSavingsOfferDetailSheet(context, deal: deal);
                  await _loadSaved();
                },
              ),
              _actionChip(
                label: 'Download',
                icon: Icons.download_outlined,
                onTap: () async {
                  final result =
                      await SavingsWalletService.downloadCouponMaterial(deal);
                  await MySavingsStore.instance.save(deal);
                  await MySavingsStore.instance.markDownloaded(
                    deal.id,
                    localPath: result.path,
                    informationalSummaryOnly: result.informational,
                  );
                  if (!context.mounted) return;
                  setState(() => _saved = true);
                  LuxSnackBar.show(
                    context,
                    message: result.informational
                        ? 'Informational summary saved'
                        : 'Coupon downloaded',
                  );
                },
              ),
              _actionChip(
                label: 'Wallet',
                icon: Icons.wallet_outlined,
                onTap: () async {
                  await showSavingsOfferDetailSheet(context, deal: deal);
                },
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _meta(IconData icon, String text) {
    return Padding(
      padding: const EdgeInsets.only(top: 3),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 13, color: LuxColors.stone400),
          const SizedBox(width: 6),
          Expanded(
            child: Text(
              text,
              style: const TextStyle(
                fontSize: 11.5,
                height: 1.3,
                color: LuxColors.stone300,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _actionChip({
    required String label,
    required IconData icon,
    required Future<void> Function() onTap,
  }) {
    return Material(
      color: LuxColors.gold.withValues(alpha: 0.14),
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: () => onTap(),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 14, color: LuxColors.gold),
              const SizedBox(width: 5),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  color: LuxColors.cream,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _openUrl(String url) async {
    final uri = Uri.tryParse(url);
    if (uri == null) return;
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }
}
