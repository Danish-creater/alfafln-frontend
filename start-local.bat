@echo off
rem Start the web app. Needs Node.js 20+. Run from a terminal inside alfafln-frontend:  start-local.bat
cd /d "%~dp0"
if not exist .env.local copy .env.example .env.local
if not exist node_modules (call npm install || goto :fail)
echo Opening http://localhost:5173 ...
start "" http://localhost:5173
call npm run dev
goto :eof
:fail
echo *** npm install failed. Check that Node.js is installed:  node -v ***
exit /b 1
