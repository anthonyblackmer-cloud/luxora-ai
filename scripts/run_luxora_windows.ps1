# Luxora AI - Windows native (live Flutter desktop).
param(
  [switch]$SkipPubGet,
  [switch]$Release,
  [switch]$Chrome,
  # Force freemium + full App Store-style paywall UI (Apple review / screenshots).
  [switch]$PreviewPaywall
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

function Ensure-NugetOnPath {
  if (Get-Command nuget -ErrorAction SilentlyContinue) {
    Write-Host "nuget.exe: $(Get-Command nuget | Select-Object -ExpandProperty Source)"
    return
  }

  $candidates = @(
    (Join-Path $RepoRoot "tools\nuget.exe"),
    (Join-Path $env:LOCALAPPDATA "LuxoraTools\nuget.exe")
  )
  foreach ($exe in $candidates) {
    if (Test-Path $exe) {
      $env:PATH = "$(Split-Path $exe -Parent);$env:PATH"
      Write-Host "Added nuget to PATH: $exe"
      return
    }
  }

  $destDir = Join-Path $RepoRoot "tools"
  New-Item -ItemType Directory -Force -Path $destDir | Out-Null
  $dest = Join-Path $destDir "nuget.exe"
  Write-Host "Downloading nuget.exe (required by flutter_tts on Windows)..."
  Invoke-WebRequest `
    -Uri "https://dist.nuget.org/win-x86-commandline/latest/nuget.exe" `
    -OutFile $dest `
    -UseBasicParsing
  if (-not (Test-Path $dest)) {
    throw "Could not download nuget.exe. Install NuGet CLI manually."
  }
  $env:PATH = "$destDir;$env:PATH"
  Write-Host "Installed nuget.exe → $dest"
}

try {
  Ensure-FlutterOnPath
  Ensure-NugetOnPath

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

  if (-not $Chrome) {
    flutter config --enable-windows-desktop | Out-Null
  }

  if (-not $SkipPubGet) {
    Write-Host "flutter pub get..."
    flutter pub get
    if ($LASTEXITCODE -ne 0) {
      throw "flutter pub get failed (exit $LASTEXITCODE)"
    }
  }

  $device = if ($Chrome) { "chrome" } else { "windows" }
  $title = if ($Chrome) { "Luxora AI - Chrome" } else { "Luxora AI - Windows" }
  $Host.UI.RawUI.WindowTitle = $title

  Write-Host ""
  Write-Host "===== $title ====="
  Write-Host "Repo: $RepoRoot"
  Write-Host "Device: $device"
  if (Test-Path $unsplashFile) {
    Write-Host "Unsplash defines: config\unsplash.local.json"
  }
  Write-Host ""
  Write-Host "Starting flutter run -d $device (first build can take a few minutes)..."
  Write-Host "Leave this window open. Press q here to quit."
  Write-Host ""

  $args = @("run", "-d", $device)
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
