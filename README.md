# Aurexillion Support Ticket Dashboard

A compact full-stack support ticket dashboard for the Aurexillion Full-Stack Software Engineer assessment.

## Technologies

- Frontend: React, Vite, TypeScript, React Router, CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL with Prisma migrations and seed data
- Tests: Vitest, Supertest, React Testing Library

## Features

- View tickets with title, customer, status, priority, and created date.
- Create tickets with required field and email validation.
- Update ticket status from the list and ticket details dialog.
- Edit ticket title, description, customer, email, priority, and status as an admin.
- View full ticket details in a modern dashboard dialog without route navigation.
- Demo login with admin, agent, and viewer roles.
- Filter by status, priority, and title/customer search.
- Server-backed pagination and sortable ticket columns.
- Optional Kanban board with drag-and-drop status updates.
- Swagger/OpenAPI documentation.
- Loading, empty, success, and error states.

## Prerequisites

- Node.js 24 LTS
- npm 11 or newer
- PostgreSQL running locally for development

## Installation

```bash
npm install
```

Create environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

The API `.env` includes `AUTH_TOKEN_SECRET` for signing demo JWT sessions. Use a unique value outside local development.

## Local PostgreSQL Setup

The default API `DATABASE_URL` expects:

```env
postgresql://postgres:postgres@localhost:5432/aurexillion
```

With Homebrew on macOS:

```bash
brew install postgresql@16
brew services start postgresql@16
createdb aurexillion
```

If your local PostgreSQL user, password, host, or port differs, update `apps/api/.env`.

Generic SQL setup:

```sql
CREATE DATABASE aurexillion;
```

Then run migrations and seed data:

```bash
npm run db:migrate
npm run db:seed
```

## Running The App

Start both frontend and backend:

```bash
npm run dev
```

Or run each service separately:

```bash
npm run dev:api
npm run dev:web
```

Default local URLs:

- API: `http://localhost:4000`
- Web: `http://localhost:5173`
- Swagger UI: `http://localhost:4000/api/docs`
- OpenAPI JSON: `http://localhost:4000/api/docs.json`

## Deployment Hosting

The app is designed for separate hosting layers:

- Frontend hosting: Vercel hosts the React/Vite dashboard.
- Backend hosting: Render, Railway, Fly.io, or a Vercel serverless setup hosts the Node/Express API.
- Database hosting: Neon hosts PostgreSQL.

The web app starts with a demo login screen:

- Admin: can view, create, edit ticket details, and update ticket status.
- Agent: can view and update ticket status.
- Viewer: can view, search, sort, and page through tickets.

## API

```text
GET    /api/tickets
GET    /api/tickets/:id
POST   /api/tickets
PATCH  /api/tickets/:id
POST   /api/auth/demo-login
GET    /api/auth/me
```

Supported filters:

```text
GET /api/tickets?status=open&priority=high&q=payment&page=1&pageSize=10&sortBy=createdAt&sortDirection=desc
```

`GET /api/tickets` returns:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 10,
    "total": 0,
    "totalPages": 1,
    "sortBy": "createdAt",
    "sortDirection": "desc"
  }
}
```

Ticket status values:

- `open`
- `in_progress`
- `resolved`

Ticket priority values:

- `low`
- `medium`
- `high`

Sortable fields:

- `createdAt`
- `priority`
- `status`
- `title`
- `customerName`

## Tests And Verification

```bash
npm test
npm run lint
npm run build
```

Database commands:

```bash
npm run db:migrate
npm run db:seed
```

The automated backend tests use an injected in-memory repository so `npm test` can run without requiring a live database. Prisma migrations and seed data cover the PostgreSQL schema used by the running API.



## Assumptions And Trade-Offs

- Express is used for a clear assessment-friendly frontend/backend split.
- Prisma is used for typed PostgreSQL access, migrations, and seed data.
- Demo auth is intentionally lightweight: seeded users, role-based API/UI restrictions, and JWT sessions without passwords or external identity providers.
- Docker and full app containerization are intentionally omitted because the intended path is Vercel plus Neon.
- WebSockets are intentionally omitted.
- Kanban drag-and-drop is secondary; the status select remains the primary accessible status-update path.
- Backend tests focus on route behavior through a repository contract. A separate database-backed integration suite would be a useful next step.

## With More Time

- Add deployment-specific serverless packaging for the Express API.
- Add database-backed integration tests against a disposable PostgreSQL test database.
- Replace demo auth with a production identity provider or password-backed users.
- Add Docker Compose if the deployment target changes or reviewers want a fully containerized local stack.
- Add richer accessibility checks and end-to-end browser tests.
