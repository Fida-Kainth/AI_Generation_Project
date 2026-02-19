# 🚀 Deployment Guide: Render (Backend) + Vercel (Frontend)

**Perfect setup for Python scrapers with Selenium + Chrome!**

This guide deploys:
- **Backend (NestJS + Python Scrapers)** → Render.com (Full VM support)
- **Frontend (Next.js)** → Vercel (Optimized for Next.js)

---

## 📋 Table of Contents
1. [Why This Setup?](#why-this-setup)
2. [Prerequisites](#prerequisites)
3. [Database Setup](#database-setup)
4. [Backend Deployment (Render)](#backend-deployment-render)
5. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
6. [Post-Deployment Configuration](#post-deployment-configuration)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Why This Setup?

### Render for Backend ✅
- ✅ **Python + Selenium works!** (Full Chrome/ChromeDriver support)
- ✅ Persistent containers (not serverless)
- ✅ No timeout limits for scrapers
- ✅ Can install system packages (Chrome, etc.)
- ✅ Background workers supported
- ✅ Free tier available (with limitations)

### Vercel for Frontend ✅
- ✅ Optimized for Next.js
- ✅ Edge network (fast global delivery)
- ✅ Auto-scaling
- ✅ Free SSL certificates
- ✅ Generous free tier

---

## ✅ Prerequisites

### 1. Create Accounts
- ✅ [Render.com](https://render.com) account
- ✅ [Vercel.com](https://vercel.com) account
- ✅ [GitHub](https://github.com) account (required for both)
- ✅ Database provider ([Neon](https://neon.tech) recommended)

### 2. Install Tools
```bash
# Vercel CLI
npm install -g vercel

# Git
git --version
```

### 3. API Keys Needed
- OpenAI API Key
- Groq API Key (for scrapers)
- Stripe Keys (optional)
- Google/Facebook OAuth credentials (optional)

---

## 🗄️ Database Setup (Neon - Recommended)

### Step 1: Create Neon Database

1. **Sign up:** [https://neon.tech](https://neon.tech)
2. **Create Project:**
   - Name: `ai-marketing-agency-prod`
   - Region: `US East (Ohio)` (closest to Render US East)
3. **Get Connection String:**
   - Dashboard → Connection Details → **Pooled Connection**
   - Copy the connection string:
   ```
   postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require&pgbouncer=true
   ```

### Step 2: Enable Connection Pooling
- Neon Dashboard → Settings → Enable Pooling
- Use the **pooled connection string** for production

### Alternative: Supabase or Railway
- [Supabase](https://supabase.com) - Free PostgreSQL
- [Railway](https://railway.app) - Easy PostgreSQL setup

---

## 🔧 Backend Deployment (Render)

### Step 1: Prepare Your Code

1. **Push to GitHub:**
   ```bash
   cd F:\ai-marketing-agency-client-delivery
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/ai-marketing-agency.git
   git push -u origin main
   ```

2. **Create `render.yaml` in backend folder:**

Create `backend/render.yaml`:

```yaml
services:
  # Backend Web Service
  - type: web
    name: ai-marketing-backend
    env: node
    region: oregon  # or singapore, frankfurt, ohio
    buildCommand: "npm install && npx prisma generate && npm run build"
    startCommand: "npm run start:prod"
    envVars:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        sync: false  # Set manually in Render dashboard
      - key: JWT_SECRET
        sync: false
      - key: OPENAI_API_KEY
        sync: false
      - key: GROQ_API_KEY
        sync: false
    healthCheckPath: /health
    autoDeploy: true
```

3. **Create build script for Chrome (for scrapers):**

Create `backend/render-build.sh`:

```bash
#!/bin/bash

# Install dependencies
npm install

# Install Chrome and dependencies for Selenium
apt-get update
apt-get install -y wget gnupg2
wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add -
echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list
apt-get update
apt-get install -y google-chrome-stable

# Install ChromeDriver
CHROME_DRIVER_VERSION=$(curl -sS chromedriver.storage.googleapis.com/LATEST_RELEASE)
wget -N https://chromedriver.storage.googleapis.com/$CHROME_DRIVER_VERSION/chromedriver_linux64.zip
unzip chromedriver_linux64.zip
mv chromedriver /usr/local/bin/chromedriver
chmod +x /usr/local/bin/chromedriver

# Install Python dependencies
pip install selenium undetected-chromedriver groq pandas pyperclip

# Generate Prisma client
npx prisma generate

# Build NestJS app
npm run build
```

Make it executable:
```bash
chmod +x backend/render-build.sh
```

4. **Update `package.json` scripts:**

Add to `backend/package.json`:
```json
{
  "scripts": {
    "build": "nest build",
    "start:prod": "prisma migrate deploy && node dist/src/main.js",
    "render:build": "./render-build.sh"
  }
}
```

### Step 2: Create Render Web Service

1. **Go to Render Dashboard:** [https://dashboard.render.com](https://dashboard.render.com)

2. **New → Web Service**

3. **Connect GitHub Repository:**
   - Select your `ai-marketing-agency` repo
   - Click "Connect"

4. **Configure Service:**
   ```
   Name: ai-marketing-backend
   Region: Oregon (or closest to your users)
   Branch: main
   Root Directory: backend
   Runtime: Node
   Build Command: npm install && npx prisma generate && npm run build
   Start Command: npx prisma migrate deploy && node dist/src/main.js
   ```

5. **Select Plan:**
   - **Free:** Limited resources, spins down after inactivity
   - **Starter ($7/mo):** Recommended - Always on, better performance
   - **Standard ($25/mo):** For production with high traffic

6. **Advanced Settings:**
   - Health Check Path: `/health`
   - Auto-Deploy: Yes

### Step 3: Configure Environment Variables

In Render Dashboard → Your Service → Environment

Add ALL these variables:

```env
# Database (CRITICAL)
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require&pgbouncer=true

# JWT
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-random
JWT_EXPIRES_IN=7d

# OpenAI
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
OPENAI_ORGANIZATION_ID=org-xxxxxxxxxxxxx

# Groq (for social scrapers)
GROQ_API_KEY=gsk_xxxxxxxxxxxxx

# Stripe
STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password

# Social Media APIs
TWITTER_API_KEY=xxxxxxxxxxxxx
TWITTER_API_SECRET=xxxxxxxxxxxxx
INSTAGRAM_ACCESS_TOKEN=xxxxxxxxxxxxx
LINKEDIN_ACCESS_TOKEN=xxxxxxxxxxxxx

# Google OAuth
GOOGLE_CLIENT_ID=xxxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxxxxxxx
GOOGLE_CALLBACK_URL=https://ai-marketing-backend.onrender.com/auth/google/callback

# Facebook OAuth
FACEBOOK_APP_ID=xxxxxxxxxxxxx
FACEBOOK_APP_SECRET=xxxxxxxxxxxxx
FACEBOOK_CALLBACK_URL=https://ai-marketing-backend.onrender.com/auth/facebook/callback

# App Config
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-frontend.vercel.app

# Python/Chrome (for scrapers)
CHROME_BIN=/usr/bin/google-chrome
CHROMEDRIVER_PATH=/usr/local/bin/chromedriver
```

### Step 4: Install Chrome on Render (Critical for Scrapers!)

**Option A: Use Docker (Recommended)**

Create `backend/Dockerfile`:

```dockerfile
FROM node:18-bullseye

# Install Chrome dependencies
RUN apt-get update && apt-get install -y \
    wget \
    gnupg2 \
    ca-certificates \
    fonts-liberation \
    libappindicator3-1 \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdbus-1-3 \
    libgdk-pixbuf2.0-0 \
    libnspr4 \
    libnss3 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    xdg-utils \
    && rm -rf /var/lib/apt/lists/*

# Install Chrome
RUN wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add - \
    && echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list \
    && apt-get update \
    && apt-get install -y google-chrome-stable \
    && rm -rf /var/lib/apt/lists/*

# Install Python and pip
RUN apt-get update && apt-get install -y python3 python3-pip \
    && rm -rf /var/lib/apt/lists/*

# Install Python packages
RUN pip3 install selenium undetected-chromedriver groq pandas pyperclip

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install Node dependencies
RUN npm install

# Copy application code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build NestJS app
RUN npm run build

# Expose port
EXPOSE 3001

# Start command
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main.js"]
```

Create `backend/.dockerignore`:
```
node_modules
dist
.env
.git
chrome_profile
uploads
```

**Update Render settings:**
- Runtime: Docker
- Build Command: (leave empty, Docker handles it)
- Start Command: (leave empty, Docker handles it)

**Option B: Use Build Script**

If not using Docker, update Render build command:
```bash
npm install && bash render-build.sh && npx prisma generate && npm run build
```

And ensure `render-build.sh` installs Chrome (see Step 1.3 above).

### Step 5: Deploy

1. **Click "Create Web Service"**
2. Render will:
   - Clone your repo
   - Install Chrome
   - Install dependencies
   - Build your app
   - Start the server

3. **Wait for deployment** (~5-10 minutes first time)

4. **Your backend URL:**
   ```
   https://ai-marketing-backend.onrender.com
   ```

### Step 6: Run Database Migrations

After first deployment, run migrations:

```bash
# Locally, set DATABASE_URL to production
$env:DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"

cd backend

# Run migrations
npx prisma migrate deploy

# Seed admin user (optional)
npx tsx scripts/seed-admin.ts
```

Or use Render Shell:
1. Render Dashboard → Your Service → Shell
2. Run:
   ```bash
   npx prisma migrate deploy
   npx tsx scripts/seed-admin.ts
   ```

---

## 🎨 Frontend Deployment (Vercel)

### Step 1: Prepare Frontend

1. **Update API URL configuration**

Ensure `frontend/src/lib/api.ts` (or similar) uses env variable:
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});
```

2. **Verify `vercel.json`** exists in `frontend/`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs"
}
```

### Step 2: Deploy to Vercel

1. **Login to Vercel:**
   ```bash
   vercel login
   ```

2. **Deploy frontend:**
   ```bash
   cd frontend
   vercel
   ```

   Answer prompts:
   ```
   ? Set up and deploy? Y
   ? Which scope? [Your Account]
   ? Link to existing project? N
   ? Project name? ai-marketing-frontend
   ? In which directory? ./
   ```

3. **Add Environment Variables**

   Vercel Dashboard → Project → Settings → Environment Variables:

   ```env
   # API Configuration (CRITICAL - Your Render backend URL)
   NEXT_PUBLIC_API_URL=https://ai-marketing-backend.onrender.com
   NEXT_PUBLIC_API_VERSION=v1

   # App Configuration
   NEXT_PUBLIC_APP_NAME=AI Marketing Agency
   NEXT_PUBLIC_APP_URL=https://your-frontend.vercel.app

   # Authentication
   NEXT_PUBLIC_ENABLE_OAUTH=true

   # Google OAuth (Frontend)
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxxxxxxxxxx.apps.googleusercontent.com

   # Facebook OAuth
   NEXT_PUBLIC_FACEBOOK_APP_ID=xxxxxxxxxxxxx

   # Stripe (Frontend)
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxx

   # Feature Flags
   NEXT_PUBLIC_ENABLE_CHATBOT=true
   NEXT_PUBLIC_ENABLE_AI_IMAGES=true
   NEXT_PUBLIC_ENABLE_ANALYTICS=true
   NEXT_PUBLIC_ENABLE_SOCIAL_MEDIA=true
   ```

4. **Deploy to Production:**
   ```bash
   vercel --prod
   ```

5. **Your frontend URL:**
   ```
   https://ai-marketing-frontend.vercel.app
   ```

---

## ⚙️ Post-Deployment Configuration

### 1. Update CORS in Backend

Edit `backend/src/main.ts`:

```typescript
app.enableCors({
  origin: [
    'http://localhost:3000',
    'https://ai-marketing-frontend.vercel.app',  // Your Vercel domain
    'https://yourdomain.com'  // Custom domain if any
  ],
  credentials: true,
  exposedHeaders: ['Content-Type', 'Authorization'],
});
```

Push changes:
```bash
git add .
git commit -m "Update CORS for production"
git push origin main
```

Render will auto-deploy.

### 2. Update OAuth Callbacks

**Google Cloud Console:**
1. [https://console.cloud.google.com](https://console.cloud.google.com)
2. APIs & Services → Credentials
3. Add Authorized redirect URIs:
   ```
   https://ai-marketing-backend.onrender.com/auth/google/callback
   https://ai-marketing-frontend.vercel.app/auth/callback
   ```

**Facebook Developers:**
1. [https://developers.facebook.com](https://developers.facebook.com)
2. Your App → Settings → Basic
3. Valid OAuth Redirect URIs:
   ```
   https://ai-marketing-backend.onrender.com/auth/facebook/callback
   ```

### 3. Configure Stripe Webhooks

1. [Stripe Dashboard](https://dashboard.stripe.com) → Developers → Webhooks
2. Add endpoint:
   ```
   https://ai-marketing-backend.onrender.com/billing/webhook
   ```
3. Select events: `checkout.session.completed`, `invoice.payment_succeeded`
4. Copy webhook secret → Update `STRIPE_WEBHOOK_SECRET` in Render

### 4. Test Python Scrapers

**IMPORTANT:** Scrapers need Chrome profile directory on Render.

Update `reddit_scraper.py`, `twitter_scraper.py`, `facebook_scraper.py`:

```python
# Check if running on Render
IS_RENDER = os.getenv('RENDER') == 'true'

def setup_driver():
    options = uc.ChromeOptions()
    
    if IS_RENDER:
        # Render-specific settings
        options.add_argument('--headless')  # Must be headless on server
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-dev-shm-usage')
        options.add_argument('--disable-gpu')
        PROFILE_PATH = '/tmp/chrome_profile'  # Use /tmp on Render
    else:
        # Local development
        PROFILE_PATH = os.path.join(BASE_DIR, 'chrome_profile')
    
    os.makedirs(PROFILE_PATH, exist_ok=True)
    options.add_argument(f"--user-data-dir={PROFILE_PATH}")
    
    driver = uc.Chrome(options=options)
    return driver
```

Add to Render environment variables:
```
RENDER=true
```

---

## ✅ Testing

### 1. Test Backend Health
```bash
curl https://ai-marketing-backend.onrender.com/health
```

Expected:
```json
{
  "status": "ok",
  "info": {
    "database": {"status": "up"}
  }
}
```

### 2. Test Frontend
Open: `https://ai-marketing-frontend.vercel.app`

### 3. Test Authentication
1. Click "Sign Up" or "Login"
2. Verify JWT token issued
3. Check cookies in DevTools

### 4. Test Reddit Scraper
1. Login to frontend
2. Navigate to Social Scraper
3. Create job:
   - Platform: Reddit
   - Keyword: "ai"
   - Pages: 1
   - Limit: 2
4. Watch Chrome run on Render (check logs)
5. Verify comments collected

### 5. Check Render Logs
```
Render Dashboard → Your Service → Logs
```

Look for:
```
[Nest] Starting NestJS...
✅ Database connected
✅ Redis connected (if using)
🚀 Server running on port 3001
```

---

## 🐛 Troubleshooting

### Issue 1: "Chrome not found" on Render

**Solution:**
1. Ensure Dockerfile installs Chrome (see Step 4, Option A)
2. Or use `render-build.sh` to install Chrome
3. Add env variables:
   ```
   CHROME_BIN=/usr/bin/google-chrome
   CHROMEDRIVER_PATH=/usr/local/bin/chromedriver
   ```

### Issue 2: "Database connection failed"

**Solution:**
1. Check `DATABASE_URL` in Render env variables
2. Ensure connection string has `?sslmode=require&pgbouncer=true`
3. Verify database IP whitelist (Neon allows all by default)
4. Test connection from Render Shell:
   ```bash
   npx prisma db pull
   ```

### Issue 3: "CORS error on frontend"

**Solution:**
1. Update `main.ts` CORS origins
2. Push to GitHub (Render auto-deploys)
3. Or manually deploy: Render Dashboard → Manual Deploy

### Issue 4: "Render service sleeping (Free tier)"

Free tier spins down after 15 min inactivity.

**Solutions:**
- Upgrade to Starter plan ($7/mo) - always on
- Use cron job to ping health endpoint every 10 min
- Accept cold starts (~30s wake-up time)

### Issue 5: "Python imports failing"

**Solution:**
1. Ensure Dockerfile installs Python packages:
   ```dockerfile
   RUN pip3 install selenium undetected-chromedriver groq pandas pyperclip
   ```
2. Or add `requirements.txt` in backend:
   ```
   selenium==4.15.2
   undetected-chromedriver==3.5.4
   groq==0.4.2
   pandas==2.1.4
   pyperclip==1.8.2
   ```
3. Update build command:
   ```bash
   pip3 install -r requirements.txt && npm install && npm run build
   ```

### Issue 6: "Scraper timeout / no output"

**Solution:**
1. Check Render logs for Python errors
2. Ensure headless mode enabled on Render:
   ```python
   if IS_RENDER:
       options.add_argument('--headless')
   ```
3. Increase timeouts in scraper code
4. Test locally with `--headless` flag first

### Issue 7: "OAuth redirect mismatch"

**Solution:**
1. Update OAuth providers with Render URLs
2. Check `GOOGLE_CALLBACK_URL` and `FACEBOOK_CALLBACK_URL` env vars
3. Ensure URLs match exactly (no trailing slashes)

---

## 📊 Monitoring

### Render Logs
```
Dashboard → Your Service → Logs
```

Real-time logs show:
- Scraper output
- API requests
- Errors
- Database queries

### Render Metrics
```
Dashboard → Your Service → Metrics
```

Shows:
- CPU usage
- Memory usage
- Response times
- Error rates

### Set Up Alerts
Render Dashboard → Your Service → Settings → Notifications
- Deploy notifications
- Service health alerts
- CPU/Memory warnings

---

## 💰 Pricing Comparison

### Render Plans
- **Free:** $0/mo - Spins down after inactivity, limited resources
- **Starter:** $7/mo - Always on, 512MB RAM, 0.5 CPU
- **Standard:** $25/mo - 2GB RAM, 1 CPU
- **Pro:** $85/mo - 4GB RAM, 2 CPU

**Recommended:** Starter for testing, Standard for production

### Vercel Plans
- **Hobby:** Free - Perfect for frontend
- **Pro:** $20/mo - Team features, analytics
- **Enterprise:** Custom pricing

**Recommended:** Hobby (free) for small projects

### Total Monthly Cost
- **Minimum:** $7/mo (Render Starter + Vercel Free)
- **Recommended:** $32/mo (Render Standard + Vercel Free)
- **Plus Database:** Neon free tier or $19/mo for Neon Pro

---

## 🎯 Production Checklist

Before going live:

- [ ] Backend deployed on Render with Chrome installed
- [ ] Frontend deployed on Vercel
- [ ] Database migrations run
- [ ] All environment variables set
- [ ] CORS configured with production URLs
- [ ] OAuth providers updated
- [ ] Stripe webhooks configured
- [ ] SSL certificates active (automatic)
- [ ] Health check returning 200
- [ ] Test scraper runs successfully
- [ ] Render on Starter plan or higher (not Free)
- [ ] Error tracking configured (optional)
- [ ] Monitoring set up
- [ ] Database backups enabled

---

## 📚 Useful Commands

### Render
```bash
# View logs
# (Dashboard → Logs, no CLI)

# Manual deploy
# Dashboard → Manual Deploy

# Access shell
# Dashboard → Shell
```

### Vercel
```bash
# Deploy
vercel --prod

# View logs
vercel logs [deployment-url]

# Set env variable
vercel env add

# Pull env variables
vercel env pull
```

### Database
```bash
# Run migrations
npx prisma migrate deploy

# Seed database
npx tsx scripts/seed-admin.ts

# View data
npx prisma studio
```

---

## 🔒 Security Best Practices

1. **Environment Variables:**
   - Never commit `.env` files
   - Use strong JWT secret (32+ chars)
   - Rotate secrets regularly

2. **Database:**
   - Enable SSL (`sslmode=require`)
   - Use connection pooling
   - Regular backups

3. **API Security:**
   - Rate limiting enabled
   - Helmet.js configured
   - Input validation (class-validator)
   - CORS properly configured

4. **Scraper Security:**
   - Chrome runs in sandbox
   - No persistent login credentials in code
   - Use environment variables for API keys

---

## 🎉 Success!

Your AI Marketing Agency is now live!

- **Frontend:** https://ai-marketing-frontend.vercel.app
- **Backend:** https://ai-marketing-backend.onrender.com
- **Health:** https://ai-marketing-backend.onrender.com/health

**Python scrapers work perfectly on Render!** 🎊

---

## 📖 Additional Resources

- **Render Docs:** [https://render.com/docs](https://render.com/docs)
- **Render + Node.js:** [https://render.com/docs/deploy-node-express-app](https://render.com/docs/deploy-node-express-app)
- **Render + Docker:** [https://render.com/docs/docker](https://render.com/docs/docker)
- **Vercel + Next.js:** [https://vercel.com/docs/frameworks/nextjs](https://vercel.com/docs/frameworks/nextjs)
- **Prisma + Render:** [https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-render](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-render)

---

## 🆘 Need Help?

1. **Render Support:** [https://render.com/docs/support](https://render.com/docs/support)
2. **Vercel Support:** [https://vercel.com/support](https://vercel.com/support)
3. **Community:** Render Discord, Vercel Discord

---

**Last Updated:** January 20, 2026  
**Version:** 1.0.0

---

## 🚀 Quick Deploy Commands

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Deploy to production"
git remote add origin https://github.com/YOUR_USERNAME/ai-marketing-agency.git
git push -u origin main

# 2. Deploy Backend to Render
# Go to https://dashboard.render.com
# New → Web Service → Connect your GitHub repo
# Select backend folder, add env variables, deploy

# 3. Deploy Frontend to Vercel
cd frontend
vercel login
vercel --prod

# 4. Done! 🎉
```
