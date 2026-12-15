@echo off
title HeartWise AI - Clinical Analytics System
color 0A

echo ==========================================================
echo        HeartWise AI - Quick Start Launcher
echo ==========================================================
echo.

:: Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH!
    echo Please install Python 3.10+ from https://www.python.org/
    pause
    exit /b 1
)

:: Check Node
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/3] Checking and training model if needed...
if not exist "backend\models\heart_pipeline.joblib" (
    echo Training machine learning pipeline...
    python backend\ml\train.py
)

echo.
echo [2/3] Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "HeartWise AI - Backend API" cmd /k "python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo.
echo [3/3] Launching React Frontend on http://127.0.0.1:5173 ...
cd frontend
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    npm install
)
npm run dev -- --host 127.0.0.1 --port 5173
pause
