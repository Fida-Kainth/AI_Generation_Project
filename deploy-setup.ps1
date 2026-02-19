# AI Marketing Agency - Deployment Scripts
# Run these step-by-step for easy deployment

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "AI Marketing Agency - Deployment Setup" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check prerequisites
Write-Host "Step 1: Checking prerequisites..." -ForegroundColor Yellow

$gitInstalled = $null -ne (Get-Command git -ErrorAction SilentlyContinue)
$nodeInstalled = $null -ne (Get-Command node -ErrorAction SilentlyContinue)
$npmInstalled = $null -ne (Get-Command npm -ErrorAction SilentlyContinue)

if (-not $gitInstalled) {
    Write-Host "❌ Git is not installed. Please install: winget install Git.Git" -ForegroundColor Red
    exit 1
}

if (-not $nodeInstalled) {
    Write-Host "❌ Node.js is not installed. Please install: winget install OpenJS.NodeJS.LTS" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Git installed: $(git --version)" -ForegroundColor Green
Write-Host "✅ Node.js installed: $(node --version)" -ForegroundColor Green
Write-Host "✅ npm installed: $(npm --version)" -ForegroundColor Green
Write-Host ""

# Step 2: Setup Chrome Profile
Write-Host "Step 2: Setup Chrome Profile" -ForegroundColor Yellow
Write-Host "This will open Chrome for you to login to social media accounts." -ForegroundColor Gray
Write-Host ""

$setupProfile = Read-Host "Do you want to setup Chrome profile now? (Y/n)"
if ($setupProfile -ne 'n' -and $setupProfile -ne 'N') {
    Write-Host "Opening Chrome profile setup..." -ForegroundColor Cyan
    python setup_chrome_profile.py
} else {
    Write-Host "⚠️  Skipped. Run 'python setup_chrome_profile.py' later" -ForegroundColor Yellow
}

Write-Host ""

# Step 3: Collect API Keys
Write-Host "Step 3: Collect API Keys" -ForegroundColor Yellow
Write-Host "You'll need these for deployment. Get them now or add later." -ForegroundColor Gray
Write-Host ""

Write-Host "Required API Keys:" -ForegroundColor Cyan
Write-Host "  1. Neon Database Connection String" -ForegroundColor White
Write-Host "     Get it at: https://neon.tech" -ForegroundColor Gray
Write-Host "  2. Groq API Key (FREE)" -ForegroundColor White
Write-Host "     Get it at: https://console.groq.com" -ForegroundColor Gray
Write-Host "  3. OpenAI API Key" -ForegroundColor White
Write-Host "     Get it at: https://platform.openai.com/api-keys" -ForegroundColor Gray
Write-Host ""

$saveKeys = Read-Host "Do you want to save your API keys to a temp file now? (y/N)"
if ($saveKeys -eq 'y' -or $saveKeys -eq 'Y') {
    Write-Host ""
    $neonDb = Read-Host "Neon Database URL (leave empty to skip)"
    $groqKey = Read-Host "Groq API Key (leave empty to skip)"
    $openaiKey = Read-Host "OpenAI API Key (leave empty to skip)"
    $jwtSecret = Read-Host "JWT Secret (or press Enter to auto-generate)"
    
    if ([string]::IsNullOrWhiteSpace($jwtSecret)) {
        $jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
        Write-Host "Generated JWT Secret: $jwtSecret" -ForegroundColor Green
    }
    
    $envContent = @"
# Environment Variables for Deployment
# Copy these to Render and Vercel

# ============================================
# DATABASE (Neon)
# ============================================
DATABASE_URL=$neonDb

# ============================================
# AUTHENTICATION
# ============================================
JWT_SECRET=$jwtSecret
JWT_EXPIRES_IN=7d

# ============================================
# AI APIS
# ============================================
OPENAI_API_KEY=$openaiKey
GROQ_API_KEY=$groqKey

# ============================================
# APP CONFIG
# ============================================
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-frontend.vercel.app

# ============================================
# OPTIONAL (Add if you have them)
# ============================================
STRIPE_SECRET_KEY=
GOOGLE_CLIENT_ID=
FACEBOOK_APP_ID=
"@
    
    $envContent | Out-File -FilePath ".env.deployment" -Encoding UTF8
    Write-Host ""
    Write-Host "✅ API keys saved to .env.deployment" -ForegroundColor Green
    Write-Host "   Copy these values to Render and Vercel!" -ForegroundColor Yellow
}

Write-Host ""

# Step 4: Initialize Git
Write-Host "Step 4: Initialize Git Repository" -ForegroundColor Yellow

$initGit = Read-Host "Initialize Git repository? (Y/n)"
if ($initGit -ne 'n' -and $initGit -ne 'N') {
    if (Test-Path ".git") {
        Write-Host "✅ Git repository already initialized" -ForegroundColor Green
    } else {
        git init
        Write-Host "✅ Git repository initialized" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "Creating .gitignore..." -ForegroundColor Cyan
    
    # Add to gitignore
    $gitignoreContent = @"
node_modules/
dist/
.env
.env.local
.env.deployment
chrome_profile/
chrome_profile_config.json
uploads/
*.log
.DS_Store
Thumbs.db
.vscode/
.idea/
"@
    
    if (-not (Test-Path ".gitignore")) {
        $gitignoreContent | Out-File -FilePath ".gitignore" -Encoding UTF8
        Write-Host "✅ .gitignore created" -ForegroundColor Green
    } else {
        Write-Host "✅ .gitignore already exists" -ForegroundColor Green
    }
    
    # Commit
    $commitChanges = Read-Host "Commit changes? (Y/n)"
    if ($commitChanges -ne 'n' -and $commitChanges -ne 'N') {
        git add .
        git commit -m "Initial commit - ready for deployment"
        Write-Host "✅ Changes committed" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  Skipped" -ForegroundColor Yellow
}

Write-Host ""

# Step 5: GitHub Setup
Write-Host "Step 5: Push to GitHub" -ForegroundColor Yellow
Write-Host "Create a repository at: https://github.com/new" -ForegroundColor Gray
Write-Host ""

$setupGithub = Read-Host "Have you created a GitHub repository? (y/N)"
if ($setupGithub -eq 'y' -or $setupGithub -eq 'Y') {
    $githubUrl = Read-Host "Enter your GitHub repository URL (e.g., https://github.com/username/repo.git)"
    
    if (-not [string]::IsNullOrWhiteSpace($githubUrl)) {
        git remote remove origin 2>$null
        git remote add origin $githubUrl
        git branch -M main
        
        Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
        git push -u origin main
        
        Write-Host "✅ Code pushed to GitHub!" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  Skipped. Create repository and run:" -ForegroundColor Yellow
    Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/ai-marketing-agency.git" -ForegroundColor Gray
    Write-Host "   git push -u origin main" -ForegroundColor Gray
}

Write-Host ""
Write-Host "====================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Deploy Database:" -ForegroundColor White
Write-Host "     - Go to https://neon.tech" -ForegroundColor Gray
Write-Host "     - Create project and copy connection string" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Deploy Backend (Render):" -ForegroundColor White
Write-Host "     - Go to https://dashboard.render.com" -ForegroundColor Gray
Write-Host "     - New → Web Service → Connect GitHub" -ForegroundColor Gray
Write-Host "     - Use 'backend' folder, Docker runtime, FREE tier" -ForegroundColor Gray
Write-Host "     - Add environment variables from .env.deployment" -ForegroundColor Gray
Write-Host ""
Write-Host "  3. Deploy Frontend (Vercel):" -ForegroundColor White
Write-Host "     - Run: cd frontend && vercel --prod" -ForegroundColor Gray
Write-Host "     - Add environment variables in Vercel dashboard" -ForegroundColor Gray
Write-Host ""
Write-Host "  4. Read the complete guide:" -ForegroundColor White
Write-Host "     - FREE_DEPLOYMENT_GUIDE_COMPLETE.md" -ForegroundColor Gray
Write-Host ""

Write-Host "Total Monthly Cost: `$0 (FREE tier) 🎉" -ForegroundColor Green
Write-Host ""

# Pause
Read-Host "Press Enter to exit"
