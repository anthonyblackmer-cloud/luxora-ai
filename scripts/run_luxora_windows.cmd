@echo off
chcp 65001 >nul
setlocal EnableExtensions
REM Luxora AI - Windows native launcher.
REM Usage:  scripts\run_luxora_windows.cmd
REM         scripts\run_luxora_windows.cmd chrome
REM         scripts\run_luxora_windows.cmd release

set "SCRIPTS_DIR=%~dp0"
cd /d "%SCRIPTS_DIR%.."
if errorlevel 1 (
  echo.
  echo ERROR: Could not open Luxora repo folder.
  echo.
  pause
  exit /b 1
)

title Luxora AI - Windows

echo.
echo ===== Luxora AI Windows launcher =====
echo Repo: %CD%
echo.

set "PS1=%SCRIPTS_DIR%run_luxora_windows.ps1"
if /I "%~1"=="chrome" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -Chrome
) else if /I "%~1"=="release" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -Release
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
)
set "EC=%ERRORLEVEL%"
exit /b %EC%
