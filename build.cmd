@echo off
node "%~dp0build.cjs"
if errorlevel 1 (
  echo Build failed. Check that Node.js is installed.
  pause
  exit /b 1
)
echo Single HTML created in dist.
