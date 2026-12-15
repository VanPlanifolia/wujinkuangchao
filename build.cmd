@echo off
setlocal
node "%~dp0build.cjs"
if errorlevel 1 goto failed
echo [OK] Single HTML created in "%~dp0dist"
if /i not "%~1"=="--no-pause" pause
exit /b 0

:failed
echo [ERROR] Build failed. Check the error above and your Node.js installation.
if /i not "%~1"=="--no-pause" pause
exit /b 1
