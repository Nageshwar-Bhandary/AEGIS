@echo off
title AEGIS Local Edge Computing Server
echo ======================================================================
echo           AEGIS Local Edge Server (Faster-Whisper + KavachScam-18K)
echo           Zero-Cloud Architecture for Physical Device Testing
echo ======================================================================
echo.
cd /d "%~dp0"
echo [*] Starting FastAPI server on http://0.0.0.0:8000 ...
python -m uvicorn edge_server.server:app --host 0.0.0.0 --port 8000
pause
