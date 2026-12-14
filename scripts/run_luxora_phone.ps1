# Luxora AI - phone-sized Chrome preview (not an Android/iOS emulator).
#
# This PC has no Android SDK/AVD. Until Android Studio is installed, this is the
# closest local "phone" surface: Flutter web in a ~iPhone viewport.
param(
  [switch]$SkipPubGet,
  [switch]$Release,
  [switch]$PreviewPaywall,
  # Logical CSS width x height (device pixels ≈ CSS for this preview).
  [int]$Width = 390,
  [int]$Height = 844
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

function Wait-ForKey {
  Write-Host ""
  Write-Host "Press Enter to close this window..."
  try {
    [void][System.Console]::ReadLine()
  } catch {
    Start-Sleep -Seconds 8
  }
}

function Ensure-FlutterOnPath {
  if (Get-Command flutter -ErrorAction SilentlyContinue) {
    return
  }
  $candidates = @(
    "D:\flutter\bin",
    "D:\flutter\flutter\bin",
    (Join-Path $env:LOCALAPPDATA "flutter\bin"),
    "C:\src\flutter\bin"
  )
  foreach ($dir in $candidates) {
    $bat = Join-Path $dir "flutter.bat"
    if (Test-Path $bat) {
      $env:PATH = "$dir;$env:PATH"
      Write-Host "Added Flutter to PATH: $dir"
      return
    }
  }
  throw "Flutter not found on PATH. Install Flutter or add flutter\bin to PATH."
}

try {
  Ensure-FlutterOnPath

  $unsplashFile = Join-Path $RepoRoot "config\unsplash.local.json"
  $unsplashExample = Join-Path $RepoRoot "config\unsplash.local.json.example"
  if (-not (Test-Path $unsplashFile)) {
    Write-Host ""
    Write-Host "WARNING: Missing config\unsplash.local.json"
    if (Test-Path $unsplashExample) {
      Write-Host "Copy from example and paste your Unsplash Access Key:"
      Write-Host "  copy config\unsplash.local.json.example config\unsplash.local.json"
    }
    Write-Host "Hero photos may be limited without it."
    Write-Host ""
  }

  if (-not $SkipPubGet) {
    Write-Host "flutter pub get..."
    flutter pub get
    if ($LASTEXITCODE -ne 0) {
      throw "flutter pub get failed (exit $LASTEXITCODE)"
    }
  }

  $title = "Luxora AI - Phone Preview (Chrome ${Width}x${Height})"
  $Host.UI.RawUI.WindowTitle = $title

  Write-Host ""
  Write-Host "===== $title ====="
  Write-Host "Repo: $RepoRoot"
  Write-Host ""
  Write-Host "NOTE: This is NOT Android Emulator / iOS Simulator."
  Write-Host "It opens Flutter web in a phone-sized Chrome window for layout/paywall checks."
  Write-Host "True phone emulator needs Android Studio (AVD) on this PC, or a Mac for iOS."
  Write-Host ""
  Write-Host "Starting flutter run -d chrome (${Width}x${Height})..."
  Write-Host "Leave this window open. Press q here to quit."
  Write-Host ""

  $args = @(
    "run",
    "-d", "chrome",
    "--web-browser-flag=--window-size=$Width,$Height",
    "--web-browser-flag=--window-position=80,40"
  )
  if ($Release) {
    $args += "--release"
  }
  if ($PreviewPaywall) {
    $args += "--dart-define=PREVIEW_PAYWALL=true"
    Write-Host "PREVIEW_PAYWALL=true (full unlock paywall UI for every city)"
  }
  if (Test-Path $unsplashFile) {
    $args += "--dart-define-from-file=$unsplashFile"
  }

  & flutter @args
  $ec = $LASTEXITCODE
  if ($ec -ne 0) {
    Write-Host ""
    Write-Host "flutter run exited with code $ec"
    Wait-ForKey
  }
  exit $ec
} catch {
  Write-Host ""
  Write-Host "ERROR: $($_.Exception.Message)"
  Wait-ForKey
  exit 1
}
