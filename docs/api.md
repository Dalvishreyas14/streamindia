# REST API Documentation

Base URL: `http://localhost:4000/api`

All responses follow the format `{ success: boolean, data?: T, error?: { code, message }, pagination?: { page, limit, total, totalPages } }`.

## Authentication

| Method | Endpoint              | Auth | Description                        |
|--------|-----------------------|------|------------------------------------|
| POST   | `/auth/register`      | No   | Register user. Body: name, username, email, password, becomeCreator? |
| POST   | `/auth/login`         | No   | Login. Returns accessToken + sets refreshToken cookie |
| POST   | `/auth/logout`        | No   | Clears refresh token               |
| POST   | `/auth/refresh`       | No   | Refresh access token using cookie  |
| GET    | `/auth/me`            | Yes  | Current user profile               |

## Users

| Method | Endpoint                  | Auth     | Description                |
|--------|---------------------------|----------|----------------------------|
| GET    | `/users/me`               | Yes      | Full profile with wallet/followers |
| GET    | `/users/username/:username` | Optional | Public creator profile     |
| PUT    | `/users/me`               | Yes      | Update name, bio, avatar, language |
| POST   | `/users/:id/follow`       | Yes      | Toggle follow/unfollow     |
| GET    | `/users/:id/followers`    | No       | Paginated follower list    |
| GET    | `/users/:id/following`    | No       | Paginated following list   |
| GET    | `/users/creators/risings` | No       | Rising creators (<10k followers) |

## Streams

| Method | Endpoint           | Auth     | Description                       |
|--------|--------------------|----------|-----------------------------------|
| GET    | `/streams`         | Optional | Paginated live streams by category |
| GET    | `/streams/live`    | No       | Top 50 live streams               |
| GET    | `/streams/my/streams` | Yes   | Creator's own streams             |
| GET    | `/streams/:id`     | Optional | Stream detail with creator info   |
| POST   | `/streams`         | Yes*     | Create stream (creator only)      |
| POST   | `/streams/:id/start` | Yes*   | Start stream (owner only)         |
| POST   | `/streams/:id/end`   | Yes*   | End stream (owner only)           |
| POST   | `/streams/:id/like`  | Optional | Increment like count              |

## Wallet

| Method | Endpoint                | Auth | Description                            |
|--------|-------------------------|------|----------------------------------------|
| GET    | `/wallet`               | Yes  | Balance, today/month earnings          |
| GET    | `/wallet/transactions`  | Yes  | Paginated transaction history          |
| GET    | `/wallet/earnings`      | Yes  | Earnings breakdown by type             |
| POST   | `/wallet/deposit`       | Yes  | Deposit funds (requires Razorpay)      |
| POST   | `/wallet/gift`          | Yes  | Send gift to creator in stream         |
| POST   | `/wallet/tip`           | Yes  | Send direct tip to user                |
| POST   | `/wallet/withdraw`      | Yes  | Request withdrawal (BANK/UPI)          |
| GET    | `/wallet/withdrawals`   | Yes  | List own withdrawals                   |
| GET    | `/wallet/gifts`         | Yes  | Available gift catalog                 |

## Creator

| Method | Endpoint              | Auth | Description                    |
|--------|-----------------------|------|--------------------------------|
| GET    | `/creator/analytics`  | Yes  | 30-day analytics, top streams  |
| GET    | `/creator/earnings`   | Yes  | Earnings breakdown by type     |
| GET    | `/creator/top-streams`| Yes  | Top 10 streams by viewer count |

## Categories

| Method | Endpoint               | Auth | Description                     |
|--------|------------------------|------|---------------------------------|
| GET    | `/categories`          | No   | All categories with live counts |
| GET    | `/categories/:slug`    | No   | Category detail with live streams |

## Memberships

| Method | Endpoint                          | Auth | Description                   |
|--------|-----------------------------------|------|-------------------------------|
| GET    | `/memberships/creator/:creatorId` | No   | Creator's active plans        |
| POST   | `/memberships`                    | Yes* | Create plan (creator only)    |
| POST   | `/memberships/subscribe`          | Yes  | Subscribe to a plan           |
| GET    | `/memberships/my`                 | Yes  | User's active subscriptions   |

## Bookings

| Method | Endpoint                      | Auth | Description                      |
|--------|-------------------------------|------|----------------------------------|
| GET    | `/bookings/creator/:creatorId`| No   | Creator's available bookings     |
| POST   | `/bookings`                   | Yes  | Book a session with a creator    |
| GET    | `/bookings/my`                | Yes  | User's booking history           |
| POST   | `/bookings/:id/cancel`        | Yes  | Cancel booking (auto-refund)     |

## Courses

| Method | Endpoint            | Auth     | Description                    |
|--------|---------------------|----------|--------------------------------|
| GET    | `/courses`          | No       | Paginated published courses    |
| GET    | `/courses/:id`      | No       | Course detail with lessons     |
| POST   | `/courses`          | Yes*     | Create course (creator only)   |
| POST   | `/courses/:id/purchase` | Yes  | Purchase course                |
| GET    | `/courses/my/created`| Yes*    | Creator's own courses          |

## Products

| Method | Endpoint            | Auth     | Description                    |
|--------|---------------------|----------|--------------------------------|
| GET    | `/products`         | No       | Paginated active products      |
| GET    | `/products/:id`     | No       | Product detail                 |
| POST   | `/products`         | Yes*     | Create product (creator only)  |
| GET    | `/products/cart/items` | Yes   | View cart with total           |
| POST   | `/products/cart/add`| Yes      | Add item to cart               |
| POST   | `/products/orders`  | Yes      | Checkout cart (creates order)  |
| GET    | `/products/orders/my` | Yes    | User's order history           |

## Communities

| Method | Endpoint                 | Auth | Description                  |
|--------|--------------------------|------|------------------------------|
| GET    | `/communities`           | No   | Top 50 communities           |
| GET    | `/communities/:id`       | No   | Community detail             |
| POST   | `/communities`           | Yes* | Create community (creator)   |
| POST   | `/communities/:id/join`  | Yes  | Join community               |
| POST   | `/communities/:id/leave` | Yes  | Leave community              |
| POST   | `/communities/:id/posts` | Yes  | Create post in community     |
| GET    | `/communities/:id/posts` | No   | List community posts         |

## Notifications

| Method | Endpoint                  | Auth | Description              |
|--------|---------------------------|------|--------------------------|
| GET    | `/notifications`          | Yes  | Paginated + unread count |
| POST   | `/notifications/read`     | Yes  | Mark all as read         |
| POST   | `/notifications/:id/read` | Yes  | Mark one as read         |

## Reports

| Method | Endpoint     | Auth | Description                          |
|--------|--------------|------|--------------------------------------|
| POST   | `/reports`   | Yes  | Report content (targetType, targetId, reason) |

## Campaigns

| Method | Endpoint                      | Auth | Description                        |
|--------|-------------------------------|------|------------------------------------|
| GET    | `/campaigns`                  | No   | Active campaigns from brands       |
| POST   | `/campaigns`                  | Yes* | Create campaign (BRAND role only)  |
| POST   | `/campaigns/:id/apply`        | Yes* | Apply to campaign (creator only)   |
| PUT    | `/campaigns/:id/applications/:appId` | Yes* | Accept/reject application (brand) |

## Admin

All admin routes require `ADMIN` role.

| Method | Endpoint                       | Description                           |
|--------|--------------------------------|---------------------------------------|
| GET    | `/admin/dashboard`             | Platform stats and revenue            |
| GET    | `/admin/users`                 | Paginated user list                   |
| PUT    | `/admin/users/:id/ban`         | Ban user                              |
| PUT    | `/admin/users/:id/unban`       | Unban user                            |
| GET    | `/admin/reports`               | Paginated reports                     |
| PUT    | `/admin/reports/:id`           | Update report status                  |
| GET    | `/admin/withdrawals`           | All withdrawal requests               |
| PUT    | `/admin/withdrawals/:id/process` | Process withdrawal (COMPLETED/FAILED) |
| GET    | `/admin/transactions`          | All wallet transactions               |
| GET    | `/admin/streams`               | All streams                           |
| GET    | `/admin/categories`            | Categories with stream counts         |

## Auth Middleware

- `authenticate` — Requires valid Bearer token. Sets `req.userId` and `req.userRole`.
- `authorize(...roles)` — Checks user role against allowed roles.
- `optionalAuth` — Attaches user if token present, continues otherwise.

## Validation

All mutating endpoints validate input with Zod schemas. Invalid input returns 400 with `VALIDATION_ERROR` code.
