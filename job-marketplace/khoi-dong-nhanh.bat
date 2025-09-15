@echo off
chcp 65001 >nul
cls

echo ╔════════════════════════════════════════╗
echo ║      KHỞI ĐỘNG NHANH HỆ THỐNG         ║
echo ║        JOB MARKETPLACE                 ║
echo ╚════════════════════════════════════════╝
echo.

echo 🚀 Đang khởi động Backend...
start "Backend" cmd /k "title Backend API && go run main.go"

timeout /t 2 /nobreak >nul

echo 🎨 Đang khởi động Frontend...
start "Frontend" cmd /k "title Frontend Angular && cd frontend && npm start"

echo.
echo ✅ Đã khởi động thành công!
echo.
echo 📱 Truy cập ứng dụng:
echo    Frontend: http://localhost:4200
echo    Backend:  http://localhost:9090
echo.
pause






