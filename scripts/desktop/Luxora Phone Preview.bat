@echo off
setlocal EnableExtensions
title Luxora AI - Phone Preview (Chrome)

set "REPO=d:\Beta build\luxora_ai"
if not exist "%REPO%\scripts\run_luxora_phone.ps1" (
  echo.
  echo ERROR: Luxora repo not found:
  echo   %REPO%
  echo.
  pause
  exit /b 1
)

echo.
echo Luxora Phone Preview = phone-sized Chrome window.
echo This is NOT Android Emulator / iOS Simulator.
echo.
echo Tip: add -PreviewPaywall for the App Store unlock paywall UI.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%REPO%\scripts\run_luxora_phone.ps1" -PreviewPaywall
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" (
  echo.
  echo Phone preview exited with code %EXIT_CODE%
)
pause
exit /b %EXIT_CODE%
