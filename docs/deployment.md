# Deployment Guide

## Quick Start (Docker)

```bash
# From project root
docker compose -f docker/docker-compose.yml up -d
```

This starts 3 services:
- **db** — PostgreSQL 15 on port 5432
- **api** — Express API on port 4000
- **web** — Nginx serving React build on port 80

## Docker Architecture

`docker/Dockerfile` is a multi-stage build:

1. **base** — Installs all dependencies, copies source, generates Prisma client
2. **api** — Builds TypeScript, runs `node apps/api/dist/index.js`
3. **web** — Builds Vite app, copies dist to Nginx image

## Nginx Configuration

`docker/nginx.conf` handles:
- `/api/*` → proxy to `http://api:4000`
- `/socket.io/*` → proxy to `http://api:4000` with WebSocket upgrade
- `/*` → serves static React files with SPA fallback (`try_files`)

## Production Setup

### 1. Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Required
DATABASE_URL=postgresql://user:pass@host:5432/streamindia?schema=public
JWT_SECRET=<random-64-char-string>
REFRESH_TOKEN_SECRET=<random-64-char-string>

# Enable features
PAYMENTS_ENABLED=true
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=xxx
LIVESTREAM_PROVIDER=livekit
LIVEKIT_URL=wss://your-livekit-server
LIVEKIT_API_KEY=xxx
LIVEKIT_API_SECRET=xxx
AI_PROVIDER=openai
OPENAI_API_KEY=sk-xxx
STORAGE_TYPE=s3
S3_ENDPOINT=https://your-s3-endpoint
S3_ACCESS_KEY=xxx
S3_SECRET_KEY=xxx
S3_BUCKET=streamindia
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_USER=xxx
SMTP_PASS=xxx
```

### 2. Database Setup

```bash
# Run migrations
npm run db:migrate

# Seed default data (categories, gifts, languages)
npm run db:seed

# Generate Prisma client
npm run generate
```

### 3. Build & Run

```bash
# Install dependencies
npm install

# Build both apps
npm run build

# Start API only
npm run start
```

### 4. Reverse Proxy (Production)

Place Nginx or similar in front:
- TLS termination (Let's Encrypt / certbot)
- Rate limiting
- Static file caching
- Gzip compression

## Development

```bash
npm run dev          # Starts both API (4000) and Web (5173)
npm run dev:api      # API only
npm run dev:web      # Web only
```

## Database Commands

```bash
npm run db:migrate   # Run Prisma migrations
npm run db:push      # Push schema without migration
npm run db:seed      # Seed default data
npm run db:studio    # Open Prisma Studio (browser UI)
npm run generate     # Regenerate Prisma client
```

## Health Check

```
GET /api/health
→ { success: true, data: { status: "ok", timestamp: "..." } }
```

## Scaling Considerations

- **API**: Horizontal scaling behind load balancer. Socket.IO needs sticky sessions or Redis adapter for multi-instance.
- **Database**: Connection pooling via PgBouncer. Prisma manages connection pool via `DATABASE_URL`.
- **Storage**: Use S3-compatible storage (AWS S3, MinIO, Cloudflare R2) for production.
- **LiveKit**: Deploy LiveKit server集群 for production WebRTC.
