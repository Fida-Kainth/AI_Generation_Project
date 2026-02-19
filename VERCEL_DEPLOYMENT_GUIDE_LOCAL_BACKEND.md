# 🚀 Vercel Frontend Deployment Guide

## Overview

This guide will help you deploy **only the frontend** to Vercel while keeping your **backend and database running locally** on your PC.

## Architecture

```
┌─────────────────────┐
│   Vercel Cloud      │
│  ┌───────────────┐  │
│  │   Frontend    │  │
│  │  (Next.js)    │  │
│  └───────┬───────┘  │
└──────────┼──────────┘
           │ HTTPS
           │
    ┌──────▼──────┐
    │   ngrok     │ (Tunnel)
    │  Tunnel     │
    └──────┬──────┘
           │
┌──────────▼──────────────┐
│   Your Local PC         │
│  ┌─────────────────┐    │
│  │   Backend       │    │
│  │  (NestJS)       │    │
│  │  Port: 3001     │    │
│  └────────┬────────┘    │
│           │             │
│  ┌────────▼────────┐    │
│  │  PostgreSQL     │    │
│  │  (Docker)       │    │
│  │  Port: 5433     │    │
│  └─────────────────┘    │
└─────────────────────────┘
```

## Prerequisites

- [x] Node.js installed
- [x] Docker Desktop installed and running
- [x] Backend and database working locally
- [ ] ngrok account (free) - [Sign up here](https://ngrok.com)
- [ ] Vercel account (free) - [Sign up here](https://vercel.com)

## Step 1: Install ngrok

Choose one method:

**Option A: Chocolatey (Recommended)**
```powershell
choco install ngrok
```

**Option B: Download**
1. Go to https://ngrok.com/download
2. Download Windows version
3. Extract to a folder in your PATH

**Option C: Scoop**
```powershell
scoop install ngrok
```

**Verify installation:**
```powershell
ngrok version
```

## Step 2: Setup ngrok Account

1. Go to https://dashboard.ngrok.com/signup
2. Sign up for a free account
3. Get your auth token from https://dashboard.ngrok.com/get-started/your-authtoken
4. Run:
   ```powershell
   ngrok config add-authtoken YOUR_AUTH_TOKEN
   ```

## Step 3: Start Local Backend with ngrok

We've created a helper script to make this easy!

```powershell
.\start-local-backend.ps1
```

This script will:
- ✅ Check if ngrok is installed
- ✅ Start PostgreSQL database (Docker)
- ✅ Start backend server (new window)
- ✅ Start ngrok tunnel (new window)

**Copy the ngrok HTTPS URL** from the ngrok window. It will look like:
```
https://abc123.ngrok.io
```
or
```
https://abc123.ngrok-free.app
```

⚠️ **IMPORTANT**: Use the **HTTPS** URL, not HTTP!

## Step 4: Test ngrok Connection

Open your browser and visit:
```
https://YOUR-NGROK-URL.ngrok.io/auth/health
```

You should see:
```json
{"status":"ok"}
```

If you see this, your backend is successfully exposed! 🎉

## Step 5: Deploy Frontend to Vercel

We've created another helper script for this!

```powershell
.\deploy-frontend-vercel.ps1
```

This script will:
1. Check if Vercel CLI is installed (installs if needed)
2. Ask for your ngrok URL
3. Update `.env.production` with your ngrok URL
4. Build the frontend to test for errors
5. Deploy to Vercel

**During deployment**, you'll be asked:
- Login to Vercel (if first time)
- Link to existing project or create new one
- Confirm settings

The script will automatically configure the environment variable:
```
NEXT_PUBLIC_API_URL=https://your-ngrok-url.ngrok.io
```

## Step 6: Verify Deployment

After deployment completes, you'll get a Vercel URL like:
```
https://your-app-name.vercel.app
```

### Test Checklist

1. **Frontend Loads**
   - Open your Vercel URL in browser
   - Page should load without errors
   - Check browser console for errors (F12)

2. **Backend Connection**
   - Try to register a new user
   - Try to login
   - Check if requests are going to ngrok URL

3. **Database Persistence**
   - Register a user
   - Login with that user
   - Data should be saved in your local PostgreSQL

4. **Chatbot**
   - Navigate to chatbot page
   - Send a message
   - Should get AI response

## Manual Deployment (Alternative)

If you prefer to deploy manually:

### Install Vercel CLI
```powershell
npm install -g vercel
```

### Login to Vercel
```powershell
vercel login
```

### Update Environment File
Edit `frontend/.env.production`:
```bash
NEXT_PUBLIC_API_URL=https://your-ngrok-url.ngrok.io
```

### Deploy
```powershell
cd frontend
vercel --prod
```

### Add Environment Variable in Vercel Dashboard

1. Go to https://vercel.com/dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Add:
   - **Name**: `NEXT_PUBLIC_API_URL`
   - **Value**: `https://your-ngrok-url.ngrok.io`
   - **Environment**: Production
5. Redeploy if needed

## Important Notes

### ⚠️ Ngrok Free Tier Limitations

- **URL Changes**: Free tier ngrok URLs change every time you restart ngrok
- **Solution**: Update the environment variable in Vercel dashboard each time
- **Upgrade**: Ngrok paid plan ($8/mo) gives you a static URL

### ⚠️ Keep Backend Running

Your Vercel frontend will **only work** when:
- ✅ Your PC is on
- ✅ Backend is running (`npm run start:dev`)
- ✅ PostgreSQL is running (Docker)
- ✅ ngrok tunnel is active

### ⚠️ Security Considerations

- Your local backend is now accessible from the internet
- Make sure your JWT authentication is working
- Monitor ngrok dashboard for suspicious activity
- Consider using ngrok's IP whitelisting (paid feature)

### 💡 Production Alternative

For a fully cloud-based solution:
1. Deploy backend to Render or Railway
2. Use Neon or Supabase for PostgreSQL
3. Update `NEXT_PUBLIC_API_URL` to cloud backend URL
4. No need for ngrok!

## Troubleshooting

### Frontend can't connect to backend

**Check:**
1. Is ngrok tunnel active? (check ngrok window)
2. Is backend running? (check backend window)
3. Is the ngrok URL correct in Vercel environment variables?
4. Check browser console for CORS errors

**Solution:**
```powershell
# Restart everything
.\start-local-backend.ps1
# Copy new ngrok URL
# Update Vercel environment variable
# Redeploy: vercel --prod
```

### CORS Errors

**Symptoms:**
- Browser console shows: "blocked by CORS policy"

**Solution:**
- Backend CORS is already configured for *.ngrok.io and *.vercel.app
- Make sure you're using HTTPS ngrok URL
- Check backend logs for CORS messages

### Build Errors

**Symptoms:**
- `npm run build` fails
- Vercel deployment fails

**Solution:**
```powershell
cd frontend
npm install
npm run build
# Fix any errors shown
```

### Database Connection Issues

**Symptoms:**
- Users can't register/login
- Backend logs show database errors

**Solution:**
```powershell
# Check if PostgreSQL is running
docker ps

# If not running, start it
docker-compose up -d postgres

# Check connection
docker exec -it ai-marketing-agency-postgres psql -U postgres -d ai_marketing_agency
```

## Cost Breakdown

| Service | Plan | Cost | Notes |
|---------|------|------|-------|
| **Vercel** | Hobby | $0 | Frontend hosting |
| **ngrok** | Free | $0 | URL changes on restart |
| **ngrok** | Basic | $8/mo | Static URL (optional) |
| **Your PC** | - | Electricity | Backend + Database |

**Total: $0-8/month** (vs $46+/month for full cloud)

## Next Steps

Once deployed:

1. **Share Your App**
   - Share your Vercel URL with users
   - Remember to keep your PC on!

2. **Monitor Usage**
   - Check ngrok dashboard: https://dashboard.ngrok.com
   - Check Vercel analytics: https://vercel.com/dashboard

3. **Consider Upgrades**
   - ngrok Basic ($8/mo) for static URL
   - Vercel Pro ($20/mo) for commercial use

4. **Plan for Scale**
   - When you get more users, consider moving backend to cloud
   - Use our existing deployment guides for Render/Railway

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review backend logs in the backend window
3. Check ngrok logs in the ngrok window
4. Review Vercel deployment logs in dashboard

## Summary

✅ **What You've Accomplished:**
- Frontend deployed to Vercel (global CDN)
- Backend running locally with ngrok tunnel
- Database running locally in Docker
- Full-stack app accessible from anywhere!

✅ **What's Running:**
- Vercel: Frontend (Next.js)
- Your PC: Backend (NestJS) + Database (PostgreSQL)
- ngrok: Tunnel connecting them

🎉 **Congratulations!** Your AI Marketing Agency is now live on the internet!
