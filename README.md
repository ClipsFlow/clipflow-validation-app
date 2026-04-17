# ClipFlow

**Automated clip creation & multi-platform publishing platform.**

ClipFlow monitors live streams and VODs from YouTube, Twitch, and Kick, automatically generates short clips using AI, and publishes them to YouTube Shorts, TikTok, and Instagram Reels via official OAuth APIs.

> This repository serves as the **review application** submitted to TikTok for Developers and YouTube Data API for upload permission approval.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Quick Start (Docker)](#quick-start-docker)
- [OAuth Setup](#oauth-setup)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)

---

## Overview

ClipFlow is a SaaS platform that enables content creators and agencies to:

1. **Connect** their streaming channels (YouTube, Twitch, Kick)
2. **Auto-generate** short clips from VODs using AI (Whisper + GPT-4o)
3. **Publish** those clips automatically to YouTube Shorts, TikTok, and Instagram Reels

### Key flows

| Flow | Description |
|---|---|
| VOD Ingestion | Detects new VODs via polling → downloads via yt-dlp → stores in S3 |
| Clip Generation | Extracts audio → transcribes (Whisper) → detects highlights (GPT-4o) → cuts (FFmpeg) |
| Distribution | OAuth auth → upload via platform API → stores video ID + URL |

---

## Architecture

ClipFlow follows **C4 model** architecture (see `/docs/diagrams`):

```
Creator/Agency
      │
      ▼
 [Angular SPA]
      │  HTTPS
      ▼
 [ASP.NET 8 API Gateway]
   ├── Account API     (auth, users, billing)
   ├── Monitoring API  (channel polling, VOD detection)
   ├── Ingestion Worker (yt-dlp download → S3)
   ├── Clipping Worker  (FFmpeg + Whisper + GPT-4o)
   └── Distribution Worker (YouTube / TikTok / Instagram OAuth upload)
      │
      ├── PostgreSQL 16 (5 schemas)
      ├── Redis          (sessions, rate limiting)
      ├── RabbitMQ       (event bus: MassTransit)
      └── AWS S3         (VODs 30d, Clips 5d)
```

> **This demo** runs the full API and frontend in two Docker containers using an in-memory database. Swap `UseInMemoryDatabase` for a real PostgreSQL connection string to persist data.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 17, standalone components, CSS variables |
| Backend | ASP.NET 8, EF Core, JWT auth |
| Auth | JWT Bearer + OAuth 2.0 (per platform) |
| Container | Docker + Nginx reverse proxy |
| Planned: DB | PostgreSQL 16 |
| Planned: Queue | RabbitMQ + MassTransit |
| Planned: Storage | AWS S3 / MinIO |
| Planned: AI | OpenAI Whisper + GPT-4o |

---

## Quick Start (Docker)

### Prerequisites

- Docker Engine 24+
- Docker Compose v2+

### 1. Clone and configure

```bash
git clone https://github.com/your-org/clipflow.git
cd clipflow
cp .env.example .env
# Edit .env and fill in your OAuth credentials (see section below)
```

### 2. Run

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| **Frontend (App)** | http://localhost |
| **Backend API** | http://localhost:8080 |
| **Swagger UI** | http://localhost:8080/swagger |
| **Health check** | http://localhost:8080/health |

### 3. Login

Use the demo account pre-seeded at startup:

```
Email:    demo@clipflow.app
Password: anything (demo mode accepts any password)
```

---

## OAuth Setup

### YouTube Data API v3

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → Enable **YouTube Data API v3**
3. Create an **OAuth 2.0 Client ID** (Web application)
4. Add redirect URI: `http://localhost/oauth/callback`
5. Copy `Client ID` and `Client Secret` to `.env`

**Required scopes:**
```
https://www.googleapis.com/auth/youtube.upload
https://www.googleapis.com/auth/youtube.readonly
```

---

### TikTok for Developers

1. Go to [TikTok for Developers](https://developers.tiktok.com/)
2. Create an App → Add products: **Login Kit** + **Content Posting API**
3. Set redirect URI: `http://localhost/oauth/callback`
4. Copy `Client Key` and `Client Secret` to `.env`

**Required scopes:**
```
user.info.basic
video.publish
video.upload
```

---

### Instagram (Meta)

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create App → Add product: **Instagram Graph API**
3. Set redirect URI: `http://localhost/oauth/callback`
4. Copy `App ID` and `App Secret` to `.env`

**Required scopes:**
```
instagram_basic
instagram_content_publish
```

---

## API Reference

Full interactive docs available at **http://localhost:8080/swagger** when running.

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/register` | Register new user |

### Channels

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/channels` | List connected channels |
| GET | `/api/channels/oauth/init/{platform}` | Get OAuth authorization URL |
| POST | `/api/channels/oauth/callback` | Finalize OAuth, save tokens |
| DELETE | `/api/channels/{id}` | Disconnect channel |

### Clips

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/clips` | List clips (filterable) |
| POST | `/api/clips` | Create clip from URL |
| POST | `/api/clips/{id}/publish` | Publish clip to a channel |
| GET | `/api/clips/{id}/jobs` | Get upload jobs for a clip |
| GET | `/api/clips/jobs/{jobId}/status` | Poll upload job progress |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Aggregated stats |

---

## Project Structure

```
clipflow/
├── backend/
│   └── ClipFlow.API/
│       ├── Controllers/        # Auth, Channels, Clips, Dashboard
│       ├── Data/               # EF Core DbContext + Seeder
│       ├── DTOs/               # Request/response contracts
│       ├── Models/             # Domain entities
│       ├── Services/           # UploadService (pipeline simulation)
│       ├── Program.cs          # DI, middleware, Swagger
│       ├── appsettings.json
│       └── Dockerfile
│
├── frontend/
│   └── src/
│       └── app/
│           ├── components/layout/   # Sidebar + main layout
│           ├── pages/
│           │   ├── login/           # Auth page
│           │   ├── dashboard/       # Stats overview
│           │   ├── channels/        # Connect OAuth accounts
│           │   ├── clips/           # Clip grid + publish modal
│           │   ├── upload/          # Create new clip
│           │   └── oauth-callback/  # OAuth redirect handler
│           ├── services/            # AuthService, ApiService, Guard
│           ├── models/              # TypeScript interfaces
│           └── app.routes.ts
│   ├── Dockerfile
│   └── nginx.conf
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Roadmap

- [x] Angular frontend (dashboard, channels, clips, upload)
- [x] ASP.NET 8 REST API with JWT auth
- [x] OAuth 2.0 flow for YouTube, TikTok, Instagram
- [x] Upload job simulation with progress polling
- [x] Docker Compose full-stack deploy
- [ ] PostgreSQL + EF Core migrations (replace InMemory)
- [ ] RabbitMQ event bus (MassTransit)
- [ ] Real yt-dlp VOD download worker
- [ ] FFmpeg clip cutting pipeline
- [ ] OpenAI Whisper transcription
- [ ] GPT-4o highlight detection
- [ ] Real YouTube Data API v3 upload
- [ ] Real TikTok Content Posting API upload
- [ ] Real Instagram Graph API upload
- [ ] S3 file storage
- [ ] Stripe billing integration

---

## License

MIT — see `LICENSE`.
