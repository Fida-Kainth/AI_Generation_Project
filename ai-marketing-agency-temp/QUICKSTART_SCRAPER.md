# 🚀 Quick Start Guide - Social Media Scraper

## Overview
Your Facebook, LinkedIn, Reddit, and Twitter scrapers have been successfully integrated into your AI Marketing Agency backend and frontend!

## ✅ What's Been Added

### Backend (`backend/src/social-scraper/`)
- ✅ NestJS module with controllers and services
- ✅ Prisma database models (ScraperJob, ScrapedComment, ScraperReply)
- ✅ Python integration service
- ✅ REST API endpoints
- ✅ Updated Python scripts with progress tracking

### Frontend (`frontend/src/app/social-scraper/`)
- ✅ Main dashboard page (`/social-scraper`)
- ✅ Job detail page (`/social-scraper/[id]`)
- ✅ Real-time progress updates
- ✅ Statistics dashboard

### Python Scripts (`backend/src/social-scraper/python-scripts/`)
- ✅ `facebook_scraper.py`
- ✅ `linkedin_scraper.py`
- ✅ `reddit_scraper.py`
- ✅ `twitter_scraper.py`
- ✅ `requirements.txt`

## 📋 Setup Steps

### Option 1: Automated Setup (Recommended)
```powershell
# Run the setup script
.\setup-social-scraper.ps1
```

### Option 2: Manual Setup

#### 1. Install Python Dependencies
```bash
cd backend/src/social-scraper/python-scripts
pip install -r requirements.txt
```

#### 2. Update Database
```bash
cd backend
npx prisma generate
npx prisma migrate dev --name add-social-scraper
```

#### 3. Add Environment Variable
Add to `backend/.env`:
```env
GROQ_API_KEY=your_groq_api_key_here
```

Get a free API key from: https://console.groq.com

#### 4. Start Backend
```bash
cd backend
npm run start:dev
```

#### 5. Start Frontend
```bash
cd frontend
npm run dev
```

## 🎯 How to Use

### 1. Access the Scraper Dashboard
Navigate to: `http://localhost:3000/social-scraper`

### 2. Create a New Job
1. Click "New Scraper Job"
2. Select platform (Facebook, LinkedIn, Reddit, or Twitter)
3. Enter keyword (e.g., "AI marketing")
4. Set Google pages to scrape (1-10)
5. Set reply limit (1-50)
6. Optionally add Groq API key
7. Click "Create Job"

### 3. Monitor Progress
- Jobs appear in the dashboard with real-time status
- Progress bars show completion percentage
- Auto-refreshes every 5 seconds for running jobs

### 4. View Results
- Click "View" to see scraped comments
- Each comment shows username, text, and post URL
- AI-generated replies (if enabled) appear below comments

## 🔌 API Endpoints

All endpoints require authentication (JWT Bearer token):

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/social-scraper/jobs` | Create new scraper job |
| GET | `/social-scraper/jobs` | List all user jobs |
| GET | `/social-scraper/jobs/:id` | Get job details |
| POST | `/social-scraper/jobs/:id/cancel` | Cancel running job |
| DELETE | `/social-scraper/jobs/:id` | Delete job |
| GET | `/social-scraper/stats` | Get user statistics |

## 📊 Database Schema

### ScraperJob
Stores job configuration and tracks status
- Platform, keyword, settings
- Status (PENDING, RUNNING, COMPLETED, FAILED)
- Progress percentage
- Timestamps

### ScrapedComment
Individual comments found during scraping
- Username, comment text
- Post URL, timestamp
- Platform

### ScraperReply
AI-generated replies to comments
- Reply text
- Status (PENDING, SENT, FAILED)
- Timestamp

## 🐛 Troubleshooting

### "Python not found"
- Install Python 3.7+ from python.org
- Ensure it's in your system PATH

### "Module not found" errors
```bash
cd backend/src/social-scraper/python-scripts
pip install -r requirements.txt
```

### "Job failed immediately"
- Check Groq API key is valid
- Ensure Chrome browser is installed
- Check backend logs for details

### Database errors
```bash
cd backend
npx prisma migrate reset
npx prisma migrate dev
```

## 🎨 Customization

### Adjust Scraping Parameters
Edit default values in `CreateScraperJobDto`:
```typescript
googlePages: number = 2;  // Default Google pages
replyLimit: number = 5;   // Default reply limit
```

### Modify Python Scripts
Scripts are in: `backend/src/social-scraper/python-scripts/`
- Adjust `SCROLL_ROUNDS` for more/fewer comments
- Modify `REPLY_DELAY` for rate limiting
- Customize AI prompts in `generate_reply()`

### Frontend Styling
Pages use Tailwind CSS classes - easy to customize colors and layout

## 📚 Next Steps

1. **Test the integration**
   - Create a test job with keyword "test"
   - Monitor the progress
   - View the results

2. **Configure production**
   - Set up production database
   - Add proper error handling
   - Implement rate limiting

3. **Enhance features**
   - Add job scheduling
   - Implement automated replies
   - Create analytics dashboard

## 🔒 Security Notes

- ✅ All endpoints require authentication
- ✅ Users can only access their own jobs
- ✅ API keys stored in environment variables
- ✅ Input validation on all endpoints
- ⚠️ Use responsibly - respect platform ToS

## 📖 Full Documentation

See `SOCIAL_SCRAPER_INTEGRATION.md` for complete documentation.

## 💡 Support

If you encounter issues:
1. Check the error message in job details
2. Review backend logs
3. Verify all dependencies are installed
4. Ensure environment variables are set

---

**Ready to start scraping!** 🎉

Visit `/social-scraper` in your frontend to begin.
