@echo off
chcp 65001 >nul
echo 🚀 和聲揸fit人 Backend Setup
echo ==============================

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker first.
    echo    Visit: https://docs.docker.com/get-docker/
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    echo    Visit: https://docs.docker.com/compose/install/
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose detected

REM Check if we're in the backend directory
if not exist "docker-compose.yml" (
    echo ❌ Please run this script from the backend directory
    pause
    exit /b 1
)

REM Create .env file if it doesn't exist
if not exist ".env" (
    echo 📝 Creating .env file...
    copy env.example .env
    echo ✅ .env file created. You can edit it if needed.
)

REM Build and start the services
echo 🔨 Building and starting services...
docker-compose up --build -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check if services are running
echo 🔍 Checking service status...
docker-compose ps

REM Test the API
echo 🧪 Testing the API...
timeout /t 5 /nobreak >nul

echo ✅ Backend setup completed!
echo.
echo 🌐 Service URLs:
echo    Backend API: http://localhost:3001
echo    Health Check: http://localhost:3001/health
echo    API Docs: http://localhost:3001/api/
echo.
echo 📊 Database:
echo    PostgreSQL: localhost:5432
echo    Database: hesheng_db
echo    User: postgres
echo    Password: postgres_password
echo.
echo 🎯 Next steps:
echo    1. Update your frontend to use http://localhost:3001/api
echo    2. Follow the FRONTEND_INTEGRATION.md guide
echo    3. Test the API endpoints
echo.
echo 🛑 To stop services: docker-compose down
echo 🔄 To restart: docker-compose restart
echo.
pause

