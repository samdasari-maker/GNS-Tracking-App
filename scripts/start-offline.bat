@echo off
title Next Defence — Offline Mode
echo ============================================
echo  Starting Next Defence in Offline Mode
echo ============================================
echo.

REM Check Docker
where docker >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker not found. Install Docker Desktop first.
    pause
    exit /b 1
)

REM Check if tile MBTiles exists
if not exist "..\data\tiles\*.mbtiles" (
    echo [WARN] No MBTiles found in data\tiles\
    echo Map tiles will not be available.
    echo Run scripts\generate-tiles.bat first.
    echo.
)

REM Check if OSRM data exists
if not exist "..\data\osrm\*.osrm" (
    echo [WARN] No OSRM data found in data\osrm\
    echo Routing will use fallback (straight-line).
    echo Run scripts\process-osrm.bat first.
    echo.
)

echo Starting infrastructure services...
cd /d "%~dp0.."
docker compose up -d 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker Compose failed
    pause
    exit /b 1
)

echo [OK] Tile server: http://localhost:8080
echo [OK] OSRM server: http://localhost:5000
echo.
echo Starting backend...
start "Backend" cmd /c "cd backend && npm start"
timeout /t 3 /nobreak >nul

echo Starting frontend (admin dashboard)...
start "Admin Dashboard" cmd /c "cd admin-dashboard && npm run dev"
timeout /t 2 /nobreak >nul

echo Starting frontend (soldier view)...
start "Frontend" cmd /c "cd frontend && npm run dev"

echo.
echo ============================================
echo  All services started!
echo ============================================
echo.
echo  Admin Dashboard : http://localhost:5173
echo  Soldier View    : http://localhost:5174
echo  Tile Server     : http://localhost:8080
echo  OSRM API        : http://localhost:5000
echo  Backend API     : http://localhost:3000
echo  Map Page        : http://localhost:3000/leaflet-map.html
echo.
pause
