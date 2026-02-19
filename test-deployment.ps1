# Quick Test Script - Test Your Deployment
# Run this AFTER deploying to verify everything works

param(
    [string]$BackendUrl = "",
    [string]$FrontendUrl = ""
)

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "Deployment Test Suite" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

if ([string]::IsNullOrWhiteSpace($BackendUrl)) {
    $BackendUrl = Read-Host "Enter your backend URL (e.g., https://ai-marketing-backend.onrender.com)"
}

if ([string]::IsNullOrWhiteSpace($FrontendUrl)) {
    $FrontendUrl = Read-Host "Enter your frontend URL (e.g., https://ai-marketing-frontend.vercel.app)"
}

Write-Host ""
Write-Host "Testing deployment..." -ForegroundColor Yellow
Write-Host "Backend: $BackendUrl" -ForegroundColor Gray
Write-Host "Frontend: $FrontendUrl" -ForegroundColor Gray
Write-Host ""

# Test 1: Backend Health
Write-Host "Test 1: Backend Health Check" -ForegroundColor Cyan
try {
    $healthUrl = "$BackendUrl/health"
    $response = Invoke-RestMethod -Uri $healthUrl -Method Get -TimeoutSec 30
    
    if ($response.status -eq "ok") {
        Write-Host "✅ Backend is healthy!" -ForegroundColor Green
        Write-Host "   Status: $($response.status)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️  Backend returned unexpected status: $($response.status)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Backend health check failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    Write-Host "   Make sure backend is deployed and running." -ForegroundColor Yellow
}

Write-Host ""

# Test 2: Frontend Accessibility
Write-Host "Test 2: Frontend Accessibility" -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri $FrontendUrl -Method Get -TimeoutSec 30 -UseBasicParsing
    
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Frontend is accessible!" -ForegroundColor Green
        Write-Host "   Status Code: $($response.StatusCode)" -ForegroundColor Gray
    } else {
        Write-Host "⚠️  Frontend returned unexpected status: $($response.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Frontend accessibility test failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    Write-Host "   Make sure frontend is deployed." -ForegroundColor Yellow
}

Write-Host ""

# Test 3: Chrome Profile Configuration
Write-Host "Test 3: Chrome Profile Configuration" -ForegroundColor Cyan
$configFile = "chrome_profile_config.json"

if (Test-Path $configFile) {
    try {
        $config = Get-Content $configFile | ConvertFrom-Json
        $profilePath = $config.profile_path
        
        if (Test-Path $profilePath) {
            Write-Host "✅ Chrome profile configured!" -ForegroundColor Green
            Write-Host "   Path: $profilePath" -ForegroundColor Gray
        } else {
            Write-Host "⚠️  Chrome profile path not found: $profilePath" -ForegroundColor Yellow
            Write-Host "   Run: python setup_chrome_profile.py" -ForegroundColor Gray
        }
    } catch {
        Write-Host "❌ Error reading Chrome profile config" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
} else {
    Write-Host "⚠️  Chrome profile not configured" -ForegroundColor Yellow
    Write-Host "   Run: python setup_chrome_profile.py" -ForegroundColor Gray
}

Write-Host ""

# Test 4: Environment Files
Write-Host "Test 4: Environment Configuration" -ForegroundColor Cyan

$hasDeploymentEnv = Test-Path ".env.deployment"
$hasLocalEnv = Test-Path "backend\.env"

if ($hasDeploymentEnv) {
    Write-Host "✅ Deployment env file found (.env.deployment)" -ForegroundColor Green
} else {
    Write-Host "⚠️  No .env.deployment file" -ForegroundColor Yellow
    Write-Host "   Create one with your API keys for reference" -ForegroundColor Gray
}

if ($hasLocalEnv) {
    Write-Host "✅ Local backend env file found (backend\.env)" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No local backend .env file (OK for deployment)" -ForegroundColor Gray
}

Write-Host ""

# Test 5: Python Dependencies
Write-Host "Test 5: Python Dependencies" -ForegroundColor Cyan
try {
    $pythonInstalled = $null -ne (Get-Command python -ErrorAction SilentlyContinue)
    
    if ($pythonInstalled) {
        Write-Host "✅ Python installed" -ForegroundColor Green
        
        # Check key packages
        $packages = @("selenium", "undetected_chromedriver", "groq", "pandas")
        $allInstalled = $true
        
        foreach ($package in $packages) {
            try {
                $null = python -c "import $($package.Replace('_', ''))" 2>&1
                Write-Host "  ✅ $package" -ForegroundColor Green
            } catch {
                Write-Host "  ❌ $package not installed" -ForegroundColor Red
                $allInstalled = $false
            }
        }
        
        if (-not $allInstalled) {
            Write-Host "   Install missing packages: pip install selenium undetected-chromedriver groq pandas" -ForegroundColor Yellow
        }
    } else {
        Write-Host "⚠️  Python not installed" -ForegroundColor Yellow
        Write-Host "   Install from: https://python.org" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Error checking Python dependencies" -ForegroundColor Red
}

Write-Host ""

# Summary
Write-Host "====================================" -ForegroundColor Cyan
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "If all tests passed:" -ForegroundColor Green
Write-Host "  1. Open frontend: $FrontendUrl" -ForegroundColor Gray
Write-Host "  2. Create an account and login" -ForegroundColor Gray
Write-Host "  3. Test chatbot" -ForegroundColor Gray
Write-Host "  4. Run scraper locally: python reddit_scraper.py --api-key YOUR_KEY --reply-limit 2 --keyword ai --google-pages 1" -ForegroundColor Gray
Write-Host ""

Write-Host "If tests failed:" -ForegroundColor Red
Write-Host "  1. Check Render logs for backend errors" -ForegroundColor Gray
Write-Host "  2. Check Vercel deployment logs" -ForegroundColor Gray
Write-Host "  3. Review environment variables" -ForegroundColor Gray
Write-Host "  4. Check FREE_DEPLOYMENT_GUIDE_COMPLETE.md for troubleshooting" -ForegroundColor Gray
Write-Host ""

Write-Host "Support Resources:" -ForegroundColor Cyan
Write-Host "  - Render Logs: https://dashboard.render.com" -ForegroundColor Gray
Write-Host "  - Vercel Logs: https://vercel.com/dashboard" -ForegroundColor Gray
Write-Host "  - Deployment Guide: FREE_DEPLOYMENT_GUIDE_COMPLETE.md" -ForegroundColor Gray
Write-Host ""

# Pause
Read-Host "Press Enter to exit"
