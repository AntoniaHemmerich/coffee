@echo off
cd /d "%~dp0"

set PORT=4173
set URL=http://127.0.0.1:%PORT%/index.html

start "Kaffee Journey Server" cmd /k python -m http.server %PORT%
timeout /t 1 /nobreak >nul
start "" "%URL%"
