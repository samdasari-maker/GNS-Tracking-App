@echo off
title OSRM Data Processor
setlocal enabledelayedexpansion

echo ============================================
echo  OSRM Data Processing Script
echo  Requires Docker Desktop
echo ============================================
echo.

if "%1"=="" (
    echo Usage: process-osrm.bat ^<region^>
    echo.
    echo Examples:
    echo   process-osrm.bat india
    echo   process-osrm.bat southern-zone-260628
    echo.
    echo Make sure the .osm.pbf file is in data\osrm\
    pause
    exit /b 1
)

set REGION=%1
set PBF_FILE=..\data\osrm\%REGION%-latest.osm.pbf
set PBF_FILE_ALT=..\data\osrm\%REGION%.osm.pbf

if exist %PBF_FILE% (
    set PBF=%PBF_FILE%
) else if exist %PBF_FILE_ALT% (
    set PBF=%PBF_FILE_ALT%
) else (
    echo [ERROR] PBF file not found: %PBF_FILE% or %PBF_FILE_ALT%
    echo Make sure the file is downloaded to data\osrm\
    pause
    exit /b 1
)

echo [1/3] Extracting OSRM data from %PBF%...
docker run --rm -v "%CD%\..\data\osrm:/data" ^
    ghcr.io/project-osrm/osrm-backend ^
    osrm-extract -p /opt/car.lua /data/%REGION%.osm.pbf

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Extraction failed
    pause
    exit /b 1
)
echo [OK] Extraction complete

echo [2/3] Contracting OSRM data...
docker run --rm -v "%CD%\..\data\osrm:/data" ^
    ghcr.io/project-osrm/osrm-backend ^
    osrm-contract /data/%REGION%.osrm

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Contract failed
    pause
    exit /b 1
)
echo [OK] Contract complete

echo [3/3] Starting OSRM server for testing...
docker run --rm -d -p 5000:5000 --name nd-osrm ^
    -v "%CD%\..\data\osrm:/data" ^
    ghcr.io/project-osrm/osrm-backend ^
    osrm-routed --algorithm mld /data/%REGION%.osrm

echo [OK] OSRM server running on http://localhost:5000
echo.
echo Test it: curl "http://localhost:5000/route/v1/driving/78.45,17.42;78.46,17.43"
echo.
pause
