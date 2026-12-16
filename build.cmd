@echo off
setlocal
set "promptArg=--prompt"
if /i "%~1"=="--no-pause" set "promptArg="
node "%~dp0build.cjs" %promptArg%
if errorlevel 1 goto failed
echo [OK] Single HTML created in "%~dp0dist"
if /i not "%~1"=="--no-pause" pause
exit /b 0

:failed
echo [ERROR] Build failed. Check the error above and your Node.js installation.
if /i not "%~1"=="--no-pause" pause
exit /b 1
