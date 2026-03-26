@echo off
echo Checking Backend Server Status...
echo.

REM Kill any existing node processes on port 5000
echo Cleaning up port 5000...
npx kill-port 5000 2>nul

echo.
echo Starting Backend Server...
echo.

cd backend
start "Backend Server - Interview System" cmd /k "npm start"

echo.
echo ✅ Backend server is starting on http://localhost:5000
echo.
echo Wait 5 seconds for the server to fully start, then try logging in again.
echo.
timeout /t 5 /nobreak

echo.
echo Testing connection...
curl -s http://localhost:5000/test >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is running successfully!
) else (
    echo ⚠️  Backend may still be starting... Check the Backend Server window.
)

echo.
echo Press any key to close this window...
pause >nul
