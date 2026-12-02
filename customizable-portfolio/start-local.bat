@echo off
setlocal
cd /d "%~dp0"
title FolioCraft - local server
set LOG=%~dp0setup-log.txt
echo FolioCraft setup started %date% %time% > "%LOG%"

echo.
echo  FolioCraft - starting on http://localhost:3000
echo  ---------------------------------------------
echo  Progress is saved to setup-log.txt in this folder.
echo.

where node >> "%LOG%" 2>&1
if errorlevel 1 (
  echo  Node.js was not found. Install the LTS version from https://nodejs.org
  echo NODE NOT FOUND >> "%LOG%"
  pause
  exit /b 1
)
where npm >> "%LOG%" 2>&1
if errorlevel 1 (
  echo  npm was not found. Reinstall Node.js LTS from https://nodejs.org
  echo NPM NOT FOUND >> "%LOG%"
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do (echo  Using Node.js %%v & echo node %%v >> "%LOG%")

if not exist ".env" (
  > ".env" echo DATABASE_URL="pglite:./.data/db"
  >> ".env" echo APP_URL="http://localhost:3000"
  >> ".env" echo SESSION_SECRET="local-%RANDOM%%RANDOM%%RANDOM%%RANDOM%-%RANDOM%%RANDOM%%RANDOM%"
)

if not exist "node_modules\.package-lock.json" (
  echo  [1/4] Installing packages - this takes a few minutes, keep this window open...
  echo === npm install >> "%LOG%"
  call npm install --no-audit --no-fund >> "%LOG%" 2>&1
  if errorlevel 1 goto :fail
)

echo  [2/4] Preparing the database...
echo === db:migrate >> "%LOG%"
call npm run db:migrate >> "%LOG%" 2>&1
if errorlevel 1 goto :fail

if not exist ".data\seeded" (
  echo  [3/4] Adding the demo account...
  echo === db:seed >> "%LOG%"
  call npm run db:seed >> "%LOG%" 2>&1
  if errorlevel 1 goto :fail
  > ".data\seeded" echo done
)

if not exist ".next\BUILD_ID" (
  echo  [4/4] Building the app - about a minute...
  echo === build >> "%LOG%"
  call npm run build >> "%LOG%" 2>&1
  if errorlevel 1 goto :fail
)

echo === ready, starting server >> "%LOG%"
echo.
echo  Ready. Opening http://localhost:3000
echo  Demo login: demo@foliocraft.app / Demo12345
echo  Keep this window open while you use the app. Close it to stop the server.
echo.
start "" "http://localhost:3000"
call npm start
goto :eof

:fail
echo === FAILED >> "%LOG%"
echo.
echo  Something went wrong. The last lines of setup-log.txt:
echo  ---------------------------------------------
powershell -NoProfile -Command "Get-Content -Tail 25 '%LOG%'"
echo.
echo  Tell Claude "check the log" - it can read setup-log.txt.
pause
exit /b 1
