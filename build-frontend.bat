@echo off
echo ========================================
echo    Star Trek Frontend Build Script
echo ========================================
echo.

echo Building frontend with modular architecture...
cd fe
node build.js
if %errorlevel% neq 0 (
    echo ERROR: Frontend build failed
    pause
    exit /b 1
)

echo.
echo ✅ Frontend build completed successfully!
echo.
echo You can now run:
echo   docker-compose build frontend
echo   or
echo   docker-compose up
echo.
pause
