@echo off
setlocal EnableExtensions
title Luxora AI - Windows desktop

REM This launches the NATIVE WINDOWS desktop app — not a phone simulator.
REM For phone-sized layout / paywall checks use:
REM   scripts\desktop\Luxora Phone Preview.bat

set "REPO=d:\Beta build\luxora_ai"
if not exist "%REPO%\scripts\run_luxora_windows.ps1" (
  echo.
  echo ERROR: Luxora repo not found:
  echo   %REPO%
  echo.
  pause
  exit /b 1
)

echo.
echo Luxora Windows = desktop app (wide window). Not a phone simulator.
echo Phone-sized preview: scripts\desktop\Luxora Phone Preview.bat
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%REPO%\scripts\run_luxora_windows.ps1"
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" (
  echo.
  echo Windows launch exited with code %EXIT_CODE%
)
pause
exit /b %EXIT_CODE%
