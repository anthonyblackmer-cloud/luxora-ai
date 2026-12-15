import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:luxora_ai/services/cloud_trips_entitlement.dart';
import 'package:luxora_ai/services/cloud_trips_sync_service.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

enum CloudAccountDeletionResult {
  deleted,
  tripsPurgedAuthRpcMissing,
  notSignedIn,
}

/// Email OTP sign-in for premium cloud trip backup.
class CloudTripsAuthService extends ChangeNotifier {
  CloudTripsAuthService._();

  static final CloudTripsAuthService instance = CloudTripsAuthService._();

  User? _user;
  StreamSubscription<AuthState>? _authSub;

  User? get user => _user;

  bool get isSignedIn => _user != null;

  String? get email => _user?.email;

  Future<void> initialize() async {
    if (!CloudTripsEntitlement.isBackendReady) return;
    _user = Supabase.instance.client.auth.currentUser;
    await _authSub?.cancel();
    _authSub = Supabase.instance.client.auth.onAuthStateChange.listen((data) {
      _user = data.session?.user;
      notifyListeners();
      if (data.session != null && CloudTripsEntitlement.canUseCloud) {
        unawaited(CloudTripsSyncService.instance.syncAll());
      }
    });
    notifyListeners();
  }

  Future<void> sendEmailOtp(String email) async {
    _assertReady();
    await Supabase.instance.client.auth.signInWithOtp(
      email: email.trim(),
    );
  }

  Future<void> verifyEmailOtp({
    required String email,
    required String token,
  }) async {
    _assertReady();
    await Supabase.instance.client.auth.verifyOTP(
      email: email.trim(),
      token: token.trim(),
      type: OtpType.email,
    );
  }

  Future<void> signOut() async {
    if (!CloudTripsEntitlement.isBackendReady) return;
    await Supabase.instance.client.auth.signOut();
    _user = null;
    notifyListeners();
  }

  /// Purges cloud trip rows, then deletes the auth user via SECURITY DEFINER RPC
  /// `delete_own_account` (must be deployed on Supabase). Local device data is
  /// cleared by the caller. Always signs out afterward.
  Future<CloudAccountDeletionResult> deleteAccountAndCloudData() async {
    _assertReady();
    final user = Supabase.instance.client.auth.currentUser;
    if (user == null) {
      return CloudAccountDeletionResult.notSignedIn;
    }
    await CloudTripsSyncService.instance.deleteAllRemoteTripsForCurrentUser();
    var authDeleted = false;
    try {
      await Supabase.instance.client.rpc('delete_own_account');
      authDeleted = true;
    } catch (e, st) {
      if (kDebugMode) {
        debugPrint('delete_own_account RPC unavailable: $e\n$st');
      }
      authDeleted = false;
    }
    try {
      await Supabase.instance.client.auth.signOut();
    } catch (_) {
      /* session may already be invalid after delete */
    }
    _user = null;
    notifyListeners();
    return authDeleted
        ? CloudAccountDeletionResult.deleted
        : CloudAccountDeletionResult.tripsPurgedAuthRpcMissing;
  }

  void _assertReady() {
    if (!CloudTripsEntitlement.isBackendReady) {
      throw StateError('Supabase is not configured');
    }
  }

  @override
  void dispose() {
    unawaited(_authSub?.cancel());
    super.dispose();
  }
}
