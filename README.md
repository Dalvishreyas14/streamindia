# StreamIndia

**Go Live. Build Your Community. Earn From Your Skills.**

India's creator-first livestreaming and creator-economy platform.

---

## Requirements

- Node.js >= 18.0.0
- PostgreSQL >= 14
- npm >= 8.0.0

## Installation

```bash
git clone <repo-url>
cd streamindia
npm install
```

## Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your configuration. See [docs/environment.md](docs/environment.md) for details.

## Database Setup

```bash
# Create PostgreSQL database
createdb streamindia

# Run migrations
npm run db:migrate

# Seed with demo data
npm run db:seed
```

## Development

```bash
npm run dev
```

- **Frontend:** http://localhost:5173
- **API:** http://localhost:4000
- **API Health:** http://localhost:4000/api/health

## Demo Accounts

| Role    | Email                      | Password     |
|---------|----------------------------|--------------|
| User    | demo@streamindia.local     | password123  |
| Creator | creator@streamindia.local  | password123  |
| Brand   | brand@streamindia.local    | password123  |
| Admin   | admin@streamindia.local    | password123  |

> ⚠️ These are development credentials only. Never use in production.

## Production Build

```bash
npm run build
npm run start
```

## Docker Deployment

```bash
cd docker
docker-compose up -d
```

## Payment Configuration

Set `PAYMENTS_ENABLED=true` in `.env` and configure Razorpay credentials:

```
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx
```

See [docs/payments.md](docs/payments.md) for details.

## Livestream Configuration

By default, the app uses a simulated livestream mode. To connect a real provider:

- **LiveKit:** Set `LIVESTREAM_PROVIDER=livekit` and configure `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`

See [docs/livestreaming.md](docs/livestreaming.md) for details.

## AI Configuration

The AI Creator Studio uses mock data by default. To enable real AI:

- **OpenAI:** Set `AI_PROVIDER=openai` and configure `OPENAI_API_KEY`

## Available Commands

| Command               | Description                    |
|-----------------------|--------------------------------|
| `npm run dev`         | Start development servers      |
| `npm run build`       | Build for production           |
| `npm run start`       | Start production server        |
| `npm run db:migrate`  | Run database migrations        |
| `npm run db:seed`     | Seed database with demo data   |
| `npm run db:studio`   | Open Prisma Studio             |
| `npm run lint`        | Run TypeScript checks          |
| `npm run test`        | Run tests                      |

## Architecture

```
streamindia/
├── apps/
│   ├── api/          # Express + TypeScript backend
│   └── web/          # React + Vite + TypeScript frontend
├── packages/
│   ├── shared/       # Shared types and constants
│   └── config/       # Platform configuration
├── prisma/           # Database schema and seed
├── docker/           # Docker and deployment
└── docs/             # Documentation
```

See [docs/architecture.md](docs/architecture.md) for detailed architecture documentation.

## License

MIT
