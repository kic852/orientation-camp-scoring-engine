@echo off
chcp 65001 >nul
echo 🚀 和聲揸fit人 Backend Quick Start
echo ==================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ Node.js detected: 
node --version

REM Install dependencies
echo 📦 Installing dependencies...
npm install

REM Check if .env exists
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ⚠️  Please edit .env file with your database credentials before continuing.
    echo.
    pause
)

echo 🎯 Starting the backend service...
echo    The service will be available at: http://localhost:3001
echo    Health check: http://localhost:3001/health
echo    API docs: http://localhost:3001/api/
echo.
echo Press Ctrl+C to stop the service
echo.

npm run dev

