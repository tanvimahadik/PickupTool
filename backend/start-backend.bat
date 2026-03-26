@echo off
echo ========================================
echo Starting Backend Server
echo ========================================
echo.

echo [1/2] Installing axios if needed...
call npm install axios
echo.

echo [2/2] Starting server...
echo.
echo Backend will run on http://localhost:5000
echo Keep this window open!
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

node server.js

pause
