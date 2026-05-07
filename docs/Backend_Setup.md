# Backend Setup

The backend lives in `backend/` and is built with Node.js, Express, TypeScript, Prisma, and PostgreSQL.

## Install

```bash
cd backend
npm install
```

## Environment

Copy the example file:

```bash
copy .env.example .env
```

Required variables:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chhito_maps?schema=public"
PORT=4000
ADMIN_TOKEN=dev-admin-token
```

## Database

Create a local PostgreSQL database named `chhito_maps`, then run:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

If PostgreSQL is not configured yet, validate the seed data with:

```bash
npm run seed:dry
```

## Run

```bash
npm run dev
```

Health check:

```bash
curl http://localhost:4000/health
```

## Current API Routes

- `GET /health`
- `GET /shortcuts`
- `GET /shortcuts/nearby`
- `GET /shortcuts/route-matches`
- `POST /shortcuts`
- `GET /shortcuts/:id`
- `PATCH /shortcuts/:id`
- `POST /shortcuts/:id/worked`
- `POST /shortcuts/:id/report`
- `POST /pilot-feedback`
- `GET /admin/shortcuts/pending`
- `PATCH /admin/shortcuts/:id/approve`
- `PATCH /admin/shortcuts/:id/reject`
- `PATCH /admin/shortcuts/:id/hide`
- `PATCH /admin/shortcuts/:id/verify`

## Notes

- Auth is intentionally placeholder for now.
- GET shortcut routes fall back to seeded in-memory data if the database is unavailable.
- Write endpoints require a configured database.
- PostGIS-specific geospatial indexing should be added when the database extension is enabled.
