# Environment Variables

Copy `.env.example` to `.env`. All variables with defaults:

## Database

| Variable      | Default                                                              | Description             |
|---------------|----------------------------------------------------------------------|-------------------------|
| `DATABASE_URL`| `postgresql://postgres:postgres@localhost:5432/streamindia?schema=public` | PostgreSQL connection string |

## Server

| Variable   | Default      | Description                              |
|------------|--------------|------------------------------------------|
| `API_PORT` | `4000`       | Express server port                      |
| `WEB_PORT` | `5173`       | Vite dev server port (used for CORS origin) |
| `NODE_ENV` | `development`| `development` or `production`            |

## JWT Authentication

| Variable               | Default                              | Description              |
|------------------------|--------------------------------------|--------------------------|
| `JWT_SECRET`           | `your-jwt-secret-change-in-production` | Access token signing key |
| `REFRESH_TOKEN_SECRET` | `your-refresh-token-secret-change-in-production` | Refresh token signing key |
| `JWT_EXPIRES_IN`       | `7d`                                 | Access token expiry      |
| `REFRESH_TOKEN_EXPIRES_IN` | `30d`                           | Refresh token expiry     |

## Payments (Razorpay)

| Variable              | Default              | Description                           |
|-----------------------|----------------------|---------------------------------------|
| `PAYMENTS_ENABLED`    | `false`              | Enable Razorpay integration           |
| `RAZORPAY_KEY_ID`     | `rzp_test_placeholder` | Razorpay API key                    |
| `RAZORPAY_KEY_SECRET` | `placeholder_secret`   | Razorpay API secret                 |

## Livestream (LiveKit)

| Variable           | Default   | Description                                    |
|--------------------|-----------|------------------------------------------------|
| `LIVESTREAM_PROVIDER` | `mock` | `mock` (dev) or `livekit` (production)         |
| `LIVEKIT_URL`      | —         | LiveKit server WebSocket URL                   |
| `LIVEKIT_API_KEY`  | —         | LiveKit server API key                         |
| `LIVEKIT_API_SECRET`| —        | LiveKit server API secret                      |

## AI (OpenAI)

| Variable       | Default | Description                              |
|----------------|---------|------------------------------------------|
| `AI_PROVIDER`  | `mock`  | `mock` (dev) or `openai` (production)   |
| `OPENAI_API_KEY`| —      | OpenAI API key                           |

## Storage (S3-compatible)

| Variable           | Default         | Description                           |
|--------------------|-----------------|---------------------------------------|
| `STORAGE_TYPE`     | `local`         | `local` or `s3`                       |
| `S3_ENDPOINT`      | —               | S3 endpoint URL                       |
| `S3_ACCESS_KEY`    | —               | S3 access key                         |
| `S3_SECRET_KEY`    | —               | S3 secret key                         |
| `S3_BUCKET`        | `streamindia`   | S3 bucket name                        |
| `LOCAL_STORAGE_PATH`| `./uploads`    | Local file storage path               |

## Email

| Variable        | Default | Description                               |
|-----------------|---------|-------------------------------------------|
| `EMAIL_PROVIDER`| `mock`  | `mock` (logs to console) or `smtp`        |
| `SMTP_HOST`     | —       | SMTP server host                          |
| `SMTP_PORT`     | `587`   | SMTP server port                          |
| `SMTP_USER`     | —       | SMTP username                             |
| `SMTP_PASS`     | —       | SMTP password                             |

## Platform Commissions (percentage)

| Variable                      | Default | Description                        |
|-------------------------------|---------|------------------------------------|
| `PLATFORM_GIFT_COMMISSION`    | `20`    | Gift commission percentage         |
| `PLATFORM_TIP_COMMISSION`     | `10`    | Tip commission percentage          |
| `PLATFORM_MEMBERSHIP_COMMISSION`| `15`  | Membership commission percentage   |
| `PLATFORM_SESSION_COMMISSION` | `10`    | Session booking commission %       |
| `PLATFORM_COURSE_COMMISSION`  | `15`    | Course purchase commission %       |
| `PLATFORM_SHOPPING_COMMISSION`| `10`    | Product order commission %         |

Commission values can also be overridden at runtime via the `PlatformConfig` database table (key format: `{type}Commission`).
