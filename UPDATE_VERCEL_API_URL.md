# 🔄 Updating Vercel with New ngrok URL

## ⚠️ Important: ngrok URL Changes

On the **free tier**, ngrok generates a **new URL every time you restart it**. This means you need to update your Vercel frontend's `NEXT_PUBLIC_API_URL` environment variable whenever you restart ngrok.

---

## 📋 Quick Update Process

### 1️⃣ Get Your Current ngrok URL

Run this command to see your current ngrok URL:

```powershell
# In PowerShell (while ngrok is running)
curl http://localhost:4040/api/tunnels | ConvertFrom-Json | Select-Object -ExpandProperty tunnels | Where-Object { $_.proto -eq 'https' } | Select-Object -ExpandProperty public_url
```

Or simply look at the ngrok terminal output - it shows the URL like:
```
Forwarding: https://your-unique-url.ngrok-free.dev -> http://localhost:3001
```

### 2️⃣ Update Vercel Environment Variable

**Option A: Via Vercel Dashboard (Recommended)**
1. Go to: https://vercel.com/auto84202s-projects/frontend
2. Click **Settings** → **Environment Variables**
3. Find `NEXT_PUBLIC_API_URL`
4. Click **Edit** and update the value to your new ngrok URL
5. Click **Save**
6. Go to **Deployments** → Click `...` on latest → **Redeploy**

**Option B: Via CLI (Faster)**
```powershell
# Replace YOUR_NEW_NGROK_URL with your actual ngrok URL
vercel env rm NEXT_PUBLIC_API_URL production
vercel env add NEXT_PUBLIC_API_URL production
# When prompted, enter your new ngrok URL (e.g., https://abc-xyz.ngrok-free.dev)

# Redeploy
cd frontend
vercel --prod
```

---

## 🎯 Current Configuration

**Latest ngrok URL:** `https://lorrine-sleuthlike-sparkly.ngrok-free.dev`

**Latest Vercel Deployment:** `https://frontend-g11qkynpw-auto84202s-projects.vercel.app`

---

## 💡 Pro Tip: Avoid Restarting ngrok

To minimize updates, keep ngrok running continuously:
- Don't close the ngrok terminal
- If you need to restart the backend, ngrok can stay running
- Only restart ngrok if absolutely necessary

---

## 🚀 Alternative: Upgrade to ngrok Paid Plan

With a paid ngrok plan ($8/month), you get:
- **Static domain** (e.g., `your-app.ngrok.app`)
- No need to update Vercel after restarts
- More reliable for production use

Learn more: https://ngrok.com/pricing
