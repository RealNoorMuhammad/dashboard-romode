@echo off
REM Roblox OAuth Setup Script for Windows
REM This script helps you set up the Roblox OAuth integration

echo.
echo ============================================
echo 🎮 Roblox OAuth Setup for Corpus Dashboard
echo ============================================
echo.

REM Check if .env exists
if not exist .env (
    echo 📝 Creating .env file from template...
    (
        echo # Roblox OAuth Configuration
        echo # Get these from https://create.roblox.com/credentials
        echo.
        echo VITE_ROBLOX_CLIENT_ID=YOUR_CLIENT_ID
        echo VITE_ROBLOX_REDIRECT_URI=http://localhost:5173/oauth/callback
        echo VITE_BACKEND_URL=http://localhost:3001
    ) > .env
    echo ✅ Created .env file
    echo ⚠️  Please edit .env and add your ROBLOX_CLIENT_ID
) else (
    echo ✅ .env file already exists
)

echo.

REM Check backend setup
if not exist backend (
    echo ❌ Backend directory not found
    exit /b 1
)

cd backend

if not exist .env (
    echo 📝 Creating backend .env file...
    (
        echo # Roblox OAuth Backend Configuration
        echo # Get these from https://create.roblox.com/credentials
        echo.
        echo ROBLOX_CLIENT_ID=YOUR_CLIENT_ID
        echo ROBLOX_CLIENT_SECRET=YOUR_CLIENT_SECRET
        echo ROBLOX_REDIRECT_URI=http://localhost:5173/oauth/callback
        echo PORT=3001
    ) > .env
    echo ✅ Created backend/.env file
    echo ⚠️  Please edit backend\.env and add your credentials
) else (
    echo ✅ Backend .env file already exists
)

REM Check if node_modules exists
if not exist node_modules (
    echo.
    echo 📦 Installing backend dependencies...
    call npm install
    if errorlevel 1 (
        echo ❌ Failed to install backend dependencies
        exit /b 1
    )
    echo ✅ Backend dependencies installed
) else (
    echo ✅ Backend dependencies already installed
)

cd ..

REM Check frontend dependencies
if not exist node_modules (
    echo.
    echo 📦 Installing frontend dependencies...
    call npm install
    if errorlevel 1 (
        echo ❌ Failed to install frontend dependencies
        exit /b 1
    )
    echo ✅ Frontend dependencies installed
) else (
    echo ✅ Frontend dependencies already installed
)

echo.
echo ============================================
echo 🎉 Setup Complete!
echo.
echo 📖 Next Steps:
echo.
echo 1. For DEMO MODE (no credentials needed):
echo    npm run dev
echo    Then click 'Login with Roblox' to see mock auth
echo.
echo 2. For REAL OAUTH:
echo    a) Get credentials from https://create.roblox.com/credentials
echo    b) Edit .env and backend\.env with your credentials
echo    c) Start backend: cd backend ^&^& npm start
echo    d) Start frontend (new terminal): npm run dev
echo.
echo 📚 Documentation:
echo    - Quick Start: ROBLOX_OAUTH_QUICKSTART.md
echo    - Full Guide: ROBLOX_OAUTH_GUIDE.md
echo    - Implementation: ROBLOX_OAUTH_IMPLEMENTATION.md
echo.
echo ============================================
echo.
pause

