@echo off
REM Game Keys Market - Installation Script

echo.
echo ╔════════════════════════════════════════╗
echo ║  🎮 Game Keys Market - Setup Script   ║
echo ║  Ready for GitHub & Deployment  🌸   ║
echo ╚════════════════════════════════════════╝
echo.

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found!
    echo 📥 Install from: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js: %NODE_VERSION%

echo.
echo 📦 Installing dependencies...
cd backend
call npm install

echo.
echo ✅ Setup complete!
echo.
echo ╔═══════════════════════════════════════════╗
echo ║  Next Steps:                            ║
echo ├─────────────────────────────────────────┤
echo ║  1. npm start (in backend folder)       ║
echo ║  2. Open: http://localhost:3000         ║
echo ╚═══════════════════════════════════════════╝
echo.

pause