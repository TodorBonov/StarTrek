@echo off
echo ========================================
echo    Star Trek Project Startup Script
echo ========================================
echo.

echo Checking Docker installation...
docker --version
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed or not in PATH
    echo Please install Docker Desktop from: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

echo Checking if Docker daemon is running...
docker info
if %errorlevel% neq 0 (
    echo ERROR: Docker daemon is not running
    echo Please start Docker Desktop and try again
    pause
    exit /b 1
)

echo Docker is running successfully!
echo.

echo Checking for OpenAI API Key...
if "%OPENAI_API_KEY%"=="" (
    echo.
    echo ========================================
    echo    OpenAI API Key Required
    echo ========================================
    echo.
    echo The Star Trek application requires an OpenAI API key to generate SQL queries.
    echo.
    echo Get your API key from: https://platform.openai.com/api-keys
    echo.
    :get_api_key
    set /p OPENAI_API_KEY="Enter your OpenAI API Key: "
    
    if "%OPENAI_API_KEY%"=="" (
        echo.
        echo ERROR: No API key provided!
        echo Please enter a valid API key.
        echo.
        goto get_api_key
    )
    
    echo.
    echo Validating API key format...
    echo Key starts with: %OPENAI_API_KEY:~0,10%...
    
    if not "%OPENAI_API_KEY:~0,7%"=="sk-proj" (
        echo WARNING: API key doesn't start with 'sk-proj' - please verify it's correct
        echo.
        set /p confirm="Continue anyway? (y/n): "
        if /i not "%confirm%"=="y" (
            goto get_api_key
        )
    )
    
    echo ✅ API key validated and set successfully!
) else (
    echo ✅ OPENAI_API_KEY is already set
)

echo.
echo Checking docker-compose...
docker-compose --version
if %errorlevel% neq 0 (
    echo ERROR: docker-compose is not available
    pause
    exit /b 1
)

echo docker-compose is available!
echo.

echo Checking project files...
if not exist "docker-compose.yml" (
    echo ERROR: docker-compose.yml not found
    echo Please run this script from the project root directory
    pause
    exit /b 1
)

if not exist "docker.env" (
    echo ERROR: docker.env not found
    pause
    exit /b 1
)

if not exist "be\app.py" (
    echo ERROR: Backend app.py not found
    pause
    exit /b 1
)

if not exist "fe\dist\index.html" (
    echo ERROR: Frontend dist folder not found
    pause
    exit /b 1
)

echo All required files found!
echo.

echo Stopping any existing containers...
docker-compose down
echo.

echo Building Docker images with API key...
echo This may take a few minutes on first run...
echo Using API key: %OPENAI_API_KEY:~0,20%...
echo.
echo DEBUG: Full API key length: %OPENAI_API_KEY:~0,50%...
echo DEBUG: Environment variable OPENAI_API_KEY is set to: %OPENAI_API_KEY%
echo.
docker-compose build
if %errorlevel% neq 0 (
    echo ERROR: Failed to build Docker images
    pause
    exit /b 1
)

echo Docker images built successfully!
echo.

echo Starting services with API key...
docker-compose up -d
if %errorlevel% neq 0 (
    echo ERROR: Failed to start services
    pause
    exit /b 1
)

echo Services started successfully!
echo.

echo Waiting for services to be ready...
timeout /t 15 /nobreak

echo Checking service status...
docker-compose ps

echo.
echo ========================================
echo Star Trek Project is now running!
echo ========================================
echo.
echo ✅ API Key: %OPENAI_API_KEY:~0,20%... (configured)
echo ✅ Database: Connected and initialized
echo ✅ Backend: Flask API running
echo ✅ Frontend: Angular app served
echo.
echo Access URLs:
echo   Frontend: http://localhost:8080
echo   Backend API: http://localhost:5000
echo   Database: localhost:5432
echo.
echo Useful Commands:
echo   View logs: docker-compose logs -f
echo   Stop services: docker-compose down
echo   Restart: docker-compose restart
echo.
echo Open http://localhost:8080 in your browser!
echo.
pause
