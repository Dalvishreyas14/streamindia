# Security Measures

## Authentication

- **JWT tokens** with separate secrets for access and refresh tokens
- Access token: 7-day expiry, sent in `Authorization: Bearer` header
- Refresh token: 30-day expiry, stored as httpOnly cookie (SameSite: Lax, Secure in production)
- Refresh tokens stored in DB (`RefreshToken` table) and deleted on logout
- Token rotation on refresh — old token invalidated, new one issued

## Password Security

- Bcrypt with 12 salt rounds
- Minimum 6-character password requirement (enforced via Zod)

## Authorization

- Role-based access control: USER, CREATOR, BRAND, ADMIN
- `authenticate` middleware validates JWT and attaches userId/userRole
- `authorize(...roles)` middleware restricts endpoints to specific roles
- `optionalAuth` for endpoints that behave differently for authenticated users
- Creator-only actions verified by checking `CreatorProfile.userId === req.userId`
- Admin routes use `router.use(authenticate, authorize('ADMIN'))` as route-level middleware

## Rate Limiting

- Global rate limiter on all `/api/*` routes: 200 requests per 15-minute window
- Uses `express-rate-limit` with standard headers (no legacy headers)

## Input Validation

- All mutating endpoints validate with Zod schemas
- Invalid input returns 400 with `VALIDATION_ERROR` code and specific field errors
- Global error handler catches unhandled ZodErrors
- String length limits, regex patterns (username: `^[a-zA-Z0-9_]+$`), email format, numeric bounds enforced

## SQL Injection Protection

- Prisma ORM parameterizes all queries automatically
- No raw SQL queries in the codebase
- All database access through Prisma Client

## HTTP Security

- **Helmet** middleware for HTTP security headers (X-Content-Type-Options, X-Frame-Options, etc.)
- CORS configured with specific origin (`http://localhost:5173` dev, configurable in production)
- Credentials enabled for cookie-based auth

## Financial Security

- All monetary operations wrapped in Prisma `$transaction` for atomicity
- Balance checks before every deduction (sufficient funds validation)
- Self-gifting/self-tipping blocked at API level
- Platform commission calculated server-side (never trusted from client)
- Idempotency keys on GiftTransaction and Tip to prevent duplicate charges
- Wallet ledger with `balanceAfter` on every transaction for audit trail
- Withdrawal flow requires admin approval before payout
- Failed withdrawals automatically restore balance

## Data Protection

- Password hashes never returned in API responses (Prisma `select` excludes `passwordHash`)
- Refresh tokens stored as httpOnly cookies (not accessible via JavaScript)
- Sensitive config (JWT secrets, API keys) loaded from environment variables
- `.env.example` contains placeholder values only

## Moderation

- Report system with reason enums (SPAM, HARASSMENT, etc.)
- Admin can WARN, SUSPEND, or BAN users
- Banned users blocked at login (`isBanned` check)
- Moderation actions logged with performer ID

## Error Handling

- Global error handler catches unhandled exceptions
- Generic error messages returned to client (no stack traces in production)
- Detailed logging only on server side (`console.error`)
