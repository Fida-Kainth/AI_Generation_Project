# Testing Checklist - Social Media Scraper Integration

## Pre-Testing Setup

### ✅ Environment Setup
- [ ] Python 3.7+ installed and in PATH
- [ ] Node.js and npm installed
- [ ] PostgreSQL database running
- [ ] Chrome browser installed
- [ ] All dependencies installed

### ✅ Configuration
- [ ] Backend `.env` file has `DATABASE_URL`
- [ ] Backend `.env` file has `GROQ_API_KEY` (optional)
- [ ] Backend `.env` file has `JWT_SECRET`
- [ ] Frontend `.env` file has `NEXT_PUBLIC_API_URL` (optional)

### ✅ Installation
- [ ] Backend dependencies: `cd backend && npm install`
- [ ] Frontend dependencies: `cd frontend && npm install`
- [ ] Python dependencies: `pip install -r backend/src/social-scraper/python-scripts/requirements.txt`
- [ ] Prisma generated: `npx prisma generate`
- [ ] Database migrated: `npx prisma migrate dev`

## Backend Testing

### ✅ Database
- [ ] Run `npx prisma studio` to verify tables
- [ ] Check `ScraperJob` table exists
- [ ] Check `ScrapedComment` table exists
- [ ] Check `ScraperReply` table exists
- [ ] Verify indexes are created

### ✅ Backend Server
- [ ] Backend starts: `cd backend && npm run start:dev`
- [ ] No compilation errors
- [ ] SocialScraperModule loaded
- [ ] Swagger docs available at `http://localhost:3001/api`
- [ ] `/social-scraper` endpoints visible in Swagger

### ✅ API Endpoints (Manual Testing)

#### Authentication
- [ ] Get auth token (login or create user)
- [ ] Token stored in headers for testing

#### Create Job
```bash
curl -X POST http://localhost:3001/social-scraper/jobs \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "FACEBOOK",
    "keyword": "test",
    "googlePages": 1,
    "replyLimit": 2
  }'
```
- [ ] Returns job object with ID
- [ ] Status is PENDING or RUNNING
- [ ] Job saved in database

#### List Jobs
```bash
curl http://localhost:3001/social-scraper/jobs \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] Returns array of jobs
- [ ] Shows created job
- [ ] No other users' jobs visible

#### Get Job Details
```bash
curl http://localhost:3001/social-scraper/jobs/JOB_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] Returns job with comments
- [ ] Shows correct status
- [ ] Progress percentage visible

#### Get Stats
```bash
curl http://localhost:3001/social-scraper/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] Returns statistics object
- [ ] Shows total jobs count
- [ ] Shows comments/replies count

#### Cancel Job
```bash
curl -X POST http://localhost:3001/social-scraper/jobs/JOB_ID/cancel \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] Job status updated to CANCELLED
- [ ] Cannot cancel completed jobs

#### Delete Job
```bash
curl -X DELETE http://localhost:3001/social-scraper/jobs/JOB_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] Job deleted from database
- [ ] Associated comments deleted (cascade)

## Python Scripts Testing

### ✅ Dependencies Check
```bash
cd backend/src/social-scraper/python-scripts
python -c "import undetected_chromedriver, selenium, pandas, groq, pyperclip; print('OK')"
```
- [ ] All imports successful
- [ ] No module errors

### ✅ Individual Script Testing

#### Facebook Scraper
```bash
python facebook_scraper.py --api-key "YOUR_KEY" --keyword "test" --google-pages 1 --reply-limit 1 --job-id "test123"
```
- [ ] Script runs without errors
- [ ] Chrome opens (or headless if flag set)
- [ ] Google search performed
- [ ] Progress updates printed
- [ ] JSON output at end

#### LinkedIn Scraper
```bash
python linkedin_scraper.py --api-key "YOUR_KEY" --keyword "test" --google-pages 1 --reply-limit 1 --job-id "test123"
```
- [ ] Script runs
- [ ] LinkedIn posts found
- [ ] Comments extracted

#### Reddit Scraper
```bash
python reddit_scraper.py --api-key "YOUR_KEY" --keyword "test" --google-pages 1 --reply-limit 1 --job-id "test123"
```
- [ ] Script runs
- [ ] Reddit posts found
- [ ] Comments extracted

#### Twitter Scraper
```bash
python twitter_scraper.py --api-key "YOUR_KEY" --keyword "test" --google-pages 1 --reply-limit 1 --job-id "test123"
```
- [ ] Script runs
- [ ] Tweets found
- [ ] Replies extracted

## Frontend Testing

### ✅ Frontend Server
- [ ] Frontend starts: `cd frontend && npm run dev`
- [ ] No compilation errors
- [ ] App loads at `http://localhost:3000`

### ✅ Navigation
- [ ] Can navigate to `/social-scraper`
- [ ] Page loads without errors
- [ ] UI renders correctly

### ✅ Authentication
- [ ] Redirects to login if not authenticated
- [ ] Can access page after login
- [ ] Token stored in localStorage

### ✅ Dashboard Page (`/social-scraper`)

#### Initial Load
- [ ] Statistics cards display
- [ ] Jobs table renders
- [ ] "New Scraper Job" button visible
- [ ] Loading state shown initially

#### Create Job Modal
- [ ] Modal opens on button click
- [ ] All form fields present:
  - [ ] Platform selector
  - [ ] Keyword input
  - [ ] Google pages input
  - [ ] Reply limit input
  - [ ] Groq API key input
- [ ] Validation works (required fields)
- [ ] Can close modal

#### Job Creation
- [ ] Form submits successfully
- [ ] Modal closes after creation
- [ ] New job appears in list
- [ ] Statistics update

#### Jobs List
- [ ] Jobs display in table
- [ ] Platform icons show correctly
- [ ] Status badges have correct colors
- [ ] Progress bars work
- [ ] Created date displays

#### Real-time Updates
- [ ] Running jobs auto-refresh
- [ ] Progress updates visible
- [ ] Status changes reflected

#### Job Actions
- [ ] "View" button works
- [ ] "Cancel" button works (for running jobs)
- [ ] "Delete" button works
- [ ] Confirmation prompts shown

### ✅ Job Detail Page (`/social-scraper/[id]`)

#### Navigation
- [ ] Can navigate from dashboard
- [ ] Back button works
- [ ] URL parameter correct

#### Job Info
- [ ] Job details display
- [ ] Status badge shows
- [ ] Progress bar (if running)
- [ ] Configuration shown
- [ ] Statistics display
- [ ] Timestamps visible

#### Comments List
- [ ] Comments render in list
- [ ] Username shown
- [ ] Comment text shown
- [ ] Post URL links work
- [ ] Timestamps display

#### Replies
- [ ] AI replies show (if present)
- [ ] Reply status badge
- [ ] Reply text visible
- [ ] Sent timestamp shown

#### Auto-refresh
- [ ] Page refreshes for running jobs
- [ ] Progress updates
- [ ] New comments appear

## Integration Testing

### ✅ End-to-End Flow

#### Test 1: Facebook Job
1. [ ] Login to frontend
2. [ ] Navigate to `/social-scraper`
3. [ ] Create Facebook job with keyword "test"
4. [ ] Job appears in list with PENDING/RUNNING status
5. [ ] Progress updates in real-time
6. [ ] Click "View" to see details
7. [ ] Comments appear as they're scraped
8. [ ] Job completes with COMPLETED status
9. [ ] Final comment count matches database

#### Test 2: Multiple Jobs
1. [ ] Create jobs for different platforms
2. [ ] All jobs tracked independently
3. [ ] Each job has separate comments
4. [ ] Statistics aggregate correctly

#### Test 3: Error Handling
1. [ ] Create job with invalid Groq key
2. [ ] Job fails with error message
3. [ ] Error displayed in UI
4. [ ] Can delete failed job

#### Test 4: Cancellation
1. [ ] Create job
2. [ ] Cancel while running
3. [ ] Status updates to CANCELLED
4. [ ] Python process stops

#### Test 5: Deletion
1. [ ] Create and complete job
2. [ ] Delete job
3. [ ] Removed from list
4. [ ] Removed from database
5. [ ] Associated comments deleted

## Performance Testing

### ✅ Load Testing
- [ ] Create 10 jobs simultaneously
- [ ] Backend handles load
- [ ] No crashes or errors
- [ ] All jobs complete

### ✅ Database Performance
- [ ] Jobs load quickly (<1s)
- [ ] Comments query fast
- [ ] Indexes improve performance
- [ ] No N+1 queries

### ✅ Frontend Performance
- [ ] Page loads quickly
- [ ] No lag during updates
- [ ] Smooth animations
- [ ] Responsive on mobile

## Security Testing

### ✅ Authentication
- [ ] Cannot access without token
- [ ] Invalid token rejected
- [ ] Expired token rejected

### ✅ Authorization
- [ ] Cannot view other users' jobs
- [ ] Cannot delete other users' jobs
- [ ] Cannot cancel other users' jobs

### ✅ Input Validation
- [ ] SQL injection prevented (Prisma)
- [ ] XSS prevented (React escaping)
- [ ] Invalid inputs rejected
- [ ] Rate limiting works (if implemented)

## Browser Compatibility

### ✅ Desktop
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### ✅ Mobile
- [ ] iOS Safari
- [ ] Chrome Android
- [ ] Responsive design works

## Error Scenarios

### ✅ Backend Errors
- [ ] Backend down - friendly error message
- [ ] Database down - error handling
- [ ] Python not found - error message
- [ ] Dependencies missing - error message

### ✅ Frontend Errors
- [ ] Network error - retry or message
- [ ] API error - display to user
- [ ] Invalid data - validation message
- [ ] Session expired - redirect to login

## Documentation

### ✅ Code Quality
- [ ] TypeScript types correct
- [ ] No linting errors
- [ ] Comments where needed
- [ ] Consistent formatting

### ✅ Documentation Files
- [ ] `QUICKSTART_SCRAPER.md` accurate
- [ ] `SOCIAL_SCRAPER_INTEGRATION.md` complete
- [ ] `INTEGRATION_SUMMARY.md` helpful
- [ ] `ARCHITECTURE_DIAGRAM.md` clear

## Production Readiness

### ✅ Configuration
- [ ] Environment variables documented
- [ ] Secrets not in code
- [ ] Production database configured
- [ ] CORS configured correctly

### ✅ Monitoring
- [ ] Logging implemented
- [ ] Error tracking set up
- [ ] Performance monitoring
- [ ] Alerts configured

### ✅ Deployment
- [ ] Build scripts work
- [ ] Migrations run on deploy
- [ ] Zero-downtime deployment
- [ ] Rollback plan exists

## Final Checks

- [ ] All tests passing
- [ ] No console errors
- [ ] No console warnings
- [ ] Documentation reviewed
- [ ] Code reviewed
- [ ] Ready for production

## Notes

Record any issues found:

```
Issue: 
Solution: 

Issue: 
Solution: 
```

## Sign-off

- [ ] Backend integration tested and approved
- [ ] Frontend integration tested and approved
- [ ] Python scripts tested and approved
- [ ] Documentation complete and accurate
- [ ] Ready for user acceptance testing

**Tested by:** ________________
**Date:** ________________
**Status:** ☐ Pass ☐ Fail ☐ Partial

---

**Integration Testing Complete!** 🎉
