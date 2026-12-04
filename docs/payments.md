# Payment Architecture

## Abstraction Layer

Payments use a pluggable architecture controlled by `PAYMENTS_ENABLED`:

- **Disabled (default)**: Wallet balance is managed internally. Deposits are not supported. All gift/tip/membership/course/product operations use internal wallet balance only.
- **Enabled**: Razorpay integration handles real money deposits. Wallet remains the internal ledger.

## Wallet System

Every user has a Wallet with 4 balance fields:

| Field            | Description                                  |
|------------------|----------------------------------------------|
| `balance`        | Available spendable balance                  |
| `totalEarned`    | Lifetime earnings (gifts, tips, subscriptions)|
| `pendingBalance` | Funds locked in pending withdrawals          |
| `withdrawnAmount`| Total withdrawn to date                      |

All mutations use Prisma `$transaction` for atomicity. Every balance change creates a WalletTransaction with `balanceAfter` for audit trail.

## Transaction Flow (Gift Example)

```
1. Validate sender balance >= totalAmount
2. $transaction:
   a. Decrement sender balance
   b. Create sender WalletTransaction (negative amount)
   c. Credit creator balance (totalAmount - platformFee)
   d. Create receiver WalletTransaction (positive netAmount)
   e. Create GiftTransaction record (with idempotencyKey)
3. Create notification for receiver
```

## Platform Commissions

Commissions are configurable via `PlatformConfig` table (key: `{type}Commission`) with env var defaults:

| Type         | Default | Env Var                    |
|--------------|---------|----------------------------|
| Gift         | 20%     | PLATFORM_GIFT_COMMISSION   |
| Tip          | 10%     | PLATFORM_TIP_COMMISSION    |
| Membership   | 15%     | PLATFORM_MEMBERSHIP_COMMISSION |
| Session      | 10%     | PLATFORM_SESSION_COMMISSION|
| Course       | 15%     | PLATFORM_COURSE_COMMISSION |
| Shopping     | 10%     | PLATFORM_SHOPPING_COMMISSION |

Commission calculation: `platformFee = round(amount * percentage / 100)`. Creator receives `amount - platformFee`.

## Idempotency

Gift and Tip transactions use UUID v4 `idempotencyKey` (unique constraint in DB). This prevents duplicate transactions from retried requests. The key is stored in `GiftTransaction.idempotencyKey` and `Tip.idempotencyKey`.

## Razorpay Integration

When `PAYMENTS_ENABLED=true`:

- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` must be set
- `/wallet/deposit` creates a Razorpay order and returns order ID
- Frontend completes payment via Razorpay checkout
- Webhook or callback confirms payment and credits wallet

Currently the deposit endpoint returns `NOT_IMPLEMENTED` when payments are enabled — the Razorpay SDK integration needs to be completed.

## Withdrawals

- Users request withdrawal via `/wallet/withdraw` (BANK or UPI method)
- Balance is decremented, moved to `pendingBalance`
- Admin reviews via `/admin/withdrawals`
- Admin marks as PROCESSING → COMPLETED or FAILED
- On COMPLETED: `pendingBalance` decremented, `withdrawnAmount` incremented
- On FAILED: `balance` restored, `pendingBalance` decremented

## Refunds

Booking cancellation automatically refunds the full booking amount to the booker's wallet via a reverse transaction.
