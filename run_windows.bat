@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0scripts\run_luxora_windows.cmd" %*
exit /b %ERRORLEVEL%
