@echo off
REM Luxora AI - Windows desktop app
chcp 65001 >nul
setlocal EnableExtensions
echo.
echo Luxora AI - Windows
echo.

set "REPO=%~dp0..\.."
pushd "%REPO%" || (
  echo ERROR: Could not open Luxora repo folder:
  echo   %REPO%
  pause
  exit /b 1
)

set "REPO=%CD%"
echo Repo: %REPO%
echo.

call "%REPO%\scripts\run_luxora_windows.cmd"
set "EC=%ERRORLEVEL%"
popd
if not "%EC%"=="0" (
  echo.
  echo Luxora exited with code %EC%
  pause
)
exit /b %EC%
