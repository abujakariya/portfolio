@echo off
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  echo Starting Node.js Express Backend...
  if not exist node_modules call npm install
  node server.js
) else (
  echo Node.js not found - starting native Windows PowerShell Backend on http://localhost:5000 ...
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
)
pause
