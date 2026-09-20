@echo off
cd /d "%~dp0"

if exist node_modules goto run

echo Installing dependencies, this may take a minute...
call npm install

:run
echo Starting server... your browser will open automatically.
echo Close this window to stop the server.
call npm run dev
