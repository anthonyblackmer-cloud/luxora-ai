import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';

enum CustomerLocationOutcome {
  ok,
  serviceDisabled,
  permissionDenied,
  permissionDeniedForever,
  error,
}

class CustomerLocationResult {
  const CustomerLocationResult({
    required this.outcome,
    this.position,
  });

  final CustomerLocationOutcome outcome;
  final LatLng? position;

  bool get hasFix =>
      outcome == CustomerLocationOutcome.ok && position != null;
}

/// Optional GPS for map Nearby / recenter — never required for destination maps.
abstract final class CustomerLocationService {
  static Future<CustomerLocationResult> currentPosition({
    bool requestIfDenied = true,
  }) async {
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return const CustomerLocationResult(
          outcome: CustomerLocationOutcome.serviceDisabled,
        );
      }

      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        if (!requestIfDenied) {
          return const CustomerLocationResult(
            outcome: CustomerLocationOutcome.permissionDenied,
          );
        }
        permission = await Geolocator.requestPermission();
      }

      if (permission == LocationPermission.denied) {
        return const CustomerLocationResult(
          outcome: CustomerLocationOutcome.permissionDenied,
        );
      }
      if (permission == LocationPermission.deniedForever) {
        return const CustomerLocationResult(
          outcome: CustomerLocationOutcome.permissionDeniedForever,
        );
      }

      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.medium,
          timeLimit: Duration(seconds: 12),
        ),
      );
      return CustomerLocationResult(
        outcome: CustomerLocationOutcome.ok,
        position: LatLng(pos.latitude, pos.longitude),
      );
    } catch (e, st) {
      if (kDebugMode) {
        debugPrint('CustomerLocationService: $e\n$st');
      }
      return const CustomerLocationResult(
        outcome: CustomerLocationOutcome.error,
      );
    }
  }
}
