# Database Schema

PostgreSQL 15 via Prisma ORM. Schema at `prisma/schema.prisma`.

## Enums (14)

| Enum                 | Values                                                          |
|----------------------|-----------------------------------------------------------------|
| `UserRole`           | USER, CREATOR, BRAND, ADMIN                                     |
| `StreamStatus`       | SCHEDULED, LIVE, ENDED                                          |
| `PaymentStatus`      | PENDING, COMPLETED, FAILED, REFUNDED                            |
| `WithdrawalStatus`   | PENDING, PROCESSING, COMPLETED, FAILED                          |
| `BookingStatus`      | PENDING, CONFIRMED, COMPLETED, CANCELLED                        |
| `OrderStatus`        | PENDING, PAID, SHIPPED, DELIVERED, CANCELLED                    |
| `ReportReason`       | SPAM, HARASSMENT, HATE, SEXUAL_CONTENT, VIOLENCE, SCAM, COPYRIGHT, OTHER |
| `ModerationStatus`   | PENDING, REVIEWED, DISMISSED, WARNED, SUSPENDED, BANNED         |
| `NotificationType`   | NEW_FOLLOWER, NEW_SUBSCRIBER, GIFT_RECEIVED, TIP_RECEIVED, etc. |
| `TransactionType`    | GIFT, TIP, MEMBERSHIP, SESSION, COURSE, PRODUCT, BRAND_DEAL, WITHDRAWAL, DEPOSIT, PLATFORM_FEE |
| `CourseDifficulty`   | BEGINNER, INTERMEDIATE, ADVANCED                                |
| `CampaignStatus`     | ACTIVE, PAUSED, COMPLETED, CANCELLED                            |
| `CampaignApplicationStatus` | PENDING, ACCEPTED, REJECTED, COMPLETED               |

## Models (40+)

### Core User & Auth
- **User** — Central entity. Roles: USER, CREATOR, BRAND, ADMIN. Fields: email, username, passwordHash, avatar, bio, country, isVerified, isBanned.
- **RefreshToken** — JWT refresh tokens with expiry. Cascade delete with User.
- **SocialLink** — External social profiles per user.

### Social
- **Follow** — Follower→Following with unique constraint. Updates CreatorProfile.totalFollowers.
- **Bookmark** — Polymorphic (targetType + targetId). Unique per user+target.
- **Like** — Polymorphic. Unique per user+target.

### Creator
- **CreatorProfile** — 1:1 with User. Tracks earnings, followers, streaming hours, avg viewers.
- **CreatorCategory** — Many-to-many with Category.
- **CreatorLanguage** — Many-to-many with Language.

### Content
- **Category** — Name, slug, emoji, sortOrder. Used by streams, products, courses.
- **Language** — Name + code (en, hi, mr, ta, te, bn, kn, ml, gu, pa).
- **LiveStream** — Core livestream entity. Status flow: SCHEDULED → LIVE → ENDED. Has streamKey, HLS URL, viewer/like counts, pinned product.
- **ChatMessage** — Per-stream messages. Supports pinning and deletion.
- **Clip** — Short video clips linked to streams.

### Livestream Engagement
- **LiveViewer** — Tracks viewer sessions per stream (join time, watch time).
- **Gift** — Catalog of virtual gifts (name, emoji, price, animation).
- **GiftTransaction** — Records gifts sent during streams. Has idempotencyKey.
- **Tip** — Direct tips between users. Optional stream association. Has idempotencyKey.

### Wallet & Payments
- **Wallet** — Per-user balance, totalEarned, pendingBalance, withdrawnAmount.
- **WalletTransaction** — Ledger of all wallet movements. Type determines source (GIFT, TIP, MEMBERSHIP, SESSION, COURSE, PRODUCT, WITHDRAWAL, etc.).
- **Payment** — External payment records (Razorpay). Status tracked separately.
- **Withdrawal** — Payout requests. Status: PENDING → PROCESSING → COMPLETED/FAILED.

### Commerce
- **MembershipPlan** — Per-creator subscription tiers with price and benefits JSON.
- **Membership** — Active subscriptions. Unique per plan+user.
- **Booking** — 1:1 session bookings between users and creators. Includes scheduling and cancellation with refunds.
- **Course** — Creator courses with lessons, difficulty, pricing.
- **CourseLesson** — Individual lessons within a course.
- **CoursePurchase** — Purchase records. Unique per course+user.
- **Product** — Physical/digital products for creator shops.
- **ProductImage** — Multiple images per product.
- **Cart/CartItem** — Per-user shopping cart.
- **Order/OrderItem** — Purchase orders with status tracking.

### Community
- **Community** — Creator-owned communities with member counts.
- **CommunityMember** — Membership with roles (admin, member).
- **CommunityPost** — Posts within communities.
- **Comment** — Polymorphic comments on posts and other content.

### Moderation & Admin
- **Report** — User-submitted reports with reason enum.
- **ModerationAction** — Admin actions taken on reports.
- **Notification** — User notifications with type, read status.
- **PlatformConfig** — Key-value store for platform settings (commissions).

### Analytics
- **CreatorAnalytics** — Daily per-creator metrics (viewers, revenue, stream minutes).
- **StreamAnalytics** — Per-stream analytics (peak viewers, engagement).

### Campaigns
- **CreatorCampaign** — Brand campaigns for influencer marketing.
- **CampaignApplication** — Creator applications to campaigns.

## Key Relationships

```
User 1:1 CreatorProfile
User 1:1 Wallet
User 1:N Follow (as follower and following)
CreatorProfile 1:N LiveStream
LiveStream 1:N ChatMessage
LiveStream 1:N GiftTransaction
LiveStream 1:N Tip
LiveStream N:1 Category
LiveStream 1:N LiveViewer
Wallet 1:N WalletTransaction
MembershipPlan 1:N Membership
Course 1:N CourseLesson
Product 1:N ProductImage
Community 1:N CommunityPost
```
