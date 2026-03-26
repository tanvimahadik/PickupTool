@echo off
echo ========================================
echo FORCING REACT TO RELOAD CHANGES
echo ========================================
echo.
echo Step 1: Clearing node cache...
if exist "node_modules\.cache" (
    rmdir /s /q "node_modules\.cache"
    echo [OK] Cache cleared
) else (
    echo [INFO] No cache folder found
)
echo.
echo Step 2: Instructions to restart React server
echo ========================================
echo.
echo PLEASE DO THE FOLLOWING:
echo.
echo 1. Find the terminal/window where "npm start" is running
echo 2. Press Ctrl+C to stop it
echo 3. Run this command again:
echo    npm start
echo.
echo 4. Wait for "Compiled successfully!" message
echo.
echo 5. In your browser, go to: http://localhost:3000/subscription
echo.
echo 6. Press Ctrl+Shift+Delete to open Clear Browsing Data
echo    - Select "Cached images and files"
echo    - Click "Clear data"
echo.
echo 7. OR simply press Ctrl+Shift+R multiple times
echo.
echo ========================================
echo.
pause
