@echo off
title MBTiles Generator
echo ============================================
echo  Generate MBTiles from OSM PBF
echo  Uses tilemaker in Docker
echo ============================================
echo.

if "%1"=="" (
    echo Usage: generate-tiles.bat ^<region^>
    echo.
    echo Example: generate-tiles.bat southern-zone-260628
    echo.
    echo Make sure the .osm.pbf file is in data\osrm\
    pause
    exit /b 1
)

set REGION=%1
set PBF_FILE=..\data\osrm\%REGION%.osm.pbf

if not exist %PBF_FILE% (
    echo [ERROR] PBF file not found: %PBF_FILE%
    pause
    exit /b 1
)

echo Generating MBTiles for %REGION%...
echo This will take several minutes and requires ~4GB RAM.
echo.

docker run --rm -v "%CD%\..\data\osrm:/data" ^
    -v "%CD%\..\data\tiles:/tiles" ^
    ghcr.io/systemed/tilemaker:master ^
    --input /data/%REGION%.osm.pbf ^
    --output /tiles/%REGION%.mbtiles ^
    --process /home/tilemaker/resources/process-openmaptiles.lua ^
    --config /home/tilemaker/resources/config-openmaptiles.json

if %ERRORLEVEL% neq 0 (
    echo.
    echo [WARN] tilemaker may not be available. Alternative:
    echo.
    echo 1. Download TileMaker from https://github.com/systemed/tilemaker/releases
    echo 2. Place it in your PATH
    echo 3. Run: tilemaker --input data\osrm\%REGION%.osm.pbf ^
           --output data\tiles\%REGION%.mbtiles
    pause
    exit /b 1
)

echo [OK] MBTiles generated: data\tiles\%REGION%.mbtiles
echo.
echo To serve: run tileserver-gl --mbtiles data/tiles/%REGION%.mbtiles
echo Or use: docker compose up -d tileserver
echo.
pause
