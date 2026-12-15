import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:luxora_ai/models/ticket_deal.dart';
import 'package:luxora_ai/services/house_api_config.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

enum WalletPassKind { apple, google }

class WalletPassResult {
  const WalletPassResult({
    required this.ok,
    required this.informationalOnly,
    this.ready = false,
    this.message,
    this.redemptionUrl,
    this.disclaimer,
  });

  final bool ok;
  final bool ready;
  final bool informationalOnly;
  final String? message;
  final String? redemptionUrl;
  final String? disclaimer;
}

/// Apple / Google Wallet offer support — server-signed passes when configured.
abstract final class SavingsWalletService {
  /// Hard off until founder enables PassKit / Google Wallet credentials.
  /// Prevents UI that implies installable passes when the house returns 503.
  static const bool walletPassesEnabled = bool.fromEnvironment(
    'LUXORA_WALLET_PASSES',
    defaultValue: false,
  );

  static Future<WalletPassResult> requestPass({
    required TicketDeal deal,
    required WalletPassKind kind,
    required String cityId,
  }) async {
    if (!HouseApiConfig.isConfigured) {
      return WalletPassResult(
        ok: false,
        informationalOnly: true,
        message: 'House API not configured for wallet passes',
        redemptionUrl: deal.sourceUrl,
      );
    }
    final path = kind == WalletPassKind.apple
        ? '/v1/savings/wallet/apple/$cityId/${Uri.encodeComponent(deal.id)}'
        : '/v1/savings/wallet/google/$cityId/${Uri.encodeComponent(deal.id)}';
    try {
      final res = await http
          .get(
            Uri.parse('${HouseApiConfig.normalizedBase}$path'),
            headers: HouseApiConfig.headers(),
          )
          .timeout(const Duration(seconds: 12));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      final payload = body['payload'] is Map
          ? Map<String, dynamic>.from(body['payload'] as Map)
          : body;
      final ready = payload['readyToSign'] == true ||
          payload['readyToIssue'] == true;
      final informational = payload['informationalOnly'] != false;
      final disclaimer = payload['disclaimer'] as String?;
      final redemption = deal.sourceUrl;
      if (res.statusCode == 503 || !ready) {
        return WalletPassResult(
          ok: true,
          ready: false,
          informationalOnly: informational,
          message: body['note'] as String? ??
              'Wallet pass signing not configured yet — use official redemption link',
          redemptionUrl: redemption,
          disclaimer: disclaimer,
        );
      }
      return WalletPassResult(
        ok: true,
        ready: true,
        informationalOnly: informational,
        message: 'Pass payload ready',
        redemptionUrl: redemption,
        disclaimer: disclaimer,
      );
    } catch (e) {
      return WalletPassResult(
        ok: false,
        informationalOnly: true,
        message: e.toString(),
        redemptionUrl: deal.sourceUrl,
      );
    }
  }

  /// Download merchant coupon asset or write informational summary text.
  static Future<({String? path, bool informational})> downloadCouponMaterial(
    TicketDeal deal,
  ) async {
    final dir = await getApplicationDocumentsDirectory();
    final savingsDir = Directory('${dir.path}/luxora_savings_coupons');
    if (!await savingsDir.exists()) {
      await savingsDir.create(recursive: true);
    }

    if (deal.hasMerchantCoupon &&
        deal.couponAssetUrl != null &&
        deal.couponAssetUrl!.trim().isNotEmpty) {
      try {
        final res = await http
            .get(Uri.parse(deal.couponAssetUrl!))
            .timeout(const Duration(seconds: 20));
        if (res.statusCode == 200 && res.bodyBytes.isNotEmpty) {
          final ext = deal.couponAssetUrl!.contains('.pdf') ? 'pdf' : 'bin';
          final file = File('${savingsDir.path}/${deal.id}.$ext');
          await file.writeAsBytes(res.bodyBytes);
          return (path: file.path, informational: false);
        }
      } catch (_) {
        /* fall through to summary */
      }
    }

    final summary = StringBuffer()
      ..writeln('Luxora informational offer summary')
      ..writeln('This is NOT a merchant-issued coupon unless explicitly authorized.')
      ..writeln()
      ..writeln('Merchant: ${deal.displayMerchant}')
      ..writeln('Offer: ${deal.title}')
      ..writeln('Benefit: ${deal.verifiedBenefitLabel}');
    if (deal.eligibility != null) {
      summary.writeln('Eligibility: ${deal.eligibility}');
    }
    if (deal.promoCode != null) {
      summary.writeln('Promo code (verified): ${deal.promoCode}');
    }
    if (deal.restrictionsNote != null) {
      summary.writeln('Restrictions: ${deal.restrictionsNote}');
    }
    summary
      ..writeln('Expires: ${deal.expiresAt.toLocal()}')
      ..writeln('Redeem: ${deal.sourceUrl ?? "see merchant"}');
    final file = File('${savingsDir.path}/${deal.id}_summary.txt');
    await file.writeAsString(summary.toString());
    return (path: file.path, informational: true);
  }

  static Future<void> shareOffer(TicketDeal deal) async {
    final buf = StringBuffer()
      ..writeln('${deal.displayMerchant}: ${deal.title}')
      ..writeln(deal.verifiedBenefitLabel);
    if (deal.eligibility != null) {
      buf.writeln('Eligibility: ${deal.eligibility}');
    }
    if (deal.sourceUrl != null) buf.writeln(deal.sourceUrl);
    buf.writeln('(Shared via Luxora — verify terms before redeeming)');
    await SharePlus.instance.share(ShareParams(text: buf.toString()));
  }

  static Future<void> openRedemption(TicketDeal deal) async {
    final url = deal.sourceUrl;
    if (url == null || url.isEmpty) return;
    final uri = Uri.tryParse(url);
    if (uri == null) return;
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  static Future<void> openDirections(TicketDeal deal) async {
    final target = deal.directionsUrl ??
        (deal.location != null
            ? 'https://maps.apple.com/?q=${Uri.encodeComponent(deal.location!)}'
            : null);
    if (target == null) return;
    final uri = Uri.tryParse(target);
    if (uri == null) return;
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }
}
