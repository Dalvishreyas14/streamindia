# System Architecture

## Monorepo Structure

```
streamindia/
├── apps/
│   ├── api/          # Express + Socket.IO backend (TypeScript)
│   └── web/          # React + Vite frontend (TypeScript + Tailwind)
├── packages/
│   ├── shared/       # Shared enums, types, interfaces
│   └── config/       # Gift catalog, categories, languages, commission defaults
├── prisma/           # PostgreSQL schema (40+ models)
└── docker/           # Dockerfile, docker-compose.yml, nginx.conf
```

Workspaces managed via npm workspaces. Run `npm run dev` from root to start both apps concurrently.

## Tech Stack

| Layer       | Technology                              |
|-------------|-----------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, Axios    |
| Backend     | Express, Socket.IO, Zod, bcrypt, JWT   |
| Database    | PostgreSQL 15 + Prisma ORM             |
| Realtime    | Socket.IO (chat, gifts, likes, viewers)|
| Payments    | Razorpay (pluggable abstraction)       |
| Livestream  | LiveKit/WebRTC (pluggable, mock mode)  |
| AI          | OpenAI (pluggable, mock mode)          |
| Storage     | S3-compatible or local filesystem      |
| Email       | SMTP or mock mode                      |

## Frontend → Backend Communication

- REST API at `/api/*` via Axios with automatic token refresh
- Socket.IO for realtime events (chat, gifts, likes, viewer counts)
- JWT access token stored in localStorage, refresh token as httpOnly cookie

## Backend Architecture

```
apps/api/src/
├── index.ts          # Express app, Socket.IO server, route mounting
├── lib/prisma.ts     # Singleton Prisma client
├── middleware/
│   ├── auth.ts       # authenticate, authorize, optionalAuth
│   └── errorHandler.ts  # Global error handler (ZodError, AppError, generic)
├── routes/           # 15 route modules
└── utils/responses.ts # success(), error() response builders
```

## Socket.IO Events

| Event            | Direction | Description                    |
|------------------|-----------|--------------------------------|
| `join_stream`    | C→S       | Join a stream room             |
| `leave_stream`   | C→S       | Leave a stream room            |
| `chat_message`   | C→S→C     | Broadcast chat to stream room  |
| `send_gift`      | C→S→C     | Broadcast gift animation       |
| `send_like`      | C→S→C     | Broadcast like                 |
| `viewer_update`  | C→S→C     | Broadcast viewer count         |
| `join_user`      | C→S       | Join personal notification room|
| `join_community` | C→S       | Join community room            |

## Abstraction Layers

- **Payment**: Pluggable via `PAYMENTS_ENABLED` env. When disabled, wallet operations work with internal balance. When enabled, Razorpay integration handles real money.
- **Livestream**: `LIVESTREAM_PROVIDER=mock|livekit`. Mock mode simulates WebRTC for development. LiveKit mode connects to real SFU.
- **AI**: `AI_PROVIDER=mock|openai`. Mock mode returns placeholder responses.
- **Storage**: `STORAGE_TYPE=local|s3`. Local uses filesystem, S3 uses S3-compatible object storage.
- **Email**: `EMAIL_PROVIDER=mock|smtp`. Mock logs emails to console.
