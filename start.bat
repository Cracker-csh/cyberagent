@echo off

REM CyberAgent Startup Script for Windows

echo.
echo 🚀 Starting CyberAgent...
echo.

REM Check if Docker is running
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed or not running. Please install Docker Desktop.
    pause
    exit /b 1
)

REM Check for API key
if "%ANTHROPIC_API_KEY%"=="" (
    echo ⚠️  ANTHROPIC_API_KEY not set. Using placeholder value.
    echo Please set your API key: set ANTHROPIC_API_KEY=your_key_here
    set ANTHROPIC_API_KEY=dev-key-placeholder
)

REM Start services
echo 📦 Starting Docker containers...
docker-compose up -d

REM Wait for services
echo ⏳ Waiting for services to be ready...
timeout /t 10

REM Check status
echo.
echo 🔍 Checking service status...
docker-compose ps

echo.
echo ✅ CyberAgent is running!
echo.
echo 📍 URLs:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo.
echo 🔐 Default Credentials:
echo    Register or login at http://localhost:3000
echo.
echo ⚠️  Remember: Only test systems you own or have permission to test!
echo.
echo To stop: docker-compose down
echo.
pause
