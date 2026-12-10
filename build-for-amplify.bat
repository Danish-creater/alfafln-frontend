@echo off
rem Build the website for Amplify "Deploy without Git" (use when Amplify cannot connect to GitHub).
rem Usage (in alfafln-frontend):  build-for-amplify.bat https://13-233-10-20.sslip.io/api/v1
rem Then in Amplify: Deploy updates -> drag alfafln-web.zip in.
setlocal
cd /d "%~dp0"
if "%~1"=="" (echo Give the API address, e.g.  build-for-amplify.bat https://13-233-10-20.sslip.io/api/v1 & exit /b 1)
set "VITE_API_BASE_URL=%~1"
if not exist node_modules (call npm install || exit /b 1)
call npm run build || exit /b 1
if exist alfafln-web.zip del /q alfafln-web.zip
powershell -NoProfile -Command "Compress-Archive -Path 'dist\*' -DestinationPath 'alfafln-web.zip' -Force" || exit /b 1
echo.
echo Done: %cd%\alfafln-web.zip  (built for %VITE_API_BASE_URL%)
echo In Amplify open the app -^> Deploy updates -^> drag and drop this zip.
