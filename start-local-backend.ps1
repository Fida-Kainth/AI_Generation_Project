# ========================================
# Start Local Backend with Ngrok Tunnel
# ========================================
# This script starts your local backend and exposes it via ngrok
# so your Vercel-deployed frontend can access it

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "AI Marketing Agency - Local Backend" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if ngrok is installed
$ngrokPath = Join-Path $PSScriptRoot "ngrok.exe"
$ngrokInstalled = Test-Path $ngrokPath

if (-not $ngrokInstalled) {
    # Try system PATH
    $ngrokInstalled = $null -ne (Get-Command ngrok -ErrorAction SilentlyContinue)
    if ($ngrokInstalled) {
        $ngrokPath = "ngrok"
    }
}

if (-not $ngrokInstalled) {
    Write-Host "❌ ngrok is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Install ngrok using one of these methods:" -ForegroundColor Yellow
    Write-Host "  1. Chocolatey: choco install ngrok" -ForegroundColor Gray
    Write-Host "  2. Download: https://ngrok.com/download" -ForegroundColor Gray
    Write-Host "  3. Scoop: scoop install ngrok" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "✅ ngrok is installed" -ForegroundColor Green
Write-Host ""

# Check if Docker is running (for PostgreSQL)
Write-Host "Checking Docker status..." -ForegroundColor Yellow
$dockerRunning = $null -ne (Get-Process "Docker Desktop" -ErrorAction SilentlyContinue)

if (-not $dockerRunning) {
    Write-Host "⚠️  Docker Desktop is not running" -ForegroundColor Yellow
    Write-Host "   Starting Docker..." -ForegroundColor Gray
    Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    Write-Host "   Waiting for Docker to start (30 seconds)..." -ForegroundColor Gray
    Start-Sleep -Seconds 30
}

# Start PostgreSQL container
Write-Host ""
Write-Host "Starting PostgreSQL database..." -ForegroundColor Yellow
Set-Location -Path $PSScriptRoot

try {
    docker-compose up -d postgres
    Write-Host "✅ PostgreSQL is running" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Could not start PostgreSQL via Docker" -ForegroundColor Yellow
    Write-Host "   Make sure docker-compose.yml exists and Docker is running" -ForegroundColor Gray
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Starting Backend Server..." -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Start backend in a new window
$backendPath = Join-Path $PSScriptRoot "backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; npm run start:dev"

Write-Host "✅ Backend server starting in new window..." -ForegroundColor Green
Write-Host "   Waiting for backend to be ready (10 seconds)..." -ForegroundColor Gray
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Starting Ngrok Tunnel..." -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Start ngrok in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$ngrokPath' http 3001"

Write-Host "✅ Ngrok tunnel starting in new window!" -ForegroundColor Green
Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Check the ngrok window for your public URL" -ForegroundColor White
Write-Host "     It will look like: https://abc123.ngrok.io" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Copy the HTTPS URL (not HTTP)" -ForegroundColor White
Write-Host ""
Write-Host "  3. Update frontend/.env.production:" -ForegroundColor White
Write-Host "     NEXT_PUBLIC_API_URL=https://your-ngrok-url.ngrok.io" -ForegroundColor Gray
Write-Host ""
Write-Host "  4. Deploy frontend to Vercel:" -ForegroundColor White
Write-Host "     cd frontend" -ForegroundColor Gray
Write-Host "     vercel --prod" -ForegroundColor Gray
Write-Host ""
Write-Host "  5. Add environment variable in Vercel dashboard:" -ForegroundColor White
Write-Host "     NEXT_PUBLIC_API_URL = https://your-ngrok-url.ngrok.io" -ForegroundColor Gray
Write-Host ""

Write-Host "🎉 Your local backend is now accessible from the internet!" -ForegroundColor Green
Write-Host ""

Read-Host "Press Enter to exit"
