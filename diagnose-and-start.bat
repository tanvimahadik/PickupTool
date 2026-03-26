@echo off
echo ========================================
echo Diagnostic and Startup Script
echo ========================================
echo.

REM Check Node.js
echo [1/6] Checking Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed
    echo Please install from https://nodejs.org/
    pause
    exit /b 1
) else (
    node --version
    echo Node.js: OK
)
echo.

REM Check Python
echo [2/6] Checking Python...
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Python is not installed
    echo Please install from https://www.python.org/
    pause
    exit /b 1
) else (
    python --version
    echo Python: OK
)
echo.

REM Check if backend dependencies are installed
echo [3/6] Checking backend dependencies...
if not exist "backend\node_modules" (
    echo WARNING: Backend dependencies not installed
    echo Installing now...
    cd backend
    call npm install
    cd ..
) else (
    echo Backend dependencies: OK
)
echo.

REM Check if payment backend dependencies are installed
echo [4/6] Checking payment backend dependencies...
if not exist "..\payment\payment\venv" (
    echo WARNING: Payment backend virtual environment not found
    echo You may need to install Python dependencies
    echo Run: cd ..\payment\payment ^&^& pip install -r requirements.txt
) else (
    echo Payment backend dependencies: OK
)
echo.

REM Check for port conflicts
echo [5/6] Checking for port conflicts...
netstat -ano | findstr ":5000" >nul
if %ERRORLEVEL% EQU 0 (
    echo WARNING: Port 5000 is already in use
    echo You may need to stop the existing process
)

netstat -ano | findstr ":5001" >nul
if %ERRORLEVEL% EQU 0 (
    echo WARNING: Port 5001 is already in use
    echo You may need to stop the existing process
)

netstat -ano | findstr ":3000" >nul
if %ERRORLEVEL% EQU 0 (
    echo WARNING: Port 3000 is already in use
    echo You may need to stop the existing process
)
echo.

REM Test backend server startup
echo [6/6] Testing backend server...
echo Starting backend server for 5 seconds to check for errors...
cd backend
start /B node server.js > ..\backend-test.log 2>&1
timeout /t 5 /nobreak >nul

REM Check if server started successfully
findstr /C:"Server running" ..\backend-test.log >nul
if %ERRORLEVEL% EQU 0 (
    echo Backend server: OK
) else (
    echo ERROR: Backend server failed to start
    echo Check backend-test.log for details
    type ..\backend-test.log
)

REM Kill the test server
taskkill /F /IM node.exe >nul 2>nul
cd ..
echo.

echo ========================================
echo Diagnostic Complete
echo ========================================
echo.
echo Would you like to start all services now? (Y/N)
set /p choice=
if /i "%choice%"=="Y" (
    echo.
    echo Starting services...
    echo.
    
    echo [1/3] Starting Payment Backend (Port 5001)...
    start "Payment Backend" cmd /k "cd ..\payment\payment && python run.py"
    timeout /t 3 /nobreak >nul
    
    echo [2/3] Starting Main Backend (Port 5000)...
    start "Main Backend" cmd /k "cd backend && node server.js"
    timeout /t 3 /nobreak >nul
    
    echo [3/3] Starting React Frontend (Port 3000)...
    start "React Frontend" cmd /k "cd cipt-frontend && npm start"
    
    echo.
    echo All services started!
    echo.
    echo Payment Backend: http://localhost:5001
    echo Main Backend:    http://localhost:5000
    echo React Frontend:  http://localhost:3000
    echo.
    echo Check each window for any errors.
)

pause
