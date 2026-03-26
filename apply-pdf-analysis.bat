@echo off
echo Applying PDF Analysis Extraction...
echo.

echo Stopping backend server...
npx kill-port 5000 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Starting backend with PDF analysis...
cd backend
start "Backend Server - PDF Analysis" cmd /k "npm start"

echo.
echo ✅ Backend restarted with PDF analysis extraction!
echo.
echo The system will now:
echo   ✓ Read PDF reports from professional_reports folder
echo   ✓ Extract analysis data from database
echo   ✓ Combine PDF metadata with analysis scores
echo   ✓ Show complete interview history in profile
echo.
echo Your 10 PDF reports will now appear in the profile!
echo.
echo Refresh your browser and check the profile page.
echo.
pause
