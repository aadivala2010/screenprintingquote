@echo off
setlocal

title Screen Printing Estimate Demo

set "SOURCE_DIR=%~dp0"
set "SOURCE_DIR=%SOURCE_DIR:~0,-1%"
set "PREVIEW_DIR=%TEMP%\screen-printing-estimate-demo"
set "PORT=3000"

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Please install Node.js first.
  pause
  exit /b 1
)

echo.
echo Starting Screen Printing Estimate Demo...
echo.

echo Checking for an old demo server on port %PORT%...
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
  echo Stopping old server process %%P...
  taskkill /F /PID %%P >nul 2>nul
)

if not exist "%PREVIEW_DIR%" (
  mkdir "%PREVIEW_DIR%" >nul 2>nul
)

echo Refreshing demo files...
robocopy "%SOURCE_DIR%" "%PREVIEW_DIR%" /MIR /XD node_modules .next /XF run-demo.bat /R:1 /W:1 >nul
if errorlevel 8 (
  echo Failed to prepare the preview folder.
  echo.
  echo Source:
  echo %SOURCE_DIR%
  echo.
  echo Preview folder:
  echo %PREVIEW_DIR%
  echo.
  echo Try closing any open terminal or editor using the preview folder, then run this file again.
  pause
  exit /b 1
)

cd /d "%PREVIEW_DIR%"

set "INSTALL_NEEDED=0"
if not exist "node_modules" set "INSTALL_NEEDED=1"

if exist "package-lock.json" (
  for /f "skip=1 tokens=* delims=" %%A in ('certutil -hashfile package-lock.json SHA256 ^| findstr /v /i "certutil"') do (
    set "CURRENT_HASH=%%A"
    goto :hash_done
  )
)
:hash_done

if exist ".package-lock.hash" (
  set /p "PREVIOUS_HASH="<".package-lock.hash"
) else (
  set "INSTALL_NEEDED=1"
)

if not "%CURRENT_HASH%"=="%PREVIOUS_HASH%" set "INSTALL_NEEDED=1"

if "%INSTALL_NEEDED%"=="1" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
  if defined CURRENT_HASH echo %CURRENT_HASH%>".package-lock.hash"
)

echo.
echo Opening http://localhost:%PORT%
start "" "http://localhost:%PORT%"
echo.
echo Keep this window open while using the demo.
echo Press Ctrl+C to stop the server.
echo.

call npm run dev -- --port %PORT%

echo.
echo The demo server stopped.
pause

endlocal
