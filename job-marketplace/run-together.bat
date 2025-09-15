@echo off
echo ========================================
echo    JOB MARKETPLACE SYSTEM STARTUP
echo ========================================
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd job-marketplace && go run main.go"

echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo Starting Frontend Angular...
start "Frontend Angular" cmd /k "cd job-marketplace/frontend && npm start"

echo.
echo ========================================
echo    SYSTEM STARTED SUCCESSFULLY!
echo ========================================
echo.
echo Backend:  http://localhost:9090
echo Frontend: http://localhost:4200
echo.
echo Press any key to exit...
pause >nul
