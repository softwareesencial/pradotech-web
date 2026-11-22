# PradoTech Web

Public PradoTech website. Independent from the ERP (`erp-comercial`), with its own domain.

```
pradotech-web/
  frontend/   React + Vite SPA (catalog + product sheet)        -> http://localhost:5174
  backend/    NestJS API, read-only on the ERP database         -> http://localhost:3100/api
```

## How the data flows
What shows on the site is managed in the ERP under **Web PradoTech** (table `product_web`).
This backend reads it **directly from the ERP's PostgreSQL** with a read-only role and serves it
as `GET /api/catalog` and `GET /api/catalog/:productId`. Results are cached in memory
(`CATALOG_CACHE_SECONDS`, default 30 s), so a change in the ERP shows up on the site within ~30 s.
Only published, active products are read; cost and stock are never queried.

Product images are files written by the ERP to a folder/volume (`MEDIA_DIR`). This backend mounts the
same folder **read-only** and serves it at `/api/media/<file>`; the file names come from `product_web_image`.

Price in Bs = product price (USD) x the ERP exchange rate (`settings.exchangeRate`, default 6.96).

## Setup
1. In the ERP, apply the `product_web` migration (see the ERP repo).
2. On the ERP database, run `backend/sql/erp-readonly-role.sql` (creates `pradotech_web_ro`, SELECT only).
3. Backend: `cd backend && cp .env.example .env` (set `ERP_DATABASE_URL` and `MEDIA_DIR`, the same folder the ERP uses as its `MEDIA_DIR`), `npm install`, `npm run start:dev`.
4. Frontend: `cd frontend && npm install && npm run dev`.

Tests: `cd backend && npm test`.

## Production notes
- Frontend: `npm run build` -> `frontend/dist` (static; the host must fall back to `index.html` for unknown paths).
- Frontend needs `VITE_API_BASE_URL` pointing to the backend; backend needs `CORS_ORIGIN` with the site's origin(s).
- `MEDIA_DIR` must be one shared volume: read-write in the ERP backend, read-only (`:ro`) in this backend.
- The backend must be able to reach the ERP database (same network or private tunnel). Never expose Postgres publicly.
