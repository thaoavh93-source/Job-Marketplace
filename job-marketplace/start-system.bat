@echo off
echo ========================================
echo    JOB MARKETPLACE SYSTEM STARTUP
echo ========================================
echo.

echo [1/3] Starting Backend Server...
start "Backend Server" cmd /c "cd job-marketplace && go run main.go && pause"

echo [2/3] Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

echo [3/3] Starting Frontend Angular...
start "Frontend Angular" cmd /c "cd job-marketplace/frontend && npm start && pause"

echo.
echo ========================================
echo    SYSTEM STARTED SUCCESSFULLY!
echo ========================================
echo.
echo Backend:  http://localhost:9090
echo Frontend: http://localhost:4200
echo Dashboard: working-dashboard-fixed.html
echo.
echo Press any key to exit...
pause >nul
