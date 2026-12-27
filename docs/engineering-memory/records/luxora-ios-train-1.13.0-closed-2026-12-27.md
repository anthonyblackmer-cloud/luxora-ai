# Luxora iOS train 1.13.0 closed — 2026-12-27

Apple rejected `luxora_ai.ipa` with **90186**:

`Invalid Pre-Release Train. The train version '1.13.0' is closed for new build submissions`

The IPA compiled. Upload failed because the marketing version `1.13.0` is closed. A build-number-only retry would fail the same gate.

Next ship train: **1.13.1+2023** in `pubspec.yaml` and both Codemagic lanes.

Do not re-run the failed `1.13.0+2022` job. Start a new `luxora-ios-workflow` on `release` after the bump is pushed. Codemagic Start dialogs default to `main`; do not start `main`.
