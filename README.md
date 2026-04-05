# MiniBazzar

MiniBazzar is an Express/EJS storefront that serves product pages, lets guests place orders, and issues receipts. It uses PostgreSQL for data storage, rate-limiting for abuse protection, and a guest token for lightweight identity. The app can run in single-process mode or scale across CPU cores via Node’s clustering or PM2.

## Features
- Express 5 app with EJS views and static assets
- Guest identification via signed JWT cookie
- Global and route-specific rate limiting
- PostgreSQL connection pooling
- PDF receipt generation endpoint
- Optional clustering (built-in or via PM2)

## Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- Update `config/db.config.js` with your DB host, user, password, and SSL preferences

## Setup
```bash
npm install
```

## Run locally
- Development with auto-restart and clustering:
  ```bash
  npm start            # runs nodemon on cluster.js
  ```
- Single process (no clustering):
  ```bash
  node server.js
  ```
- Optional env: `PORT` (defaults to 3000).
- Quick DB check: `GET /db-test`.

## Run with PM2 (production-friendly)
```bash
npm install -g pm2
pm2 start ecosystem.config.js --env production
pm2 status
pm2 logs minibazzar
```
- Uses `exec_mode: cluster` and `instances: "max"` to span CPU cores.
- Memory and restart limits are defined in `ecosystem.config.js`.

## Architecture
```mermaid
flowchart LR
  User["Browser / Client"]
  Master["cluster master (cluster.js)"]
  W1["Worker 1\nExpress app"]
  Wn["Worker N\nExpress app"]
  MW["Middleware\n(guest token, rate limits,\nbody parsing, static)"]
  Routes["Routes + Controllers\n(products, orders, receipts)"]
  DB["PostgreSQL"]

  User --> Master
  Master --> W1
  Master --> Wn
  W1 --> MW --> Routes --> DB
  Wn --> MW --> Routes --> DB
```

## How requests flow
1) Client hits a worker (via cluster master or PM2 balancer).  
2) Middleware parses JSON/forms, serves static assets, sets/reads guest token, and enforces rate limits.  
3) Routes and controllers handle products, orders, and receipts; queries go through the PostgreSQL pool.  
4) Responses render EJS views or JSON/PDF payloads.

## PM2, clustering, and worker threads
- **Clustering (built-in)**: `cluster.js` forks one worker per CPU. The master logs lifecycle events and restarts workers up to five times to keep capacity healthy.
- **PM2**: A process manager that starts, supervises, and load-balances Node apps. With `exec_mode: cluster` it behaves similarly to `cluster.js` but adds tooling (startup scripts, log management, monitoring, graceful reloads).
- **Worker Threads**: Separate from clustering. Worker threads share memory inside one process and are best for CPU-heavy tasks (e.g., image processing). This app currently uses multi-process clustering for parallelism; add worker threads only for CPU-bound jobs to avoid blocking the event loop.

## Useful routes
- `/` and `/products`: product pages
- `/product-list`: product list API (rate-limited)
- `/orders/:id`: order page
- `/orders/create`: create order (rate-limited)
- `/receipt/:id`: fetch receipt/PDF
- `/db-test`: Postgres connectivity check
