# One-shot Luxora ticket price intelligence cycle (publishes to house store).
# Safe to schedule daily via Task Scheduler.
param(
  [switch]$Quiet
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ApiSrc = Join-Path $RepoRoot "backend\house_api"
$LogDir = Join-Path $RepoRoot "logs\luxora_ticket_prices"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$LogPath = Join-Path $LogDir ("worker_{0:yyyyMMdd}.log" -f (Get-Date))

function Write-LuxLog([string]$Message) {
  $line = "[{0:yyyy-MM-dd HH:mm:ss}] {1}" -f (Get-Date), $Message
  Add-Content -Path $LogPath -Value $line -Encoding UTF8
  if (-not $Quiet) { Write-Host $Message }
}

Write-LuxLog "START ticket price worker"
Push-Location $ApiSrc
try {
  & node "src\ticket_price_worker.mjs" 2>&1 | Tee-Object -FilePath $LogPath -Append
  if ($LASTEXITCODE -ne 0) {
    Write-LuxLog "FAIL exit=$LASTEXITCODE"
    exit $LASTEXITCODE
  }
  Write-LuxLog "OK worker finished"
  exit 0
} catch {
  Write-LuxLog "FAIL $_"
  exit 1
} finally {
  Pop-Location
}
