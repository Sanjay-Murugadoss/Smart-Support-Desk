# Smart Support Desk

A production-quality Smart Support Desk application demonstrating full frontend-to-backend-to-n8n automation integration.

## Architecture

```
Frontend (React + Vite + Tailwind)
     ↓ HTTP/JSON (TanStack Query)
Backend (Node.js + Express + TypeScript + Prisma)
     ↓ HTTP POST (axios, server-side only)
n8n (webhook → classification → callback)
     ↓ PostgreSQL (shared, separate schemas)
```

## Tech Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Lucide React, React Hook Form, Zod, Sonner

**Backend:** Node.js, Express, TypeScript, Prisma ORM, Axios, Zod, JWT, Pino

**Database:** PostgreSQL

**Automation:** n8n

## Project Structure

```
smart-support-desk/
  frontend/          # React + Vite SPA
  backend/           # Node.js + Express API
  prisma/            # Prisma schema & migrations
  n8n/               # n8n workflow definitions
  docs/              # API & integration documentation
  docker-compose.yml # Local full-stack setup
  .env.example       # Environment configuration
  README.md          # This file
```

## Navigation

1. Dashboard
2. Submit Ticket
3. All Tickets
4. My Assigned Tickets
5. AI Classification
6. Automation Center
7. Workflow Executions
8. Integrations
9. Reports
10. Settings

## Local Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 16+
- Docker & Docker Compose (recommended)
- n8n instance (local or Docker)

### Option 1: Docker Compose (recommended)

```bash
cp .env.example .env
docker compose up --build -d
```

Then open:
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/health
- n8n: http://localhost:5678

### Option 2: Local development

**Backend**
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

**Frontend**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

**n8n**
Run n8n via Docker:
```bash
docker run -it -p 5678:5678 n8nio/n8n
```
Then import `n8n/workflow-ticket-classification.json` and activate the "Ticket Webhook" workflow.

### Database migrations

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| POST | /api/tickets | Create ticket (rate-limited) |
| GET | /api/tickets | List tickets (search/filter/paginate) |
| GET | /api/tickets/:id | Ticket detail |
| PATCH | /api/tickets/:id | Update ticket |
| GET | /api/dashboard/stats | Dashboard statistics |
| GET | /api/automations/health | n8n health |
| POST | /api/automations/test | Test n8n connection |
| POST | /api/automations/test-workflow | Trigger test workflow |
| GET | /api/automations/executions | List executions |
| GET | /api/automations/executions/:id | Execution detail |
| POST | /api/webhooks/n8n/callback | n8n callback |
| GET | /api/integrations | List integrations |
| POST | /api/integrations/:id/test | Test integration |
| POST | /api/integrations/:id/configure | Configure integration |

## Security

- All n8n calls are made server-side only; no n8n credentials reach the browser.
- JWT authentication with role-based authorization (ADMIN, AGENT, VIEWER).
- Rate limiting on all endpoints, stricter on ticket submission.
- Idempotency keys prevent duplicate ticket creation.
- Audit log tracks all mutations.
- Secrets (`JWT_SECRET`, `N8N_WEBHOOK_SECRET`, `DATABASE_URL`) are environment variables only.

## Testing

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## License

MIT


## Production Deployment (Render + n8n Cloud)

This repository is configured for one-click Blueprint deployment on **Render** via [`render.yaml`](./render.yaml) and direct integration with **n8n Cloud** (`https://sanjayagenticfoundry.app.n8n.cloud`).

### Services in `render.yaml`
- **`smart-support-db`**: Render Managed PostgreSQL (`free` plan)
- **`smart-support-backend`**: Node.js Web Service (`backend/`, health check `/api/health`)
- **`smart-support-frontend`**: Static Site (`frontend/`, SPA rewrite `/* -> /index.html`)

### Required Render Environment Variables
After clicking **Apply Blueprint** in Render, set these 3 environment variables on `smart-support-backend`:
1. `N8N_WEBHOOK_SECRET` — Shared secret matching your n8n Cloud workflow webhook header (`X-Webhook-Secret`)
2. `FRONTEND_URL` — Your deployed Render Static Site URL (e.g. `https://smart-support-frontend.onrender.com`)
3. `BACKEND_CALLBACK_URL` — Your deployed Render Backend URL (e.g. `https://smart-support-backend.onrender.com/api/webhooks/n8n/callback`)

# Smart-Support-Desk
