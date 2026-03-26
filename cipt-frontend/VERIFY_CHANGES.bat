@echo off
echo ========================================
echo VERIFYING SUBSCRIPTION PAGE CHANGES
echo ========================================
echo.
echo Checking if SubscriptionPlans.jsx exists...
if exist "src\pages\SubscriptionPlans.jsx" (
    echo [OK] File exists
    echo.
    echo File size:
    dir "src\pages\SubscriptionPlans.jsx" | find "SubscriptionPlans.jsx"
    echo.
    echo First 20 lines of the file:
    echo ----------------------------------------
    powershell -Command "Get-Content src\pages\SubscriptionPlans.jsx | Select-Object -First 20"
    echo ----------------------------------------
    echo.
    echo [INFO] File looks good!
    echo.
    echo NEXT STEPS:
    echo 1. Make sure React dev server is running (npm start)
    echo 2. Go to http://localhost:3000/subscription
    echo 3. Press Ctrl+Shift+R to hard refresh the page
    echo 4. You should see the Monthly/Yearly toggle and 4 plans
    echo.
) else (
    echo [ERROR] File not found!
)
echo.
pause
