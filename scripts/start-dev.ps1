<#
.SYNOPSIS
    Automated developer launcher for HeartWise AI on Windows.
.DESCRIPTION
    Verifies Python and Node.js prerequisites, installs dependencies if missing,
    ensures the ML model pipeline is trained and serialized, and concurrently
    launches the FastAPI backend and Vite frontend development servers.
#>

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "       HeartWise AI — Clinical Analytics System          " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Check Python
Write-Host "`n[1/5] Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host " [+] Found Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host " [!] ERROR: Python is not installed or not in system PATH." -ForegroundColor Red
    Write-Host "     Please install Python 3.10+ from https://www.python.org/downloads/" -ForegroundColor Red
    exit 1
}

# 2. Check Node.js
Write-Host "`n[2/5] Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    $npmVersion = npm --version 2>&1
    Write-Host " [+] Found Node.js $nodeVersion (npm v$npmVersion)" -ForegroundColor Green
} catch {
    Write-Host " [!] ERROR: Node.js is not installed or not in system PATH." -ForegroundColor Red
    Write-Host "     Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# 3. Check / Install Python Dependencies
Write-Host "`n[3/5] Verifying Python backend dependencies..." -ForegroundColor Yellow
try {
    python -c "import fastapi, uvicorn, sklearn, pandas, numpy, joblib" 2>$null
    Write-Host " [+] Python dependencies verified." -ForegroundColor Green
} catch {
    Write-Host " [*] Installing Python requirements from backend/requirements.txt..." -ForegroundColor Cyan
    pip install -r backend/requirements.txt
}

# 4. Check / Train ML Model Pipeline
Write-Host "`n[4/5] Verifying trained model artifacts..." -ForegroundColor Yellow
$modelArtifact = "backend/models/heart_pipeline.joblib"
$metricsArtifact = "backend/artifacts/metrics.json"

if (-not (Test-Path $modelArtifact) -or -not (Test-Path $metricsArtifact)) {
    Write-Host " [*] Trained model artifacts not found. Initiating ML training pipeline..." -ForegroundColor Cyan
    python backend/ml/train.py
    Write-Host " [+] Model training complete and pipeline serialized." -ForegroundColor Green
} else {
    Write-Host " [+] Serialized model pipeline found: $modelArtifact" -ForegroundColor Green
}

# 5. Check / Install Frontend Dependencies
Write-Host "`n[5/5] Verifying React TypeScript frontend dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "frontend/node_modules")) {
    Write-Host " [*] Installing frontend dependencies (npm install)..." -ForegroundColor Cyan
    Push-Location "frontend"
    npm install
    Pop-Location
} else {
    Write-Host " [+] Frontend dependencies verified." -ForegroundColor Green
}

# 6. Launch Servers
Write-Host "`n==========================================================" -ForegroundColor Cyan
Write-Host " Starting Backend API (Port 8000) & Frontend UI (Port 5173)..." -ForegroundColor Cyan
Write-Host "   Frontend Dashboard:  http://localhost:5173" -ForegroundColor Green
Write-Host "   FastAPI Swagger:     http://localhost:8000/docs" -ForegroundColor Green
Write-Host "   Health Endpoint:     http://localhost:8000/api/health" -ForegroundColor Green
Write-Host " Press Ctrl+C in this window to stop both servers." -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

# Start FastAPI backend process in background job
$backendJob = Start-Process python -ArgumentList "-m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload" -PassThru

# Start Vite frontend in foreground
Push-Location "frontend"
try {
    npm run dev -- --host 127.0.0.1 --port 5173
} finally {
    Pop-Location
    Write-Host "`n[*] Terminating backend server..." -ForegroundColor Yellow
    if ($backendJob -and -not $backendJob.HasExited) {
        Stop-Process -Id $backendJob.Id -Force -ErrorAction SilentlyContinue
    }
    Write-Host "[+] Shutdown complete." -ForegroundColor Green
}
