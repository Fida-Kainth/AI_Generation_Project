# 🚀 Vercel Deployment Guide - AI Marketing Agency

Complete step-by-step guide to deploy your NestJS backend and Next.js frontend to Vercel.

---

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Setup (PostgreSQL)](#database-setup)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Post-Deployment Configuration](#post-deployment-configuration)
6. [Testing & Verification](#testing--verification)
7. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Create Vercel Account
- Go to [https://vercel.com/signup](https://vercel.com/signup)
- Sign up with GitHub/GitLab/Bitbucket (recommended for auto-deployments)

### 3. Install Git (if not already)
```bash
git --version
```

### 4. Required Accounts
- ✅ Vercel account
- ✅ GitHub/GitLab account (optional but recommended)
- ✅ PostgreSQL database (Neon, Supabase, or Railway)
- ✅ OpenAI API key
- ✅ Groq API key (for social scrapers)
- ✅ Stripe account (for payments)

---

## 🗄️ Database Setup

### Option 1: Neon (Recommended - Free Tier)

1. **Create Neon Account**
   - Go to [https://neon.tech](https://neon.tech)
   - Sign up and create a new project
   - Name: `ai-marketing-agency-prod`

2. **Get Connection String**
   ```
   Dashboard → Your Project → Connection Details → Pooled Connection
   ```
   Copy the connection string:
   ```
   postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

3. **Enable Connection Pooling**
   - In Neon dashboard: Settings → Enable Connection Pooling
   - Use the **pooled connection string** for Vercel

### Option 2: Supabase

1. Go to [https://supabase.com](https://supabase.com)
2. Create new project
3. Get connection string from Settings → Database → Connection String (Pooling)

### Option 3: Railway

1. Go to [https://railway.app](https://railway.app)
2. New Project → Add PostgreSQL
3. Copy the `DATABASE_URL` from Variables tab

---

## 🔧 Backend Deployment

### Step 1: Prepare Backend for Deployment

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Update `vercel.json`** (Already configured, verify it matches):
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "dist/src/main.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "dist/src/main.js"
       }
     ],
     "env": {
       "NODE_ENV": "production"
     }
   }
   ```

3. **Update CORS in `main.ts`**
   
   Open `backend/src/main.ts` and ensure CORS allows your frontend domain:
   ```typescript
   app.enableCors({
     origin: [
       'http://localhost:3000',
       'https://your-frontend.vercel.app',  // Add your Vercel domain
       'https://yourdomain.com'              // Add custom domain if any
     ],
     credentials: true,
   });
   ```

### Step 2: Login to Vercel

```bash
vercel login
```

Follow the prompts to authenticate.

### Step 3: Deploy Backend

1. **Initialize Vercel project** (first time only):
   ```bash
   cd backend
   vercel
   ```
   
   Answer the prompts:
   ```
   ? Set up and deploy "~/ai-marketing-agency/backend"? [Y/n] y
   ? Which scope do you want to deploy to? [Your Account]
   ? Link to existing project? [y/N] n
   ? What's your project's name? ai-marketing-backend
   ? In which directory is your code located? ./
   ```

2. **Configure Environment Variables in Vercel Dashboard**
   
   Go to: [https://vercel.com/dashboard](https://vercel.com/dashboard) → Your Project → Settings → Environment Variables

   Add ALL these variables:

   ```env
   # Database (CRITICAL - Use your Neon/Supabase connection string)
   DATABASE_URL=postgresql://user:pass@host/db?sslmode=require&pgbouncer=true

   # JWT
   JWT_SECRET=your-production-jwt-secret-min-32-chars-random-string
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

   # Email (Optional - Nodemailer)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password

   # Social Media APIs (Optional)
   TWITTER_API_KEY=xxxxxxxxxxxxx
   TWITTER_API_SECRET=xxxxxxxxxxxxx
   INSTAGRAM_ACCESS_TOKEN=xxxxxxxxxxxxx
   LINKEDIN_ACCESS_TOKEN=xxxxxxxxxxxxx

   # Google OAuth
   GOOGLE_CLIENT_ID=xxxxxxxxxxxxx.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=xxxxxxxxxxxxx
   GOOGLE_CALLBACK_URL=https://your-backend.vercel.app/auth/google/callback

   # Facebook OAuth
   FACEBOOK_APP_ID=xxxxxxxxxxxxx
   FACEBOOK_APP_SECRET=xxxxxxxxxxxxx
   FACEBOOK_CALLBACK_URL=https://your-backend.vercel.app/auth/facebook/callback

   # App Config
   PORT=3001
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend.vercel.app
   ```

   **⚠️ IMPORTANT**: Set environment for **Production**, **Preview**, and **Development**

### Step 4: Run Database Migrations

After backend is deployed, run Prisma migrations:

```bash
# In your local backend folder
cd backend

# Set DATABASE_URL to your production database
$env:DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# (Optional) Seed database with admin user
npx tsx scripts/seed-admin.ts
```

### Step 5: Deploy to Production

```bash
vercel --prod
```

Your backend will be live at: `https://your-backend.vercel.app`

### Step 6: Test Backend

```bash
curl https://your-backend.vercel.app/health
```

Expected response:
```json
{
  "status": "ok",
  "info": {
    "database": {"status": "up"}
  }
}
```

---

## 🎨 Frontend Deployment

### Step 1: Prepare Frontend

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Update API URL in code**
   
   Ensure your frontend uses environment variable for API URL.
   
   In `frontend/src/lib/api.ts` or wherever you configure axios:
   ```typescript
   const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
   ```

3. **Verify `vercel.json`** (Already configured):
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": ".next",
     "devCommand": "npm run dev",
     "installCommand": "npm install",
     "framework": "nextjs",
     "regions": ["iad1"]
   }
   ```

### Step 2: Deploy Frontend

1. **Initialize Vercel project**:
   ```bash
   cd frontend
   vercel
   ```
   
   Answer the prompts:
   ```
   ? Set up and deploy "~/ai-marketing-agency/frontend"? [Y/n] y
   ? Which scope do you want to deploy to? [Your Account]
   ? Link to existing project? [y/N] n
   ? What's your project's name? ai-marketing-frontend
   ? In which directory is your code located? ./
   ```

2. **Configure Environment Variables**
   
   Go to: Vercel Dashboard → Frontend Project → Settings → Environment Variables

   Add these:
   ```env
   # API Configuration (CRITICAL - Use your backend URL)
   NEXT_PUBLIC_API_URL=https://your-backend.vercel.app
   NEXT_PUBLIC_API_VERSION=v1

   # App Configuration
   NEXT_PUBLIC_APP_NAME=AI Marketing Agency
   NEXT_PUBLIC_APP_URL=https://your-frontend.vercel.app

   # Authentication
   NEXT_PUBLIC_ENABLE_OAUTH=true

   # Google OAuth (Frontend)
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxxxxxxxxxx.apps.googleusercontent.com

   # Facebook OAuth (Frontend)
   NEXT_PUBLIC_FACEBOOK_APP_ID=xxxxxxxxxxxxx

   # Stripe (Frontend)
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxx

   # Feature Flags
   NEXT_PUBLIC_ENABLE_CHATBOT=true
   NEXT_PUBLIC_ENABLE_AI_IMAGES=true
   NEXT_PUBLIC_ENABLE_ANALYTICS=true
   NEXT_PUBLIC_ENABLE_SOCIAL_MEDIA=true
   ```

### Step 3: Deploy to Production

```bash
vercel --prod
```

Your frontend will be live at: `https://your-frontend.vercel.app`

---

## ⚙️ Post-Deployment Configuration

### 1. Update CORS in Backend

After getting your frontend URL, update backend CORS:

1. Go to your backend code: `backend/src/main.ts`
2. Add your frontend domain:
   ```typescript
   app.enableCors({
     origin: [
       'http://localhost:3000',
       'https://your-frontend.vercel.app',
       'https://ai-marketing-frontend.vercel.app'  // Your actual domain
     ],
     credentials: true,
   });
   ```
3. Redeploy backend:
   ```bash
   cd backend
   vercel --prod
   ```

### 2. Update OAuth Callback URLs

**Google Cloud Console:**
1. Go to [https://console.cloud.google.com](https://console.cloud.google.com)
2. APIs & Services → Credentials
3. Edit your OAuth 2.0 Client
4. Add Authorized redirect URIs:
   ```
   https://your-backend.vercel.app/auth/google/callback
   https://your-frontend.vercel.app/auth/callback
   ```

**Facebook Developers:**
1. Go to [https://developers.facebook.com](https://developers.facebook.com)
2. Your App → Settings → Basic
3. Add Valid OAuth Redirect URIs:
   ```
   https://your-backend.vercel.app/auth/facebook/callback
   ```

### 3. Update Stripe Webhooks

1. Go to [https://dashboard.stripe.com](https://dashboard.stripe.com)
2. Developers → Webhooks → Add endpoint
3. Endpoint URL: `https://your-backend.vercel.app/billing/webhook`
4. Select events: `checkout.session.completed`, `invoice.payment_succeeded`, etc.
5. Copy webhook secret and update `STRIPE_WEBHOOK_SECRET` in Vercel

### 4. Configure Custom Domain (Optional)

**Backend:**
1. Vercel Dashboard → Backend Project → Settings → Domains
2. Add domain: `api.yourdomain.com`
3. Add DNS records as instructed by Vercel

**Frontend:**
1. Vercel Dashboard → Frontend Project → Settings → Domains
2. Add domain: `yourdomain.com` or `www.yourdomain.com`
3. Add DNS records as instructed

---

## ✅ Testing & Verification

### 1. Test Backend Health Check
```bash
curl https://your-backend.vercel.app/health
```

### 2. Test Frontend
Open: `https://your-frontend.vercel.app`

### 3. Test Authentication
1. Go to your frontend
2. Click "Sign Up" or "Login"
3. Verify JWT tokens are issued

### 4. Test Database Connection
```bash
curl https://your-backend.vercel.app/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 5. Test Social Scrapers
1. Login to frontend
2. Navigate to Social Scraper dashboard
3. Start a job with test parameters:
   - Platform: Reddit
   - Keyword: "test"
   - Pages: 1
   - Limit: 2
4. Verify job status updates in real-time

---

## 🐛 Troubleshooting

### Issue 1: "Database connection failed"

**Solution:**
1. Verify `DATABASE_URL` in Vercel environment variables
2. Ensure connection string has `?sslmode=require`
3. For Neon: Use **pooled connection** string
4. Check database is accessible from Vercel IPs

### Issue 2: "CORS error on frontend"

**Solution:**
1. Update `backend/src/main.ts` CORS origins
2. Add your frontend Vercel domain
3. Redeploy backend with `vercel --prod`

### Issue 3: "OAuth redirect mismatch"

**Solution:**
1. Update OAuth provider callback URLs
2. Ensure `GOOGLE_CALLBACK_URL` and `FACEBOOK_CALLBACK_URL` match Vercel URLs
3. Check provider console for authorized redirect URIs

### Issue 4: "Build failed - Prisma generate"

**Solution:**
1. Ensure `vercel-build` script runs `prisma generate`:
   ```json
   "vercel-build": "prisma generate && nest build"
   ```
2. Verify `@prisma/client` is in `dependencies` (not `devDependencies`)

### Issue 5: "Python scrapers not running"

**⚠️ WARNING:** Python scrapers (Selenium + Chrome) **CANNOT run on Vercel** serverless functions.

**Solutions:**
- **Option A:** Deploy scrapers to a separate service (Railway, Render, DigitalOcean)
- **Option B:** Use a background job service (Inngest, Trigger.dev)
- **Option C:** Run scrapers on a VPS and expose API endpoints

To disable scrapers on Vercel temporarily:
1. Comment out scraper routes in `backend/src/app.module.ts`
2. Or set environment variable: `ENABLE_SCRAPERS=false`

### Issue 6: "Environment variables not updating"

**Solution:**
1. After adding/updating env vars, trigger new deployment:
   ```bash
   vercel --prod
   ```
2. Or go to Deployments → Redeploy

### Issue 7: "Cold start timeout"

Vercel has 10-second timeout for serverless functions.

**Solution:**
1. Optimize Prisma queries
2. Use database connection pooling
3. For long-running tasks (scrapers), use background jobs
4. Consider upgrading to Vercel Pro (60s timeout)

---

## 📊 Monitoring & Logs

### View Deployment Logs
```bash
vercel logs https://your-backend.vercel.app
```

### View Real-Time Logs
1. Vercel Dashboard → Your Project → Deployments
2. Click on latest deployment
3. Click "View Function Logs"

### Setup Error Tracking (Optional)

Add Sentry:
```bash
npm install @sentry/nextjs @sentry/node
```

Configure in `sentry.config.js` and add `SENTRY_DSN` to environment variables.

---

## 🔄 Continuous Deployment

### Setup Git Integration (Recommended)

1. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/ai-marketing-agency.git
   git push -u origin main
   ```

2. **Connect to Vercel:**
   - Go to Vercel Dashboard
   - Import Project → Import Git Repository
   - Select your GitHub repo
   - Vercel will auto-deploy on every push to `main` branch

3. **Branch Previews:**
   - Push to any branch → Vercel creates preview deployment
   - Perfect for testing before production

---

## 🎯 Production Checklist

Before going live:

- [ ] Database migrations deployed
- [ ] All environment variables set in Vercel
- [ ] CORS configured with production URLs
- [ ] OAuth providers updated with production URLs
- [ ] Stripe webhook configured
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificates active (automatic on Vercel)
- [ ] Health check endpoint returning 200
- [ ] Frontend can authenticate with backend
- [ ] Test user creation and login
- [ ] Error tracking configured (Sentry)
- [ ] Monitoring set up
- [ ] Backup strategy for database
- [ ] Rate limiting configured
- [ ] Security headers enabled (helmet)

---

## 📚 Useful Commands

```bash
# Deploy to production
vercel --prod

# Deploy to preview
vercel

# View deployments
vercel ls

# View logs
vercel logs [deployment-url]

# Set environment variable
vercel env add

# Pull environment variables
vercel env pull

# Link project
vercel link

# Remove project
vercel remove
```

---

## 🆘 Getting Help

- **Vercel Docs:** [https://vercel.com/docs](https://vercel.com/docs)
- **NestJS Deployment:** [https://docs.nestjs.com/deployment](https://docs.nestjs.com/deployment)
- **Next.js on Vercel:** [https://nextjs.org/docs/deployment](https://nextjs.org/docs/deployment)
- **Prisma on Vercel:** [https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)

---

## 🎉 Success!

Your AI Marketing Agency is now live on Vercel! 🚀

- **Frontend:** https://your-frontend.vercel.app
- **Backend:** https://your-backend.vercel.app
- **Health Check:** https://your-backend.vercel.app/health

---

## 📝 Notes

1. **Python Scrapers:** Social media scrapers require a separate deployment (not Vercel serverless)
2. **Database:** Use connection pooling (Neon, Supabase) to avoid connection limits
3. **Costs:** Vercel Free tier has limits - upgrade to Pro if needed
4. **Regions:** Backend and frontend should be in same region for lower latency
5. **Secrets:** Never commit `.env` files to Git - use Vercel environment variables

---

**Last Updated:** January 20, 2026
**Version:** 1.0.0
