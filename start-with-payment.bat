@echo off
echo ========================================
echo Starting Interview System with Payment
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

echo [1/3] Starting Payment Backend (Port 5001)...
start "Payment Backend" cmd /k "cd ..\payment\payment && python run.py"
timeout /t 3 /nobreak >nul

echo [2/3] Starting Main Backend (Port 5000)...
start "Main Backend" cmd /k "cd backend && node server.js"
timeout /t 3 /nobreak >nul

echo [3/3] Starting React Frontend (Port 3000)...
start "React Frontend" cmd /k "cd cipt-frontend && npm start"

echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Payment Backend: http://localhost:5001
echo Main Backend:    http://localhost:5000
echo React Frontend:  http://localhost:3000
echo.
echo Press any key to close this window...
echo (Services will continue running in separate windows)
pause >nul
