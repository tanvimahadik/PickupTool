@echo off
echo ========================================
echo Checking All Services
echo ========================================
echo.

echo [1] Payment Backend (Port 5001):
curl -s http://localhost:5001 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo    ✅ RUNNING
) else (
    echo    ❌ NOT RUNNING
    echo    Start with: cd payment\payment ^&^& python run.py
)
echo.

echo [2] Main Backend (Port 5000):
curl -s http://localhost:5000/test >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo    ✅ RUNNING
) else (
    echo    ❌ NOT RUNNING
    echo    Start with: cd Website-react\backend ^&^& node server.js
)
echo.

echo [3] React Frontend (Port 3000):
curl -s http://localhost:3000 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo    ✅ RUNNING
) else (
    echo    ❌ NOT RUNNING
    echo    Start with: cd Website-react\cipt-frontend ^&^& npm start
)
echo.

echo ========================================
echo Summary:
echo ========================================
echo All 3 services must be running!
echo.

pause
