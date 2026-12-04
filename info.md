# StreamIndia - Architecture & Workflow

## Tagline
**Go Live. Build Your Community. Earn From Your Skills.**

---

## 1. Project Overview

StreamIndia is an India-first livestreaming and creator-economy platform built as a full-stack monorepo. It enables creators to go live, build communities, receive virtual gifts/tips, sell courses/products, and earn money — all within a single platform.

### Key Differentiators
- **India-first** — Indian languages, INR currency, Indian categories
- **Small creators** — Rising Creators algorithm helps new creators get discovered
- **Skill-based** — Focus on teaching/learning, not just entertainment
- **Live commerce** — Sell products during livestreams
- **Creator-brand marketplace** — Connect creators with brands for campaigns

---

## 2. Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router 6, TanStack Query 5 |
| **Backend** | Node.js 20, Express 4, TypeScript, Socket.IO 4 |
| **Database** | PostgreSQL 15, Prisma ORM 5 |
| **Authentication** | JWT (access + refresh tokens), bcrypt password hashing |
| **Realtime** | Socket.IO (WebSocket + polling fallback) |
| **Validation** | Zod schema validation |
| **Security** | Helmet, CORS, rate limiting |
| **Build** | Vite (web), tsc (API), npm workspaces |
| **Deployment** | Docker, docker-compose, Nginx reverse proxy |

---

## 3. Monorepo Structure

```
streamindia/
├── apps/
│   ├── api/                    # Express backend server
│   │   └── src/
│   │       ├── index.ts        # Server entry point (Express + Socket.IO)
│   │       ├── lib/
│   │       │   └── prisma.ts   # Prisma client singleton
│   │       ├── middleware/
│   │       │   ├── auth.ts     # JWT verify, role-based authorize, optionalAuth
│   │       │   └── errorHandler.ts  # Global error handler (Zod, AppError, 500)
│   │       ├── routes/         # 15 REST API route modules
│   │       │   ├── auth.ts     # Register, Login, Logout, Refresh, Me
│   │       │   ├── users.ts    # Profile, Follow, Rising Creators
│   │       │   ├── streams.ts  # CRUD, Start/End, Like
│   │       │   ├── wallet.ts   # Balance, Gift, Tip, Withdraw
│   │       │   ├── creator.ts  # Analytics, Earnings
│   │       │   ├── categories.ts
│   │       │   ├── memberships.ts
│   │       │   ├── bookings.ts
│   │       │   ├── courses.ts
│   │       │   ├── products.ts # Products, Cart, Orders
│   │       │   ├── communities.ts
│   │       │   ├── notifications.ts
│   │       │   ├── reports.ts
│   │       │   ├── campaigns.ts
│   │       │   └── admin.ts    # Admin dashboard, user/stream/report management
│   │       ├── services/       # Business logic layer (extensible)
│   │       └── utils/
│   │           └── responses.ts # success(), error(), paginated() helpers
│   │
│   ├── web/                    # React SPA frontend
│   │   └── src/
│   │       ├── main.tsx        # React entry point (QueryClient, Router, Auth)
│   │       ├── App.tsx         # Route definitions + lazy loading
│   │       ├── index.css       # Tailwind directives + component classes
│   │       ├── contexts/
│   │       │   └── AuthContext.tsx  # Auth state, login/register/logout
│   │       ├── hooks/
│   │       │   └── useSocket.ts     # Socket.IO connection + events
│   │       ├── lib/
│   │       │   ├── api.ts      # Axios instance with interceptors + token refresh
│   │       │   └── utils.ts    # cn(), formatCurrency(), formatDate(), formatNumber()
│   │       ├── types/
│   │       │   └── index.ts    # TypeScript interfaces for all entities
│   │       ├── components/
│   │       │   ├── ui/         # Loading, Skeleton, EmptyState
│   │       │   ├── layout/     # Header, Sidebar, MobileNav, Layout
│   │       │   ├── stream/     # Stream components
│   │       │   ├── creator/    # Creator components
│   │       │   └── chat/       # Chat components
│   │       └── pages/          # 25+ page components
│   │           ├── Landing.tsx
│   │           ├── Login.tsx
│   │           ├── Register.tsx
│   │           ├── Explore.tsx
│   │           ├── Live.tsx
│   │           ├── StreamPage.tsx  # Full livestream experience with chat
│   │           ├── CreatorProfile.tsx
│   │           ├── Wallet.tsx
│   │           ├── Dashboard.tsx
│   │           ├── AIStudio.tsx
│   │           ├── Store.tsx
│   │           ├── Courses.tsx
│   │           ├── Communities.tsx
│   │           ├── Notifications.tsx
│   │           ├── Search.tsx
│   │           └── admin/       # Admin dashboard pages
│   │
│   └── mobile/                 # Expo React Native app (in progress)
│
├── packages/
│   ├── shared/                 # Shared TypeScript types and enums
│   │   └── src/index.ts
│   └── config/                 # Platform constants (gifts, categories, languages)
│       └── src/index.ts
│
├── prisma/
│   ├── schema.prisma           # Database schema (40+ models)
│   └── seed.ts                 # Seed data (50+ entities)
│
├── docker/
│   ├── Dockerfile              # Multi-stage build (API + web)
│   ├── docker-compose.yml      # PostgreSQL + API + Nginx
│   └── nginx.conf              # Reverse proxy config
│
├── docs/                       # Documentation
│   ├── architecture.md
│   ├── database.md
│   ├── api.md
│   ├── payments.md
│   ├── livestreaming.md
│   ├── deployment.md
│   ├── security.md
│   └── environment.md
│
├── .env.example                # Environment variables template
├── package.json                # Root workspace config
└── README.md                   # Quick start guide
```

---

## 4. Database Architecture (40+ Models)

### Core Entities

```
User ──────────────────────── CreatorProfile
 │                              │
 ├── RefreshToken               ├── CreatorCategory ── Category
 ├── SocialLink                 ├── CreatorLanguage ── Language
 ├── Follow (follower→following)├── LiveStream
 ├── Wallet ── WalletTransaction│   ├── LiveViewer
 ├── Bookmark                   ├── ChatMessage
 ├── Like                       ├── GiftTransaction ── Gift
 └── Notification               ├── Tip
                                ├── Clip
                                ├── StreamAnalytics
                                ├── CreatorAnalytics
                                ├── Course ── CourseLesson
                                ├── CoursePurchase
                                ├── Product ── ProductImage
                                ├── MembershipPlan ── Membership
                                ├── Booking
                                ├── Community ── CommunityMember
                                │               └── CommunityPost ── Comment
                                └── CreatorCampaign ── CampaignApplication

PlatformConfig (commission rates)
Payment
Withdrawal
Report ── ModerationAction
Cart ── CartItem
Order ── OrderItem
```

### Key Relationships
- **User → CreatorProfile**: One-to-one (created when user registers as creator)
- **User → Wallet**: One-to-one (auto-created on registration)
- **CreatorProfile → LiveStream**: One-to-many
- **LiveStream → ChatMessage**: One-to-many (realtime via Socket.IO)
- **LiveStream → GiftTransaction**: One-to-many (financial records)
- **User → Follow**: Many-to-many (self-referential)
- **PlatformConfig**: Key-value store for commission rates (admin-configurable)

---

## 5. Authentication Flow

```
┌──────────┐     POST /api/auth/register      ┌──────────┐
│  Client  │ ──────────────────────────────── │  Server  │
│          │     { name, username, email,     │          │
│          │       password, becomeCreator }   │          │
│          │                                   │          │
│          │  ◀── { user, accessToken,        │  1. Validate with Zod
│          │        refreshToken }             │  2. Hash password (bcrypt, 12 rounds)
│          │                                   │  3. Create User + Wallet
│          │  Store accessToken in            │  4. If creator: create CreatorProfile
│          │  localStorage                     │  5. Generate JWT access token (7d)
│          │                                   │  6. Generate refresh token (30d)
│          │                                   │  7. Set refresh token as httpOnly cookie
└──────────┘                                   └──────────┘

┌──────────┐     POST /api/auth/login         ┌──────────┐
│  Client  │ ──────────────────────────────── │  Server  │
│          │     { email, password }           │          │
│          │                                   │          │
│          │  ◀── { user, accessToken,        │  1. Find user by email
│          │        refreshToken }             │  2. Compare password (bcrypt)
│          │                                   │  3. Check if banned
│          │                                   │  4. Generate tokens
└──────────┘                                   └──────────┘

┌──────────┐     GET /api/users/me            ┌──────────┐
│  Client  │ ── Authorization: Bearer <JWT> ──│  Server  │
│          │                                   │          │
│          │  ◀── { user data }               │  1. Verify JWT
│          │                                   │  2. Attach userId, userRole
│          │                                   │  3. Fetch user from DB
└──────────┘                                   └──────────┘

Token Refresh Flow:
1. API interceptor catches 401 response
2. POST /api/auth/refresh with refresh token cookie
3. Server validates refresh token in DB
4. Returns new access token
5. Retries original request
```

---

## 6. Livestream Workflow

```
CREATOR FLOW:
                                    VIEWER FLOW:
┌─────────┐                        ┌─────────┐
│ Creator  │                        │ Viewer  │
│ creates  │                        │ opens   │
│ stream   │                        │ stream  │
└────┬─────┘                        └────┬────┘
     │                                   │
     ▼                                   ▼
POST /api/streams                  GET /api/streams/:id
{ title, categoryId }              { stream data + chat }
     │                                   │
     ▼                                   ▼
Stream created                     Socket.IO connection
status: SCHEDULED                  join_stream(streamId)
     │                                   │
     ▼                                   ▼
POST /api/streams/:id/start       Live chat messages
status: LIVE                       Real-time viewer count
     │                             Gift animations
     ▼                             Like updates
Streaming begins                   (via Socket.IO rooms)
     │
     ▼
POST /api/streams/:id/end
status: ENDED
```

### Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join_stream` | Client → Server | Join a stream's chat room |
| `leave_stream` | Client → Server | Leave a stream's chat room |
| `chat_message` | Client → Server | Send a chat message |
| `new_message` | Server → Client | Broadcast message to room |
| `send_gift` | Client → Server | Send a virtual gift |
| `gift_animation` | Server → Client | Broadcast gift animation |
| `send_like` | Client → Server | Like the stream |
| `new_like` | Server → Client | Broadcast like count update |
| `viewer_update` | Client → Server | Update viewer count |
| `viewer_count` | Server → Client | Broadcast viewer count |

---

## 7. Financial System (Wallet + Transactions)

### Wallet Operations

```
                    ┌──────────────────┐
                    │   Platform Fee   │
                    │   (configurable) │
                    └────────┬─────────┘
                             │
┌──────────┐  Gift/Tip  ┌────▼────┐  Gift/Tip  ┌──────────┐
│  Sender  │ ──────────►│  Server │────────────►│ Receiver │
│  Wallet  │            │ (validate│            │  Wallet  │
│ (deduct) │            │  + split)│            │ (credit) │
└──────────┘            └────┬────┘            └──────────┘
                             │
                     ┌───────▼───────┐
                     │ WalletTransaction│
                     │ (audit log)    │
                     └───────────────┘
```

### Platform Commission Rates (Admin-Configurable)

| Transaction Type | Platform Fee | Creator Receives |
|-----------------|-------------|-----------------|
| Virtual Gifts | 20% | 80% |
| Tips | 10% | 90% |
| Memberships | 15% | 85% |
| Paid Sessions | 10% | 90% |
| Courses | 15% | 85% |
| Shopping | 10% | 90% |

### Financial Security Rules
1. **All calculations server-side** — Never trust frontend amounts
2. **Decimal types** — No floating-point arithmetic for money
3. **Database transactions** — All wallet operations are atomic
4. **Idempotency keys** — Prevent duplicate payments
5. **Audit trail** — Every transaction recorded in WalletTransaction
6. **Balance verification** — Check sufficient balance before deduction
7. **PlatformConfig** — Commission rates stored in DB, not hardcoded

### Transaction Flow Example (Sending a Gift)

```
1. Viewer clicks "Send Gift" (❤️ ₹10)
2. Client calls POST /api/wallet/gift { giftId, streamId, receiverId }
3. Server validates:
   a. Gift exists and is active
   b. Sender ≠ Receiver
   c. Sender has sufficient balance
4. Server calculates:
   a. totalAmount = gift.price × quantity = ₹10
   b. platformFee = totalAmount × 20% = ₹2
   c. creatorAmount = totalAmount - platformFee = ₹8
5. Database transaction:
   a. Deduct ₹10 from sender wallet
   b. Credit ₹8 to receiver wallet
   c. Create WalletTransaction records for both
   d. Create GiftTransaction record
   e. Generate notification for receiver
6. Socket.IO broadcasts gift animation to stream room
```

---

## 8. API Architecture

### Endpoint Groups

| Group | Endpoints | Auth |
|-------|-----------|------|
| **Auth** | register, login, logout, refresh, me | Public / JWT |
| **Users** | profile, follow/unfollow, followers, rising creators | Optional / JWT |
| **Streams** | CRUD, live, start/end, like | Public / JWT |
| **Wallet** | balance, transactions, gift, tip, withdraw, deposit | JWT |
| **Creator** | analytics, earnings, top streams | JWT (Creator) |
| **Categories** | list, by slug | Public |
| **Memberships** | plans, create, subscribe, my | Public / JWT |
| **Bookings** | creator slots, create, my, cancel | Public / JWT |
| **Courses** | list, detail, create, purchase, my courses | Public / JWT |
| **Products** | list, detail, create, cart, orders | Public / JWT |
| **Communities** | list, detail, create, join/leave, posts | Public / JWT |
| **Notifications** | list, mark read | JWT |
| **Reports** | create report | JWT |
| **Campaigns** | list, create, apply, review | Public / JWT |
| **Admin** | dashboard, users, streams, reports, transactions, categories | JWT (Admin) |

### Response Format

```json
// Success
{
  "success": true,
  "data": { ... }
}

// Success with pagination
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Insufficient wallet balance"
  }
}
```

### Middleware Chain

```
Request → Helmet → CORS → Rate Limiter → Body Parser → Cookie Parser
    → Route Handler → authenticate (optional) → authorize (optional)
    → Controller Logic → Prisma Query → Response
    → errorHandler (on error)
```

---

## 9. Frontend Architecture

### Routing (React Router v6)

```
/                    → Landing page (public)
/login               → Login form
/register            → Registration form
/explore             → Browse creators and streams
/live                → Grid of live streams
/categories          → Category browser
/stream/:id          → Livestream player + chat
/creator/:username   → Creator profile
/search              → Global search
/wallet              → Wallet dashboard (auth required)
/notifications       → Notification feed (auth required)
/dashboard           → Creator dashboard (creator required)
/ai-studio           → AI Creator Studio (creator required)
/store               → Product marketplace
/courses             → Course browser
/communities         → Community browser
/admin               → Admin dashboard (admin required)
/admin/users         → User management
/admin/streams       → Stream management
/admin/reports       → Report management
/admin/transactions  → Transaction management
/admin/categories    → Category management
```

### State Management

| State | Solution |
|-------|----------|
| Server data | TanStack Query (cache, refetch, optimistic updates) |
| Auth state | React Context (AuthProvider) |
| Realtime | Socket.IO (useSocket hook) |
| UI state | Local useState |
| Form state | Local useState + controlled inputs |

### Key Patterns

- **Lazy loading** — All pages are lazy-loaded with `React.lazy()` + Suspense
- **Protected routes** — `<ProtectedRoute>`, `<CreatorRoute>`, `<AdminRoute>` wrappers
- **API interceptors** — Automatic token refresh on 401
- **Loading skeletons** — Every async UI has loading/error/empty states
- **Responsive** — Mobile-first Tailwind, desktop sidebar + mobile bottom nav

---

## 10. User Role Workflow

### USER
```
Register → Login → Browse → Watch Streams → Follow Creators
       → Send Gifts → Send Tips → Buy Products → Book Sessions
       → Join Communities → Receive Notifications
```

### CREATOR (everything USER can do +)
```
Register as Creator → Create Creator Profile → Start Livestream
→ Receive Gifts/Tips → Create Memberships → Offer Paid Sessions
→ Create Courses → Add Products → Manage Communities
→ View Analytics → Manage Wallet → Request Withdrawals
→ Access AI Creator Studio → Apply to Brand Campaigns
```

### BRAND
```
Register as Brand → Create Campaigns → Search Creators
→ Invite Creators → Review Applications → Track Performance
→ Process Payments
```

### ADMIN
```
Login → View Dashboard Stats → Manage Users (ban/unban)
→ Manage Streams → Review Reports → Process Withdrawals
→ Manage Categories → Moderate Content → View Transactions
```

---

## 11. Realtime Architecture

```
┌──────────┐   WebSocket    ┌──────────┐   PostgreSQL
│ Browser  │ ◄────────────► │ Express  │ ◄────────────►
│ (React)  │  Socket.IO     │ + Socket │    Prisma
└──────────┘                │ .IO      │
                            └──────────┘

Socket Rooms:
├── stream:{streamId}     — Chat, gifts, likes, viewer count
├── community:{communityId} — Community events
└── user:{userId}          — Personal notifications
```

---

## 12. Security Architecture

| Layer | Measure |
|-------|---------|
| Transport | HTTPS (production), Helmet headers |
| Auth | JWT (7d access + 30d refresh), bcrypt (12 rounds) |
| Input | Zod schema validation on every endpoint |
| Rate Limit | 200 requests per 15 minutes per IP |
| RBAC | authenticate middleware + authorize(roles) |
| SQL | Prisma parameterized queries (no raw SQL) |
| XSS | React auto-escaping + Helmet |
| CORS | Configured origin whitelist |
| Secrets | Environment variables only, never in source |
| Financial | Server-side calculation, database transactions, idempotency |
| Passwords | Never stored plaintext, never exposed to frontend |

---

## 13. Deployment Architecture

```
┌─────────────────────────────────────────────┐
│                  Docker                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Nginx   │  │   API    │  │PostgreSQL│  │
│  │  :80     │──│  :4000   │──│  :5432   │  │
│  │ (static  │  │ (Express │  │ (data    │  │
│  │  files)  │  │ + Socket)│  │  store)  │  │
│  └──────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────┘

Nginx routes:
├── /          → Static React build
├── /api/*     → Proxied to API server
└── /socket.io → WebSocket proxy to API server
```

---

## 14. Development Workflow

```bash
# 1. Clone and install
git clone <repo>
cd streamindia
npm install

# 2. Setup database
cp .env.example .env
docker run -d --name pg -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=streamindia -p 5432:5432 postgres:15-alpine
npx prisma db push
npx prisma db seed

# 3. Start development
npm run dev          # Starts both API (:4000) and Web (:5173)

# 4. Access
# Web: http://localhost:5173
# API: http://localhost:4000/api/health
```

---

## 15. AI Creator Studio (Extensible)

The AI Studio provides mock responses by default. To enable real AI:

```
AI_PROVIDER=mock     → Returns pre-written suggestions
AI_PROVIDER=openai   → Uses OpenAI API (requires OPENAI_API_KEY)
```

Features:
- **Title Generator** — Creates engaging stream titles
- **Description Generator** — Writes stream descriptions
- **Hashtag Generator** — Suggests relevant hashtags
- **Stream Ideas** — Content suggestions based on category
- **Content Calendar** — Weekly content planning
- **Translation** — Multi-language content support (architecture ready)

---

## 16. Livestream Provider (Extensible)

```
LIVESTREAM_PROVIDER=mock      → Simulated stream (no real video)
LIVESTREAM_PROVIDER=livekit   → Real WebRTC via LiveKit
LIVESTREAM_PROVIDER=agora     → Real WebRTC via Agora (architecture ready)
```

The StreamKey is generated per stream. The real provider integration point is isolated in the route handlers — only the stream URL/key generation needs to change.

---

## 17. Payment Provider (Extensible)

```
PAYMENTS_ENABLED=false  → Wallet deposit shows "Payment provider not configured"
PAYMENTS_ENABLED=true   → Uses Razorpay (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
```

- Wallet balance can be topped up via Razorpay
- All gifts/tips/memberships/courses use wallet balance
- Withdrawals are request-based (admin reviews and processes)
- **No fake payment success** — always clear about what's real vs mock

---

*Built with ❤️ for India's creator economy.*
