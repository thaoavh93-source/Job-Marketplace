@echo off
echo ========================================
echo    DEPLOY TO VERCEL - JOB MARKETPLACE
echo ========================================
echo.

echo [1/5] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)
echo ✓ Node.js is installed

echo.
echo [2/5] Checking Vercel CLI...
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Vercel CLI...
    npm install -g vercel
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install Vercel CLI!
        pause
        exit /b 1
    )
)
echo ✓ Vercel CLI is ready

echo.
echo [3/5] Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)
echo ✓ Dependencies installed

echo.
echo [4/5] Building for production...
npm run build:prod
if %errorlevel% neq 0 (
    echo ERROR: Build failed!
    pause
    exit /b 1
)
echo ✓ Build completed

echo.
echo [5/5] Deploying to Vercel...
echo.
echo IMPORTANT: You need to:
echo 1. Login to Vercel (if not already logged in)
echo 2. Update backend URL in vercel.json
echo 3. Configure environment variables
echo.
echo Press any key to continue with deployment...
pause >nul

vercel --prod

echo.
echo ========================================
echo    DEPLOYMENT COMPLETED!
echo ========================================
echo.
echo Next steps:
echo 1. Check your Vercel dashboard for the deployment URL
echo 2. Update backend URL in vercel.json if needed
echo 3. Test the application
echo.
pause

