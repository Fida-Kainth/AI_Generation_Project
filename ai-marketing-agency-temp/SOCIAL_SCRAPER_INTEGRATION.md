# Social Media Scraper Integration

This document explains the integrated social media scraper functionality for Facebook, LinkedIn, Reddit, and Twitter.

## Overview

The social media scraper has been fully integrated into your AI Marketing Agency platform. It allows users to:

1. **Search** social media platforms for keywords via Google
2. **Scrape** comments and posts from search results
3. **Generate** AI-powered replies using Groq API
4. **Track** scraping jobs and view results in the dashboard

## Architecture

### Backend (NestJS)
- **Module**: `src/social-scraper/`
- **API Endpoints**: `/social-scraper/*`
- **Database Models**: ScraperJob, ScrapedComment, ScraperReply
- **Python Integration**: Spawns Python scripts as child processes

### Frontend (Next.js)
- **Main Page**: `/social-scraper` - List and manage scraper jobs
- **Detail Page**: `/social-scraper/[id]` - View job details and scraped comments
- **API Client**: Uses centralized `api.ts` for backend communication

### Python Scripts
- **Location**: `backend/src/social-scraper/python-scripts/`
- **Scripts**:
  - `facebook_scraper.py` - Facebook scraping
  - `linkedin_scraper.py` - LinkedIn scraping
  - `reddit_scraper.py` - Reddit scraping
  - `twitter_scraper.py` - Twitter/X scraping

## Setup Instructions

### 1. Database Migration

Run Prisma migrations to create the new tables:

```bash
cd backend
npx prisma migrate dev --name add-social-scraper
npx prisma generate
```

### 2. Install Python Dependencies

Install required Python packages:

```bash
cd backend/src/social-scraper/python-scripts
pip install -r requirements.txt
```

**Required packages:**
- undetected-chromedriver
- selenium
- pandas
- groq
- pyperclip

### 3. Environment Variables

Add to your `backend/.env` file:

```env
# Groq API Key (optional - can be provided per job)
GROQ_API_KEY=your_groq_api_key_here
```

### 4. Backend Setup

The module is already integrated into `app.module.ts`. Just restart your backend:

```bash
cd backend
npm run start:dev
```

### 5. Frontend Access

Navigate to `/social-scraper` in your frontend application to access the scraper dashboard.

## Usage

### Creating a Scraper Job

1. Go to `/social-scraper`
2. Click "New Scraper Job"
3. Fill in the form:
   - **Platform**: Select Facebook, LinkedIn, Reddit, or Twitter
   - **Keyword**: Enter search term (e.g., "AI marketing")
   - **Google Pages**: Number of Google result pages to scrape (1-10)
   - **Reply Limit**: Maximum number of users to reply to (1-50)
   - **Groq API Key**: Optional, uses environment variable if not provided

### Monitoring Jobs

- Jobs are displayed in a table with real-time status updates
- Status indicators: PENDING, RUNNING, COMPLETED, FAILED, CANCELLED
- Progress bars show completion percentage
- Auto-refreshes every 5 seconds for running jobs

### Viewing Results

Click "View" on any job to see:
- Job details and configuration
- All scraped comments with usernames and timestamps
- AI-generated replies (if enabled)
- Links to original posts

## API Endpoints

### Create Job
```
POST /social-scraper/jobs
Body: {
  platform: 'FACEBOOK' | 'LINKEDIN' | 'REDDIT' | 'TWITTER',
  keyword: string,
  googlePages: number (1-10),
  replyLimit: number (1-50),
  groqApiKey?: string
}
```

### Get All Jobs
```
GET /social-scraper/jobs?limit=50
```

### Get Job Details
```
GET /social-scraper/jobs/:id
```

### Cancel Job
```
POST /social-scraper/jobs/:id/cancel
```

### Delete Job
```
DELETE /social-scraper/jobs/:id
```

### Get Stats
```
GET /social-scraper/stats
```

## Database Schema

### ScraperJob
- Stores job configuration and status
- Tracks progress, comments count, replies count
- Links to User model

### ScrapedComment
- Stores individual comments found
- Includes username, comment text, post URL
- Links to ScraperJob

### ScraperReply
- Stores AI-generated replies
- Tracks reply status (PENDING, SENT, FAILED)
- Links to ScrapedComment and ScraperJob

## Features

### ✅ Implemented
- Multi-platform scraping (Facebook, LinkedIn, Reddit, Twitter)
- Google search integration for finding posts
- Real-time progress tracking
- Job management (create, view, cancel, delete)
- Statistics dashboard
- Database persistence of results
- Frontend UI with responsive design

### 🚧 Future Enhancements
- Automated reply posting
- Scheduling for recurring jobs
- Advanced filtering and search
- Export results to CSV/JSON
- Analytics and reporting
- Webhook notifications

## Troubleshooting

### Python Not Found
Ensure Python 3.7+ is installed and in your system PATH:
```bash
python --version
# or
python3 --version
```

### Dependencies Not Installed
```bash
cd backend/src/social-scraper/python-scripts
pip install -r requirements.txt
```

### Chrome/ChromeDriver Issues
The scrapers use `undetected-chromedriver` which automatically manages ChromeDriver. Ensure Chrome browser is installed.

### Job Fails Immediately
Check the error message in the job details. Common issues:
- Invalid Groq API key
- Network connectivity
- Chrome not installed
- Rate limiting from platforms

### Headless Mode
For server deployment, scripts run in headless mode. Ensure your server has:
- Chrome/Chromium installed
- X virtual framebuffer (Xvfb) for Linux servers

## Security Considerations

1. **API Keys**: Store Groq API key in environment variables
2. **Rate Limiting**: Implement rate limiting on API endpoints
3. **Authentication**: All endpoints require JWT authentication
4. **User Isolation**: Jobs are scoped to individual users
5. **Input Validation**: All inputs are validated using DTOs

## Performance

- Jobs run asynchronously via child processes
- No blocking of main application thread
- Progress updates via stdout parsing
- Auto-cleanup of completed jobs (implement as needed)

## Support

For issues or questions:
1. Check the error message in job details
2. Review backend logs
3. Verify Python dependencies
4. Ensure environment variables are set

---

**Note**: Use this tool responsibly and in accordance with each platform's Terms of Service.
