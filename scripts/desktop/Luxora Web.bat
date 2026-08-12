@echo off
setlocal EnableExtensions
title Luxora AI - Edge / Chrome

set "REPO=d:\Beta build\luxora_ai"
if not exist "%REPO%\scripts\run_luxora_windows.ps1" (
  echo.
  echo ERROR: Luxora repo not found:
  echo   %REPO%
  echo.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%REPO%\scripts\run_luxora_windows.ps1" -Chrome
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" (
  echo.
  echo Web launch exited with code %EXIT_CODE%
)
pause
exit /b %EXIT_CODE%
