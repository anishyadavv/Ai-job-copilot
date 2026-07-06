# AI Job Application Copilot

A full-stack MERN application that helps job seekers analyze job postings, optimize resumes, generate cover letters, and track applications — powered by LangChain and Groq Cloud.

## Tech Stack

| Layer    | Technologies                          |
|----------|---------------------------------------|
| Frontend | React, Vite, TailwindCSS              |
| Backend  | Node.js, Express (ES Modules)         |
| Database | MongoDB, Mongoose                     |
| AI       | LangChain, Groq Cloud API             |

## Features

- **Resume upload** — PDF parsing and storage
- **Job description input** — Paste or type target role details
- **AI job analysis** — Match score, required skills, gaps
- **Resume optimization** — Tailored suggestions for the role
- **Cover letter generation** — Personalized draft letters
- **Application dashboard** — Track status across applications

## Project Structure

```
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # HTTP client & endpoints
│       ├── components/     # Reusable UI components
│       ├── pages/          # Route-level pages
│       └── hooks/          # Custom React hooks
└── server/                 # Express API
    └── src/
        ├── config/         # DB, env, multer
        ├── controllers/    # Request handlers
        ├── middleware/     # Error handling, uploads
        ├── models/         # Mongoose schemas
        ├── routes/         # API routes
        └── services/       # AI & business logic
```

## Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- [Groq Cloud](https://console.groq.com) API key

## Setup

### 1. Clone and install dependencies

```bash
# Backend
cd server
cp .env.example .env
npm install

# Frontend
cd ../client
cp .env.example .env
npm install
```

### 2. Configure environment variables

**server/.env**

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job-copilot
GROQ_API_KEY=gsk-your-groq-api-key-here
GROQ_MODEL=llama-3.3-70b-versatile
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=7d
```

**client/.env**

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run the application

```bash
# Terminal 1 — API server
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

## Authentication

All routes except `/api/health` and `/api/auth/*` require `Authorization: Bearer <token>`.

Register or log in via the UI, or:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","password":"secret123"}'
```

Resumes are stored as **PDF files on disk** per user (`uploads/<userId>/`). Only metadata is saved in MongoDB — resume text is read from the file when running AI features.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Current user (auth required) |
| GET | `/api/resumes` | List your resumes |
| POST | `/api/resumes` | Upload PDF resume |
| DELETE | `/api/resumes/:id` | Delete resume |
| GET | `/api/applications` | List your applications |
| GET | `/api/applications/:id` | Get single application |
| POST | `/api/applications` | Create application (resume + job description) |
| PATCH | `/api/applications/:id/status` | Update application status |
| DELETE | `/api/applications/:id` | Delete application |
| POST | `/api/applications/:id/analyze` | Run AI job analysis |
| POST | `/api/applications/:id/optimize-resume` | Generate resume optimizations |
| POST | `/api/applications/:id/cover-letter` | Generate cover letter |

## License

MIT
