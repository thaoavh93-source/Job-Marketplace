@echo off
echo ========================================
echo    JOB MARKETPLACE SYSTEM STARTUP
echo ========================================
echo.

echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "cd job-marketplace && go run main.go"

echo [2/2] Starting Frontend Angular...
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
