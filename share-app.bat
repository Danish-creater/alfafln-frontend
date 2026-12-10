@echo off
rem Let other PCs open the app running on this laptop.
rem   1. Keep the API running (alfafln-admin\start-api.bat) and close any other start-local.bat window.
rem   2. Run this in alfafln-frontend:  share-app.bat
rem Same Wi-Fi/office network: other PCs open the http://<this-PC-IP>:5173 address printed below.
rem Anywhere: put cloudflared.exe in this folder (see docs/07, "Show it on other PCs"); a second window
rem then shows a https://....trycloudflare.com address. It works only while this laptop and both windows stay open.
setlocal
cd /d "%~dp0"
if not exist node_modules (call npm install || exit /b 1)
set "VITE_API_BASE_URL=/api/v1"
echo.
echo Addresses for other PCs on the same network:
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | ForEach-Object { '   http://' + $_.IPAddress + ':5173' }"
echo.
if exist cloudflared.exe (
  echo Starting the internet link in a second window - look there for https://....trycloudflare.com
  start "ALfA internet link - keep open" cloudflared.exe tunnel --url http://localhost:5173
) else (
  echo For a link that works from anywhere, add cloudflared.exe to this folder and run this again.
)
echo.
echo If Windows asks about Node.js and the firewall, click Allow.
call npx vite --host 0.0.0.0 --port 5173
