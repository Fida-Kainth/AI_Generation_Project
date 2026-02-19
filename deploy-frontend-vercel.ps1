# ========================================
# Deploy Frontend to Vercel
# ========================================
# This script helps you deploy the frontend to Vercel

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Deploy Frontend to Vercel" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if Vercel CLI is installed
$vercelInstalled = $null -ne (Get-Command vercel -ErrorAction SilentlyContinue)

if (-not $vercelInstalled) {
    Write-Host "❌ Vercel CLI is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Installing Vercel CLI..." -ForegroundColor Yellow
    npm install -g vercel
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install Vercel CLI" -ForegroundColor Red
        Write-Host "   Try manually: npm install -g vercel" -ForegroundColor Gray
        Read-Host "Press Enter to exit"
        exit 1
    }
    
    Write-Host "✅ Vercel CLI installed successfully!" -ForegroundColor Green
} else {
    Write-Host "✅ Vercel CLI is already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Pre-Deployment Checklist" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if ngrok is running
Write-Host "Checking requirements..." -ForegroundColor Yellow
Write-Host ""

$ngrokUrl = Read-Host "Enter your ngrok HTTPS URL (e.g., https://abc123.ngrok.io)"

if ([string]::IsNullOrWhiteSpace($ngrokUrl)) {
    Write-Host "❌ Ngrok URL is required!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please start ngrok first:" -ForegroundColor Yellow
    Write-Host "  1. Run: .\start-local-backend.ps1" -ForegroundColor Gray
    Write-Host "  2. Copy the ngrok HTTPS URL from the ngrok window" -ForegroundColor Gray
    Write-Host "  3. Run this script again" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Validate ngrok URL format
if (-not ($ngrokUrl -match '^https://[a-z0-9-]+\.ngrok(-free)?\.app$|^https://[a-z0-9-]+\.ngrok\.io$')) {
    Write-Host "⚠️  Warning: URL doesn't look like a valid ngrok URL" -ForegroundColor Yellow
    Write-Host "   Expected format: https://abc123.ngrok.io or https://abc123.ngrok-free.app" -ForegroundColor Gray
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne 'y' -and $continue -ne 'Y') {
        exit 0
    }
}

Write-Host ""
Write-Host "✅ Ngrok URL: $ngrokUrl" -ForegroundColor Green
Write-Host ""

# Update .env.production
Write-Host "Updating frontend/.env.production..." -ForegroundColor Yellow
$envProductionPath = Join-Path $PSScriptRoot "frontend\.env.production"
$envContent = "NEXT_PUBLIC_API_URL=$ngrokUrl"
$envContent | Out-File -FilePath $envProductionPath -Encoding UTF8 -Force
Write-Host "✅ Updated .env.production" -ForegroundColor Green
Write-Host ""

# Navigate to frontend directory
$frontendPath = Join-Path $PSScriptRoot "frontend"
Set-Location -Path $frontendPath

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Building Frontend..." -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Test build first
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Build failed! Please fix errors before deploying." -ForegroundColor Red
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "✅ Build successful!" -ForegroundColor Green
Write-Host ""

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Deploying to Vercel..." -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Running: vercel --prod" -ForegroundColor Gray
Write-Host ""
Write-Host "IMPORTANT: When prompted, set this environment variable:" -ForegroundColor Yellow
Write-Host "  Variable: NEXT_PUBLIC_API_URL" -ForegroundColor White
Write-Host "  Value: $ngrokUrl" -ForegroundColor White
Write-Host ""

# Deploy to Vercel
vercel --prod

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "=====================================" -ForegroundColor Green
    Write-Host "Deployment Successful! 🎉" -ForegroundColor Green
    Write-Host "=====================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "Next Steps:" -ForegroundColor Yellow
    Write-Host "  1. Copy your Vercel deployment URL" -ForegroundColor White
    Write-Host "  2. Open it in your browser" -ForegroundColor White
    Write-Host "  3. Test the application:" -ForegroundColor White
    Write-Host "     - User registration" -ForegroundColor Gray
    Write-Host "     - User login" -ForegroundColor Gray
    Write-Host "     - Chatbot functionality" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  4. Keep your local backend running!" -ForegroundColor White
    Write-Host "     - Backend must be running on your PC" -ForegroundColor Gray
    Write-Host "     - Ngrok tunnel must be active" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "  1. Not logged in to Vercel - Run: vercel login" -ForegroundColor Gray
    Write-Host "  2. Build errors - Check the error messages above" -ForegroundColor Gray
    Write-Host "  3. Network issues - Check your internet connection" -ForegroundColor Gray
    Write-Host ""
}

Write-Host ""
Read-Host "Press Enter to exit"
