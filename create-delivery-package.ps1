# Client Delivery Package Creation Script
# This script creates a comprehensive zip package for client delivery

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "AI Marketing Agency - Client Delivery Package Creator" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Define paths
$projectRoot = $PSScriptRoot
$stagingDir = Join-Path $projectRoot "delivery-staging"
$outputZip = Join-Path $projectRoot "ai-marketing-agency-delivery.zip"

# Clean up any existing staging directory or zip file
Write-Host "Cleaning up previous builds..." -ForegroundColor Yellow
if (Test-Path $stagingDir) {
    Remove-Item -Path $stagingDir -Recurse -Force
}
if (Test-Path $outputZip) {
    Remove-Item -Path $outputZip -Force
}

# Create staging directory
Write-Host "Creating staging directory..." -ForegroundColor Green
New-Item -ItemType Directory -Path $stagingDir | Out-Null

# Copy Backend Files
Write-Host "Copying backend files..." -ForegroundColor Green
$backendDest = Join-Path $stagingDir "backend"
New-Item -ItemType Directory -Path $backendDest | Out-Null

# Copy backend files excluding large directories
Get-ChildItem -Path (Join-Path $projectRoot "backend") | Where-Object {
    $_.Name -notin @('node_modules', 'dist', '.next', 'uploads')
} | Copy-Item -Destination $backendDest -Recurse -Force

# Copy Frontend Files
Write-Host "Copying frontend files..." -ForegroundColor Green
$frontendDest = Join-Path $stagingDir "frontend"
New-Item -ItemType Directory -Path $frontendDest | Out-Null

# Copy frontend files excluding large directories
Get-ChildItem -Path (Join-Path $projectRoot "frontend") | Where-Object {
    $_.Name -notin @('node_modules', '.next', '.git', '.vercel')
} | Copy-Item -Destination $frontendDest -Recurse -Force

# Create scripts directory and copy scripts
Write-Host "Copying scripts..." -ForegroundColor Green
$scriptsDest = Join-Path $stagingDir "scripts"
New-Item -ItemType Directory -Path $scriptsDest | Out-Null

# Copy Python scripts
$pythonScripts = @(
    'setup_chrome_profile.py',
    'facebook_scraper.py',
    'twitter_scraper.py',
    'linkedin_scraper.py',
    'reddit_scraper.py'
)

foreach ($script in $pythonScripts) {
    $sourcePath = Join-Path $projectRoot $script
    if (Test-Path $sourcePath) {
        Copy-Item -Path $sourcePath -Destination $scriptsDest -Force
    }
}

# Copy PowerShell scripts
$psScripts = @(
    'start-local-backend.ps1',
    'deploy-frontend-vercel.ps1',
    'setup-social-scraper.ps1',
    'deploy-setup.ps1'
)

foreach ($script in $psScripts) {
    $sourcePath = Join-Path $projectRoot $script
    if (Test-Path $sourcePath) {
        Copy-Item -Path $sourcePath -Destination $scriptsDest -Force
    }
}

# Copy configuration files
Write-Host "Copying configuration files..." -ForegroundColor Green
Copy-Item -Path (Join-Path $projectRoot "docker-compose.yml") -Destination $stagingDir -Force
Copy-Item -Path (Join-Path $projectRoot "requirements.txt") -Destination $stagingDir -Force

# Create updated chrome_profile_config.json with relative path
Write-Host "Creating Chrome profile configuration..." -ForegroundColor Green
$chromeConfig = @{
    profile_path = "./chrome_profile"
} | ConvertTo-Json
$chromeConfig | Out-File -FilePath (Join-Path $stagingDir "chrome_profile_config.json") -Encoding UTF8 -Force

# Copy essential documentation
Write-Host "Copying documentation..." -ForegroundColor Green
$docsToInclude = @(
    'QUICKSTART.md',
    'DEPLOYMENT_COMPLETE.md',
    'GET_NGROK_URL.md'
)

foreach ($doc in $docsToInclude) {
    $sourcePath = Join-Path $projectRoot $doc
    if (Test-Path $sourcePath) {
        Copy-Item -Path $sourcePath -Destination $stagingDir -Force
    }
}

# Copy root .env file if it exists
if (Test-Path (Join-Path $projectRoot ".env")) {
    Copy-Item -Path (Join-Path $projectRoot ".env") -Destination $stagingDir -Force
}

Write-Host ""
Write-Host "Package contents prepared successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Staging directory structure:" -ForegroundColor Cyan
Get-ChildItem -Path $stagingDir -Recurse -Directory | Select-Object FullName | ForEach-Object {
    Write-Host "  $($_.FullName.Replace($stagingDir, ''))" -ForegroundColor Gray
}

# Create the zip file
Write-Host ""
Write-Host "Creating zip archive..." -ForegroundColor Yellow
Compress-Archive -Path "$stagingDir\*" -DestinationPath $outputZip -Force

# Get zip file size
$zipSize = (Get-Item $outputZip).Length / 1MB
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "SUCCESS! Package created successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Package location: $outputZip" -ForegroundColor Cyan
Write-Host "Package size: $([math]::Round($zipSize, 2)) MB" -ForegroundColor Cyan
Write-Host ""

# Clean up staging directory
Write-Host "Cleaning up staging directory..." -ForegroundColor Yellow
Remove-Item -Path $stagingDir -Recurse -Force

Write-Host ""
Write-Host "Package is ready for client delivery!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Review the package contents" -ForegroundColor White
Write-Host "2. Test extraction and setup in a clean environment" -ForegroundColor White
Write-Host "3. Deliver to client" -ForegroundColor White
Write-Host ""
