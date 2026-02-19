# Social Media Scraper Setup Script
# Run this script to set up the social media scraper integration

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Social Media Scraper Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the correct directory
if (-not (Test-Path "backend")) {
    Write-Host "Error: Please run this script from the project root directory" -ForegroundColor Red
    exit 1
}

# Step 1: Install Python dependencies
Write-Host "[1/4] Installing Python dependencies..." -ForegroundColor Yellow
Set-Location backend\src\social-scraper\python-scripts

if (Get-Command python -ErrorAction SilentlyContinue) {
    python -m pip install -r requirements.txt
} elseif (Get-Command python3 -ErrorAction SilentlyContinue) {
    python3 -m pip install -r requirements.txt
} else {
    Write-Host "Error: Python not found. Please install Python 3.7+" -ForegroundColor Red
    exit 1
}

Set-Location ..\..\..\..

# Step 2: Generate Prisma Client
Write-Host ""
Write-Host "[2/4] Generating Prisma Client..." -ForegroundColor Yellow
Set-Location backend
npm install
npx prisma generate

# Step 3: Run migrations
Write-Host ""
Write-Host "[3/4] Running database migrations..." -ForegroundColor Yellow
Write-Host "Note: This will create new tables in your database" -ForegroundColor Cyan
$confirm = Read-Host "Continue? (y/n)"
if ($confirm -eq "y") {
    npx prisma migrate dev --name add-social-scraper
} else {
    Write-Host "Skipping migrations. Run 'npx prisma migrate dev' manually later." -ForegroundColor Yellow
}

Set-Location ..

# Step 4: Check environment variables
Write-Host ""
Write-Host "[4/4] Checking environment variables..." -ForegroundColor Yellow

$envPath = "backend\.env"
if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    if ($envContent -notmatch "GROQ_API_KEY") {
        Write-Host ""
        Write-Host "Add the following to your backend/.env file:" -ForegroundColor Cyan
        Write-Host "GROQ_API_KEY=your_groq_api_key_here" -ForegroundColor Green
        Write-Host ""
        Write-Host "You can get a Groq API key from: https://console.groq.com" -ForegroundColor Cyan
    } else {
        Write-Host "GROQ_API_KEY found in .env file" -ForegroundColor Green
    }
} else {
    Write-Host "Warning: backend/.env file not found" -ForegroundColor Yellow
    Write-Host "Create it and add: GROQ_API_KEY=your_groq_api_key_here" -ForegroundColor Cyan
}

# Done
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start the backend: cd backend && npm run start:dev" -ForegroundColor White
Write-Host "2. Start the frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "3. Navigate to /social-scraper in your browser" -ForegroundColor White
Write-Host ""
Write-Host "For more information, see SOCIAL_SCRAPER_INTEGRATION.md" -ForegroundColor Cyan
Write-Host ""
