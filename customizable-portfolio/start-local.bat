@echo off
setlocal
cd /d "%~dp0"
title FolioCraft - local server

echo.
echo  FolioCraft - starting on http://localhost:3000
echo  ---------------------------------------------
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js was not found. Install the LTS version from https://nodejs.org
  echo  then double-click this file again.
  echo.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo  Using Node.js %%v

if not exist ".env" (
  echo  Creating .env with the built-in local database...
  > ".env" echo DATABASE_URL="pglite:./.data/db"
  >> ".env" echo APP_URL="http://localhost:3000"
  >> ".env" echo SESSION_SECRET="local-%RANDOM%%RANDOM%%RANDOM%%RANDOM%-%RANDOM%%RANDOM%%RANDOM%"
)

if not exist "node_modules\.package-lock.json" (
  echo  Installing packages - the first run takes a few minutes...
  call npm install --no-audit --no-fund
  if errorlevel 1 goto :fail
)

echo  Preparing the database...
call npm run db:migrate
if errorlevel 1 goto :fail

if not exist ".data\seeded" (
  echo  Adding the demo account...
  call npm run db:seed
  if errorlevel 1 goto :fail
  > ".data\seeded" echo done
)

if not exist ".next\BUILD_ID" (
  echo  Building the app - about a minute...
  call npm run build
  if errorlevel 1 goto :fail
)

echo.
echo  Ready. Opening http://localhost:3000
echo  Demo login: demo@foliocraft.app / Demo12345
echo  Email links (verify, reset password) are printed in this window.
echo  Close this window to stop the server.
echo.
start "" "http://localhost:3000"
call npm start
goto :eof

:fail
echo.
echo  Something went wrong - see the messages above.
echo  Tip: check your internet connection, then double-click start-local again.
pause
exit /b 1
