@echo off
echo ========================================
echo    Push Star Trek Project to GitHub
echo ========================================
echo.

echo Checking Git installation...
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo Git not found in PATH. Trying common locations...
    
    if exist "C:\Program Files\Git\bin\git.exe" (
        set "GIT_PATH=C:\Program Files\Git\bin\git.exe"
        echo Found Git at: %GIT_PATH%
    ) else if exist "C:\Program Files (x86)\Git\bin\git.exe" (
        set "GIT_PATH=C:\Program Files (x86)\Git\bin\git.exe"
        echo Found Git at: %GIT_PATH%
    ) else (
        echo ERROR: Git is not installed or not found
        echo Please install Git from: https://git-scm.com/download/win
        echo Or use GitHub Desktop: https://desktop.github.com/
        echo.
        echo You can also manually upload files through GitHub web interface.
        pause
        exit /b 1
    )
) else (
    set "GIT_PATH=git"
    echo Git found in PATH
)

echo.
echo Using Git at: %GIT_PATH%
echo.

echo Checking git repository status...
%GIT_PATH% status
if %errorlevel% neq 0 (
    echo Initializing git repository...
    %GIT_PATH% init
)

echo.
echo Adding remote repository...
%GIT_PATH% remote remove origin 2>nul
%GIT_PATH% remote add origin https://github.com/TodorBonov/StarTrek.git

echo.
echo Adding all files...
%GIT_PATH% add .

echo.
echo Committing changes...
%GIT_PATH% commit -m "Add Star Trek Voice-to-SQL application

- Flask backend with speech recognition
- Angular frontend with modern UI
- PostgreSQL database with healthcare dataset
- Docker containerization
- Voice-to-SQL functionality"

echo.
echo Pushing to GitHub...
%GIT_PATH% branch -M main
%GIT_PATH% push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to push to GitHub
    echo This might be because:
    echo 1. You need to authenticate with GitHub
    echo 2. You might not have write access to the repository
    echo 3. Network connectivity issues
    echo.
    echo Solutions:
    echo 1. Use GitHub Desktop: https://desktop.github.com/
    echo 2. Set up Git authentication: https://docs.github.com/en/get-started/getting-started-with-git/setting-up-git
    echo 3. Upload files manually through GitHub web interface
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Successfully pushed to GitHub!
echo ========================================
echo.
echo Repository URL: https://github.com/TodorBonov/StarTrek.git
echo.
echo Your Star Trek project is now on GitHub!
echo You can view it at: https://github.com/TodorBonov/StarTrek
echo.
pause
