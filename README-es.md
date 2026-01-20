# Reservation Management System (Frontend + Backend IoT)

Aplicación Next.js para gestionar reservas de espacios y un panel opcional de telemetría IoT para administradores. La interfaz es multilenguaje (es/en) con español como idioma predeterminado.

## Funcionalidades
- Listado de espacios (`GET /spaces`) y detalles por espacio (`GET /spaces/:id`).
- Gestión de reservas con paginación (`GET /reservations`), creación (`POST /reservas`) y eliminación (`DELETE /reservas/:id`).
- Panel admin bonus: telemetría en vivo/polling (`GET /telemetry`).
- Autenticación con signup/login (`/api/auth/signup`, `/api/auth/login`) + JWT guard en todos los endpoints de `app/api`.
- Prisma + PostgreSQL para usuarios; Redis para sesiones (allowlist de tokens).
- Manejo de errores del API y feedback al usuario.
- Validación básica de formularios y envío de API Key en cada request.
- Hooks reutilizables (SWR) y capa de API con tipado.

## Backend (modelo y reglas)
- Modelos en Prisma:
  - `Place` (building): `id`, `number` (único), `location?`.
  - `Space`: `id`, `placeId`, `number` (único por place), `reference?`, `capacity`, `description?`.
  - `Reservation`: `id`, `spaceId`, `placeId?`, `emailClient`, `startTime`, `endTime`.
- Reglas de negocio esperadas para el backend:
  - Sin solapes: un `spaceId` no debe aceptar reservas que se traslapen (`startTime`, `endTime`).
  - Límite por cliente: máximo 3 reservas activas por semana por `emailClient`.
  - CRUD de `Place`, `Space`, `Reservation` con paginación en listados.
  - Todos los endpoints protegidos por API Key (header `x-api-key`) y bearer token.
- Arquitectura sugerida (backend): separar controladores/rutas, servicios de dominio (validaciones de solapes y cuota semanal) y capa de acceso a datos (Prisma). Añadir pruebas unitarias e integración (puntos extra si E2E).

## Requisitos
- Node.js 18+ y npm.
- Docker / docker-compose (para Postgres + Redis incluidos).

## Configuración rápida
```bash
cp env.example .env.local   # define API base y API Key
npm install
npx prisma generate
npm run dev
```

Abrir `http://localhost:3000`.

## Variables de entorno
Archivo `env.example` incluye:
- `NEXT_PUBLIC_API_BASE_URL`: URL base del API (por defecto `/api` para usar los handlers locales).
- `NEXT_PUBLIC_API_KEY`: API Key enviada como header `x-api-key` en todas las peticiones.
- `NEXT_PUBLIC_AUTH_TOKEN`: (opcional) bearer token para llamadas desde el cliente; si no, usa `localStorage["auth_token"]`.
- `BACKEND_API_BASE_URL` / `BACKEND_API_KEY`: destino real al que se hace proxy desde `/api/*`.
- `DATABASE_URL`: cadena Postgres usada por Prisma.
- `REDIS_URL`: URL de Redis para sesiones.
- `JWT_SECRET`: secreto para firmar/validar JWT.

## Scripts
- `npm run dev` — desarrollo.
- `npm run build` — build de producción.
- `npm start` — serve de producción.
- `npm run lint` — linting.
- `npm run prisma:generate` — generar cliente Prisma.
- `npm run prisma:push` — aplicar schema a la BD (db push).

## Endpoints esperados
- `POST /api/auth/signup` — crea usuario y devuelve token.
- `POST /api/auth/login` — login y token.
- `GET /api/space`
- `GET /api/space/:id`
- `GET /api/reservation?page={number}&pageSize={number}`
- `POST /api/reservation` (body: `spaceId`, `userName`, `userEmail`, `startTime`, `endTime`, `notes?`)
- `DELETE /api/reservation/:id`
- `GET /api/telemetry` (bonus IoT)

Todas las peticiones requieren header `Authorization: Bearer <token>` y `x-api-key: <NEXT_PUBLIC_API_KEY>`.

## Arquitectura breve
- `src/lib/api/*`: cliente fetch con manejo de errores y headers; funciones de dominio (spaces, reservations, telemetry).
- `src/lib/auth.ts`: helpers para hashing, JWT, sesión Redis y guard `requireAuth`.
- `src/lib/prisma.ts`: singleton de Prisma.
- `src/lib/redis.ts`: cliente Redis.
- `src/hooks/*`: hooks de datos usando SWR (caching + revalidate).
- `src/context/i18n`: provider de idioma y helper `t()` para strings.
- `src/app/page.tsx`: UI principal dividida por secciones (espacios, reservas, formulario, panel IoT).
- `src/components/common/*`: UI reutilizable (alerts, pills, empty states, selector de idioma).

## Docker (opcional)
Build local:
```bash
docker build -t reservations-frontend .
docker run -p 3000:3000 --env-file .env.local reservations-frontend
```

Con docker-compose:
```bash
docker compose up --build
```
Servicios:
- `web`: Next.js + rutas `/api`.
- `db`: Postgres 15 (datos en volumen `postgres_data`).
- `redis`: Redis 7.

## Notas
- Idioma por defecto: español; selector en la cabecera.
- Validación básica en el formulario (campos requeridos, email, fechas).
- El panel IoT usa polling cada 5s; puede pausar/activar en el UI.
