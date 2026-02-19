# Social Media Scraper - System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                            FRONTEND (Next.js)                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────┐              ┌────────────────────┐          │
│  │  Dashboard Page  │              │  Job Detail Page   │          │
│  │ /social-scraper  │              │ /social-scraper/:id│          │
│  ├──────────────────┤              ├────────────────────┤          │
│  │ • Job List       │              │ • Job Info         │          │
│  │ • Create Modal   │              │ • Progress Bar     │          │
│  │ • Stats Cards    │              │ • Comments List    │          │
│  │ • Real-time      │              │ • Replies          │          │
│  │   Updates        │              │ • Auto-refresh     │          │
│  └────────┬─────────┘              └─────────┬──────────┘          │
│           │                                   │                      │
│           └───────────────┬───────────────────┘                      │
│                           │                                          │
│                    ┌──────▼──────┐                                  │
│                    │   api.ts    │ (Axios client)                   │
│                    └──────┬──────┘                                  │
└───────────────────────────┼─────────────────────────────────────────┘
                            │ HTTP Requests (JWT Auth)
                            │
┌───────────────────────────▼─────────────────────────────────────────┐
│                          BACKEND (NestJS)                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │             SocialScraperController                           │  │
│  │  POST   /social-scraper/jobs         - Create job            │  │
│  │  GET    /social-scraper/jobs         - List jobs             │  │
│  │  GET    /social-scraper/jobs/:id     - Get job               │  │
│  │  POST   /social-scraper/jobs/:id/cancel - Cancel job         │  │
│  │  DELETE /social-scraper/jobs/:id     - Delete job            │  │
│  │  GET    /social-scraper/stats        - Get stats             │  │
│  └───────────────────────┬──────────────────────────────────────┘  │
│                          │                                          │
│           ┌──────────────▼──────────────────┐                       │
│           │   SocialScraperService          │                       │
│           ├─────────────────────────────────┤                       │
│           │ • createJob()                   │                       │
│           │ • getJob()                      │                       │
│           │ • getUserJobs()                 │                       │
│           │ • cancelJob()                   │                       │
│           │ • deleteJob()                   │                       │
│           │ • getJobStats()                 │                       │
│           └────────┬──────────┬─────────────┘                       │
│                    │          │                                      │
│         ┌──────────▼──┐   ┌──▼─────────────────┐                   │
│         │ PrismaService│   │PythonScraperService│                   │
│         │             │   │                     │                   │
│         │ • Database  │   │ • runScraper()      │                   │
│         │   Queries   │   │ • checkDependencies│                   │
│         └──────┬──────┘   └──────┬─────────────┘                   │
│                │                  │                                  │
│                │                  │ spawn()                          │
│                │                  │                                  │
└────────────────┼──────────────────┼──────────────────────────────────┘
                 │                  │
                 │           ┌──────▼──────────────────────┐
                 │           │   Python Child Processes    │
                 │           ├─────────────────────────────┤
                 │           │ • facebook_scraper.py       │
                 │           │ • linkedin_scraper.py       │
                 │           │ • reddit_scraper.py         │
                 │           │ • twitter_scraper.py        │
                 │           └──────┬──────────────────────┘
                 │                  │
                 │                  │ Progress Updates (stdout)
                 │                  │ Results (JSON)
                 │                  │
                 │           ┌──────▼──────────────────────┐
                 │           │  Selenium + Chrome          │
                 │           ├─────────────────────────────┤
                 │           │ • undetected-chromedriver   │
                 │           │ • Browser automation        │
                 │           │ • Web scraping              │
                 │           └──────┬──────────────────────┘
                 │                  │
                 │                  │ HTTP Requests
                 │                  │
┌────────────────▼──────────────────▼──────────────────────────────────┐
│                        EXTERNAL SERVICES                              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │   Database   │  │  Google      │  │  Groq API    │              │
│  │  (Postgres)  │  │  Search      │  │  (AI Replies)│              │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤              │
│  │ ScraperJob   │  │ • Search     │  │ • GPT-OSS    │              │
│  │ Scraped      │  │   Results    │  │ • Text Gen   │              │
│  │  Comment     │  │ • Post URLs  │  └──────────────┘              │
│  │ Scraper      │  └──────────────┘                                 │
│  │  Reply       │                                                    │
│  └──────────────┘  ┌──────────────┐  ┌──────────────┐              │
│                    │  Facebook    │  │  LinkedIn    │              │
│                    ├──────────────┤  ├──────────────┤              │
│                    │ • Posts      │  │ • Posts      │              │
│                    │ • Comments   │  │ • Comments   │              │
│                    └──────────────┘  └──────────────┘              │
│                                                                       │
│                    ┌──────────────┐  ┌──────────────┐              │
│                    │   Reddit     │  │  Twitter/X   │              │
│                    ├──────────────┤  ├──────────────┤              │
│                    │ • Posts      │  │ • Tweets     │              │
│                    │ • Comments   │  │ • Replies    │              │
│                    └──────────────┘  └──────────────┘              │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Job Creation
```
User (Frontend) → API Request → Controller → Service → Database
                                    ↓
                            PythonScraperService
                                    ↓
                            Spawn Python Script
```

### 2. Scraping Process
```
Python Script → Google Search → Get Post URLs
       ↓
   Selenium/Chrome → Navigate to Posts
       ↓
   Extract Comments → Parse Data
       ↓
   Progress Updates → Backend Service
       ↓
   Store in Database
```

### 3. Progress Monitoring
```
Python (stdout) → Backend Service → Update Database
       ↓
Frontend Polling → API Request → Fetch Latest Status
```

### 4. Results Display
```
Database → API Request → Frontend → User Interface
```

## Component Responsibilities

### Frontend
- User interface and interaction
- Real-time status updates
- Job creation and management
- Results visualization

### Backend (NestJS)
- API endpoints and authentication
- Job orchestration
- Database operations
- Python script management

### Python Scripts
- Web scraping via Selenium
- Google search automation
- Comment extraction
- Progress reporting

### Database
- Persistent storage
- Job tracking
- Results storage
- User data isolation

## Security Layers

```
┌─────────────────────┐
│   JWT Authentication│  ← Frontend sends token
├─────────────────────┤
│   Input Validation  │  ← DTOs validate requests
├─────────────────────┤
│   User Authorization│  ← Check job ownership
├─────────────────────┤
│   Database (Prisma) │  ← Prevent SQL injection
├─────────────────────┤
│   Environment Vars  │  ← Secure API keys
└─────────────────────┘
```

## Scalability Considerations

### Current Architecture
- Single backend instance
- Synchronous Python execution
- Polling for updates

### Future Improvements
```
┌─────────────────────────────────────┐
│ Load Balancer (Multiple Backends)   │
├─────────────────────────────────────┤
│ Message Queue (Redis/RabbitMQ)      │
├─────────────────────────────────────┤
│ Worker Pool (Dedicated Scrapers)    │
├─────────────────────────────────────┤
│ WebSocket (Real-time Updates)       │
├─────────────────────────────────────┤
│ Caching Layer (Redis)               │
└─────────────────────────────────────┘
```

## Technology Stack

```
┌──────────────┬─────────────────────────────────┐
│ Frontend     │ Next.js, React, TypeScript,     │
│              │ Tailwind CSS, Axios             │
├──────────────┼─────────────────────────────────┤
│ Backend      │ NestJS, TypeScript, Prisma,     │
│              │ Express, Node.js                │
├──────────────┼─────────────────────────────────┤
│ Database     │ PostgreSQL (via Prisma ORM)     │
├──────────────┼─────────────────────────────────┤
│ Scraping     │ Python 3, Selenium,             │
│              │ undetected-chromedriver, pandas │
├──────────────┼─────────────────────────────────┤
│ AI/ML        │ Groq API (GPT-OSS model)        │
├──────────────┼─────────────────────────────────┤
│ Auth         │ JWT (JSON Web Tokens)           │
└──────────────┴─────────────────────────────────┘
```
