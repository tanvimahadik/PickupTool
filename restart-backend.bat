@echo off
echo Restarting Backend Server with Session Fix...
echo.

REM Kill existing backend processes
echo Stopping existing backend server...
npx kill-port 5000 2>nul
timeout /t 2 /nobreak >nul

REM Clear old sessions (optional)
echo Clearing old sessions...
if exist "backend\sessions\*.json" del /q "backend\sessions\*.json" 2>nul

echo.
echo Starting backend server...
cd backend
start "Backend Server - Interview System" cmd /k "npm start"

echo.
echo ✅ Backend server restarted!
echo.
echo Session fixes applied:
echo   ✓ Session store enabled
echo   ✓ Sessions persist to disk
echo   ✓ Debug logging enabled
echo.
echo Now:
echo   1. Clear your browser cache (Ctrl+Shift+Delete)
echo   2. Or use Incognito/Private window
echo   3. Login again
echo   4. Navigate to profile - should work!
echo.
echo Watch the Backend Server window for session logs.
echo.
pause
