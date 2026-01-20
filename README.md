# Reservation Management System (Frontend + IoT)

Next.js app to manage space reservations with an optional IoT telemetry panel for admins. The UI is multilingual (es/en) with Spanish as the default language.

## Features
- List spaces (`GET /spaces`) and space details (`GET /spaces/:id`).
- Reservations with pagination (`GET /reservations`), creation (`POST /reservas`), and deletion (`DELETE /reservas/:id`).
- Bonus admin panel: live/polling telemetry (`GET /telemetry`).
- Auth with signup/login (`/api/auth/signup`, `/api/auth/login`) + JWT guard on all `app/api` endpoints.
- Prisma + PostgreSQL for users; Redis for sessions (token allowlist).
- API error handling and user feedback.
- Basic form validation and API Key sent on every request.
- Reusable hooks (SWR) and typed API layer.

## Backend (model & rules)
- Prisma models:
  - `Place` (building): `id`, `number` (unique), `location?`.
  - `Space`: `id`, `placeId`, `number` (unique per place), `reference?`, `capacity`, `description?`.
  - `Reservation`: `id`, `spaceId`, `placeId?`, `emailClient`, `startTime`, `endTime`.
- Expected business rules for the backend:
  - No overlaps: a `spaceId` must not accept overlapping reservations (`startTime`, `endTime`).
  - Client quota: max 3 active reservations per week per `emailClient`.
  - CRUD for `Place`, `Space`, `Reservation` with pagination.
  - All endpoints protected by API Key (`x-api-key` header) and bearer token.
- Suggested backend architecture: separate controllers/routes, domain services (overlap/weekly quota validation), and data access (Prisma). Add unit/integration tests (E2E is a bonus).

## Requirements
- Node.js 18+ and npm.
- Docker / docker-compose (includes Postgres + Redis).

## Quick setup
```bash
cp env.example .env.local   # set API base and API Key
npm install
npm prepare
npx prisma generate
npm run dev
```

Open `http://localhost:3011` for local development (`npm run dev`).
Open `http://localhost:3100` when running via docker-compose.

## Environment variables
`env.example` contains, copy and rename it like `.env.local`:
- `NEXT_PUBLIC_API_BASE_URL`: API base URL (defaults to `/api` to use local handlers).
- `NEXT_PUBLIC_API_KEY`: API Key sent as `x-api-key` header in all requests.
- `NEXT_PUBLIC_AUTH_TOKEN`: (optional) bearer token for client calls; otherwise uses `localStorage["auth_token"]`.
- `BACKEND_API_BASE_URL` / `BACKEND_API_KEY`: real backend target proxied from `/api/*`.
- `DATABASE_URL`: Postgres connection string for Prisma.
- `REDIS_URL`: Redis URL for sessions.
- `JWT_SECRET`: secret to sign/verify JWT.

## Scripts
- `npm run dev` — development.
- `npm run build` — production build.
- `npm start` — production serve.
- `npm run lint` — linting.
- `npm run prisma:generate` — generate Prisma client.
- `npm run prisma:push` — apply schema to DB (db push).
- `npm run docker:build` — build Docker image `reservations-frontend`.
- `npm run docker:compose` — start stack with docker-compose (web + postgres + redis).
- `npm run docker:local` — start only DB + Redis containers for local app development.


## Expected endpoints
- `POST /api/auth/signup` — create user and return token.
- `POST /api/auth/login` — login and token.
- `GET /api/space`
- `GET /api/space/:id`
- `GET /api/reservation?page={number}&pageSize={number}`
- `POST /api/reservation` (body: `spaceId`, `userName`, `userEmail`, `startTime`, `endTime`, `notes?`)
- `DELETE /api/reservation/:id`
- `GET /api/telemetry` (IoT bonus)

All requests require `Authorization: Bearer <token>` and `x-api-key: <NEXT_PUBLIC_API_KEY>`.

## Architecture (brief)
- `src/lib/api/*`: fetch client with error handling and headers; domain functions (spaces, reservations, telemetry).
- `src/lib/auth.ts`: helpers for hashing, JWT, Redis session, and `requireAuth`.
- `src/lib/prisma.ts`: Prisma singleton.
- `src/lib/redis.ts`: Redis client.
- `src/hooks/*`: data hooks using SWR (caching + revalidate).
- `src/context/i18n`: language provider and `t()` helper.
- `src/app/page.tsx`: main UI split into sections (spaces, reservations, form, IoT panel).
- `src/components/common/*`: reusable UI (alerts, pills, empty states, language switcher).

## Docker (optional)
Build locally:
```bash
docker build -t reservations-frontend .
docker run -p 3000:3000 --env-file .env.local reservations-frontend
```

With docker-compose (web exposed on host port 3100):
```bash
docker compose up --build
```
Services:
- `web`: Next.js + `/api` routes (host port 3100 -> container 3000).
- `db`: Postgres 15 (volume `postgres_data`).
- `redis`: Redis 7.
> docker-compose loads `.env.local` for the `web` service; copy `env.example` to `.env.local` and, for containers, use for example:
> ```
> NEXT_PUBLIC_API_BASE_URL=/api
> NEXT_PUBLIC_API_KEY=changeme
> BACKEND_API_BASE_URL=http://host.docker.internal:3001
> BACKEND_API_KEY=changeme
> DATABASE_URL=postgresql://app:app@db:5432/appdb?schema=public
> DIRECT_URL=postgresql://app:app@db:5432/appdb
> REDIS_URL=redis://redis:6379
> JWT_SECRET=change_me_to_a_strong_secret
> ```

Local app + dockerized services:
```bash
npm run docker:local    # starts db + redis in background
# in another terminal:
npm run dev             # app uses DB/Redis at localhost:5432 / localhost:6379
```

## Notes
- Default language: Spanish; language switcher in the header.
- Basic form validation (required fields, email, dates).
- IoT panel uses 5s polling; can pause/activate in the UI.
