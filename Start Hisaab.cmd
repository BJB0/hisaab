@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:4318
node server.mjs
if errorlevel 1 echo If Hisaab is already running, use the open browser tab.
