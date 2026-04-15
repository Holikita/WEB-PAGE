@echo off
REM Game Keys Market - One-Click Starter

echo ===========================================
echo   Game Keys Market 🎮🌸
echo   Starting Application...
echo ===========================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js found

echo.
echo Checking if dependencies are installed...
if not exist "backend\node_modules" (
    echo Installing dependencies (this may take a few minutes)...
    cd backend
    call npm install
    cd ..
    echo ✓ Dependencies installed
) else (
    echo ✓ Dependencies already installed
)

echo.
echo Starting Server...
echo Server will run on: http://localhost:3000
echo Frontend: Open backend/../frontend/index.html
echo.
echo Press Ctrl+C to stop the server
echo.

cd backend
node server.js

pause