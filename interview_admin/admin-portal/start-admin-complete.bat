@echo off
echo ========================================
echo    STARTING ADMIN PORTAL (Frontend + Backend)
echo ========================================
echo.

echo Starting Admin Portal Backend (Port 4000)...
start "Admin Backend - Port 4000" cmd /k "npm run server"
timeout /t 2 /nobreak >nul

echo Starting Admin Portal Frontend (Port 5173)...
start "Admin Frontend - Port 5173" cmd /k "npm run dev"

echo.
echo ========================================
echo    ADMIN PORTAL STARTED!
echo ========================================
echo.
echo Services running on:
echo - Admin Frontend: http://localhost:5173
echo - Admin Backend: http://localhost:4000
echo.
echo The frontend will fetch Google Sheets data from the backend.
echo.
pause