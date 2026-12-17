@echo off
cd /d "%~dp0"
if not exist "node_modules\electron" (
    echo Installing dependencies for the first time...
    call npm install --silent
    echo.
)
echo Starting macOS Desktop Widgets...
start "" /B npx electron . >nul 2>&1
exit
