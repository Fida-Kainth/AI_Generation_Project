# Client Delivery Package Creator
# This script creates a zip file with all necessary project files
# Excludes: chrome_profile, chrome_profile_facebook, node_modules, .next, dist

Write-Host "Creating client delivery package..." -ForegroundColor Cyan

# Define paths to exclude
$excludeDirs = @(
    'chrome_profile',
    'chrome_profile_facebook',
    'node_modules',
    '.next',
    'dist',
    '.git'
)

# Output zip file name
$outputZip = 'ai-marketing-agency-client-delivery.zip'

# Remove existing zip if it exists
if (Test-Path $outputZip) {
    Write-Host "Removing existing zip file..." -ForegroundColor Yellow
    Remove-Item $outputZip -Force
}

# Get all items except excluded directories
Write-Host "Gathering files..." -ForegroundColor Green
$itemsToZip = Get-ChildItem -Path . | Where-Object { 
    $_.Name -notin $excludeDirs
}

Write-Host "Files and directories to include:" -ForegroundColor Green
foreach ($item in $itemsToZip) {
    Write-Host "  - $($item.Name)" -ForegroundColor Gray
}

# Create the zip file
Write-Host "`nCreating zip archive..." -ForegroundColor Cyan
Compress-Archive -Path $itemsToZip.FullName -DestinationPath $outputZip -CompressionLevel Optimal -Force

# Get file size
$zipSize = (Get-Item $outputZip).Length
$zipSizeMB = [math]::Round($zipSize / 1MB, 2)

Write-Host "`n✓ Successfully created: $outputZip" -ForegroundColor Green
Write-Host "  Size: $zipSizeMB MB" -ForegroundColor Green
Write-Host "`n✓ Package includes:" -ForegroundColor Cyan
Write-Host "  - Backend source code with .env file" -ForegroundColor White
Write-Host "  - Frontend source code with .env files" -ForegroundColor White
Write-Host "  - All Python scraper scripts" -ForegroundColor White
Write-Host "  - requirements.txt for Python dependencies" -ForegroundColor White
Write-Host "  - package.json files for Node.js dependencies" -ForegroundColor White
Write-Host "  - Prisma schema and migrations" -ForegroundColor White
Write-Host "  - Documentation files" -ForegroundColor White
Write-Host "`n✓ Excluded (as requested):" -ForegroundColor Yellow
Write-Host "  - chrome_profile (saves space)" -ForegroundColor Gray
Write-Host "  - chrome_profile_facebook (saves space)" -ForegroundColor Gray
Write-Host "  - node_modules (can be reinstalled)" -ForegroundColor Gray
Write-Host "  - .next/.git/dist (build artifacts)" -ForegroundColor Gray

Write-Host "`nPackage ready for client delivery! 🎉" -ForegroundColor Green
